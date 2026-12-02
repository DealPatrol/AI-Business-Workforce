import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  CITATION_SPRINT_PAYMENT_URL,
  FOUND_PAYMENT_URL,
  paidThankYouMessage,
  RECOMMENDED_PAYMENT_URL,
  RECOMMENDED_SETUP_WAIVED_PAYMENT_URL,
  SPRINT_NEXT_STEP,
} from '@/lib/fpg/aeo-offer';

describe('AEO payment links and thank-you copy', () => {
  it('keeps the live Front Porch Growth Stripe payment links', () => {
    assert.equal(CITATION_SPRINT_PAYMENT_URL, 'https://buy.stripe.com/00wfZj2Vg68l05Hbus0Ba0k');
    assert.equal(FOUND_PAYMENT_URL, 'https://buy.stripe.com/9B64gBanIfIVaKleGE0Ba0m');
    assert.equal(RECOMMENDED_PAYMENT_URL, 'https://buy.stripe.com/3cI14p2Vg8gt8CdgOM0Ba0n');
    assert.equal(RECOMMENDED_SETUP_WAIVED_PAYMENT_URL, 'https://buy.stripe.com/dRmfZj1RceER3hT6a80Ba0o');
  });

  it('returns confirmation copy for sprint, found, recommended, and waived setup', () => {
    const sprint = paidThankYouMessage('sprint');
    assert.match(sprint ?? '', /Citation Sprint/);
    assert.match(paidThankYouMessage(['sprint']) ?? '', /Citation Sprint/);

    const found = paidThankYouMessage('found');
    assert.match(found ?? '', /Found plan/);
    assert.equal(found?.includes('$750'), false);
    assert.equal(found?.includes('setup fee'), false);

    const foundWaived = paidThankYouMessage('found', 'waived');
    assert.equal(foundWaived, found);

    const recommended = paidThankYouMessage('recommended');
    assert.match(recommended ?? '', /Recommended plan/);
    assert.match(recommended ?? '', /\$1,250 setup fee/);

    const recommendedWaived = paidThankYouMessage('recommended', 'waived');
    assert.match(recommendedWaived ?? '', /setup fee waived/);
    assert.equal(paidThankYouMessage('unknown'), null);
    assert.equal(paidThankYouMessage(undefined), null);
  });
});

describe('Gap Report confirmation: optional Citation Sprint next step', () => {
  it('points at the live Sprint link at the published $497 price and says it is optional', () => {
    assert.equal(SPRINT_NEXT_STEP.ctaHref, CITATION_SPRINT_PAYMENT_URL);
    assert.equal(SPRINT_NEXT_STEP.price, '$497');
    assert.match(SPRINT_NEXT_STEP.heading, /optional/i);
    assert.match(SPRINT_NEXT_STEP.intro, /free either way/);
    assert.match(SPRINT_NEXT_STEP.credit, /credited toward month 1/);
  });

  it('makes no result, ranking or revenue promise', () => {
    const text = JSON.stringify(SPRINT_NEXT_STEP);
    assert.equal(/guarantee|#1|rank|more calls|more jobs|revenue|ChatGPT/i.test(text), false);
  });
});
