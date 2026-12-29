import { buildDemoPhotoEstimate, draftPhotoEstimate, normalizePhotoImages, type PhotoEstimateDeps, type PhotoImage } from './photo-estimate';
import { needsPriceCount, priceDraftFromBook, type PricedDraftLine, type ShopSettings } from './price-book';
import { photoQuoteEnabled } from './flag';
import { roundMoney } from './money';
import { businessName, depositPercent, shopSettings, siteBase } from './settings';
import {
  cloneQuote,
  newToken,
  quoteByOwner,
  quoteByUpload,
  saveQuote,
  updateQuote,
  type PhotoQuote,
  type QuoteLine,
  type QuoteStatus,
} from './store';
import { connectConfig, type ConnectConfig } from './connect/config';
import { ConnectError, createDepositCheckout, quoteDepositAmount, type StripeLike } from './connect/service';
import { platformStripe } from './connect/stripe-client';

type Env = Record<string, string | undefined>;

export const TOKEN_PATTERN = /^[A-Za-z0-9_-]{16,128}$/;

export interface OwnerView {
  id: string;
  status: QuoteStatus;
  businessName: string;
  caller: string;
  callerDisplay: string;
  title: string;
  scope: string;
  notes: string;
  assumptions: string[];
  photoCount: number;
  lines: QuoteLine[];
  currency: string;
  taxRate: number;
  subtotal: number;
  tax: number;
  total: number;
  depositPercent: number;
  depositPreview: number;
  depositAmount: number | null;
  depositUrl: string | null;
  depositMessage: string | null;
  declineReason: string | null;
  draftSource: PhotoQuote['draftSource'];
  needsPrice: number;
}

export type UploadPageModel =
  | { ok: false; reason: 'disabled' | 'not_found' }
  | { ok: true; state: 'upload' | 'received'; businessName: string; title: string };

export type OwnerPageModel =
  | { ok: false; reason: 'disabled' | 'not_found' }
  | { ok: true; quote: OwnerView };

export function formatCaller(caller: string): string {
  const match = caller.match(/^\+1(\d{3})(\d{3})(\d{4})$/);
  if (!match) return caller || 'Unknown caller';
  return `(${match[1]}) ${match[2]}-${match[3]}`;
}

export function photoQuotePaths(quote: Pick<PhotoQuote, 'uploadToken' | 'ownerToken'>, env: Env = process.env) {
  const base = siteBase(env);
  return {
    upload: `${base}/q/photo/${quote.uploadToken}`,
    owner: `${base}/q/photo/review/${quote.ownerToken}`,
  };
}

function blankQuote(input: { caller: string; uploadToken?: string; ownerToken?: string; env: Env }): PhotoQuote {
  const now = new Date().toISOString();
  return {
    id: `pq_${newToken(12)}`,
    uploadToken: input.uploadToken ?? newToken(),
    ownerToken: input.ownerToken ?? newToken(),
    caller: input.caller,
    businessName: businessName(input.env),
    currency: 'USD',
    depositPercent: depositPercent(input.env),
    status: 'awaiting_photos',
    notes: '',
    photoCount: 0,
    title: '',
    scope: '',
    assumptions: [],
    lines: [],
    taxRate: 0,
    subtotal: 0,
    tax: 0,
    total: 0,
    draftSource: null,
    depositUrl: null,
    depositAmount: null,
    depositMessage: null,
    declineReason: null,
    createdAt: now,
  };
}

export function createPhotoQuote(input: { caller: string; uploadToken?: string; ownerToken?: string; env?: Env }): PhotoQuote {
  const env = input.env ?? process.env;
  const quote = blankQuote({ ...input, env });
  saveQuote(quote);
  return cloneQuote(quote);
}

export function createMissedCallQuote(caller: string, env: Env = process.env): PhotoQuote {
  return createPhotoQuote({ caller, env });
}

function toLines(priced: PricedDraftLine[]): QuoteLine[] {
  return priced.map((line, index) => ({
    id: `ln_${index + 1}`,
    kind: line.kind,
    description: line.description,
    quantity: line.quantity,
    unit: line.unit,
    unitPrice: line.unitPrice,
    total: roundMoney(line.quantity * line.unitPrice),
    priceSource: line.priceSource,
  }));
}

