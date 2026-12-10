import assert from 'node:assert/strict';
import test from 'node:test';
import { validateMissedCallAudit } from '@/lib/er/missed-call-audit';

const good = {
  name: 'Test Person',
  business: 'Test Heating & Air',
  phone: '(256) 555-0100',
  email: 'test@example.com',
  trade: 'HVAC',
  callsMissedPerWeek: '6',
};

test('accepts a complete entry and the optional field may be blank', () => {
  assert.equal(validateMissedCallAudit(good).ok, true);
  assert.equal(validateMissedCallAudit({ ...good, callsMissedPerWeek: '' }).ok, true);
  assert.equal(validateMissedCallAudit({ ...good, phone: '+1 256-555-0100' }).ok, true);
});

test('requires name, business, phone, email and trade', () => {
  const result = validateMissedCallAudit({});
  assert.equal(result.ok, false);
  if (!result.ok) assert.deepEqual(Object.keys(result.errors).sort(), ['business', 'email', 'name', 'phone', 'trade']);
});

test('rejects bad phone, email, trade and calls-per-week', () => {
  for (const patch of [{ phone: '12345' }, { phone: 'call me maybe' }, { email: 'nope' }, { trade: 'Bakery' }, { callsMissedPerWeek: 'many' }, { callsMissedPerWeek: '5000' }, { callsMissedPerWeek: '-2' }]) {
    assert.equal(validateMissedCallAudit({ ...good, ...patch }).ok, false, JSON.stringify(patch));
  }
});
