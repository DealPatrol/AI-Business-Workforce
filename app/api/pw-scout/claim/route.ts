import { NextRequest, NextResponse } from 'next/server';
import { encodeClaimCookie, hashClaimToken, newClaimToken, PW_CLAIM_COOKIE, PW_CLAIM_MAX_AGE, setSubscriptionMetadata } from '@/lib/pw-scout/claim';
import { lookupPwScoutSession, PW_SCOUT_WELCOME_PATH } from '@/lib/pw-scout/offer';
import { STRIPE_API_VERSION } from '@/lib/stripe-checkout';

export const dynamic = 'force-dynamic';

/** Stripe success_url. Opens the one-time account claim, then shows the congrats page without the session id in the URL. */
export async function GET(req: NextRequest) {
  const welcome = new URL(PW_SCOUT_WELCOME_PATH, req.url);
  const lookup = await lookupPwScoutSession(req.nextUrl.searchParams.get('session_id'), { apiVersion: STRIPE_API_VERSION });
  if (!lookup.ok) {
    welcome.searchParams.set('status', lookup.reason === 'not-paid' ? 'not-paid' : 'invalid');
    return NextResponse.redirect(welcome, 303);
  }
  const { session } = lookup;
  const meta = session.subscriptionMetadata;
  if (meta.pw_account_user || meta.pw_claim_hash) {
    welcome.searchParams.set('status', meta.pw_account_user ? 'claimed' : 'opened');
    return NextResponse.redirect(welcome, 303);
  }
  const token = newClaimToken();
  const saved = await setSubscriptionMetadata(session.subscriptionId, { pw_claim_hash: hashClaimToken(token) }).catch(() => false);
  if (!saved) {
    welcome.searchParams.set('status', 'error');
    return NextResponse.redirect(welcome, 303);
  }
  const res = NextResponse.redirect(welcome, 303);
  res.cookies.set(PW_CLAIM_COOKIE, encodeClaimCookie(session.sessionId, token), { httpOnly: true, secure: true, sameSite: 'lax', path: '/', maxAge: PW_CLAIM_MAX_AGE });
  res.headers.set('Cache-Control', 'no-store');
  res.headers.set('Referrer-Policy', 'no-referrer');
  return res;
}
