import type { AerialArea } from './sources';

export const US_STATES = 'AL AK AZ AR CA CO CT DE DC FL GA HI ID IL IN IA KS KY LA ME MD MA MI MN MS MO MT NE NV NH NJ NM NY NC ND OH OK OR PA RI SC SD TN TX UT VT VA WA WV WI WY'.split(' ');
type Box = [number, number, number, number];
export function serviceAddress(body: Record<string, unknown>) {
  if (body.country !== 'US') throw new Error('A US service street address is required.');
  const clean = (part: string, limit: number) => {
    const raw = body[part];
    if (typeof raw !== 'string' || /[\x00-\x1f\x7f]/.test(raw)) throw new Error('Enter a complete service street address.');
    const value = raw.trim().replace(/ +/g, ' ');
    if (!value || value.length > limit) throw new Error('Enter a complete service street address.');
    return value;
  };
  const street = clean('street', 120);
  const city = clean('city', 80);
  const state = clean('state', 2).toUpperCase();
  const zip = clean('zip', 10);
  if (!/^\d+[A-Za-z]?(?:[-/]\d+)? .*[\p{L}]/u.test(street) || /\b(?:P\.?\s*O\.?\s+Box|Post Office Box)\b/i.test(street) ||
      !/\p{L}/u.test(city) || !US_STATES.includes(state) || !/^\d{5}(-\d{4})?$/.test(zip)) {
    throw new Error('Enter a street address, city, state and ZIP in the 50 US states or District of Columbia.');
  }
  return { street, city, state, zip, country: 'US' as const };
}
type AreaApproval = { area: AerialArea; rightsRef: string; coverage: Box };
// Intentionally empty. A code-reviewed entry must identify the exact licensed
// sources (all imagery, parcel and footprint endpoints) and their coverage.
export const APPROVED_AERIAL_AREAS: Readonly<Record<string, AreaApproval>> = Object.freeze({});
export function approvedScan(row: Record<string, unknown> | null, owner: string, approvals = APPROVED_AERIAL_AREAS) {
  if (!row || row.owner_id !== owner || row.status !== 'provisioned' || !row.payment_verified_at ||
      !row.payment_reference || !row.address_verified_at || !row.coverage_approved_at ||
      row.country !== 'US' || typeof row.approved_area_id !== 'string') return null;
  try { serviceAddress(row); } catch { return null; }
  const approval = Object.hasOwn(approvals, row.approved_area_id) ? approvals[row.approved_area_id] : undefined;
  if (!approval?.rightsRef || row.rights_ref !== approval.rightsRef || row.state !== approval.area.state) return null;
  const point = row.verified_point;
  const raw = row.approved_bbox;
  if (!Array.isArray(raw) || raw.length !== 4 || !raw.every(Number.isFinite) ||
      !Array.isArray(point) || point.length !== 2 || !point.every(Number.isFinite)) return null;
  const bbox = raw as Box;
  const [w, s, e, n] = bbox;
  const [cw, cs, ce, cn] = approval.coverage;
  if (!(w >= cw && s >= cs && e <= ce && n <= cn && w < e && s < n &&
        point[0] >= w && point[0] <= e && point[1] >= s && point[1] <= n)) return null;
  return { area: approval.area, bbox };
}
