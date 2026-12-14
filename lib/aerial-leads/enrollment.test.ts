import test from 'node:test';
import assert from 'node:assert/strict';
import type { AerialArea } from './sources';
import { approvedScan, serviceAddress, US_STATES } from './enrollment';

const address = { country: 'US', street: '100 Example St', city: 'Example', state: 'AL', zip: '35000' };
test('US street address validation is pure and permits 50 states plus DC only', () => {
  assert.equal(new Set(US_STATES).size, 51);
  assert.deepEqual(serviceAddress(address), address);
  assert.equal(serviceAddress({ ...address, state: 'DC' }).state, 'DC');
  for (const extra of [{ country: 'CA' }, { state: 'PR' }, { street: 'PO Box 17' }, { zip: '000' }]) {
    assert.throws(() => serviceAddress({ ...address, ...extra }));
  }
});

test('requires the owner, paid provisioning and exact server-approved licensed area', () => {
  const area = { id: 'fixture', state: 'AL' } as AerialArea;
  const fixture = { fixture: { area, rightsRef: 'fixture-rights', coverage: [-87, 34, -86, 35] as [number, number, number, number] } };
  const row = { ...address, owner_id: 'owner', status: 'provisioned', payment_verified_at: '2026-12-14',
    payment_reference: 'fixture-payment', address_verified_at: '2026-12-14', coverage_approved_at: '2026-12-14',
    approved_area_id: 'fixture', approved_bbox: [-86.6, 34.2, -86.5, 34.3], verified_point: [-86.55, 34.25], rights_ref: 'fixture-rights' };
  assert.deepEqual(approvedScan(row, 'owner', fixture), { area, bbox: row.approved_bbox });
  assert.equal(approvedScan(row, 'owner'), null);
  assert.equal(approvedScan(row, 'another-user', fixture), null);
  for (const extra of [{ status: 'pending' }, { status: 'revoked' }, { payment_reference: '' },
    { address_verified_at: null }, { rights_ref: 'wrong' }, { approved_bbox: [-89, 34.2, -86.5, 34.3] },
    { verified_point: [-86.85, 34.25] }]) assert.equal(approvedScan({ ...row, ...extra }, 'owner', fixture), null);
});
