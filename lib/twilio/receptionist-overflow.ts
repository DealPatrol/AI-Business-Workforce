import { parseStaffContacts, toE164 } from '../analytics/contact';
import { decideOwnerSms, operatorSmsConsented } from '../ava/sms-consent';
import { sendAvaLeadSms, type AvaLeadSmsResult } from '../ava/sms';
import { avaOwnerEmail, escapeHtml, sendResendEmail } from '../ava/mail';
import { createAdminClient, isSupabaseConfigured } from '../supabase/admin';
import { createRateLimiter } from '../rate-limit';
import { validateTwilioSignature } from './signature';
import {
  emptyTwiml,
  escapeXml,
  twiml,
  type TwilioRequest,
  type TwimlResponse,
} from './missed-call';

/**
 * Overflow when ElevenLabs cannot take a receptionist call (concurrency, timeout, or webhook error).
 *
 * Live receptionist numbers stay on ElevenLabs native Twilio integration so transfers keep working.
 * Point each number's Twilio Voice Fallback URL ("Primary handler fails") at OVERFLOW_PATH.
 * Each inbound fallback is independent: there is no per-number or per-customer busy lock.
 *
 * Voice TwiML is returned immediately. Owner email/SMS and lead save run after the response.
 * The owner SMS is sent once, when the call first overflows. The recording link is emailed later
 * from Record action and/or recordingStatusCallback, including when the caller hangs up.
 */

export const OVERFLOW_PATH = '/api/twilio/receptionist/overflow';
export const OVERFLOW_COMPLETE_PATH = '/api/twilio/receptionist/overflow/complete';
export const OVERFLOW_RECORDING_PATH = '/api/twilio/receptionist/overflow/recording';
export const OVERFLOW_NOTIFY_TIMEOUT_MS = 8_000;

export const OVERFLOW_SAY =
  'Sorry, the receptionist is helping other callers right now. Please leave your name, phone number, and a short message after the tone.';

const HOUR_MS = 60 * 60 * 1000;
let ownerAlertLimiter = createRateLimiter(30, HOUR_MS);
const deliveredRecordings = new Set<string>();

export function resetOverflowLimitsForTests() {
  ownerAlertLimiter = createRateLimiter(30, HOUR_MS);
  deliveredRecordings.clear();
}

export type OverflowEnv = {
  TWILIO_AUTH_TOKEN?: string;
  TWILIO_ACCOUNT_SID?: string;
  TWILIO_FROM_NUMBER?: string;
  AVA_LEAD_SMS_TO?: string;
  AVA_LEAD_NOTIFICATION_EMAIL?: string;
};

export type OverflowShop = {
  onboardingId: string;
  businessName: string;
  staffEmail: string;
  staffPhone: string;
  smsConsent: boolean;
};

export type OverflowLookup = (receptionistNumber: string) => Promise<OverflowShop | null>;

export type OverflowNotify = (input: {
  shop: OverflowShop | null;
  caller: string;
  receptionistNumber: string;
  reason: string;
  recordingUrl?: string;
  recordingDuration?: string;
  sendSms?: boolean;
}) => Promise<{ emailed: boolean; sms?: AvaLeadSmsResult }>;

export function overflowEnvFromProcess(): OverflowEnv {
  return {
    TWILIO_AUTH_TOKEN: process.env.TWILIO_AUTH_TOKEN,
    TWILIO_ACCOUNT_SID: process.env.TWILIO_ACCOUNT_SID,
    TWILIO_FROM_NUMBER: process.env.TWILIO_FROM_NUMBER,
    AVA_LEAD_SMS_TO: process.env.AVA_LEAD_SMS_TO,
    AVA_LEAD_NOTIFICATION_EMAIL: process.env.AVA_LEAD_NOTIFICATION_EMAIL,
  };
}

function clean(value: string | undefined): string {
  return (value || '').trim();
}

function authorize(req: TwilioRequest, env: OverflowEnv): TwimlResponse | null {
  const authToken = clean(env.TWILIO_AUTH_TOKEN);
  if (!authToken) {
    console.error('TWILIO_AUTH_TOKEN is not set; refusing to trust Twilio overflow webhook.');
    return { status: 503, body: emptyTwiml() };
  }
  const valid = validateTwilioSignature({
    authToken,
    signature: req.signature,
    urls: req.urls,
    params: req.params,
  });
  if (!valid) return { status: 403, body: emptyTwiml() };
  return null;
}

