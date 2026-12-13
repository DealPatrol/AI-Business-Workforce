/**
 * Cole Collins' personal receptionist line.
 *
 * One ElevenLabs agent (AVA_PERSONAL_AGENT_ID) answers Cole's own phone for him. It is not a customer:
 * it has no onboarding row, no subscription, no billing, no SMS and no text-back. Its post-call
 * webhook is handled here instead of going through the paying-customer gate, and the only effect is
 * ONE email to the owner (AVA_LEAD_NOTIFICATION_EMAIL) with the structured caller record.
 *
 * Off by default: with AVA_PERSONAL_AGENT_ID unset, every agent behaves exactly as before.
 */
import { createAdminClient } from '@/lib/supabase/admin';
import { toE164 } from '@/lib/analytics/contact';
import { avaOwnerEmail, escapeHtml, sendResendEmail } from '@/lib/ava/mail';
import { isNoContentCall } from '@/lib/ava/post-call-gate';
import type { ExtractedCallLead } from '@/lib/ava/post-call-lead';

export const PERSONAL_LINE_LABEL = 'Cole Collins (personal line)';

export function isPersonalAgent(agentId: string | undefined | null, env: Record<string, string | undefined> = process.env) {
  const configured = (env.AVA_PERSONAL_AGENT_ID || '').trim();
  return configured !== '' && (agentId || '').trim() === configured;
}

export type PersonalCallRecord = {
  callerName: string;
  callerPhone: string;
  otherNumber: string;
  message: string;
  company: string;
  relationship: string;
  need: string;
  details: string;
  service: string;
  address: string;
  urgency: string;
  urgencyReason: string;
  bestTime: string;
  email: string;
  callType: string;
  escalationReason: string;
};

function asString(value: unknown) {
  if (typeof value === 'string') return value.trim();
  if (typeof value === 'number' && Number.isFinite(value)) return String(value);
  return '';
}

function collectedValue(collected: Record<string, unknown>, key: string) {
  const item = collected[key];
  if (item && typeof item === 'object') return asString((item as Record<string, unknown>).value);
  return asString(item);
}

/** Reads the personal agent's own data-collection fields. Missing fields come back as ''. */
export function extractPersonalRecord(event: unknown, lead: ExtractedCallLead): PersonalCallRecord {
  const root = (event && typeof event === 'object' ? event : {}) as Record<string, unknown>;
  const data = (root.data && typeof root.data === 'object' ? root.data : {}) as Record<string, unknown>;
  const analysis = (data.analysis && typeof data.analysis === 'object' ? data.analysis : {}) as Record<string, unknown>;
  const collected = (analysis.data_collection_results && typeof analysis.data_collection_results === 'object'
    ? analysis.data_collection_results
    : {}) as Record<string, unknown>;
  const pick = (key: string, max: number) => collectedValue(collected, key).slice(0, max);
  return {
    callerName: pick('caller_name', 200) || lead.callerName,
    // The number they called from (caller ID) is the callback number; a different number is only a note.
    callerPhone: lead.callerPhone,
    otherNumber: toE164(pick('other_number_offered', 40)) || pick('other_number_offered', 40),
    message: pick('message_for_cole', 2000),
    company: pick('company', 200),
    relationship: pick('relationship', 200),
    need: pick('need', 500) || lead.need,
    details: pick('call_details', 2000),
    service: pick('service_requested', 300),
    address: pick('property_address', 500) || lead.address,
    urgency: pick('urgency', 40) || lead.urgency,
    urgencyReason: pick('urgency_reason', 300),
    bestTime: pick('best_time_to_call', 300),
    email: pick('caller_email', 200) || lead.email,
    callType: pick('call_type', 60) || lead.callType,
    escalationReason: pick('escalation_reason', 500) || lead.escalationReason,
  };
}

const URGENT = new Set(['emergency', 'today']);

