import { createHash, randomBytes, timingSafeEqual } from 'node:crypto';
import { STRIPE_API_VERSION } from '@/lib/stripe-checkout';

/**
 * One-time claim for the account behind a paid checkout.
 * Stripe sends the buyer to /api/pw-scout/claim?session_id=..., which stores a hash of a random
 * token on the subscription (metadata.pw_claim_hash) the first time only, and puts the token in an
 * httpOnly cookie. Sign-up needs that cookie, so a leaked session id cannot set the password.
 * After the account exists, metadata.pw_account_user is set and the claim is closed.
 */
export const PW_CLAIM_COOKIE = 'pw_claim';
export const PW_CLAIM_MAX_AGE = 60 * 60 * 48;

export function newClaimToken() {
  return randomBytes(24).toString('base64url');
}

export function hashClaimToken(token: string) {
  return createHash('sha256').update(token).digest('hex');
}

export function claimMatches(token: string | undefined, storedHash: string | undefined) {
  if (!token || !storedHash || !/^[a-f0-9]{64}$/.test(storedHash)) return false;
  const a = Buffer.from(hashClaimToken(token), 'hex');
  const b = Buffer.from(storedHash, 'hex');
  return a.length === b.length && timingSafeEqual(a, b);
}

export function encodeClaimCookie(sessionId: string, token: string) {
  return sessionId + '.' + token;
}

export function decodeClaimCookie(value: string | undefined) {
  const v = String(value || '');
  const i = v.lastIndexOf('.');
  if (i < 1) return null;
  return { sessionId: v.slice(0, i), token: v.slice(i + 1) };
}

export async function setSubscriptionMetadata(subscriptionId: string, metadata: Record<string, string>, secret = process.env.STRIPE_SECRET_KEY) {
  if (!secret || !/^sub_[A-Za-z0-9]+$/.test(subscriptionId)) return false;
  const body = new URLSearchParams();
  for (const [k, v] of Object.entries(metadata)) body.set('metadata[' + k + ']', v);
  const res = await fetch('https://api.stripe.com/v1/subscriptions/' + subscriptionId, {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + secret, 'Content-Type': 'application/x-www-form-urlencoded', 'Stripe-Version': STRIPE_API_VERSION },
    body: body.toString(),
    cache: 'no-store',
  });
  return res.ok;
}