export function overflowReason(params: Record<string, string>): string {
  const code = clean(params.ErrorCode);
  if (code) return `ElevenLabs or the primary voice handler failed (Twilio error ${code}).`;
  return 'The receptionist could not take this call.';
}

/** Stateless TwiML: greet, record a voicemail, then hang up if nothing was recorded. */
export function overflowTwiml(completeUrl: string, recordingStatusUrl: string): string {
  return twiml(
    `<Say voice="Polly.Joanna">${escapeXml(OVERFLOW_SAY)}</Say>` +
      `<Record maxLength="120" timeout="5" playBeep="true" action="${escapeXml(completeUrl)}" method="POST"` +
      ` recordingStatusCallback="${escapeXml(recordingStatusUrl)}" recordingStatusCallbackMethod="POST"` +
      ` recordingStatusCallbackEvent="completed" />` +
      '<Say voice="Polly.Joanna">We did not get a message. Please try again shortly.</Say><Hangup/>',
  );
}

export function overflowCompleteTwiml(): string {
  return twiml(
    '<Say voice="Polly.Joanna">Thank you. We have your message and will get back to you shortly.</Say><Hangup/>',
  );
}

export function overflowSmsBody(input: { caller: string; businessName?: string }): string {
  const who = input.caller || 'unknown number';
  const shop = input.businessName ? ` for ${input.businessName}` : '';
  return `Executive Receptionist: A caller${shop} reached voicemail because the receptionist could not take the call. ${who}. Reply STOP to opt out.`.slice(
    0,
    320,
  );
}

function phoneKeys(value: string): string[] {
  const e164 = toE164(value);
  const digits = value.replace(/\D/g, '');
  const ten = digits.length === 11 && digits.startsWith('1') ? digits.slice(1) : digits;
  return Array.from(new Set([value.trim(), e164, digits, ten].filter(Boolean)));
}

export async function lookupOverflowShop(receptionistNumber: string): Promise<OverflowShop | null> {
  if (!isSupabaseConfigured() || !receptionistNumber) return null;
  const keys = phoneKeys(receptionistNumber);
  const supabase = createAdminClient();
  let row: {
    id: string;
    business_name: string | null;
    staff_email?: string | null;
    staff_phone?: string | null;
    staff_contact?: string | null;
    sms_consent?: boolean | null;
    phone_number?: string | null;
  } | null = null;
  for (const key of keys) {
    const { data, error } = await supabase
      .from('ava_onboardings')
      .select('id, business_name, staff_email, staff_phone, staff_contact, sms_consent, phone_number')
      .eq('phone_number', key)
      .limit(1);
    if (error) {
      console.error('Overflow shop lookup failed', error.message);
      return null;
    }
    if (data?.[0]) {
      row = data[0];
      break;
    }
  }
  if (!row) return null;
  const parsed = parseStaffContacts(
    [row.staff_phone, row.staff_email, row.staff_contact].filter(Boolean).join(' '),
  );
  return {
    onboardingId: String(row.id),
    businessName: String(row.business_name || '').trim(),
    staffEmail: String(row.staff_email || '').trim() || parsed.email || avaOwnerEmail(),
    staffPhone: toE164(String(row.staff_phone || '')) || parsed.phone,
    smsConsent: row.sms_consent === true,
  };
}

