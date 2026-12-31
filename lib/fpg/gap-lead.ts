/**
 * Shared inbound lead email used by /api/fpg/gap-report and the SaaS sample report.
 * Sends to Cole with the existing Resend key. No new provider.
 */

export const GAP_LEAD_EMAIL = 'colecollins763@gmail.com';
export const GAP_LEAD_FALLBACK = 'hello@frontporchgrowth.com';
const MAX_FIELD_LENGTH = 2_000;

export type GapLeadField = 'business' | 'contact' | 'email' | 'phone' | 'industry' | 'serviceArea' | 'interest' | 'notes';

export const GAP_LEAD_FIELDS: GapLeadField[] = [
  'business',
  'contact',
  'email',
  'phone',
  'industry',
  'serviceArea',
  'interest',
  'notes',
];

export type GapLeadInput = Record<GapLeadField, string>;

export type GapLeadResult =
  | { ok: true }
  | { ok: false; status: 502 | 503 | 500; error: string; emailFallback: string };

const escapeHtml = (value: string) =>
  value.replace(
    /[&<>'"]/g,
    (character) =>
      ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        "'": '&#39;',
        '"': '&quot;',
      })[character] ?? character,
  );

export function gapLeadSubject(interest: string) {
  if (interest.toLowerCase().includes('saas-ai-visibility')) return 'SaaS AI visibility request';
  if (interest.toLowerCase().includes('ai-visibility-retainer')) return 'AI visibility retainer request';
  if (interest.toLowerCase().includes('search-console-action-plan')) return 'Search Console action plan request';
  if (interest.toLowerCase().includes('local-creator-booking')) return 'Local creator booking request';
  if (interest.toLowerCase().includes('google-business-profile-manager')) return 'Google Business Profile starter request';
  if (interest.startsWith('Google profile care')) return 'Google profile care request';
  if (interest.includes('Are you the answer')) return 'Are you the answer? audit request';
  if (interest.toLowerCase().includes('citation-prospecting')) return 'Citation prospecting request';
  if (interest.toLowerCase().includes('customer voice radar')) return 'Customer Voice Radar unlock';
  if (interest.toLowerCase().includes('ai tools directory submission')) return 'AI tools directory submission';
  if (interest.toLowerCase().includes('ai tools directory featured or sponsor listing')) return 'AI tools directory listing request';
  return 'Gap Report request';
}

export function gapLeadHeading(interest: string) {
  if (interest.toLowerCase().includes('saas-ai-visibility')) return 'New SaaS AI visibility request';
  if (interest.toLowerCase().includes('ai-visibility-retainer')) return 'New AI visibility retainer request';
  if (interest.toLowerCase().includes('search-console-action-plan')) return 'New Search Console action plan request';
  if (interest.toLowerCase().includes('local-creator-booking')) return 'New local creator booking request';
  if (interest.toLowerCase().includes('google-business-profile-manager')) return 'New Google Business Profile starter request';
  if (interest.startsWith('Google profile care')) return 'New Google profile care request';
  if (interest.includes('Are you the answer')) return 'New Are you the answer? audit request';
  if (interest.toLowerCase().includes('citation-prospecting')) return 'New citation prospecting request';
  if (interest.toLowerCase().includes('customer voice radar')) return 'New Customer Voice Radar unlock';
  if (interest.toLowerCase().includes('ai tools directory submission')) return 'New AI tools directory submission';
  if (interest.toLowerCase().includes('ai tools directory featured or sponsor listing')) return 'New AI tools directory listing request';
  return 'New AI Visibility Gap Report request';
}

export function gapLeadFields(body: Record<string, unknown>): GapLeadInput {
  return Object.fromEntries(
    GAP_LEAD_FIELDS.map((name) => [name, String(body[name] ?? '').trim().slice(0, MAX_FIELD_LENGTH)]),
  ) as GapLeadInput;
}

export async function sendGapLead(fields: GapLeadInput): Promise<GapLeadResult> {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    return { ok: false, status: 503, error: 'Online delivery is not configured yet.', emailFallback: GAP_LEAD_FALLBACK };
  }

  const rows: Array<[string, string]> = [
    ['Business', fields.business],
    ['Contact', fields.contact],
    ['Email', fields.email],
    ['Phone', fields.phone || 'Not provided'],
    ['Trade', fields.industry || 'Not provided'],
    ['Service area', fields.serviceArea || 'Not provided'],
    ['Request', fields.interest || 'AI Visibility Gap Report'],
    ['Notes', fields.notes || 'Not provided'],
  ];
  const htmlRows = rows
    .map(
      ([label, value]) =>
        `<tr><td style="padding:8px;border-bottom:1px solid #e5e7eb"><b>${label}</b></td><td style="padding:8px;border-bottom:1px solid #e5e7eb;white-space:pre-wrap">${escapeHtml(value)}</td></tr>`,
    )
    .join('');

  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: 'Front Porch Growth <onboarding@resend.dev>',
        to: [GAP_LEAD_EMAIL],
        reply_to: fields.email,
        subject: `${gapLeadSubject(fields.interest)} — ${fields.business}`,
        html: `<div style="font-family:Arial,sans-serif;max-width:680px;margin:auto;color:#17211b"><h1>${escapeHtml(gapLeadHeading(fields.interest))}</h1><table style="border-collapse:collapse;width:100%">${htmlRows}</table></div>`,
      }),
    });
    const result = await response.json().catch(() => ({}));
    if (!response.ok) {
      console.error('Gap Report email error', result);
      return { ok: false, status: 502, error: 'Online delivery is temporarily unavailable.', emailFallback: GAP_LEAD_FALLBACK };
    }
    return { ok: true };
  } catch (error) {
    console.error('Gap Report request error', error);
    return { ok: false, status: 500, error: 'Could not send the request.', emailFallback: GAP_LEAD_FALLBACK };
  }
}
