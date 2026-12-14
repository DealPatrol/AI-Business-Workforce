import { cookies } from 'next/headers';
import { claimMatches, decodeClaimCookie, PW_CLAIM_COOKIE } from '@/lib/pw-scout/claim';
import { lookupPwScoutSession, type PaidSession } from '@/lib/pw-scout/offer';
import { STRIPE_API_VERSION } from '@/lib/stripe-checkout';

export type ClaimState = { ok: true; session: PaidSession } | { ok: false; reason: 'none' | 'claimed' | 'invalid' | 'not-paid' | 'error' };

/** Reads the httpOnly claim cookie and checks it against the paid session and its one-time hash. */
export async function currentClaim(): Promise<ClaimState> {
  const store = await cookies();
  const parsed = decodeClaimCookie(store.get(PW_CLAIM_COOKIE)?.value);
  if (!parsed) return { ok: false, reason: 'none' };
  const lookup = await lookupPwScoutSession(parsed.sessionId, { apiVersion: STRIPE_API_VERSION });
  if (!lookup.ok) return { ok: false, reason: lookup.reason === 'not-paid' ? 'not-paid' : lookup.reason === 'invalid' ? 'invalid' : 'error' };
  const meta = lookup.session.subscriptionMetadata;
  if (meta.pw_account_user) return { ok: false, reason: 'claimed' };
  if (!claimMatches(parsed.token, meta.pw_claim_hash)) return { ok: false, reason: 'invalid' };
  return { ok: true, session: lookup.session };
}