function applyTotals(quote: PhotoQuote) {
  for (const line of quote.lines) line.total = roundMoney(line.quantity * line.unitPrice);
  const subtotal = roundMoney(quote.lines.reduce((sum, line) => sum + line.total, 0));
  const tax = roundMoney(subtotal * (quote.taxRate / 100));
  quote.subtotal = subtotal;
  quote.tax = tax;
  quote.total = roundMoney(subtotal + tax);
}

function toOwner(quote: PhotoQuote): OwnerView {
  return {
    id: quote.id,
    status: quote.status,
    businessName: quote.businessName,
    caller: quote.caller,
    callerDisplay: formatCaller(quote.caller),
    title: quote.title,
    scope: quote.scope,
    notes: quote.notes,
    assumptions: quote.assumptions,
    photoCount: quote.photoCount,
    lines: quote.lines,
    currency: quote.currency,
    taxRate: quote.taxRate,
    subtotal: quote.subtotal,
    tax: quote.tax,
    total: quote.total,
    depositPercent: quote.depositPercent,
    depositPreview: quote.total > 0 ? quoteDepositAmount(quote.total, quote.depositPercent) : 0,
    depositAmount: quote.depositAmount,
    depositUrl: quote.depositUrl,
    depositMessage: quote.depositMessage,
    declineReason: quote.declineReason,
    draftSource: quote.draftSource,
    needsPrice: needsPriceCount(quote.lines),
  };
}

function seedPreviewDraft(id: string, env: Env) {
  const settings = shopSettings(env);
  const draft = buildDemoPhotoEstimate({
    notes: 'Replace 80 feet of privacy fence and add a gate',
    photoCount: 2,
  });
  const priced = priceDraftFromBook(draft.items, settings);
  updateQuote(id, (quote) => {
    quote.status = 'draft';
    quote.notes = 'Replace 80 feet of privacy fence and add a gate';
    quote.photoCount = 2;
    quote.title = draft.title;
    quote.scope = draft.scope;
    quote.assumptions = draft.assumptions;
    quote.draftSource = 'demo';
    quote.taxRate = settings.rates.taxRate;
    quote.lines = toLines(priced);
    applyTotals(quote);
  });
}

/** Local preview sessions for screenshots. Off unless PHOTO_QUOTE_PREVIEW=1 and the flag is on. */
export function ensurePreviewQuotes(env: Env = process.env) {
  if (!photoQuoteEnabled(env)) return;
  if (String(env.PHOTO_QUOTE_PREVIEW || '').trim() !== '1') return;
  const uploadToken = String(env.PHOTO_QUOTE_PREVIEW_UPLOAD_TOKEN || '').trim();
  const ownerToken = String(env.PHOTO_QUOTE_PREVIEW_OWNER_TOKEN || '').trim();
  if (TOKEN_PATTERN.test(uploadToken) && !quoteByUpload(uploadToken)) {
    createPhotoQuote({ caller: '+12565550123', uploadToken, env });
  }
  if (TOKEN_PATTERN.test(ownerToken) && !quoteByOwner(ownerToken)) {
    const quote = createPhotoQuote({ caller: '+12565550124', ownerToken, env });
    seedPreviewDraft(quote.id, env);
  }
}

export function uploadPageModel(token: string, env: Env = process.env): UploadPageModel {
  ensurePreviewQuotes(env);
  if (!photoQuoteEnabled(env)) return { ok: false, reason: 'disabled' };
  if (!TOKEN_PATTERN.test(token)) return { ok: false, reason: 'not_found' };
  const quote = quoteByUpload(token);
  if (!quote) return { ok: false, reason: 'not_found' };
  return {
    ok: true,
    state: quote.status === 'awaiting_photos' ? 'upload' : 'received',
    businessName: quote.businessName,
    title: quote.title,
  };
}

export function ownerPageModel(token: string, env: Env = process.env): OwnerPageModel {
  ensurePreviewQuotes(env);
  if (!photoQuoteEnabled(env)) return { ok: false, reason: 'disabled' };
  if (!TOKEN_PATTERN.test(token)) return { ok: false, reason: 'not_found' };
  const quote = quoteByOwner(token);
  if (!quote || quote.status === 'awaiting_photos') return { ok: false, reason: 'not_found' };
  return { ok: true, quote: toOwner(quote) };
}

