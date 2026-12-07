import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';
import { AVA_PLAN_KEYS, AVA_PLANS, AVA_PUBLIC_PLAN_KEYS, isAvaPlanKey } from '@/lib/ava/pricing';
import { avaPlanForPriceId } from '@/lib/ava/plan-checkout';
import { buildAvaCheckoutParams } from '@/lib/stripe-checkout';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');

describe('monthly plans', () => {
  it('publishes Core and Elite (fullshop key), with no setup fee, and keeps the old ladder grandfathered', () => {
    assert.deepEqual(AVA_PUBLIC_PLAN_KEYS, ['core', 'fullshop']);
    assert.equal(AVA_PLANS.fullshop.label, 'Elite');
    assert.equal(AVA_PLANS.core.setupCents, null);
    assert.equal(AVA_PLANS.fullshop.setupCents, null);
    assert.equal(AVA_PLANS.textback.status, 'waitlist');
    assert.deepEqual(AVA_PLAN_KEYS, ['textback', 'core', 'fullshop', 'overflow', 'starter', 'growth', 'pro', 'elite']);
    assert.deepEqual(
      AVA_PUBLIC_PLAN_KEYS.map((k) => [AVA_PLANS[k].monthlyCents, AVA_PLANS[k].minutes, AVA_PLANS[k].setupCents]),
      [
        [39700, 300, null],
        [78900, 1000, null],
      ],
    );
    for (const key of ['overflow', 'starter', 'growth', 'pro', 'elite'] as const) {
      assert.equal(AVA_PLANS[key].status, 'grandfathered');
      assert.equal(AVA_PLANS[key].purchasable, true);
    }
  });

  it('keeps Text-Back off checkout until carrier verification, with no AI voice and no setup', () => {
    assert.equal(AVA_PLANS.textback.purchasable, false);
    assert.equal(AVA_PLANS.textback.voice, false);
    assert.equal(AVA_PLANS.textback.setupCents, null);
    assert.equal(AVA_PLANS.textback.overageCentsPerMinute, null);
  });

  it('bills Core and Elite overage after the included minutes', () => {
    assert.equal(AVA_PLANS.core.overageCentsPerMinute, 35);
    assert.equal(AVA_PLANS.core.overageLabel, '$0.35/min after 300');
    assert.equal(AVA_PLANS.fullshop.overageCentsPerMinute, 25);
    assert.equal(AVA_PLANS.fullshop.overageLabel, '$0.25/min after 1,000');
    assert.equal(AVA_PLANS.overflow.overageCentsPerMinute, 100);
  });

  it('gives only grandfathered Starter a $1 first month', () => {
    assert.equal(AVA_PLANS.starter.firstMonthCents, 100);
    for (const key of AVA_PUBLIC_PLAN_KEYS) assert.equal(AVA_PLANS[key].firstMonthCents, null);
  });

  it('features Core', () => {
    const featured = AVA_PUBLIC_PLAN_KEYS.filter((k) => AVA_PLANS[k].featured);
    assert.deepEqual(featured, ['core']);
  });

  it('per-minute labels match the math on plans that include minutes', () => {
    for (const key of AVA_PLAN_KEYS) {
      const plan = AVA_PLANS[key];
      if (plan.minutes === 0) continue;
      assert.equal(plan.perMinuteLabel, `$${(plan.monthlyCents / plan.minutes / 100).toFixed(2)}/min`);
    }
  });

  it('still recognizes grandfathered keys and rejects retired pilot and store keys', () => {
    assert.equal(isAvaPlanKey('pilot'), false);
    assert.equal(isAvaPlanKey('store'), false);
    assert.equal(isAvaPlanKey('elite'), true);
    assert.equal(isAvaPlanKey('textback'), true);
    assert.equal(isAvaPlanKey('fullshop'), true);
  });

  it('maps new and grandfathered price ids without treating setup prices as the plan', () => {
    const env = {
      STRIPE_AVA_TEXTBACK_PRICE_ID: 'price_textback',
      STRIPE_AVA_CORE_PRICE_ID: 'price_core',
      STRIPE_AVA_CORE_SETUP_PRICE_ID: 'price_core_setup',
      STRIPE_AVA_FULLSHOP_PRICE_ID: 'price_fullshop',
      STRIPE_AVA_STARTER_PRICE_ID: 'price_starter',
    } as unknown as NodeJS.ProcessEnv;
    assert.equal(avaPlanForPriceId('price_core', env), 'core');
    assert.equal(avaPlanForPriceId('price_textback', env), 'textback');
    assert.equal(avaPlanForPriceId('price_fullshop', env), 'fullshop');
    assert.equal(avaPlanForPriceId('price_starter', env), 'starter');
    assert.equal(avaPlanForPriceId('price_core_setup', env), null);
  });
});