export async function notifyOverflowOwner(input: {
  shop: OverflowShop | null;
  caller: string;
  receptionistNumber: string;
  reason: string;
  recordingUrl?: string;
  recordingDuration?: string;
  sendSms?: boolean;
}): Promise<{ emailed: boolean; sms?: AvaLeadSmsResult }> {
  const toEmail = input.shop?.staffEmail || avaOwnerEmail();
  const business = input.shop?.businessName || 'your business';
  const recording = input.recordingUrl
    ? `<p>Voicemail recording (${escapeHtml(input.recordingDuration || '?')} seconds): <a href="${escapeHtml(input.recordingUrl)}">${escapeHtml(input.recordingUrl)}</a></p>`
    : '<p>The caller was asked to leave a voicemail.</p>';
  let emailed = false;
  try {
    await sendResendEmail({
      to: toEmail,
      subject: input.recordingUrl
        ? `Receptionist voicemail — caller ${input.caller || 'unknown'}`
        : `Receptionist overflow — caller ${input.caller || 'unknown'}`,
      html: `<div style="font-family:Arial,sans-serif;max-width:680px;margin:auto;color:#17211b"><h1 style="font-size:22px">${input.recordingUrl ? 'Voicemail recording ready' : 'Caller sent to voicemail'}</h1><p>The receptionist could not take a call for ${escapeHtml(business)}.</p><p><b>Caller</b> ${escapeHtml(input.caller || 'unknown number')}<br><b>Receptionist number</b> ${escapeHtml(input.receptionistNumber || 'unknown')}<br><b>Reason</b> ${escapeHtml(input.reason)}</p>${recording}</div>`,
      timeoutMs: OVERFLOW_NOTIFY_TIMEOUT_MS,
    });
    emailed = true;
  } catch (error) {
    console.error('Overflow owner email failed', error instanceof Error ? error.message : error);
  }

  let sms: AvaLeadSmsResult | undefined;
  if (input.sendSms !== false) {
    const ownerSms = decideOwnerSms({
      smsConsent: input.shop ? input.shop.smsConsent : false,
      phone: input.shop?.staffPhone || '',
    });
    if (ownerSms.send && ownerAlertLimiter(ownerSms.to).ok) {
      sms = await sendAvaLeadSms({
        to: ownerSms.to,
        body: overflowSmsBody({ caller: input.caller, businessName: input.shop?.businessName }),
        timeoutMs: OVERFLOW_NOTIFY_TIMEOUT_MS,
      });
    } else if (!input.shop && operatorSmsConsented()) {
      const fallback = clean(process.env.AVA_LEAD_SMS_TO);
      if (fallback && ownerAlertLimiter(fallback).ok) {
        sms = await sendAvaLeadSms({
          to: fallback,
          body: overflowSmsBody({ caller: input.caller }),
          timeoutMs: OVERFLOW_NOTIFY_TIMEOUT_MS,
        });
      }
    }
  }
  return { emailed, sms };
}

export function overflowLeadSummary(recordingUrl?: string): string {
  return recordingUrl
    ? `Caller reached overflow voicemail. Recording: ${recordingUrl}`
    : 'Caller reached overflow voicemail because the receptionist could not take the call.';
}

/** Keep a saved recording URL and caller number if a later write does not have them. */
export function mergeOverflowLeadFields(
  existing: { caller_phone?: string | null; summary?: string | null } | null,
  incoming: { caller: string; recordingUrl?: string },
): { callerPhone: string | null; summary: string } {
  const existingSummary = String(existing?.summary || '');
  const existingRecording = /Recording(?: pending)?:/.test(existingSummary) ? existingSummary : '';
  const summary = incoming.recordingUrl
    ? overflowLeadSummary(incoming.recordingUrl)
    : existingRecording || overflowLeadSummary();
  return {
    callerPhone: incoming.caller || existing?.caller_phone || null,
    summary,
  };
}

type OverflowLeadRow = {
  caller_phone?: string | null;
  summary?: string | null;
  onboarding_id?: string | null;
  business_name?: string | null;
};

async function loadOverflowLead(callSid: string): Promise<OverflowLeadRow | null> {
  if (!callSid || !isSupabaseConfigured()) return null;
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from('ava_call_leads')
    .select('caller_phone, summary, onboarding_id, business_name')
    .eq('conversation_id', `overflow:${callSid}`)
    .limit(1);
  if (error) {
    console.error('Overflow lead load failed', error.message);
    return null;
  }
  return data?.[0] ?? null;
}

async function saveOverflowLead(input: {
  shop: OverflowShop | null;
  caller: string;
  callSid: string;
  recordingUrl?: string;
}) {
  if (!input.shop || !isSupabaseConfigured() || !input.callSid) return;
  try {
    const existing = await loadOverflowLead(input.callSid);
    const merged = mergeOverflowLeadFields(existing, {
      caller: input.caller,
      recordingUrl: input.recordingUrl,
    });
    const supabase = createAdminClient();
    await supabase.from('ava_call_leads').upsert(
      {
        conversation_id: `overflow:${input.callSid}`,
        business_name: input.shop.businessName || null,
        caller_phone: merged.callerPhone,
        service_job_type: 'Overflow voicemail',
        summary: merged.summary,
        onboarding_id: input.shop.onboardingId,
      },
      { onConflict: 'conversation_id' },
    );
  } catch (error) {
    console.error('Overflow lead save failed', error instanceof Error ? error.message : error);
  }
}