export type SubmitResult = { ok: true; received: true } | { ok: false; status: number; error: string };

export async function submitPhotoQuote(
  token: string,
  input: { notes?: unknown; images?: PhotoImage[] },
  deps: PhotoEstimateDeps & { settings?: ShopSettings; env?: Env } = {},
): Promise<SubmitResult> {
  const env = deps.env ?? process.env;
  if (!photoQuoteEnabled(env)) return { ok: false, status: 404, error: 'Not found.' };
  if (!TOKEN_PATTERN.test(token)) return { ok: false, status: 404, error: 'This link is not valid.' };
  const existing = quoteByUpload(token);
  if (!existing) return { ok: false, status: 404, error: 'This link is not valid.' };
  if (existing.status !== 'awaiting_photos') return { ok: true, received: true };

  const notes = String(input.notes ?? '').trim().slice(0, 4000);
  const images = Array.isArray(input.images) ? input.images : [];
  if (images.length === 0 && notes.length < 3) {
    return { ok: false, status: 400, error: 'Add a photo or a short note about the job.' };
  }

  let normalized: PhotoImage[];
  try {
    normalized = normalizePhotoImages(images);
  } catch (error) {
    return { ok: false, status: 400, error: error instanceof Error ? error.message : 'Those photos could not be read.' };
  }

  const settings = deps.settings ?? shopSettings(env);
  let drafted: Awaited<ReturnType<typeof draftPhotoEstimate>>;
  try {
    drafted = await draftPhotoEstimate({
      notes,
      currency: existing.currency,
      clientName: formatCaller(existing.caller),
      images: normalized,
      bookNames: settings.priceBook.map((item) => item.name),
    }, { fetch: deps.fetch, env });
  } catch (error) {
    console.error('Photo estimate draft failed', error instanceof Error ? error.message : 'unknown');
    return { ok: false, status: 502, error: 'The estimate could not be drafted. Try the photo again.' };
  }

  const priced = priceDraftFromBook(drafted.draft.items, settings);
  updateQuote(existing.id, (quote) => {
    quote.status = 'draft';
    quote.notes = notes;
    quote.photoCount = normalized.length;
    quote.title = drafted.draft.title.slice(0, 160);
    quote.scope = drafted.draft.scope.slice(0, 2000);
    quote.assumptions = drafted.draft.assumptions.slice(0, 12).map((item) => item.slice(0, 300));
    quote.draftSource = drafted.source;
    quote.taxRate = settings.rates.taxRate;
    quote.lines = toLines(priced);
    applyTotals(quote);
  });
  return { ok: true, received: true };
}

function applyEdits(quote: PhotoQuote, items: unknown) {
  if (!Array.isArray(items)) return;
  for (const raw of items) {
    if (!raw || typeof raw !== 'object') continue;
    const row = raw as Record<string, unknown>;
    const line = quote.lines.find((item) => item.id === String(row.id || ''));
    if (!line) continue;
    if (typeof row.description === 'string' && row.description.trim()) {
      line.description = row.description.trim().slice(0, 180);
    }
    const quantity = Number(row.quantity);
    if (Number.isFinite(quantity) && quantity > 0 && quantity <= 100_000) line.quantity = roundMoney(quantity);
    const unitPrice = Number(row.unitPrice);
    if (Number.isFinite(unitPrice) && unitPrice >= 0 && unitPrice <= 1_000_000) {
      line.unitPrice = roundMoney(unitPrice);
      line.priceSource = 'edited';
    }
    if (typeof row.unit === 'string' && row.unit.trim()) line.unit = row.unit.trim().slice(0, 16);
  }
  applyTotals(quote);
}

export type ReviewDeps = {
  env?: Env;
  stripe?: StripeLike | null;
  cfg?: ConnectConfig | null;
};

export type ReviewResult = { ok: true; estimate: OwnerView } | { ok: false; status: number; error: string };