describe('plan checkout', () => {
  const origin = 'https://executivereceptionist.com';

  it('Starter applies the first-month coupon and does not also allow a promo code', () => {
    const p = buildAvaCheckoutParams({ origin, planKey: 'starter', priceId: 'price_starter', firstMonthCouponId: 'coupon1' });
    assert.equal(p.get('mode'), 'subscription');
    assert.equal(p.get('line_items[0][price]'), 'price_starter');
    assert.equal(p.get('discounts[0][coupon]'), 'coupon1');
    assert.equal(p.get('allow_promotion_codes'), null);
    assert.equal(p.get('subscription_data[trial_period_days]'), null);
    assert.equal(p.get('branding_settings[display_name]'), 'Executive Receptionist');
    assert.equal(p.get('metadata[plan]'), 'starter');
    assert.equal(p.get('subscription_data[metadata][included_minutes]'), '100');
    assert.match(p.get('success_url') || '', /onboarding\/ava\?session_id=\{CHECKOUT_SESSION_ID\}&plan=starter/);
  });

  it('refuses Starter without its coupon so nobody is charged $79 by mistake', () => {
    assert.throws(() => buildAvaCheckoutParams({ origin, planKey: 'starter', priceId: 'price_starter' }));
  });

  it('Core has no setup line, allows promo codes, and never adds overage as a line item', () => {
    const p = buildAvaCheckoutParams({
      origin,
      planKey: 'core',
      priceId: 'price_core',
      setupPriceId: 'price_setup',
      overagePriceId: 'price_overage',
      firstMonthCouponId: 'coupon1',
    });
    assert.equal(p.get('line_items[0][price]'), 'price_core');
    assert.equal(p.get('line_items[0][quantity]'), '1');
    assert.equal(p.get('line_items[1][price]'), null);
    assert.equal(p.get('allow_promotion_codes'), 'true');
    assert.equal(p.get('discounts[0][coupon]'), null);
    assert.equal(p.get('metadata[plan]'), 'core');
    assert.equal(p.get('metadata[included_minutes]'), '300');
    assert.equal(p.get('metadata[setup_cents]'), null);
    assert.equal(p.get('subscription_data[metadata][overage_cents]'), '35');
    assert.doesNotMatch(p.get('custom_text[submit][message]') || '', /\$497/);
    assert.doesNotMatch(p.get('custom_text[submit][message]') || '', /FOUNDING/);
    assert.doesNotMatch(p.get('custom_text[submit][message]') || '', /setup fee/);
    assert.match(p.get('custom_text[submit][message]') || '', /\$0\.35\/min after 300/);
  });

  it('builds Core checkout without a setup price id', () => {
    const p = buildAvaCheckoutParams({ origin, planKey: 'core', priceId: 'price_core' });
    assert.equal(p.get('line_items[0][price]'), 'price_core');
    assert.equal(p.get('line_items[1][price]'), null);
  });

  it('Elite (fullshop) has no setup line and keeps overage metadata', () => {
    const p = buildAvaCheckoutParams({
      origin,
      planKey: 'fullshop',
      priceId: 'price_full',
      setupPriceId: 'price_setup',
      overagePriceId: 'price_overage',
    });
    assert.equal(p.get('line_items[1][price]'), null);
    assert.equal(p.get('metadata[setup_cents]'), null);
    assert.equal(p.get('metadata[included_minutes]'), '1000');
    assert.equal(p.get('subscription_data[metadata][overage_cents]'), '25');
    assert.equal(p.get('allow_promotion_codes'), 'true');
    assert.doesNotMatch(p.get('custom_text[submit][message]') || '', /FOUNDING/);
  });

  it('Text-Back has no setup line and allows a promo code', () => {
    const p = buildAvaCheckoutParams({ origin, planKey: 'textback', priceId: 'price_text', overagePriceId: 'price_overage' });
    assert.equal(p.get('line_items[0][price]'), 'price_text');
    assert.equal(p.get('line_items[1][price]'), null);
    assert.equal(p.get('allow_promotion_codes'), 'true');
    assert.equal(p.get('metadata[included_minutes]'), '0');
    assert.equal(p.get('metadata[setup_cents]'), null);
    assert.match(p.get('custom_text[submit][message]') || '', /No AI voice/);
  });

  it('Overflow discloses $1/min after 60 and does not add an overage line item', () => {
    const p = buildAvaCheckoutParams({ origin, planKey: 'overflow', priceId: 'price_overflow', overagePriceId: 'price_meter', firstMonthCouponId: 'coupon1' });
    assert.equal(p.get('discounts[0][coupon]'), null);
    assert.equal(p.get('allow_promotion_codes'), 'true');
    assert.equal(p.get('line_items[0][price]'), 'price_overflow');
    assert.equal(p.get('line_items[1][price]'), null);
    assert.equal(p.get('metadata[included_minutes]'), '60');
    assert.equal(p.get('subscription_data[metadata][overage_cents]'), '100');
    assert.match(p.get('custom_text[submit][message]') || '', /\$1\/min after 60/);
  });

  for (const planKey of ['growth', 'pro', 'elite'] as const) {
    it(`${planKey} charges full price: never a coupon, even if one is passed`, () => {
      const p = buildAvaCheckoutParams({ origin, planKey, priceId: `price_${planKey}`, firstMonthCouponId: 'coupon1' });
      assert.equal(p.get('discounts[0][coupon]'), null);
      assert.equal(p.get('allow_promotion_codes'), 'true');
      assert.equal(p.get('line_items[0][price]'), `price_${planKey}`);
      assert.equal(p.get('line_items[1][price]'), null);
      assert.equal(p.get('metadata[plan]'), planKey);
      assert.equal(p.get('metadata[included_minutes]'), String(AVA_PLANS[planKey].minutes));
    });
  }

  it('refuses to build without a price id', () => {
    assert.throws(() => buildAvaCheckoutParams({ origin, planKey: 'pro' }));
  });
});

