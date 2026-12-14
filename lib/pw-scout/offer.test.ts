import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  buildPwScoutCheckoutParams,
  couponForPhase,
  isLiveCounty,
  launchPhase,
  lookupPwScoutSession,
  paidPwScoutSession,
} from '@/lib/pw-scout/offer';

describe('pw scout launch pricing', () => {
  it('picks the phase by the Chicago calendar date', () => {
    assert.equal(launchPhase(new Date('2026-12-14T08:00:00Z')), 'dec-jan');
    assert.equal(launchPhase(new Date('2027-01-01T05:59:00Z')), 'dec-jan'); // Dec 31, 11:59 PM CT
    assert.equal(launchPhase(new Date('2027-01-01T06:00:00Z')), 'jan');
    assert.equal(launchPhase(new Date('2027-02-01T05:59:00Z')), 'jan');
    assert.equal(launchPhase(new Date('2027-02-01T06:00:00Z')), 'standard');
  });
  it('maps phases to coupons', () => {
    const cfg = { priceId: 'price_x', couponDecJan: 'two', couponJan: 'one' };
    assert.equal(couponForPhase('dec-jan', cfg), 'two');
    assert.equal(couponForPhase('jan', cfg), 'one');
    assert.equal(couponForPhase('standard', cfg), '');
  });
  it('builds subscription checkout with the coupon, URLs and terms', () => {
    const p = buildPwScoutCheckoutParams({ origin: 'https://frontporchgrowth.com', priceId: 'price_abc', couponId: 'two', phase: 'dec-jan', source: 'fb' });
    assert.equal(p.get('mode'), 'subscription');
    assert.equal(p.get('discounts[0][coupon]'), 'two');
    assert.equal(p.get('allow_promotion_codes'), null);
    assert.equal(p.get('success_url'), 'https://frontporchgrowth.com/api/pw-scout/claim?session_id={CHECKOUT_SESSION_ID}');
    assert.equal(p.get('cancel_url'), 'https://frontporchgrowth.com/pressure-washing?checkout=cancelled#pricing');
    assert.match(p.get('custom_text[submit][message]') || '', /\$89 each.*\$209\/month, starting in February 2027/);
    assert.equal(p.get('metadata[product]'), 'pw_scout');
    assert.equal(p.get('subscription_data[metadata][source]'), 'fb');
  });
});

describe('pw scout claim token', () => {
  it('matches only the stored hash', async () => {
    const { claimMatches, decodeClaimCookie, encodeClaimCookie, hashClaimToken, newClaimToken } = await import('@/lib/pw-scout/claim');
    const tok = newClaimToken();
    assert.equal(claimMatches(tok, hashClaimToken(tok)), true);
    assert.equal(claimMatches('other', hashClaimToken(tok)), false);
    assert.equal(claimMatches(tok, undefined), false);
    assert.deepEqual(decodeClaimCookie(encodeClaimCookie('cs_live_abc', tok)), { sessionId: 'cs_live_abc', token: tok });
  });
});

describe('pw scout session check', () => {
  const good = { id: 'cs_live_abcdefghijkl', mode: 'subscription', status: 'complete', payment_status: 'paid', metadata: { product: 'pw_scout' }, customer: 'cus_1', subscription: 'sub_1', customer_details: { email: 'Owner@Example.com ' } };
  it('accepts a complete, paid session for this product', () => {
    assert.deepEqual(paidPwScoutSession(good), { email: 'owner@example.com', customerId: 'cus_1', subscriptionId: 'sub_1', sessionId: 'cs_live_abcdefghijkl', subscriptionMetadata: {} });
  });
  it('rejects open, unpaid or other-product sessions', () => {
    assert.equal(paidPwScoutSession({ ...good, status: 'open' }), null);
    assert.equal(paidPwScoutSession({ ...good, payment_status: 'unpaid' }), null);
    assert.equal(paidPwScoutSession({ ...good, metadata: { product: 'ava' } }), null);
  });
  it('looks the session up through Stripe', async () => {
    const fetchImpl = (async () => new Response(JSON.stringify(good), { status: 200 })) as unknown as typeof fetch;
    const r = await lookupPwScoutSession('cs_live_abcdefghijkl', { secret: 'sk_x', fetchImpl });
    assert.equal(r.ok, true);
    assert.deepEqual(await lookupPwScoutSession('nope', { secret: 'sk_x', fetchImpl }), { ok: false, reason: 'invalid' });
  });
  it('knows live counties', () => {
    assert.equal(isLiveCounty('Cullman', 'al'), true);
    assert.equal(isLiveCounty('Cullman County', 'AL'), true);
    assert.equal(isLiveCounty('Cullman County, AL', 'AL'), true);
    assert.equal(isLiveCounty('cullman county', 'al'), true);
    assert.equal(isLiveCounty('Jefferson', 'AL'), false);
    assert.equal(isLiveCounty('', 'AL'), false);
  });
});
