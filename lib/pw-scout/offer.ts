import { readStripePriceId } from '@/lib/stripe-checkout';

/**
 * Street Scout + Aerial Leads for pressure washing companies.
 *
 * Price: $209/month (STRIPE_PW_SCOUT_PRICE_ID). Launch rate: $89/month for December 2026 and
 * January 2027, done with a $120-off "repeating" coupon picked by the signup date (America/Chicago):
 *  - before Jan 1, 2027: STRIPE_PW_SCOUT_COUPON_DEC_JAN (2 monthly bills at $89)
 *  - during January 2027: STRIPE_PW_SCOUT_COUPON_JAN (1 monthly bill at $89)
 *  - from Feb 1, 2027: no coupon, $209/month.
 * Every bill after the coupon runs out is $209/month.
 */
export const PW_SCOUT_PRODUCT = 'pw_scout';
export const PW_SCOUT_NAME = 'Street Scout + Aerial Leads (Pressure Washing)';
export const PW_SCOUT_MONTHLY_CENTS = 20900;
export const PW_SCOUT_LAUNCH_CENTS = 8900;
export const PW_SCOUT_PATH = '/pressure-washing';
export const PW_SCOUT_WELCOME_PATH = '/pressure-washing/welcome';
export const PW_SCOUT_START_PATH = '/pressure-washing/start';
export const PW_SCOUT_CLAIM_PATH = '/api/pw-scout/claim';
export const PW_SCOUT_WHITE_LABEL_PATH = '/pressure-washing/white-label';
export const PW_SCOUT_BUY_PATH = '/buy/pressure-washing';

export type LaunchPhase = 'dec-jan' | 'jan' | 'standard';

/** Calendar date (YYYY-MM-DD) in America/Chicago. */
export function chicagoDate(now: Date): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Chicago', year: 'numeric', month: '2-digit', day: '2-digit' }).format(now);
}

export function launchPhase(now: Date = new Date()): LaunchPhase {
  const day = chicagoDate(now);
  if (day < '2027-01-01') return 'dec-jan';
  if (day < '2027-02-01') return 'jan';
  return 'standard';
}

export function launchTerms(phase: LaunchPhase) {
  if (phase === 'dec-jan') {
    return {
      big: '$89',
      period: 'December 2026 + January 2027',
      cta: 'Start for $89/month',
      headline: '$89/month for December 2026 and January 2027',
      then: 'then $209/month starting with your February 2027 bill',
      checkoutText:
        'Launch rate: your first two monthly bills (December 2026 and January 2027) are $89 each, a $120 discount on the $209 plan. Every bill after that is $209/month, starting in February 2027. Billed monthly, cancel anytime. Coverage varies by county; we confirm yours during onboarding.',
    };
  }
  if (phase === 'jan') {
    return {
      big: '$89',
      period: 'Your January 2027 bill',
      cta: 'Start for $89 in January',
      headline: '$89 for your January 2027 bill',
      then: 'then $209/month starting in February 2027',
      checkoutText:
        'Launch rate: your January 2027 bill is $89, a $120 discount on the $209 plan. Every bill after that is $209/month, starting in February 2027. Billed monthly, cancel anytime. Coverage varies by county; we confirm yours during onboarding.',
    };
  }
  return {
    big: '$209',
    period: 'Billed monthly',
    cta: 'Start for $209/month',
    headline: '$209/month',
    then: 'billed monthly',
    checkoutText: 'Street Scout + Aerial Leads: $209/month, billed monthly. Cancel anytime. Coverage varies by county; we confirm yours during onboarding.',
  };
}

function readCouponId(value: string | undefined) {
  const id = value?.trim() ?? '';
  return /^[A-Za-z0-9_-]{4,64}$/.test(id) ? id : '';
}

export function pwScoutConfig(env: NodeJS.ProcessEnv = process.env) {
  return {
    priceId: readStripePriceId(env.STRIPE_PW_SCOUT_PRICE_ID),
    couponDecJan: readCouponId(env.STRIPE_PW_SCOUT_COUPON_DEC_JAN),
    couponJan: readCouponId(env.STRIPE_PW_SCOUT_COUPON_JAN),
  };
}

export function couponForPhase(phase: LaunchPhase, config: ReturnType<typeof pwScoutConfig>) {
  if (phase === 'dec-jan') return config.couponDecJan;
  if (phase === 'jan') return config.couponJan;
  return '';
}

