/**
 * Stripe Connect deposit checkout. Ported from Invoice Jot lib/connect/service.ts.
 * Direct charges on the owner's connected account when one is configured; otherwise the
 * caller can create a platform Checkout Session. No charge is made until this runs.
 */
import type { ConnectConfig } from './config';
import { applicationFee, fromMinorUnits, normalizeCurrency, toMinorUnits, validMinorAmount } from './money';
import { accountKeyFor, isInvoiceNumber, isRef, signPayToken, verifyAccountKey, verifyPayToken, type PayPayload } from './tokens';

export class ConnectError extends Error {
  status: number;
  code: string;
  constructor(message: string, status = 400, code = 'bad_request') {
    super(message);
    this.name = 'ConnectError';
    this.status = status;
    this.code = code;
  }
}

export const SUPPORTED_COUNTRIES = ['us', 'ca', 'gb', 'au', 'nz', 'ie'] as const;

export type ConnectAccountState = 'needs_onboarding' | 'pending' | 'active' | 'restricted';

export interface ConnectAccountStatus {
  accountId: string;
  state: ConnectAccountState;
  cardPayments: string;
  requirementsDue: number;
  displayName: string | null;
  defaultCurrency: string | null;
}

export interface V2Account {
  id: string;
  display_name?: string | null;
  configuration?: { merchant?: { capabilities?: { card_payments?: { status?: string } } } };
  requirements?: { entries?: Array<{ awaiting_action_from?: string; minimum_deadline?: { status?: string } }> };
  defaults?: { currency?: string | null };
}

export interface PaymentIntentLike {
  id: string;
  amount: number;
  amount_received?: number;
  currency?: string;
  status: string;
  created: number;
  metadata?: Record<string, string> | null;
}

export interface CheckoutCreateParams {
  mode: 'payment';
  line_items: Array<{
    quantity: number;
    price_data: { currency: string; unit_amount: number; product_data: { name: string; description?: string } };
  }>;
  client_reference_id?: string;
  metadata?: Record<string, string>;
  payment_intent_data?: {
    application_fee_amount?: number;
    description?: string;
    metadata?: Record<string, string>;
  };
  success_url: string;
  cancel_url: string;
}

export interface CheckoutSessionResult {
  id?: string;
  url: string | null;
  payment_status?: string;
  payment_intent?: string | { id: string } | null;
  metadata?: Record<string, string> | null;
}

export interface StripeEventLike {
  id: string;
  type: string;
  account?: string;
  data: { object: CheckoutSessionResult };
}

/** Minimal Stripe surface so tests can pass a mock and the build does not need the stripe package. */
export type StripeLike = {
  checkout: {
    sessions: {
      create: (params: CheckoutCreateParams, options?: { stripeAccount?: string }) => Promise<CheckoutSessionResult>;
    };
  };
  paymentIntents: {
    list: (
      params: { created: { gte: number }; limit: number },
      options?: { stripeAccount?: string },
    ) => AsyncIterable<PaymentIntentLike>;
    update: (
      id: string,
      params: { metadata: Record<string, string> },
      options?: { stripeAccount?: string },
    ) => Promise<unknown>;
  };
  webhooks: {
    constructEvent: (payload: string, signature: string, secret: string) => StripeEventLike;
  };
  v2: {
    core: {
      accounts: {
        create: (params: Record<string, unknown>) => Promise<V2Account>;
        retrieve: (id: string, params?: { include?: string[] }) => Promise<V2Account>;
      };
      accountLinks: {
        create: (params: Record<string, unknown>) => Promise<{ url: string }>;
      };
    };
  };
};

const INCLUDE = ['configuration.merchant', 'requirements', 'defaults'] as const;

export function returnUrls(cfg: ConnectConfig) {
  return {
    returnUrl: `${cfg.siteUrl}/q/photo/pay/done?connect=return`,
    refreshUrl: `${cfg.siteUrl}/q/photo/pay/done?connect=refresh`,
  };
}