export function personalEmailSubject(record: PersonalCallRecord) {
  const urgent = URGENT.has(record.urgency.toLowerCase());
  const spam = record.callType === 'spam_or_sales' || record.callType === 'wrong_number';
  const who = record.callerName || record.callerPhone || 'Unknown caller';
  const why = record.need ? ' — ' + record.need.slice(0, 80) : '';
  return (urgent ? '[URGENT] ' : spam ? '[Spam/wrong number] ' : '') + 'Ava took a message for you: ' + who + why;
}

export function personalEmailHtml(record: PersonalCallRecord, lead: ExtractedCallLead) {
  const row = (label: string, value: string) =>
    '<tr><td style="padding:4px 12px 4px 0;vertical-align:top"><b>' + label + '</b></td><td>' + escapeHtml(value || 'Not provided') + '</td></tr>';
  const phone = record.callerPhone
    ? '<a href="tel:' + escapeHtml(record.callerPhone) + '">' + escapeHtml(record.callerPhone) + '</a>'
    : 'Not provided';
  const urgency = record.urgency + (record.urgencyReason ? ' (' + record.urgencyReason + ')' : '');
  return (
    '<div style="font-family:Arial,sans-serif;max-width:680px;margin:auto;color:#17211b"><h1 style="font-size:22px">Ava took a message for you</h1>' +
    '<table style="border-collapse:collapse;width:100%">' +
    row('Caller', record.callerName) +
    '<tr><td style="padding:4px 12px 4px 0"><b>Callback</b></td><td>' + phone + '</td></tr>' +
    row('Company', record.company) +
    row('Relationship', record.relationship) +
    row('Message for you', record.message) +
    (record.otherNumber ? row('Different number offered', record.otherNumber) : '') +
    row('Why they called', record.need) +
    row('Other details', record.details) +
    row('Service wanted', record.service) +
    row('Job / property address', record.address) +
    row('Urgency', urgency) +
    row('Best time to call', record.bestTime) +
    row('Email', record.email) +
    row('Call type', record.callType) +
    (record.escalationReason ? row('Needs you', record.escalationReason) : '') +
    (lead.spokenPhoneNote ? row('Note', lead.spokenPhoneNote) : '') +
    '</table><h2 style="font-size:18px">Call summary</h2><p style="white-space:pre-wrap">' + escapeHtml(lead.summary) + '</p></div>'
  );
}

/**
 * Saves the call (idempotent per conversation) and emails Cole once. No texts, no billing, no Desk lead.
 */
export async function handlePersonalCall(event: unknown, lead: ExtractedCallLead) {
  if (!lead.conversationId) return { skipped: true as const, reason: 'Missing conversation id.' };
  if (isNoContentCall(lead)) return { skipped: true as const, reason: 'no_content_call' as const };

  const record = extractPersonalRecord(event, lead);
  const supabase = createAdminClient();
  const saved = await supabase
    .from('ava_call_leads')
    .upsert(
      {
        conversation_id: lead.conversationId,
        business_name: PERSONAL_LINE_LABEL,
        business_type: 'personal',
        caller_name: record.callerName || null,
        caller_phone: record.callerPhone || null,
        service_job_type: record.need || record.service || null,
        property_address: record.address || null,
        intent_urgency: record.urgency || null,
        summary: lead.summary,
        transcript: lead.transcript,
        elevenlabs_agent_id: lead.agentId || null,
        onboarding_id: null,
        ...(typeof lead.callDurationSecs === 'number' ? { call_duration_secs: lead.callDurationSecs } : {}),
      },
      { onConflict: 'conversation_id' },
    )
    .select('id, notified_at')
    .single();
  if (saved.error || !saved.data) {
    throw new Error(saved.error?.message || 'Unable to save personal-line call.');
  }
  const row = saved.data as { id: string; notified_at: string | null };
  if (row.notified_at) return { skipped: false as const, duplicate: true, leadId: row.id };

  await sendResendEmail({
    to: avaOwnerEmail(),
    subject: personalEmailSubject(record),
    html: personalEmailHtml(record, lead),
  });
  const { error } = await supabase.from('ava_call_leads').update({ notified_at: new Date().toISOString() }).eq('id', row.id);
  if (error) console.error('Personal-line email sent, but notified_at was not saved', error.message);
  return { skipped: false as const, duplicate: false, leadId: row.id };
}