/** Both Twilio recording callbacks include CallSid. RecordingSid is only on the status callback. */
export function recordingDeliveryKey(params: Record<string, string>): string {
  return clean(params.CallSid) || clean(params.RecordingUrl) || clean(params.RecordingSid);
}

function claimRecordingDelivery(key: string): boolean {
  if (!key) return true;
  if (deliveredRecordings.has(key)) return false;
  deliveredRecordings.add(key);
  return true;
}

function recordingDeliveredSummary(recordingUrl: string): string {
  return overflowLeadSummary(recordingUrl);
}

function recordingPendingSummary(recordingUrl: string): string {
  return `Caller reached overflow voicemail. Recording pending: ${recordingUrl}`;
}

async function recordingAlreadySaved(callSid: string, recordingUrl: string): Promise<boolean> {
  const lead = await loadOverflowLead(callSid);
  return Boolean(lead?.summary && recordingUrl && lead.summary.includes(recordingDeliveredSummary(recordingUrl)));
}

async function withOverflowTimeout<T>(work: Promise<T>, label: string): Promise<T | null> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      work,
      new Promise<null>((resolve) => {
        timer = setTimeout(() => {
          console.error(label);
          resolve(null);
        }, OVERFLOW_NOTIFY_TIMEOUT_MS);
      }),
    ]);
  } finally {
    if (timer) clearTimeout(timer);
  }
}

/**
 * Cross-instance claim. A missing lead is inserted as pending so two callbacks cannot both win.
 * The recording URL is marked delivered only after the owner email succeeds.
 */
async function claimRecordingOnLead(input: {
  callSid: string;
  recordingUrl: string;
  shop: OverflowShop;
  caller: string;
}): Promise<boolean> {
  if (!input.callSid || !input.recordingUrl || !isSupabaseConfigured()) return true;
  try {
    const existing = await loadOverflowLead(input.callSid);
    if (existing?.summary?.includes(recordingDeliveredSummary(input.recordingUrl))) return false;
    if (existing?.summary?.includes('Recording pending:')) return false;
    const supabase = createAdminClient();
    if (!existing) {
      const { error } = await supabase.from('ava_call_leads').insert({
        conversation_id: `overflow:${input.callSid}`,
        business_name: input.shop.businessName || null,
        caller_phone: input.caller || null,
        service_job_type: 'Overflow voicemail',
        summary: recordingPendingSummary(input.recordingUrl),
        onboarding_id: input.shop.onboardingId,
      });
      if (!error) return true;
      if (!/duplicate|unique/i.test(error.message)) {
        console.error('Overflow recording claim failed', error.message);
        return true;
      }
      // The overflow save may have inserted the same call first. Claim that row if it is not already a recording.
    }
    const { data, error } = await supabase
      .from('ava_call_leads')
      .update({ summary: recordingPendingSummary(input.recordingUrl) })
      .eq('conversation_id', `overflow:${input.callSid}`)
      .not('summary', 'like', '%Recording%')
      .select('conversation_id');
    if (error) {
      console.error('Overflow recording claim failed', error.message);
      return true;
    }
    return Boolean(data?.length);
  } catch (error) {
    console.error('Overflow recording claim failed', error instanceof Error ? error.message : error);
    return true;
  }
}

async function markRecordingDelivered(callSid: string, recordingUrl: string) {
  if (!callSid || !recordingUrl || !isSupabaseConfigured()) return;
  try {
    const supabase = createAdminClient();
    await supabase
      .from('ava_call_leads')
      .update({ summary: recordingDeliveredSummary(recordingUrl) })
      .eq('conversation_id', `overflow:${callSid}`);
  } catch (error) {
    console.error('Overflow recording delivery mark failed', error instanceof Error ? error.message : error);
  }
}

