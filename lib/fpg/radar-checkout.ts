import { createStripeCheckoutSession, readStripePriceId, STRIPE_API_VERSION } from '@/lib/stripe-checkout';
import { RADAR_REFRESH_CENTS, RADAR_REPORT_CENTS } from '@/lib/fpg/radar';

export const RADAR_CHECKOUT_PRODUCT = 'radar';
export const RADAR_OFFERS = ['report', 'refresh'] as const;
export type RadarOffer = (typeof RADAR_OFFERS)[number];

export const RADAR_CHECKOUT: Record<RadarOffer, { label: string; cents: number; mode: 'payment' | 'subscription'; priceEnv: string }> = {
  report: { label: 'Customer Voice Radar full report', cents: RADAR_REPORT_CENTS, mode: 'payment', priceEnv: 'STRIPE_RADAR_REPORT_PRICE_ID' },
  refresh: { label: 'Customer Voice Radar monthly refresh', cents: RADAR_REFRESH_CENTS, mode: 'subscription', priceEnv: 'STRIPE_RADAR_REFRESH_PRICE_ID' },
};

export function isRadarOffer(value: string): value is RadarOffer {
  return (RADAR_OFFERS as readonly string[]).includes(value);
}

export function radarPriceId(offer: RadarOffer, env: NodeJS.ProcessEnv = process.env) {
  return readStripePriceId(env[RADAR_CHECKOUT[offer].priceEnv]);
}

export function radarCheckoutConfigured(env: NodeJS.ProcessEnv = process.env) {
  return Boolean(env.STRIPE_SECRET_KEY?.trim());
}

function usd(cents: number) {
  return `$${(cents / 100).toLocaleString('en-US')}`;
}

export function buildRadarCheckoutParams(input: { origin: string; offer: RadarOffer; priceId?: string }) {
  const offer = RADAR_CHECKOUT[input.offer];
  const params = new URLSearchParams();
  params.set('mode', offer.mode);
  params.set('success_url', `${input.origin}/radar?radar_paid=${input.offer}&session_id={CHECKOUT_SESSION_ID}`);
  params.set('cancel_url', `${input.origin}/radar?radar_canceled=1`);
  params.set('billing_address_collection', 'auto');
  params.set('allow_promotion_codes', 'true');
  if (offer.mode === 'payment') params.set('customer_creation', 'always');
  params.set('branding_settings[display_name]', 'Front Porch Growth');
  params.set('line_items[0][quantity]', '1');
  if (input.priceId) {
    params.set('line_items[0][price]', input.priceId);
  } else {
    params.set('line_items[0][price_data][currency]', 'usd');
    params.set('line_items[0][price_data][unit_amount]', String(offer.cents));
    params.set('line_items[0][price_data][product_data][name]', offer.label);
    params.set(
      'line_items[0][price_data][product_data][description]',
      input.offer === 'refresh' ? '$29 a month for a refreshed Customer Voice Radar report. Cancel anytime.' : '$29 one-time full Customer Voice Radar report.',
    );
    if (offer.mode === 'subscription') {
      params.set('line_items[0][price_data][recurring][interval]', 'month');
    }
  }
  params.set(
    'custom_text[submit][message]',
    input.offer === 'refresh'
      ? `${offer.label}: ${usd(offer.cents)} a month. Cancel anytime.`
      : `${offer.label}: ${usd(offer.cents)} once.`,
  );
  const meta: Record<string, string> = {
    product: RADAR_CHECKOUT_PRODUCT,
    offer: input.offer,
    site: 'frontporchgrowth',
    amount_cents: String(offer.cents),
  };
  for (const [key, value] of Object.entries(meta)) {
    params.set(`metadata[${key}]`, value);
    if (offer.mode === 'subscription') params.set(`subscription_data[metadata][${key}]`, value);
    else params.set(`payment_intent_data[metadata][${key}]`, value);
  }
  return params;
}

type StripePrice = {
  active?: boolean;
  currency?: string;
  unit_amount?: number | null;
  type?: string;
  recurring?: { interval?: string; interval_count?: number } | null;
};

export function priceMatchesRadarOffer(offer: RadarOffer, price: StripePrice | null | undefined) {
  if (!price) return false;
  const expected = RADAR_CHECKOUT[offer];
  if (price.active !== true || price.currency !== 'usd' || price.unit_amount !== expected.cents) return false;
  if (expected.mode === 'payment') return price.type === 'one_time';
  return price.type === 'recurring' && price.recurring?.interval === 'month' && (price.recurring?.interval_count ?? 1) === 1;
}

async function fetchPrice(secret: string, priceId: string): Promise<StripePrice | null> {
  const response = await fetch(`https://api.stripe.com/v1/prices/${encodeURIComponent(priceId)}`, {
    headers: { Authorization: `Bearer ${secret}`, 'Stripe-Version': STRIPE_API_VERSION },
    cache: 'no-store',
  });
  if (!response.ok) return null;
  return (await response.json().catch(() => null)) as StripePrice | null;
}

