import { NextRequest, NextResponse } from 'next/server';
import { isKnownCrawlerUserAgent } from '@/lib/checkout-guard';
import { FPG_LOCAL_ORIGIN } from '@/lib/fpg/site';
import { isFpgPlanKey, startFpgPlanCheckout } from '@/lib/fpg/plan-checkout';

export const dynamic = 'force-dynamic';

/**
 * Homepage plan buttons: /buy/fpg/reviews, /buy/fpg/profile, /buy/fpg/complete.
 * Opens a live Stripe Checkout session on this site. If the plan's price env var is not set (or does not
 * match the plan), it falls back to the legacy Front Porch Growth Local signup page instead of failing.
 */
export async function GET(req: NextRequest, { params }: { params: Promise<{ plan: string }> }) {
  const { plan } = await params;
  const planKey = String(plan || '').toLowerCase();
  if (!isFpgPlanKey(planKey)) return NextResponse.redirect(new URL('/#plans', req.url), 307);
  if (isKnownCrawlerUserAgent(req.headers.get('user-agent'))) {
    return NextResponse.redirect(new URL('/#plans', req.url), 307);
  }
  const result = await startFpgPlanCheckout({ origin: req.nextUrl.origin, planKey });
  const target = 'url' in result && result.url ? result.url : null;
  const response = target
    ? NextResponse.redirect(target, 303)
    : NextResponse.redirect(`${FPG_LOCAL_ORIGIN}/signup?plan=${planKey}`, 307);
  response.headers.set('Cache-Control', 'no-store');
  response.headers.set('X-Robots-Tag', 'noindex');
  return response;
}