async function releaseRecordingClaim(callSid: string, recordingUrl: string) {
  deliveredRecordings.delete(callSid);
  if (!callSid || !recordingUrl || !isSupabaseConfigured()) return;
  try {
    const supabase = createAdminClient();
    await supabase
      .from('ava_call_leads')
      .update({ summary: overflowLeadSummary() })
      .eq('conversation_id', `overflow:${callSid}`)
      .eq('summary', recordingPendingSummary(recordingUrl));
  } catch (error) {
    console.error('Overflow recording claim release failed', error instanceof Error ? error.message : error);
  }
}

export async function fetchTwilioCallParties(
  callSid: string,
): Promise<{ from: string; to: string } | null> {
  const accountSid = clean(process.env.TWILIO_ACCOUNT_SID);
  const authToken = clean(process.env.TWILIO_AUTH_TOKEN);
  if (!accountSid || !authToken || !callSid) return null;
  try {
    const credentials = Buffer.from(`${accountSid}:${authToken}`).toString('base64');
    const response = await fetch(
      `https://api.twilio.com/2010-04-01/Accounts/${encodeURIComponent(accountSid)}/Calls/${encodeURIComponent(callSid)}.json`,
      {
        headers: { Authorization: `Basic ${credentials}` },
        signal: AbortSignal.timeout(OVERFLOW_NOTIFY_TIMEOUT_MS),
      },
    );
    if (!response.ok) return null;
    const body = (await response.json().catch(() => ({}))) as { from?: string; to?: string };
    return { from: clean(body.from), to: clean(body.to) };
  } catch (error) {
    console.error('Overflow Twilio call lookup failed', error instanceof Error ? error.message : error);
    return null;
  }
}

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function resolveShop(to: string, lookup: OverflowLookup): Promise<OverflowShop | null> {
  try {
    return await lookup(to);
  } catch (error) {
    console.error('Overflow shop lookup failed', error instanceof Error ? error.message : error);
    return null;
  }
}

async function shopFromOverflowLead(callSid: string): Promise<{ shop: OverflowShop; caller: string } | null> {
  if (!callSid || !isSupabaseConfigured()) return null;
  try {
    const lead = await loadOverflowLead(callSid);
    if (!lead?.onboarding_id) return null;
    const onboardingId = String(lead.onboarding_id);
    const supabase = createAdminClient();
    const { data: rows, error: onboardingError } = await supabase
      .from('ava_onboardings')
      .select('id, business_name, staff_email, staff_phone, staff_contact, sms_consent, phone_number')
      .eq('id', onboardingId)
      .limit(1);
    if (onboardingError || !rows?.[0]) return null;
    const row = rows[0];
    const parsed = parseStaffContacts(
      [row.staff_phone, row.staff_email, row.staff_contact].filter(Boolean).join(' '),
    );
    return {
      caller: String(lead.caller_phone || ''),
      shop: {
        onboardingId,
        businessName: String(row.business_name || lead.business_name || '').trim(),
        staffEmail: String(row.staff_email || '').trim() || parsed.email || avaOwnerEmail(),
        staffPhone: toE164(String(row.staff_phone || '')) || parsed.phone,
        smsConsent: row.sms_consent === true,
      },
    };
  } catch (error) {
    console.error('Overflow lead shop lookup failed', error instanceof Error ? error.message : error);
    return null;
  }
}

/** POST overflow: return voicemail TwiML immediately. No shared busy flag. */
export function handleOverflowIncoming(
  req: TwilioRequest,
  env: OverflowEnv,
  completeUrl: string,
  recordingStatusUrl: string,
): TwimlResponse {
  const denied = authorize(req, env);
  if (denied) return denied;
  return { status: 200, body: overflowTwiml(completeUrl, recordingStatusUrl) };
}

/** After the TwiML response: look up the shop, email/SMS the owner once, save the lead. */
export async function finishOverflowIncoming(
  req: TwilioRequest,
  lookup: OverflowLookup = lookupOverflowShop,
  notify: OverflowNotify = notifyOverflowOwner,
): Promise<void> {
  const caller = clean(req.params.From);
  const to = clean(req.params.To);
  const callSid = clean(req.params.CallSid);
  const shop = await resolveShop(to, lookup);
  const notifyOwner = notify({
    shop,
    caller,
    receptionistNumber: to,
    reason: overflowReason(req.params),
    sendSms: true,
  }).catch((error) => {
    console.error('Overflow notify failed', error instanceof Error ? error.message : error);
  });
  // Save beside the alert so a stalled lead write cannot hold up the owner email or SMS.
  await Promise.all([
    notifyOwner,
    withOverflowTimeout(saveOverflowLead({ shop, caller, callSid }), 'Overflow lead save timed out.'),
  ]);
}