export async function createConnectedAccount(stripe: StripeLike, cfg: ConnectConfig, input: { country?: unknown; currency?: unknown }) {
  const country = typeof input.country === 'string' ? input.country.toLowerCase() : 'us';
  if (!(SUPPORTED_COUNTRIES as readonly string[]).includes(country)) {
    throw new ConnectError('That country is not supported for card payments yet.');
  }
  const currency = normalizeCurrency(input.currency);
  const account = await stripe.v2.core.accounts.create({
    dashboard: 'full',
    identity: { country },
    defaults: {
      ...(currency ? { currency: currency.toLowerCase() } : {}),
      responsibilities: { fees_collector: 'stripe', losses_collector: 'stripe' },
    },
    configuration: { merchant: { capabilities: { card_payments: { requested: true } } } },
    metadata: { source: 'ava_photo_quote' },
    include: [...INCLUDE],
  });
  const link = await onboardingLink(stripe, cfg, account.id);
  return { accountId: account.id, accountKey: accountKeyFor(cfg.linkSecret, account.id), onboardingUrl: link };
}

export async function onboardingLink(stripe: StripeLike, cfg: ConnectConfig, accountId: string): Promise<string> {
  const { returnUrl, refreshUrl } = returnUrls(cfg);
  const link = await stripe.v2.core.accountLinks.create({
    account: accountId,
    use_case: {
      type: 'account_onboarding',
      account_onboarding: { configurations: ['merchant'], return_url: returnUrl, refresh_url: refreshUrl },
    },
  });
  return link.url;
}

export function requireAccount(cfg: ConnectConfig, body: { accountId?: unknown; accountKey?: unknown }): string {
  if (!verifyAccountKey(cfg.linkSecret, body.accountId, body.accountKey)) {
    throw new ConnectError('This card-payments connection is not recognised. Disconnect and set it up again.', 401, 'bad_account_key');
  }
  return body.accountId as string;
}

export function summarizeAccount(account: V2Account): ConnectAccountStatus {
  const card = account.configuration?.merchant?.capabilities?.card_payments?.status ?? 'unrequested';
  const entries = account.requirements?.entries ?? [];
  const due = entries.filter((e) => e.awaiting_action_from === 'user' && ['currently_due', 'past_due'].includes(String(e.minimum_deadline?.status))).length;
  let state: ConnectAccountState;
  if (card === 'active') state = 'active';
  else if (due > 0) state = 'needs_onboarding';
  else if (card === 'pending') state = 'pending';
  else state = 'restricted';
  return {
    accountId: account.id,
    state,
    cardPayments: card,
    requirementsDue: due,
    displayName: account.display_name ?? null,
    defaultCurrency: account.defaults?.currency ? account.defaults.currency.toUpperCase() : null,
  };
}

export async function accountStatus(stripe: StripeLike, accountId: string): Promise<ConnectAccountStatus> {
  const account = await stripe.v2.core.accounts.retrieve(accountId, { include: [...INCLUDE] });
  return summarizeAccount(account);
}

export interface PayLinkInput {
  amount?: unknown;
  currency?: unknown;
  invoiceNumber?: unknown;
  ref?: unknown;
}

/** Signs a durable pay link. The Checkout Session is created only when the customer opens it. */
export function createPayLink(cfg: ConnectConfig, accountId: string, input: PayLinkInput, now = Date.now()) {
  const currency = normalizeCurrency(input.currency);
  if (!currency) throw new ConnectError('Unsupported currency.');
  if (typeof input.amount !== 'number' || !Number.isFinite(input.amount)) throw new ConnectError('Amount is required.');
  const minor = toMinorUnits(input.amount, currency);
  if (!validMinorAmount(minor)) throw new ConnectError('Card payments need an amount of at least 0.50 and below 1,000,000.');
  if (!isInvoiceNumber(input.invoiceNumber)) throw new ConnectError('Invoice number is missing or has unsupported characters.');
  if (!isRef(input.ref)) throw new ConnectError('Invalid invoice reference.');
  const payload: PayPayload = { v: 1, a: accountId, m: minor, c: currency, n: input.invoiceNumber, r: input.ref, i: Math.floor(now / 1000) };
  const token = signPayToken(cfg.linkSecret, payload);
  return { token, url: `${cfg.siteUrl}/q/photo/pay/${token}`, amountMinor: minor, currency, feeMinor: applicationFee(minor, cfg.feeBps) };
}