export async function startRadarCheckout(input: { origin: string; offer: RadarOffer }) {
  const secret = process.env.STRIPE_SECRET_KEY?.trim();
  if (!secret) return { unavailable: true as const, reason: 'not-configured' as const };
  const priceId = radarPriceId(input.offer);
  try {
    if (priceId && !priceMatchesRadarOffer(input.offer, await fetchPrice(secret, priceId))) {
      console.error(`${RADAR_CHECKOUT[input.offer].priceEnv} does not point at an active $29 ${RADAR_CHECKOUT[input.offer].mode} USD price`);
      return { unavailable: true as const, reason: 'price-mismatch' as const };
    }
    const result = await createStripeCheckoutSession(secret, buildRadarCheckoutParams({ ...input, priceId: priceId || undefined }));
    if ('error' in result) {
      console.error('Stripe Radar checkout error', result.error);
      return { unavailable: true as const, reason: 'stripe-error' as const };
    }
    return { url: result.url };
  } catch (error) {
    console.error('Radar checkout failed', error);
    return { unavailable: true as const, reason: 'stripe-error' as const };
  }
}

export async function radarCheckoutSessionPaid(sessionId: string) {
  const secret = process.env.STRIPE_SECRET_KEY?.trim();
  if (!secret || !/^cs_[A-Za-z0-9_]+$/.test(sessionId)) return null;
  const response = await fetch(`https://api.stripe.com/v1/checkout/sessions/${encodeURIComponent(sessionId)}`, {
    headers: { Authorization: `Bearer ${secret}`, 'Stripe-Version': STRIPE_API_VERSION },
    cache: 'no-store',
  });
  if (!response.ok) return null;
  const session = (await response.json().catch(() => null)) as {
    payment_status?: string;
    customer_details?: { email?: string | null } | null;
    customer_email?: string | null;
    metadata?: { product?: string; offer?: string };
  } | null;
  if (!session || session.metadata?.product !== RADAR_CHECKOUT_PRODUCT) return null;
  if (session.payment_status !== 'paid' && session.payment_status !== 'no_payment_required') return null;
  const offer = session.metadata?.offer;
  const email = (session.customer_details?.email || session.customer_email || '').trim().toLowerCase();
  return { offer: offer === 'refresh' ? 'refresh' as const : 'report' as const, email };
}

async function stripeCustomerIdsForEmail(secret: string, email: string) {
  const ids = new Set<string>();
  const variants = [...new Set([email.trim(), email.trim().toLowerCase()].filter(Boolean))];
  for (const variant of variants) {
    const customersResponse = await fetch(`https://api.stripe.com/v1/customers?email=${encodeURIComponent(variant)}&limit=5`, {
      headers: { Authorization: `Bearer ${secret}`, 'Stripe-Version': STRIPE_API_VERSION },
      cache: 'no-store',
    });
    if (!customersResponse.ok) continue;
    const customers = (await customersResponse.json().catch(() => null)) as { data?: Array<{ id?: string }> } | null;
    for (const customer of customers?.data || []) {
      if (customer.id) ids.add(customer.id);
    }
  }
  const search = await fetch(
    `https://api.stripe.com/v1/customers/search?query=${encodeURIComponent(`email~"${email.trim().replace(/"/g, '')}"`)}&limit=5`,
    {
      headers: { Authorization: `Bearer ${secret}`, 'Stripe-Version': STRIPE_API_VERSION },
      cache: 'no-store',
    },
  );
  if (search.ok) {
    const found = (await search.json().catch(() => null)) as { data?: Array<{ id?: string }> } | null;
    for (const customer of found?.data || []) {
      if (customer.id) ids.add(customer.id);
    }
  }
  return [...ids];
}

export async function radarRefreshActiveForEmail(email: string) {
  const secret = process.env.STRIPE_SECRET_KEY?.trim();
  if (!secret || !email.trim()) return false;
  for (const customerId of await stripeCustomerIdsForEmail(secret, email)) {
    const customer = { id: customerId };
    const subsResponse = await fetch(
      `https://api.stripe.com/v1/subscriptions?customer=${encodeURIComponent(customer.id)}&status=active&limit=10`,
      {
        headers: { Authorization: `Bearer ${secret}`, 'Stripe-Version': STRIPE_API_VERSION },
        cache: 'no-store',
      },
    );
    if (!subsResponse.ok) continue;
    const subs = (await subsResponse.json().catch(() => null)) as {
      data?: Array<{ metadata?: { product?: string; offer?: string } }>;
    } | null;
    if ((subs?.data || []).some((sub) => sub.metadata?.product === RADAR_CHECKOUT_PRODUCT && sub.metadata?.offer === 'refresh')) {
      return true;
    }
  }
  return false;
}
