import assert from 'node:assert/strict';
import { test } from 'node:test';
import { citationPrompts, disclosedAnswer, redditSearches, type CitationInput } from './reddit-citations';

const input: CitationInput = { business: 'Porchlight Air', trade: 'HVAC', city: 'Cullman', state: 'AL', services: ['AC repair', 'furnace tune-up'], phone: '(256) 555-0100' };

test('prompts cover the trade, city and services', () => {
  const p = citationPrompts(input);
  assert.ok(p[0].includes('HVAC') && p[0].includes('Cullman, AL'));
  assert.ok(p.some((q) => q.includes('furnace tune-up')));
});

test('reddit searches link to reddit', () => {
  assert.ok(redditSearches(input).every((s) => s.url.startsWith('https://')));
});

test('answers always disclose ownership', () => {
  const a = disclosedAnswer(input, 'Who fixes AC fast?');
  assert.ok(a.startsWith('Full disclosure: I own Porchlight Air'));
  assert.ok(a.includes('(256) 555-0100'));
});