export interface InvoicePaymentStatus {
  paid: boolean;
  amountPaid: number;
  amountMinorPaid: number;
  currency: string;
  paidAt: string | null;
  processing: boolean;
  payments: { id: string; amount: number; created: string }[];
}

export async function invoiceStatus(stripe: StripeLike, p: { accountId: string; ref: string; currency: string; since: number; expectedMinor?: number }): Promise<InvoicePaymentStatus> {
  const succeeded: PaymentIntentLike[] = [];
  let processing = false;
  let seen = 0;
  const list = stripe.paymentIntents.list({ created: { gte: Math.max(0, p.since - 300) }, limit: 100 }, { stripeAccount: p.accountId });
  for await (const pi of list) {
    if (++seen > 1000) break;
    if (pi.metadata?.invoicejot_ref !== p.ref && pi.metadata?.photo_quote_id !== p.ref) continue;
    if (pi.status === 'succeeded') succeeded.push(pi);
    else if (pi.status === 'processing') processing = true;
  }
  const amountMinorPaid = succeeded.reduce((s, pi) => s + (pi.amount_received || pi.amount || 0), 0);
  const latest = succeeded.reduce((m, pi) => Math.max(m, pi.created), 0);
  const currency = (succeeded[0]?.currency ?? p.currency).toUpperCase();
  return {
    paid: amountMinorPaid > 0 && (p.expectedMinor == null || amountMinorPaid >= p.expectedMinor),
    amountMinorPaid,
    amountPaid: fromMinorUnits(amountMinorPaid, currency),
    currency,
    paidAt: latest ? new Date(latest * 1000).toISOString() : null,
    processing,
    payments: succeeded.map((pi) => ({
      id: pi.id,
      amount: fromMinorUnits(pi.amount_received || pi.amount, currency),
      created: new Date(pi.created * 1000).toISOString(),
    })),
  };
}

export type CheckoutStart = { kind: 'redirect'; url: string } | { kind: 'paid' } | { kind: 'unavailable'; code: 'invalid' | 'not_ready' | 'error'; reason: string };

/** Opens a signed pay link as a hosted Checkout Session (direct charge) on the connected account. */
export async function startCheckout(stripe: StripeLike, cfg: ConnectConfig, token: string): Promise<CheckoutStart> {
  const p = verifyPayToken(cfg.linkSecret, token);
  if (!p) return { kind: 'unavailable', code: 'invalid', reason: 'This payment link is not valid. Ask for a new estimate.' };
  let status: ConnectAccountStatus;
  try {
    status = await accountStatus(stripe, p.a);
  } catch {
    return { kind: 'unavailable', code: 'error', reason: 'Online card payment is not available for this estimate right now.' };
  }
  if (status.state !== 'active') {
    return { kind: 'unavailable', code: 'not_ready', reason: 'This business has not finished setting up card payments yet.' };
  }
  const already = await invoiceStatus(stripe, { accountId: p.a, ref: p.r, currency: p.c, since: p.i, expectedMinor: p.m });
  if (already.paid) return { kind: 'paid' };
  const remaining = p.m - already.amountMinorPaid;
  const session = await stripe.checkout.sessions.create(
    {
      mode: 'payment',
      line_items: [{ quantity: 1, price_data: { currency: p.c.toLowerCase(), unit_amount: remaining, product_data: { name: `Deposit ${p.n}` } } }],
      client_reference_id: p.r,
      metadata: { photo_quote_id: p.r, invoicejot_ref: p.r, invoicejot_invoice: p.n },
      payment_intent_data: {
        application_fee_amount: applicationFee(remaining, cfg.feeBps),
        description: `Deposit ${p.n}`,
        metadata: { photo_quote_id: p.r, invoicejot_ref: p.r, invoicejot_invoice: p.n },
      },
      success_url: `${cfg.siteUrl}/q/photo/pay/done?status=success&invoice=${encodeURIComponent(p.n)}`,
      cancel_url: `${cfg.siteUrl}/q/photo/pay/done?status=cancelled&invoice=${encodeURIComponent(p.n)}`,
    },
    { stripeAccount: p.a },
  );
  if (!session.url) throw new ConnectError('Stripe did not return a checkout page.', 502, 'no_checkout_url');
  return { kind: 'redirect', url: session.url };
}