describe('public copy', () => {
  it('main pages no longer show the retired free-pilot offer', () => {
    const files = [
      'app/page.tsx', 'app/start/page.tsx', 'app/hvac/page.tsx', 'app/pricing/page.tsx', 'app/ava/page.tsx',
      'app/terms/page.tsx', 'components/ava/OfferPricingLayout.tsx', 'components/receptionist/ReceptionistLanding.tsx',
      'lib/ava/trade-pages.ts', 'lib/seo/pages.ts', 'lib/ava/home-faq.ts', 'lib/seo/llms-txt.ts', 'app/start/opengraph-image.tsx',
    ];
    for (const rel of files) {
      const source = readFileSync(path.join(root, rel), 'utf8');
      for (const re of [/14-day pilot/i, /per booked job/i, /first booked job/i, /\$119/, /FOUNDING/, /Full Shop/, /\$497 one-time setup/, /\$997 setup/, /\+ \$497 setup/, /plus a \$497 setup/]) {
        assert.equal(re.test(source), false, `${rel} matches ${re}`);
      }
    }
  });
});

describe('public receptionist copy (SEO daily 2026-12-07)', () => {
  const files = [
    'lib/ava/trade-pages.ts',
    'app/blog/[slug]/page.tsx',
    'app/receptionist/missed-calls/page.tsx',
    'lib/blog/er-guides.ts',
    'lib/ava/er-home-content.ts',
  ];
  it('does not advertise retired Starter / Growth / Pro prices or unsourced call-loss stats', () => {
    for (const file of files) {
      const text = readFileSync(path.join(root, file), 'utf8');
      for (const banned of ['Starter is $1', 'Starter $1', 'then $79', 'Growth at $197', 'Bigger plans are $197', 'start Starter', '20-40% of calls']) {
        assert.ok(!text.includes(banned), `${file} still contains "${banned}"`);
      }
    }
  });
  it('redirects the duplicate /ai-receptionist-alabama page to the maintained Alabama guide', () => {
    const config = readFileSync(path.join(root, 'next.config.ts'), 'utf8');
    assert.match(config, /source: '\/ai-receptionist-alabama'/);
  });
});
