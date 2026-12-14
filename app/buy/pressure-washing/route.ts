import { NextRequest, NextResponse } from 'next/server';
import { isKnownCrawlerUserAgent } from '@/lib/checkout-guard';
import { createStripeCheckoutSession } from '@/lib/stripe-checkout';
import { buildPwScoutCheckoutParams, couponForPhase, launchPhase, pwScoutConfig, PW_SCOUT_PATH, safeSource } from '@/lib/pw-scout/offer';

export const dynamic = 'force-dynamic';

/** "Start" buttons on /pressure-washing open a live Stripe Checkout for Street Scout + Aerial Leads. */
export async function GET(req: NextRequest) {
  const landing = new URL(PW_SCOUT_PATH, req.url);
  if (isKnownCrawlerUserAgent(req.headers.get('user-agent'))) return NextResponse.redirect(landing, 307);
  const secret = process.env.STRIPE_SECRET_KEY;
  const config = pwScoutConfig();
  const phase = launchPhase();
  const couponId = couponForPhase(phase, config);
  let target: string | null = null;
  if (secret && config.priceId && (phase === 'standard' || couponId)) {
    try {
      const params = buildPwScoutCheckoutParams({ origin: req.nextUrl.origin, priceId: config.priceId, couponId, phase, source: safeSource(req.nextUrl.searchParams.get('src')) });
      const result = await createStripeCheckoutSession(secret, params);
      if ('url' in result && result.url) target = result.url;
      else console.error('Pressure washing checkout error', 'error' in result ? result.error : 'no url');
    } catch (error) {
      console.error('Pressure washing checkout failed', error);
    }
  }
  if (!target) {
    landing.searchParams.set('checkout', 'unavailable');
    landing.hash = 'coverage';
  }
  const response = NextResponse.redirect(target || landing, target ? 303 : 307);
  response.headers.set('Cache-Control', 'no-store');
  response.headers.set('X-Robots-Tag', 'noindex');
  return response;
}
