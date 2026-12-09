import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { POSTCARD_MIN_QUANTITY, POSTCARD_SIZES } from '@/lib/postcards/pricing';
import { checkoutMode, stripeTestKey } from './checkout';
import {
  CARD_COST_CENTS,
  CARD_PRICE_CENTS,
  CREW_TIERS,
  SERVICE_FEE_CENTS,
  allTierEconomics,
  dollars,
  percent,
  tierEconomics,
} from './pricing';
import { parseCrewSignup } from './signup';

describe('crew service pricing', () => {
  it('builds from the existing per-card price and its implied 3x-markup cost', () => {
    assert.equal(CARD_PRICE_CENTS, POSTCARD_SIZES['4x6'].unitCents);
    assert.equal(CARD_COST_CENTS, 118);
    assert.equal(CARD_PRICE_CENTS, CARD_COST_CENTS * 3);
  });

  it('prices each tier as service fee + cards x card price', () => {
    const [starter, crew, town] = allTierEconomics();
    assert.equal(starter.priceCents, 100 * 354 + SERVICE_FEE_CENTS); // $551
    assert.equal(crew.priceCents, 250 * 354 + SERVICE_FEE_CENTS); // $1,082
    assert.equal(town.priceCents, 500 * 354 + SERVICE_FEE_CENTS); // $1,967
    assert.equal(dollars(starter.priceCents), '$551');
    assert.equal(dollars(crew.priceCents), '$1,082');
    assert.equal(dollars(town.priceCents), '$1,967');
  });

  it('shows the margin math exactly', () => {
    const starter = tierEconomics(CREW_TIERS[0]);
    assert.equal(starter.mailCostCents, 11800);
    assert.equal(starter.processingCents, 1628); // 2.9% of $551 + $0.30
    assert.equal(starter.contributionCents, 55100 - 11800 - 1628);
    assert.equal(percent(starter.margin), '75.6%');
    const town = tierEconomics(CREW_TIERS[2]);
    assert.equal(percent(town.margin), '67.1%');
  });

  it('never sells below cost and never below the 100-card minimum', () => {
    for (const econ of allTierEconomics()) {
      assert.ok(econ.contributionCents > 0);
      assert.ok(econ.margin > 0.5);
      assert.ok(econ.cards >= POSTCARD_MIN_QUANTITY);
    }
  });

  it('computes break-even jobs at the $150 minimum as plain arithmetic', () => {
    const [s, c, t] = allTierEconomics();
    assert.equal(s.breakEvenJobsAtMinQuote, 4); // 551 / 150 = 3.67
    assert.equal(c.breakEvenJobsAtMinQuote, 8); // 1082 / 150 = 7.2
    assert.equal(t.breakEvenJobsAtMinQuote, 14); // 1967 / 150 = 13.1
  });

  it('formats money with one dollar sign', () => {
    assert.equal(dollars(35400), '$354');
    assert.equal(dollars(1628), '$16.28');
    assert.equal(dollars(100000), '$1,000');
  });
});

describe('crew signup validation', () => {
  const ok = { businessName: 'Sample Wash Co', contactName: 'Pat Sample', email: 'Pat@Example.com', phone: '(256) 555-0100', town: 'Cullman, AL', tier: 'crew' };

  it('normalizes a good signup', () => {
    const v = parseCrewSignup(ok);
    assert.equal(v.email, 'pat@example.com');
    assert.equal(v.tier, 'crew');
  });

  it('rejects missing or invalid fields and unknown tiers', () => {
    assert.throws(() => parseCrewSignup({ ...ok, businessName: '' }), /business name/);
    assert.throws(() => parseCrewSignup({ ...ok, email: 'nope' }), /email/);
    assert.throws(() => parseCrewSignup({ ...ok, phone: 'abc' }), /phone/);
    assert.throws(() => parseCrewSignup({ ...ok, tier: 'enterprise' }), /plan/);
    assert.throws(() => parseCrewSignup(null), /business name/);
  });
});

describe('crew checkout is test-mode only', () => {
  it('ignores live keys and the main Stripe key', () => {
    const saved = { test: process.env.CREW_SERVICE_STRIPE_TEST_KEY, live: process.env.STRIPE_SECRET_KEY };
    try {
      process.env.STRIPE_SECRET_KEY = 'sk_live_should_never_be_used';
      delete process.env.CREW_SERVICE_STRIPE_TEST_KEY;
      assert.equal(stripeTestKey(), null);
      assert.equal(checkoutMode(), 'request');
      process.env.CREW_SERVICE_STRIPE_TEST_KEY = 'sk_live_nope';
      assert.equal(stripeTestKey(), null);
      process.env.CREW_SERVICE_STRIPE_TEST_KEY = 'sk_test_abc123';
      assert.equal(stripeTestKey(), 'sk_test_abc123');
      assert.equal(checkoutMode(), 'stripe_test');
    } finally {
      if (saved.test === undefined) delete process.env.CREW_SERVICE_STRIPE_TEST_KEY;
      else process.env.CREW_SERVICE_STRIPE_TEST_KEY = saved.test;
      if (saved.live === undefined) delete process.env.STRIPE_SECRET_KEY;
      else process.env.STRIPE_SECRET_KEY = saved.live;
    }
  });
});
