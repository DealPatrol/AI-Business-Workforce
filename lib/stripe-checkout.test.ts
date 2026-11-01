import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { AVA_PLAN_KEYS } from '@/lib/ava/pricing';
import { buildAvaCheckoutParams } from '@/lib/stripe-checkout';

describe('Executive Receptionist checkout session', () => {
  for (const planKey of AVA_PLAN_KEYS) {
    it(`${planKey}: 7-day trial that always collects a card`, () => {
      const params = buildAvaCheckoutParams({ origin: 'https://example.test', planKey, priceId: undefined, qualificationId: '', prefillToken: '' });
      assert.equal(params.get('mode'), 'subscription');
      assert.equal(params.get('subscription_data[trial_period_days]'), '7');
      assert.equal(params.get('payment_method_collection'), 'always');
      assert.equal(params.get('subscription_data[trial_settings][end_behavior][missing_payment_method]'), 'cancel');
    });
  }
});
