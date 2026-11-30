import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { robotsForHost, sitemapForHost } from '@/lib/seo/sitemaps';
import { SEO_DESCRIPTION_MAX, SEO_TITLE_MAX } from '@/lib/seo/pages';
import {
  AI_ANSWER_GUARANTEE_TEXT,
  CATCH_5_TEXT,
  CORE_PAYMENT_PRODUCT_NAME,
  CORE_PAYMENT_URL,
  ELITE_PAYMENT_PRODUCT_NAME,
  ELITE_PAYMENT_URL,
  paymentUrlForPlan,
  PROSPECT_DEMO_LINE,
  PROSPECT_PLANS,
  PROSPECT_SHOPS,
  prospectPageDescription,
  prospectPageTitle,
  prospectPath,
  prospectShopBySlug,
} from '@/lib/fpg/prospect-pages';

const FORBIDDEN = [
  'text-back',
  'text back',
  'calendar booking',
  'live transfer',
  'booked job',
  'booked-job',
  'revenue',
  'HIPAA',
  'hipaa',
  'testimonial',
  'stars',
  '5-star',
];

const ALL_COPY = [
  AI_ANSWER_GUARANTEE_TEXT,
  CATCH_5_TEXT,
  ...PROSPECT_PLANS.flatMap((plan) => [plan.name, plan.summary, plan.startLabel]),
  ...PROSPECT_SHOPS.flatMap((shop) => [
    shop.name,
    shop.town,
    prospectPageTitle(shop),
    prospectPageDescription(shop),
  ]),
].join('\n');

describe('prospect close pages', () => {
  it('seeds the eight call-list shops with only name and town', () => {
    assert.equal(PROSPECT_SHOPS.length, 8);
    assert.deepEqual(
      PROSPECT_SHOPS.map((shop) => ({ name: shop.name, town: shop.town })),
      [
        { name: 'Dye HVAC', town: 'Cullman, AL' },
        { name: 'Davis Heating & Cooling', town: 'Guntersville, AL' },
        { name: 'Early Services Inc.', town: 'Decatur, AL' },
        { name: 'Bama Air Systems Mechanical Contractors', town: 'Cullman, AL' },
        { name: 'Jackson Plumbing, Heating & Cooling', town: 'Decatur, AL' },
        { name: 'US HVAC Services', town: 'Madison / Huntsville, AL' },
        { name: 'Blake Brothers Service Corp.', town: 'Huntsville, AL' },
        { name: 'All Systems Go Heating & Cooling', town: 'Southside / Gadsden, AL' },
      ],
    );
    const slugs = PROSPECT_SHOPS.map((shop) => shop.slug);
    assert.equal(new Set(slugs).size, slugs.length);
    assert.equal(prospectShopBySlug('dye-hvac')?.name, 'Dye HVAC');
    assert.equal(prospectShopBySlug('missing'), undefined);
  });

  it('uses the locked AI Answer Guarantee wording verbatim', () => {
    assert.equal(
      AI_ANSWER_GUARANTEE_TEXT,
      "If your shop isn't named in the answer for at least 3 of 10 tracked local queries within 60 days, your next month is free. A query counts when at least two of these four — ChatGPT, Perplexity, Google AI Overviews, and Gemini — name your business in the answer. We lock the 10 queries with you at kickoff and score them on the same day each month. Paid ads and wrong-business matches don't count.",
    );
  });

  it('maps Start buttons to the live no-setup Stripe payment links', () => {
    assert.equal(CORE_PAYMENT_URL, 'https://buy.stripe.com/bJe28t3ZkbsF7y9dCA0Ba07');
    assert.equal(ELITE_PAYMENT_URL, 'https://buy.stripe.com/4gM00lcvQ1S54lX2XW0Ba08');
    assert.equal(CORE_PAYMENT_PRODUCT_NAME, 'Executive Receptionist - Pro');
    assert.equal(ELITE_PAYMENT_PRODUCT_NAME, 'Executive Receptionist - Elite');
    assert.equal(
      paymentUrlForPlan('core', 'dye-hvac'),
      'https://buy.stripe.com/bJe28t3ZkbsF7y9dCA0Ba07?client_reference_id=dye-hvac',
    );
    assert.equal(
      paymentUrlForPlan('elite', 'dye-hvac'),
      'https://buy.stripe.com/4gM00lcvQ1S54lX2XW0Ba08?client_reference_id=dye-hvac',
    );
    assert.equal(PROSPECT_PLANS[0]?.key, 'core');
    assert.equal(PROSPECT_PLANS[1]?.key, 'elite');
    assert.match(PROSPECT_PLANS[1]?.summary ?? '', /AI Answer Guarantee/);
  });

  it('points the demo button at the public demo line', () => {
    assert.equal(PROSPECT_DEMO_LINE.display, '(256) 952-4935');
    assert.equal(PROSPECT_DEMO_LINE.href, 'tel:+12569524935');
  });

  it('keeps titles and descriptions inside snippet limits', () => {
    for (const shop of PROSPECT_SHOPS) {
      const title = prospectPageTitle(shop);
      const description = prospectPageDescription(shop);
      assert.ok(title.length <= SEO_TITLE_MAX, `${shop.slug} title is ${title.length}`);
      assert.ok(description.length <= SEO_DESCRIPTION_MAX, `${shop.slug} description is ${description.length}`);
    }
  });

  it('does not use forbidden claims in page copy', () => {
    const lower = ALL_COPY.toLowerCase();
    for (const term of FORBIDDEN) {
      assert.equal(lower.includes(term.toLowerCase()), false, `forbidden term present: ${term}`);
    }
  });

  it('keeps forbidden claims out of the page template', async () => {
    const { readFile } = await import('node:fs/promises');
    const { join } = await import('node:path');
    const source = await readFile(join(process.cwd(), 'app/for/[slug]/page.tsx'), 'utf8');
    const lower = source.toLowerCase();
    for (const term of FORBIDDEN) {
      assert.equal(lower.includes(term.toLowerCase()), false, `forbidden term in page.tsx: ${term}`);
    }
  });

  it('leaves /for pages out of the sitemap and disallows them in robots', () => {
    const fpg = sitemapForHost('frontporchgrowth.com');
    const er = sitemapForHost('executivereceptionist.com');
    for (const shop of PROSPECT_SHOPS) {
      const path = prospectPath(shop.slug);
      assert.equal(
        fpg.some((entry) => String(entry.url).includes(path)),
        false,
      );
      assert.equal(
        er.some((entry) => String(entry.url).includes(path)),
        false,
      );
    }
    const rules = robotsForHost('frontporchgrowth.com').rules;
    const list = Array.isArray(rules) ? rules : [rules];
    const disallows = list.flatMap((rule) => {
      const value = rule.disallow;
      if (!value) return [];
      return Array.isArray(value) ? value : [value];
    });
    assert.ok(disallows.includes('/for/'));
  });
});
