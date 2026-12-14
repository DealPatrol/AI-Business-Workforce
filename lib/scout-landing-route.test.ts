import assert from 'node:assert/strict';
import { test } from 'node:test';
import { scoutLandingTarget } from './scout-landing-route';

test('only the scout host root resolves to the bundle', () => {
  assert.equal(scoutLandingTarget('scout.frontporchgrowth.com', '/', 'GET'), '/street-scout-bundle');
  assert.equal(scoutLandingTarget('scout.frontporchgrowth.com', '/', 'HEAD'), '/street-scout-bundle');
  for (const host of ['frontporchgrowth.com', 'executivereceptionist.com', 'ava.frontporchgrowth.com', 'scout.frontporchgrowth.com.evil.test', 'localhost']) {
    assert.equal(scoutLandingTarget(host, '/', 'GET'), null);
  }
  for (const path of ['/street-scout-bundle', '/api/scout', '/robots.txt', '/login']) {
    assert.equal(scoutLandingTarget('scout.frontporchgrowth.com', path, 'GET'), null);
  }
  assert.equal(scoutLandingTarget('scout.frontporchgrowth.com', '/', 'POST'), null);
});