const PAID_EVENTS = new Set(['checkout.session.completed', 'checkout.session.async_payment_succeeded']);
const FAILED_EVENTS = new Set(['checkout.session.async_payment_failed']);

export async function handleConnectEvent(stripe: StripeLike, event: StripeEventLike): Promise<{ handled: boolean; action?: string }> {
  if (!PAID_EVENTS.has(event.type) && !FAILED_EVENTS.has(event.type)) return { handled: false };
  const session = event.data.object;
  const ref = session.metadata?.photo_quote_id || session.metadata?.invoicejot_ref;
  const account = event.account;
  if (!ref || !account) return { handled: false };
  const piId = typeof session.payment_intent === 'string' ? session.payment_intent : session.payment_intent?.id;
  if (!piId) return { handled: false };
  let status: 'paid' | 'failed' | null = null;
  if (FAILED_EVENTS.has(event.type)) status = 'failed';
  else if (session.payment_status === 'paid') status = 'paid';
  if (!status) return { handled: true, action: 'awaiting_async_payment' };
  await stripe.paymentIntents.update(piId, { metadata: { invoicejot_status: status, invoicejot_event: event.id } }, { stripeAccount: account });
  return { handled: true, action: `marked_${status}` };
}

export function quoteDepositAmount(total: number, percent: number): number {
  const pct = Math.min(90, Math.max(1, percent));
  return Math.round((total * (pct / 100) + Number.EPSILON) * 100) / 100;
}

/**
 * Customer deposit link. Uses the signed Connect pay link and startCheckout when a
 * connected account is set. Otherwise creates one Checkout Session on the platform account.
 */
export async function createDepositCheckout(
  stripe: StripeLike,
  cfg: ConnectConfig,
  input: {
    accountId?: string | null;
    total: number;
    percent: number;
    currency: string;
    invoiceNumber: string;
    ref: string;
    title: string;
  },
): Promise<{ url: string; amount: number; amountMinor: number }> {
  const amount = quoteDepositAmount(input.total, input.percent);
  const currency = normalizeCurrency(input.currency);
  if (!currency) throw new ConnectError('Unsupported currency.');
  const minor = toMinorUnits(amount, currency);
  if (!validMinorAmount(minor)) throw new ConnectError('Deposit amount is outside the range card payments allow.');

  if (input.accountId && cfg.linkSecret.length >= 32) {
    const link = createPayLink(cfg, input.accountId, {
      amount,
      currency,
      invoiceNumber: input.invoiceNumber,
      ref: input.ref,
    });
    const started = await startCheckout(stripe, cfg, link.token);
    if (started.kind !== 'redirect') {
      const reason = started.kind === 'unavailable' ? started.reason : 'This deposit is already paid.';
      throw new ConnectError(reason, 409, started.kind === 'unavailable' ? started.code : 'already_paid');
    }
    return { url: started.url, amount, amountMinor: minor };
  }

  const session = await stripe.checkout.sessions.create({
    mode: 'payment',
    line_items: [{
      quantity: 1,
      price_data: {
        currency: currency.toLowerCase(),
        unit_amount: minor,
        product_data: { name: `Deposit for ${input.title}`.slice(0, 120) },
      },
    }],
    client_reference_id: input.ref,
    metadata: { photo_quote_id: input.ref, kind: 'deposit' },
    payment_intent_data: {
      description: `Deposit for ${input.title}`.slice(0, 200),
      metadata: { photo_quote_id: input.ref, kind: 'deposit' },
    },
    success_url: `${cfg.siteUrl}/q/photo/pay/done?status=success`,
    cancel_url: `${cfg.siteUrl}/q/photo/pay/done?status=cancelled`,
  });
  if (!session.url) throw new ConnectError('Stripe did not return a checkout page.', 502, 'no_checkout_url');
  return { url: session.url, amount, amountMinor: minor };
}
