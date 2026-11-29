import { NextRequest, NextResponse } from 'next/server';
import { isKnownCrawlerUserAgent } from '@/lib/checkout-guard';
import { AVA_PLANS, isAvaPlanKey } from '@/lib/ava/pricing';
import { startAvaPlanCheckout } from '@/lib/ava/plan-checkout';
import { trackBuyLinkCheckout } from '@/lib/analytics/buy-events';

export const dynamic = 'force-dynamic';

/**
 * Shareable buy links: /buy/core, /buy/fullshop, and grandfathered /buy/starter, /buy/growth,
 * /buy/pro, /buy/elite, /buy/overflow. Text-Back is not for sale and goes to the waitlist.
 */
export async function GET(req: NextRequest, { params }: { params: Promise<{ plan: string }> }) {
  const { plan } = await params;
  const planKey = String(plan || '').toLowerCase();
  if (!isAvaPlanKey(planKey)) return NextResponse.redirect(new URL('/pricing#plans', req.url), 307);
  if (!AVA_PLANS[planKey].purchasable) return NextResponse.redirect(new URL('/missed-call', req.url), 307);
  if (isKnownCrawlerUserAgent(req.headers.get('user-agent'))) {
    return NextResponse.redirect(new URL('/pricing#plans', req.url), 307);
  }
  const result = await startAvaPlanCheckout({ origin: req.nextUrl.origin, planKey });
  if ('error' in result) return NextResponse.redirect(new URL('/pricing?checkout=unavailable#plans', req.url), 307);
  // Shareable /buy/* links 303 to Stripe, so the browser pixel never runs here.
  // Fire Lead + InitiateCheckout through the Conversions API (no-ops if unset).
  await trackBuyLinkCheckout({
    origin: req.nextUrl.origin,
    planKey,
    userAgent: req.headers.get('user-agent'),
    forwardedFor: req.headers.get('x-forwarded-for'),
    fbp: req.cookies.get('_fbp')?.value,
    fbc: req.cookies.get('_fbc')?.value,
  });
  const response = NextResponse.redirect(result.url, 303);
  response.headers.set('Cache-Control', 'no-store');
  response.headers.set('X-Robots-Tag', 'noindex');
  return response;
}
