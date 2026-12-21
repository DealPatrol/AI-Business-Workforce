import { NextRequest, NextResponse } from 'next/server';
import { isKnownCrawlerUserAgent } from '@/lib/checkout-guard';
import { isRadarOffer, startRadarCheckout } from '@/lib/fpg/radar-checkout';

export const dynamic = 'force-dynamic';

/**
 * /buy/radar/report ($29 once) and /buy/radar/refresh ($29/mo).
 * Uses STRIPE_SECRET_KEY. Price IDs are optional: if unset, Checkout uses inline $29 price_data.
 * If Stripe is not configured, the visitor returns to /radar with checkout=unavailable.
 */
export async function GET(req: NextRequest, { params }: { params: Promise<{ offer: string }> }) {
  const { offer } = await params;
  const offerKey = String(offer || '').toLowerCase();
  if (!isRadarOffer(offerKey)) return NextResponse.redirect(new URL('/radar', req.url), 307);
  if (isKnownCrawlerUserAgent(req.headers.get('user-agent'))) {
    return NextResponse.redirect(new URL('/radar', req.url), 307);
  }
  const result = await startRadarCheckout({ origin: req.nextUrl.origin, offer: offerKey });
  const target = 'url' in result && result.url ? result.url : null;
  const response = target
    ? NextResponse.redirect(target, 303)
    : NextResponse.redirect(new URL('/radar?checkout=unavailable', req.url), 307);
  response.headers.set('Cache-Control', 'no-store');
  response.headers.set('X-Robots-Tag', 'noindex');
  return response;
}
