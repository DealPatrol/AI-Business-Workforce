import assert from 'node:assert/strict';
import { test } from 'node:test';
import { escapeHtml, gridHeadline, gridPoints, parseRankGridInput, rankBand, rankOf, summarizeGrid } from './rank-grid';

test('validates the form and clamps the grid', () => {
  assert.throws(() => parseRankGridInput({ business: '', town: 'Cullman', keyword: 'roofer' }), /business name/);
  const input = parseRankGridInput({ business: 'Oak Roofing', town: 'Cullman, AL', keyword: 'roof repair', size: 9, radiusMiles: 99 });
  assert.equal(input.size, 3);
  assert.equal(input.radiusMiles, 15);
});

test('builds a square grid centered on the business, north row first', () => {
  const center = { lat: 34.0, lng: -86.8 };
  const points = gridPoints(center, 3, 2);
  assert.equal(points.length, 9);
  const mid = points[4];
  assert.deepEqual([mid.row, mid.col, mid.lat, mid.lng], [1, 1, 34, -86.8]);
  assert.ok(points[0].lat > center.lat && points[0].lng < center.lng);
  // 2 miles north is about 0.0289 degrees of latitude
  assert.ok(Math.abs(points[1].lat - center.lat - 0.02895) < 0.0005);
});

test('finds the rank in the top 20 only', () => {
  const ids = Array.from({ length: 25 }, (_, i) => `p${i + 1}`);
  assert.equal(rankOf(ids, 'p3'), 3);
  assert.equal(rankOf(ids, 'p22'), null);
  assert.equal(rankBand(2), 'top');
  assert.equal(rankBand(7), 'mid');
  assert.equal(rankBand(15), 'low');
  assert.equal(rankBand(null), 'none');
});

test('summarizes the grid in plain words', () => {
  const s = summarizeGrid([{ rank: 1 }, { rank: 4 }, { rank: null }, { rank: 2 }]);
  assert.deepEqual(s, { points: 4, found: 3, top3: 2, averageRank: 7, averageFoundRank: 2.3 });
  assert.equal(gridHeadline(s, 'lawn care'), 'In the top 3 for "lawn care" at 2 of 4 points, and in the top 20 at 3.');
  assert.equal(escapeHtml('<b>"A&B"</b>'), '&lt;b&gt;&quot;A&amp;B&quot;&lt;/b&gt;');
});