async function deliverOverflowRecording(
  req: TwilioRequest,
  lookup: OverflowLookup,
  notify: OverflowNotify,
): Promise<void> {
  const recordingUrl = clean(req.params.RecordingUrl);
  if (!recordingUrl) return;
  const status = clean(req.params.RecordingStatus).toLowerCase();
  if (status && status !== 'completed') return;
  const callSid = clean(req.params.CallSid);
  if (await recordingAlreadySaved(callSid, recordingUrl)) return;
  if (!claimRecordingDelivery(recordingDeliveryKey(req.params))) return;

  let to = clean(req.params.To);
  let caller = clean(req.params.From);
  if ((!to || !caller) && callSid) {
    const parties = await fetchTwilioCallParties(callSid);
    to = to || parties?.to || '';
    caller = caller || parties?.from || '';
  }

  let shop = to ? await resolveShop(to, lookup) : null;
  for (let attempt = 0; !shop && callSid && attempt < 6; attempt += 1) {
    const fromLead = await shopFromOverflowLead(callSid);
    if (fromLead) {
      shop = fromLead.shop;
      caller = caller || fromLead.caller;
      break;
    }
    await sleep(250);
  }
  if (!caller && callSid) {
    const lead = await loadOverflowLead(callSid);
    caller = String(lead?.caller_phone || '');
  }

  // Do not email the operator as if this were the customer when the shop is still unknown.
  if (!shop) {
    deliveredRecordings.delete(recordingDeliveryKey(req.params));
    console.error('Overflow recording arrived before the shop could be resolved', callSid || recordingUrl);
    return;
  }
  if (!(await claimRecordingOnLead({ callSid, recordingUrl, shop, caller }))) {
    deliveredRecordings.delete(recordingDeliveryKey(req.params));
    return;
  }

  await saveOverflowLead({ shop, caller, callSid });
  let emailed = false;
  try {
    const result = await notify({
      shop,
      caller,
      receptionistNumber: to,
      reason: 'Voicemail recorded after the receptionist could not take the call.',
      recordingUrl,
      recordingDuration: clean(req.params.RecordingDuration),
      sendSms: false,
    });
    emailed = result.emailed;
  } catch (error) {
    console.error('Overflow recording notify failed', error instanceof Error ? error.message : error);
  }
  if (emailed) {
    await markRecordingDelivered(callSid, recordingUrl);
    await saveOverflowLead({ shop, caller, callSid, recordingUrl });
  } else {
    await releaseRecordingClaim(callSid, recordingUrl);
  }
}

/** POST overflow complete: thank the caller immediately. Recording delivery runs after the response. */
export function handleOverflowComplete(req: TwilioRequest, env: OverflowEnv): TwimlResponse {
  const denied = authorize(req, env);
  if (denied) return denied;
  return { status: 200, body: overflowCompleteTwiml() };
}

/** After Record action: email the recording link once. Does not send a second SMS. */
export async function finishOverflowComplete(
  req: TwilioRequest,
  lookup: OverflowLookup = lookupOverflowShop,
  notify: OverflowNotify = notifyOverflowOwner,
): Promise<void> {
  await deliverOverflowRecording(req, lookup, notify);
}

/**
 * recordingStatusCallback: Twilio posts here when the recording is ready, including hangup.
 * Not a TwiML request. Idempotent with the Record action callback.
 */
export function handleOverflowRecording(req: TwilioRequest, env: OverflowEnv): TwimlResponse {
  const denied = authorize(req, env);
  if (denied) return denied;
  return { status: 200, body: emptyTwiml() };
}

/** After recordingStatusCallback: email the recording link once. */
export async function finishOverflowRecording(
  req: TwilioRequest,
  lookup: OverflowLookup = lookupOverflowShop,
  notify: OverflowNotify = notifyOverflowOwner,
): Promise<void> {
  await deliverOverflowRecording(req, lookup, notify);
}
