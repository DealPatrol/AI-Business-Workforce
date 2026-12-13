import { createStripeCheckoutSession, readStripePriceId, STRIPE_API_VERSION } from '@/lib/stripe-checkout';

/**
 * Live Stripe Checkout for the three flat Front Porch Growth plans on the homepage:
 * Reviews $79/mo, Local Profile $99/mo, Front Porch Complete $149/mo.
 *
 * Price IDs come from env vars (never hard-coded), like the Ava and Google profile plans:
 * STRIPE_FPG_REVIEWS_PRICE_ID, STRIPE_FPG_PROFILE_PRICE_ID, STRIPE_FPG_COMPLETE_PRICE_ID.
 * Until a plan's env var is set the /buy/fpg/<plan> route sends the visitor to the legacy signup page,
 * so nothing breaks and nothing is charged. Each price is read from Stripe and must be an active USD
 * monthly price at the expected amount before a session is created.
 */
export const FPG_PLAN_KEYS = ['reviews', 'profile', 'complete'] as const;
export type FpgPlanKey = (typeof FPG_PLAN_KEYS)[number];

export const FPG_CHECKOUT_PRODUCT = 'fpg_plan';

export const FPG_PLAN_CHECKOUT: Record<FpgPlanKey, { label: string; monthlyCents: number; priceEnv: string }> = {
  reviews: { label: 'Reviews', monthlyCents: 7900, priceEnv: 'STRIPE_FPG_REVIEWS_PRICE_ID' },
  profile: { label: 'Local Profile', monthlyCents: 9900, priceEnv: 'STRIPE_FPG_PROFILE_PRICE_ID' },
  complete: { label: 'Front Porch Complete', monthlyCents: 14900, priceEnv: 'STRIPE_FPG_COMPLETE_PRICE_ID' },
};

/** Confirmation line for the Stripe return URL on /pricing (?fpg_plan_paid=reviews|profile|complete). */
export function fpgPlanThanksMessage(value: string | string[] | undefined): string | null {
  const key = String(Array.isArray(value) ? value[0] ?? '' : value ?? '').toLowerCase();
  if (!isFpgPlanKey(key)) return null;
  const plan = FPG_PLAN_CHECKOUT[key];
  return `Thanks, your ${plan.label} payment went through. Cole will email you within one business day to get you set up. Nothing is published or sent until you approve it.`;
}

export function isFpgPlanKey(value: string): value is FpgPlanKey {
  return (FPG_PLAN_KEYS as readonly string[]).includes(value);
}

export function fpgPlanPriceId(planKey: FpgPlanKey, env: NodeJS.ProcessEnv = process.env) {
  return readStripePriceId(env[FPG_PLAN_CHECKOUT[planKey].priceEnv]);
}

function usd(cents: number) {
  return `$${(cents / 100).toLocaleString('en-US')}`;
}

export function buildFpgPlanCheckoutParams(input: { origin: string; planKey: FpgPlanKey; priceId: string }) {
  const plan = FPG_PLAN_CHECKOUT[input.planKey];
  if (!input.priceId) throw new Error(`${plan.priceEnv} is not set`);
  const params = new URLSearchParams();
  params.set('mode', 'subscription');
  params.set('success_url', `${input.origin}/pricing?fpg_plan_paid=${input.planKey}&session_id={CHECKOUT_SESSION_ID}#plan-thanks`);
  params.set('cancel_url', `${input.origin}/#plans`);
  params.set('billing_address_collection', 'auto');
  params.set('payment_method_collection', 'always');
  params.set('allow_promotion_codes', 'true');
  params.set('branding_settings[display_name]', 'Front Porch Growth');
  params.set('line_items[0][price]', input.priceId);
  params.set('line_items[0][quantity]', '1');
  params.set('custom_text[submit][message]', `${plan.label}: ${usd(plan.monthlyCents)} a month, billed monthly. Cancel anytime.`);
  const meta: Record<string, string> = {
    product: FPG_CHECKOUT_PRODUCT,
    plan: input.planKey,
    site: 'frontporchgrowth',
    monthly_cents: String(plan.monthlyCents),
  };
  for (const [key, value] of Object.entries(meta)) {
    params.set(`metadata[${key}]`, value);
    params.set(`subscription_data[metadata][${key}]`, value);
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

/** True only for an active USD monthly recurring price at the plan's exact amount. */
export function priceMatchesPlan(planKey: FpgPlanKey, price: StripePrice | null | undefined) {
  if (!price) return false;
  return (
    price.active === true &&
    price.currency === 'usd' &&
    price.type === 'recurring' &&
    price.unit_amount === FPG_PLAN_CHECKOUT[planKey].monthlyCents &&
    price.recurring?.interval === 'month' &&
    (price.recurring?.interval_count ?? 1) === 1
  );
}

async function fetchPrice(secret: string, priceId: string): Promise<StripePrice | null> {
  const response = await fetch(`https://api.stripe.com/v1/prices/${encodeURIComponent(priceId)}`, {
    headers: { Authorization: `Bearer ${secret}`, 'Stripe-Version': STRIPE_API_VERSION },
    cache: 'no-store',
  });
  if (!response.ok) return null;
  return (await response.json().catch(() => null)) as StripePrice | null;
}

/** Creates a Checkout Session for one plan. Never throws. 'unavailable' means: use the fallback link. */
export async function startFpgPlanCheckout(input: { origin: string; planKey: FpgPlanKey }) {
  const secret = process.env.STRIPE_SECRET_KEY;
  const priceId = fpgPlanPriceId(input.planKey);
  if (!secret || !priceId) return { unavailable: true as const, reason: 'not-configured' as const };
  try {
    if (!priceMatchesPlan(input.planKey, await fetchPrice(secret, priceId))) {
      console.error(`${FPG_PLAN_CHECKOUT[input.planKey].priceEnv} does not point at an active ${usd(FPG_PLAN_CHECKOUT[input.planKey].monthlyCents)} monthly USD price`);
      return { unavailable: true as const, reason: 'price-mismatch' as const };
    }
    const result = await createStripeCheckoutSession(secret, buildFpgPlanCheckoutParams({ ...input, priceId }));
    if ('error' in result) {
      console.error('Stripe Front Porch Growth plan checkout error', result.error);
      return { unavailable: true as const, reason: 'stripe-error' as const };
    }
    return { url: result.url };
  } catch (error) {
    console.error('Front Porch Growth plan checkout failed', error);
    return { unavailable: true as const, reason: 'stripe-error' as const };
  }
}
