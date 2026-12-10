/**
 * "Get your missed-call audit" lead form: field list and validation, shared by the
 * client form and /api/ava/demo-request so both enforce the same rules.
 */
export const MISSED_CALL_AUDIT_SOURCE = 'missed-call-audit';

export const MISSED_CALL_AUDIT_TRADES = [
  'HVAC',
  'Plumbing',
  'Electrical',
  'Roofing',
  'Landscaping / lawn care',
  'Pest control',
  'Garage doors',
  'General contractor',
  'Other',
] as const;

export type MissedCallAuditInput = {
  name: string;
  business: string;
  phone: string;
  email: string;
  trade: string;
  callsMissedPerWeek: string;
};

export type MissedCallAuditResult =
  | { ok: true; value: MissedCallAuditInput }
  | { ok: false; errors: Partial<Record<keyof MissedCallAuditInput, string>> };

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function clean(value: unknown, max = 200) {
  return String(value ?? '').trim().slice(0, max);
}

export function validateMissedCallAudit(raw: Record<string, unknown>): MissedCallAuditResult {
  const value: MissedCallAuditInput = {
    name: clean(raw.name),
    business: clean(raw.business),
    phone: clean(raw.phone, 50),
    email: clean(raw.email),
    trade: clean(raw.trade),
    callsMissedPerWeek: clean(raw.callsMissedPerWeek, 6),
  };
  const errors: Partial<Record<keyof MissedCallAuditInput, string>> = {};

  if (!value.name) errors.name = 'Enter your name.';
  if (!value.business) errors.business = 'Enter your business name.';

  const digits = value.phone.replace(/\D/g, '');
  const national = digits.length === 11 && digits.startsWith('1') ? digits.slice(1) : digits;
  if (!value.phone) errors.phone = 'Enter a phone number.';
  else if (national.length !== 10 || !/^[\d\s().+-]+$/.test(value.phone)) errors.phone = 'Enter a 10-digit phone number.';

  if (!value.email) errors.email = 'Enter your email.';
  else if (!EMAIL_RE.test(value.email)) errors.email = 'Enter a valid email address.';

  if (!value.trade) errors.trade = 'Choose your trade.';
  else if (!(MISSED_CALL_AUDIT_TRADES as readonly string[]).includes(value.trade)) errors.trade = 'Choose a trade from the list.';

  if (value.callsMissedPerWeek) {
    if (!/^\d{1,4}$/.test(value.callsMissedPerWeek)) {
      errors.callsMissedPerWeek = 'Use a whole number, like 5.';
    } else if (Number(value.callsMissedPerWeek) > 1000) {
      errors.callsMissedPerWeek = 'Use a number up to 1000.';
    }
  }

  return Object.keys(errors).length ? { ok: false, errors } : { ok: true, value };
}
