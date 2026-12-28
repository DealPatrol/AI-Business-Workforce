import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  applyPreset,
  computeTop3,
  defaultInput,
  resetCounts,
  inputFromSearchParams,
  planMarkdown,
  searchParamsFromInput,
  sharePath,
  spreadOverWeeks,
  TOP3_CALCULATOR_PATH,
} from './top3-calculator';

describe('Top-3 ranking gap calculator', () => {
  it('uses the local default competitor median and a 1.00× buffer for rank #3', () => {
    const result = computeTop3(defaultInput('local'));
    assert.equal(result.buffer, 1);
    assert.equal(result.referringDomains.target, 106);
    assert.equal(result.referringDomains.gap, 106);
    assert.equal(result.corePages.target, 10);
    assert.equal(result.corePages.gap, 10);
    assert.equal(result.blogs.target, 30);
    assert.equal(result.videos.target, 10);
    assert.equal(result.onPageTarget, 60);
    assert.equal(result.onPageRemaining, 60);
    assert.equal(result.reviews?.target, 50);
    assert.equal(result.citationsTarget, 40);
    assert.equal(result.gbpPosts, 13);
    assert.equal(result.socialPosts, 3 * (10 + 30 + 10) + 39);
  });

  it('applies 1.15× and 1.30× buffers and never returns a negative gap', () => {
    const rank2 = computeTop3({ ...defaultInput('local'), rank: 2, currentRD: 200, currentBlogs: 40, currentReviews: 80 });
    assert.equal(rank2.referringDomains.target, Math.ceil(106 * 1.15));
    assert.equal(rank2.referringDomains.gap, 0);
    assert.equal(rank2.blogs.target, Math.ceil(30 * 1.15));
    assert.equal(rank2.reviews?.target, Math.ceil(50 * 1.15));

    const rank1 = computeTop3({ ...defaultInput('saas'), rank: 1 });
    assert.equal(rank1.referringDomains.target, Math.ceil(1117 * 1.3));
    assert.equal(rank1.local, false);
    assert.equal(rank1.reviews, null);
    assert.equal(rank1.citationsTarget, 0);
  });

  it('floors supporting blogs at 30 before the rank buffer', () => {
    const result = computeTop3({ ...defaultInput('ecom'), competitorBlogs: 12, rank: 2, currentBlogs: 5 });
    assert.equal(result.blogs.target, Math.ceil(30 * 1.15));
    assert.equal(result.blogs.gap, result.blogs.target - 5);
    assert.equal(result.referringDomains.target, Math.ceil(907 * 1.15));
  });

  it('spreads remaining work across 13 weeks without dropping units', () => {
    const weeks = spreadOverWeeks(40);
    assert.equal(weeks.length, 13);
    assert.equal(weeks.reduce((sum, n) => sum + n, 0), 40);
    const result = computeTop3(defaultInput('local'));
    assert.equal(result.weeks.length, 13);
    assert.equal(
      result.weeks.reduce((sum, week) => sum + week.corePages, 0),
      result.corePages.gap,
    );
    assert.equal(
      result.weeks.reduce((sum, week) => sum + week.socialPosts, 0),
      result.socialPosts,
    );
    assert.ok(result.weeks.every((week) => week.gbpPosts === 1));
  });

  it('round-trips shareable query params', () => {
    const input = {
      ...applyPreset(defaultInput('local'), 'saas'),
      name: 'Porchlight Air',
      place: 'Cullman HVAC',
      rank: 2 as const,
      currentRD: 18,
      currentCorePages: 4,
      competitorRD: 240,
    };
    const params = searchParamsFromInput(input);
    const restored = inputFromSearchParams(params);
    assert.equal(restored.name, 'Porchlight Air');
    assert.equal(restored.place, 'Cullman HVAC');
    assert.equal(restored.rank, 2);
    assert.equal(restored.preset, 'saas');
    assert.equal(restored.currentRD, 18);
    assert.equal(restored.currentCorePages, 4);
    assert.equal(restored.competitorRD, 240);
    assert.match(sharePath(input), new RegExp(`^${TOP3_CALCULATOR_PATH}\\?`));
  });

  it('resets counts without clearing the client, place, rank, or preset', () => {
    const reset = resetCounts({
      ...defaultInput('saas'),
      name: 'Porchlight Air',
      place: 'Cullman HVAC',
      rank: 1,
      currentRD: 18,
      competitorRD: 240,
    });
    assert.equal(reset.name, 'Porchlight Air');
    assert.equal(reset.place, 'Cullman HVAC');
    assert.equal(reset.rank, 1);
    assert.equal(reset.preset, 'saas');
    assert.equal(reset.currentRD, 0);
    assert.equal(reset.competitorRD, 1117);
  });

  it('writes a paste-ready 90-day plan with the indirect social label', () => {
    const text = planMarkdown({ ...defaultInput('local'), name: 'Porchlight Air', place: 'Cullman' });
    assert.match(text, /90-day Top-3 roadmap for Porchlight Air \(Cullman\)/);
    assert.match(text, /Social media posts \(indirect lever\)/);
    assert.match(text, /Week 13:/);
    assert.match(text, /no fixed universal post count/);
  });
});
