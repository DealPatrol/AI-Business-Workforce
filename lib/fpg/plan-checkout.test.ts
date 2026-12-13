import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { FPG_PLANS } from '@/lib/fpg/site';
import {
  buildFpgPlanCheckoutParams,
  fpgPlanPriceId,
  fpgPlanThanksMessage,
  FPG_PLAN_CHECKOUT,
  FPG_PLAN_KEYS,
  isFpgPlanKey,
  priceMatchesPlan,
} from '@/lib/fpg/plan-checkout';

const env = {
  STRIPE_FPG_REVIEWS_PRICE_ID: 'price_reviews',
  STRIPE_FPG_PROFILE_PRICE_ID: 'price_profile',
  STRIPE_FPG_COMPLETE_PRICE_ID: 'price_complete',
} as unknown as NodeJS.ProcessEnv;

describe('Front Porch Growth plan checkout', () => {
  it('homepage plan buttons use /buy/fpg/<plan> at $79, $99 and $149', () => {
    assert.deepEqual(FPG_PLANS.map((p) => [p.key, p.price, p.href]), [
      ['reviews', '$79', '/buy/fpg/reviews'],
      ['profile', '$99', '/buy/fpg/profile'],
      ['complete', '$149', '/buy/fpg/complete'],
    ]);
    for (const p of FPG_PLANS) assert.equal(FPG_PLAN_CHECKOUT[p.key as keyof typeof FPG_PLAN_CHECKOUT].monthlyCents, Number(p.price.slice(1)) * 100);
  });

  it('reads price ids from env and ignores malformed ones', () => {
    assert.equal(fpgPlanPriceId('profile', env), 'price_profile');
    assert.equal(fpgPlanPriceId('profile', { STRIPE_FPG_PROFILE_PRICE_ID: 'nope' } as unknown as NodeJS.ProcessEnv), '');
    assert.equal(fpgPlanPriceId('complete', {} as NodeJS.ProcessEnv), '');
  });

  it('builds a one-line subscription checkout tagged product=fpg_plan', () => {
    for (const key of FPG_PLAN_KEYS) {
      const p = buildFpgPlanCheckoutParams({ origin: 'https://frontporchgrowth.com', planKey: key, priceId: fpgPlanPriceId(key, env) });
      assert.equal(p.get('mode'), 'subscription');
      assert.equal(p.get('line_items[0][price]'), `price_${key}`);
      assert.equal(p.get('line_items[1][price]'), null);
      assert.equal(p.get('metadata[product]'), 'fpg_plan');
      assert.equal(p.get('subscription_data[metadata][plan]'), key);
      assert.match(p.get('success_url') || '', /^https:\/\/frontporchgrowth\.com\/pricing\?fpg_plan_paid=/);
      assert.equal(p.get('cancel_url'), 'https://frontporchgrowth.com/#plans');
    }
    assert.throws(() => buildFpgPlanCheckoutParams({ origin: 'x', planKey: 'reviews', priceId: '' }));
  });

  it('only accepts an active USD monthly price at the exact amount', () => {
    const good = { active: true, currency: 'usd', type: 'recurring', unit_amount: 7900, recurring: { interval: 'month', interval_count: 1 } };
    assert.equal(priceMatchesPlan('reviews', good), true);
    assert.equal(priceMatchesPlan('profile', good), false);
    assert.equal(priceMatchesPlan('reviews', { ...good, active: false }), false);
    assert.equal(priceMatchesPlan('reviews', { ...good, recurring: { interval: 'year', interval_count: 1 } }), false);
    assert.equal(priceMatchesPlan('reviews', { ...good, currency: 'eur' }), false);
    assert.equal(priceMatchesPlan('reviews', null), false);
  });

  it('thank-you copy exists only for known plans and makes no text-back claim', () => {
    assert.equal(fpgPlanThanksMessage('nope'), null);
    assert.equal(isFpgPlanKey('complete'), true);
    for (const key of FPG_PLAN_KEYS) assert.doesNotMatch(fpgPlanThanksMessage(key) ?? '', /text-back|missed-call/i);
    assert.match(fpgPlanThanksMessage('complete') ?? '', /Front Porch Complete/);
  });
});
