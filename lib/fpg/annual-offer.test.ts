import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { fpgPriceRowsData } from '@/lib/fpg/prices';
import {
  AEO_PRICES,
  ANNUAL_PAYMENT_URLS,
  ANNUAL_PREPAY,
  ANNUAL_PREPAY_LABELS,
  EXTRA_LOCATION,
  annualPaymentUrl,
} from '@/lib/fpg/aeo-offer';

describe('annual prepay and extra location', () => {
  it('annual is 10 months of the monthly price (2 months free)', () => {
    assert.equal(ANNUAL_PREPAY.found.annual, 19970);
    assert.equal(ANNUAL_PREPAY.recommended.annual, 34970);
    assert.equal(ANNUAL_PREPAY_LABELS.found, '$19,970');
    assert.equal(ANNUAL_PREPAY_LABELS.recommended, '$34,970');
    assert.equal(ANNUAL_PREPAY_LABELS.foundSaves, '$3,994');
    assert.equal(ANNUAL_PREPAY_LABELS.recommendedSaves, '$6,994');
  });

  it('extra-location prices come from AEO_PRICES', () => {
    assert.equal(EXTRA_LOCATION.foundRecommendedMonthly, AEO_PRICES.extraLocationFoundRec);
    assert.equal(EXTRA_LOCATION.foundRecommendedLabel, '$500');
    assert.equal(EXTRA_LOCATION.marketLeaderLabel, '$1,500');
  });

  it('annual pay buttons stay hidden until a real Stripe link is set', () => {
    assert.deepEqual(ANNUAL_PAYMENT_URLS, { found: '', recommended: '' });
    assert.equal(annualPaymentUrl('found'), '');
    assert.equal(annualPaymentUrl('recommended', { found: '', recommended: 'https://evil.example/x' }), '');
    assert.equal(annualPaymentUrl('found', { found: 'https://buy.stripe.com/abc123', recommended: '' }), 'https://buy.stripe.com/abc123');
  });

  it('price table lists both rows and makes no text-back claim', () => {
    const rows = fpgPriceRowsData().filter((r) => /annual prepay|extra location/.test(r.product));
    assert.equal(rows.length, 2);
    for (const r of rows) assert.doesNotMatch(JSON.stringify(r), /text-back|missed-call/i);
  });
});