function stripeAccountId(env: Env): string | null {
  const id = String(env.PHOTO_QUOTE_STRIPE_ACCOUNT_ID || '').trim();
  return /^acct_[A-Za-z0-9]{6,64}$/.test(id) ? id : null;
}

function invoiceNumberFor(id: string): string {
  const tail = id.replace(/[^A-Za-z0-9]/g, '').slice(-8) || '1001';
  return `PQ-${tail}`;
}

async function paymentDeps(env: Env, deps: ReviewDeps): Promise<{ stripe: StripeLike; cfg: ConnectConfig } | null> {
  if (deps.stripe === null) return null;
  if (deps.stripe && deps.cfg) return { stripe: deps.stripe, cfg: deps.cfg };
  try {
    return { stripe: platformStripe(env), cfg: connectConfig(env) };
  } catch {
    return null;
  }
}

/** Owner approve / decline. The upload token is rejected. Port of the estimate-review action. */
export async function ownerReview(token: string, body: unknown, deps: ReviewDeps = {}): Promise<ReviewResult> {
  const env = deps.env ?? process.env;
  if (!photoQuoteEnabled(env)) return { ok: false, status: 404, error: 'Not found.' };
  if (!TOKEN_PATTERN.test(token)) return { ok: false, status: 404, error: 'This review link is not valid.' };
  const current = quoteByOwner(token);
  if (!current) return { ok: false, status: 404, error: 'This review link is not valid.' };

  const record = body && typeof body === 'object' ? body as Record<string, unknown> : {};
  const action = record.action === 'approve' || record.action === 'decline' ? record.action : null;
  if (!action) return { ok: false, status: 400, error: 'Choose approve or decline.' };
  const reason = typeof record.reason === 'string' ? record.reason.trim().slice(0, 500) : '';

  if (current.status === 'approved' || current.status === 'declined') {
    return { ok: true, estimate: toOwner(current) };
  }
  if (current.status !== 'draft') return { ok: false, status: 409, error: 'This estimate is not ready for review.' };

  updateQuote(current.id, (quote) => {
    applyEdits(quote, record.items);
  });
  const edited = quoteByOwner(token);
  if (!edited) return { ok: false, status: 404, error: 'This review link is not valid.' };

  if (action === 'decline') {
    const saved = updateQuote(edited.id, (quote) => {
      quote.status = 'declined';
      quote.declineReason = reason || null;
    });
    return { ok: true, estimate: toOwner(saved!) };
  }

  if (needsPriceCount(edited.lines) > 0) {
    return { ok: false, status: 400, error: 'Enter a price for every line before approving.' };
  }

  const payments = await paymentDeps(env, deps);
  let depositUrl: string | null = null;
  let depositAmount: number | null = null;
  let depositMessage: string | null = null;
  if (!payments) {
    depositMessage = 'Approved. The customer deposit link is created when STRIPE_SECRET_KEY and PHOTO_QUOTE_LINK_SECRET are set.';
  } else {
    try {
      const link = await createDepositCheckout(payments.stripe, payments.cfg, {
        accountId: stripeAccountId(env),
        total: edited.total,
        percent: edited.depositPercent,
        currency: edited.currency,
        invoiceNumber: invoiceNumberFor(edited.id),
        ref: edited.id,
        title: edited.title || 'Job estimate',
      });
      depositUrl = link.url;
      depositAmount = link.amount;
      depositMessage = 'Deposit link ready. Send it to the customer.';
    } catch (error) {
      const message = error instanceof ConnectError ? error.message : 'Stripe could not create the deposit link.';
      return { ok: false, status: error instanceof ConnectError ? error.status : 502, error: message };
    }
  }

  const saved = updateQuote(edited.id, (quote) => {
    quote.status = 'approved';
    quote.depositUrl = depositUrl;
    quote.depositAmount = depositAmount;
    quote.depositMessage = depositMessage;
  });
  return { ok: true, estimate: toOwner(saved!) };
}

export function ownerEstimate(token: string, env: Env = process.env): ReviewResult {
  if (!photoQuoteEnabled(env)) return { ok: false, status: 404, error: 'Not found.' };
  const page = ownerPageModel(token, env);
  if (!page.ok) return { ok: false, status: 404, error: 'This review link is not valid.' };
  return { ok: true, estimate: page.quote };
}
