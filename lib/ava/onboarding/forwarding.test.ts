import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  BUSY_LINE_SUMMARY,
  forwardingSteps,
  genericStarCodes,
  pbxOverflowSteps,
} from '@/lib/ava/onboarding/forwarding';

describe('forwarding codes', () => {
  it('builds GSM no-answer codes with a ring time', () => {
    const s = forwardingSteps('att', 'missed', '+1 (256) 555-0100', 15);
    assert.deepEqual(s.dial, ['**61*2565550100**15#', '**67*2565550100#', '**62*2565550100#']);
    assert.deepEqual(s.undo, ['##61#', '##67#', '##62#']);
  });
  it('uses Verizon star codes', () => {
    assert.deepEqual(forwardingSteps('verizon', 'all', '2565550100').dial, ['*722565550100']);
    assert.deepEqual(forwardingSteps('verizon', 'missed', '2565550100').undo, ['*73']);
  });
  it('falls back to a safe default ring time', () => {
    assert.equal(forwardingSteps('tmobile', 'missed', '2565550100', 17).dial[0], '**61*2565550100**20#');
  });
  it('tells the owner that a busy line can roll to Ava', () => {
    const verizon = forwardingSteps('verizon', 'missed', '2565550100');
    assert.ok(verizon.notes.some((note) => note.includes('line 2')));
    const gsm = forwardingSteps('tmobile', 'missed', '2565550100');
    assert.ok(gsm.notes.some((note) => /another call/.test(note)));
    assert.ok(gsm.notes.some((note) => /confirm/i.test(note)));
    assert.ok(BUSY_LINE_SUMMARY.includes('line 2'));
  });
  it('lists generic *71/*72/*73 codes and PBX overflow steps', () => {
    const generic = genericStarCodes('+1 (256) 555-0199');
    assert.deepEqual(generic.dial, ['*712565550199', '*722565550199']);
    assert.deepEqual(generic.undo, ['*73']);
    const pbx = pbxOverflowSteps('2565550199');
    assert.ok(pbx.some((step) => /hunt group|overflow/i.test(step)));
    assert.ok(pbx.some((step) => step.includes('(256) 555-0199')));
  });
});