export function buildPwScoutCheckoutParams(input: { origin: string; priceId: string; couponId: string; phase: LaunchPhase; source?: string }) {
  if (!input.priceId) throw new Error('STRIPE_PW_SCOUT_PRICE_ID is not set');
  const params = new URLSearchParams();
  params.set('mode', 'subscription');
  params.set('success_url', input.origin + PW_SCOUT_CLAIM_PATH + '?session_id={CHECKOUT_SESSION_ID}');
  params.set('cancel_url', input.origin + PW_SCOUT_PATH + '?checkout=cancelled#pricing');
  params.set('billing_address_collection', 'auto');
  params.set('payment_method_collection', 'always');
  params.set('branding_settings[display_name]', 'Front Porch Growth');
  params.set('line_items[0][price]', input.priceId);
  params.set('line_items[0][quantity]', '1');
  if (input.couponId) params.set('discounts[0][coupon]', input.couponId);
  else params.set('allow_promotion_codes', 'true');
  params.set('custom_text[submit][message]', launchTerms(input.phase).checkoutText);
  const meta: Record<string, string> = {
    product: PW_SCOUT_PRODUCT,
    site: 'frontporchgrowth',
    trade: 'pressure-washing',
    launch_phase: input.phase,
    source: (input.source || 'direct').slice(0, 60),
  };
  for (const [key, value] of Object.entries(meta)) {
    params.set('metadata[' + key + ']', value);
    params.set('subscription_data[metadata][' + key + ']', value);
  }
  return params;
}

export function safeSource(value: string | null | undefined) {
  const v = String(value || '').toLowerCase();
  return /^[a-z0-9_-]{1,40}$/.test(v) ? v : 'direct';
}

/** The part of a Checkout Session the welcome page and sign-up need. */
export type PaidSession = { email: string; customerId: string; subscriptionId: string; sessionId: string; subscriptionMetadata: Record<string, string> };

type SessionJson = {
  id?: string;
  status?: string;
  payment_status?: string;
  mode?: string;
  metadata?: Record<string, string> | null;
  customer?: string | { id?: string } | null;
  subscription?: string | { id?: string; metadata?: Record<string, string> | null } | null;
  customer_details?: { email?: string | null } | null;
  customer_email?: string | null;
};

export function isCheckoutSessionId(value: string | null | undefined): value is string {
  return Boolean(value && /^cs_(live|test)_[A-Za-z0-9]{10,200}$/.test(value));
}

/** Pure check on a retrieved session: complete, paid (or nothing due), and for this product. */
export function paidPwScoutSession(session: SessionJson | null | undefined): PaidSession | null {
  if (!session || session.mode !== 'subscription' || session.status !== 'complete') return null;
  if (session.payment_status !== 'paid' && session.payment_status !== 'no_payment_required') return null;
  if (session.metadata?.product !== PW_SCOUT_PRODUCT) return null;
  const email = String(session.customer_details?.email || session.customer_email || '').trim().toLowerCase();
  if (!email) return null;
  const id = (v: SessionJson['customer']) => (typeof v === 'string' ? v : v?.id || '');
  const subscriptionMetadata = (typeof session.subscription === 'object' && session.subscription?.metadata) || {};
  return { email, customerId: id(session.customer), subscriptionId: id(session.subscription), sessionId: String(session.id || ''), subscriptionMetadata };
}

export type SessionLookup = { ok: true; session: PaidSession } | { ok: false; reason: 'invalid' | 'not-configured' | 'not-paid' | 'error' };

export async function lookupPwScoutSession(sessionId: string | null | undefined, deps: { secret?: string; fetchImpl?: typeof fetch; apiVersion?: string } = {}): Promise<SessionLookup> {
  if (!isCheckoutSessionId(sessionId)) return { ok: false, reason: 'invalid' };
  const secret = deps.secret ?? process.env.STRIPE_SECRET_KEY;
  if (!secret) return { ok: false, reason: 'not-configured' };
  const doFetch = deps.fetchImpl ?? fetch;
  try {
    const response = await doFetch('https://api.stripe.com/v1/checkout/sessions/' + encodeURIComponent(sessionId) + '?expand[]=subscription', {
      headers: { Authorization: 'Bearer ' + secret, ...(deps.apiVersion ? { 'Stripe-Version': deps.apiVersion } : {}) },
      cache: 'no-store',
    });
    if (!response.ok) return { ok: false, reason: response.status === 404 ? 'invalid' : 'error' };
    const paid = paidPwScoutSession((await response.json()) as SessionJson);
    return paid ? { ok: true, session: paid } : { ok: false, reason: 'not-paid' };
  } catch {
    return { ok: false, reason: 'error' };
  }
}

/** Counties where Aerial Leads has imagery and parcel sources connected today. */
export const PW_SCOUT_LIVE_COUNTIES = [{ id: 'cullman-al', name: 'Cullman County, AL', state: 'AL' }] as const;

function countyKey(value: string) {
  return value.toLowerCase().split(',')[0].replace(/\bcounty\b/g, '').replace(/[^a-z]/g, '');
}

export function isLiveCounty(county: string, state: string) {
  const c = countyKey(county);
  const s = state.trim().toUpperCase();
  return Boolean(c) && PW_SCOUT_LIVE_COUNTIES.some((x) => x.state === s && countyKey(x.name) === c);
}

export function satelliteMapUrl(area: string) {
  return 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(area);
}
