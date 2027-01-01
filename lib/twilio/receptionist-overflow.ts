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
  isE164,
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
 */

export const OVERFLOW_PATH = '/api/twilio/receptionist/overflow';
export const OVERFLOW_COMPLETE_PATH = '/api/twilio/receptionist/overflow/complete';

export const OVERFLOW_SAY =
  'Sorry, the receptionist is helping other callers right now. Please leave your name, phone number, and a short message after the tone.';

const HOUR_MS = 60 * 60 * 1000;
let ownerAlertLimiter = createRateLimiter(30, HOUR_MS);

export function resetOverflowLimitsForTests() {
  ownerAlertLimiter = createRateLimiter(30, HOUR_MS);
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
export function overflowTwiml(completeUrl: string): string {
  return twiml(
    `<Say voice="Polly.Joanna">${escapeXml(OVERFLOW_SAY)}</Say>` +
      `<Record maxLength="120" timeout="5" playBeep="true" action="${escapeXml(completeUrl)}" method="POST" />` +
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
      subject: `Receptionist overflow — caller ${input.caller || 'unknown'}`,
      html: `<div style="font-family:Arial,sans-serif;max-width:680px;margin:auto;color:#17211b"><h1 style="font-size:22px">Caller sent to voicemail</h1><p>The receptionist could not take a call for ${escapeHtml(business)}.</p><p><b>Caller</b> ${escapeHtml(input.caller || 'unknown number')}<br><b>Receptionist number</b> ${escapeHtml(input.receptionistNumber || 'unknown')}<br><b>Reason</b> ${escapeHtml(input.reason)}</p>${recording}</div>`,
    });
    emailed = true;
  } catch (error) {
    console.error('Overflow owner email failed', error instanceof Error ? error.message : error);
  }

  const ownerSms = decideOwnerSms({
    smsConsent: input.shop ? input.shop.smsConsent : false,
    phone: input.shop?.staffPhone || '',
  });
  let sms: AvaLeadSmsResult | undefined;
  if (ownerSms.send && ownerAlertLimiter(ownerSms.to).ok) {
    sms = await sendAvaLeadSms({
      to: ownerSms.to,
      body: overflowSmsBody({ caller: input.caller, businessName: input.shop?.businessName }),
    });
  } else if (!input.shop && operatorSmsConsented()) {
    const fallback = clean(process.env.AVA_LEAD_SMS_TO);
    if (fallback && ownerAlertLimiter(fallback).ok) {
      sms = await sendAvaLeadSms({
        to: fallback,
        body: overflowSmsBody({ caller: input.caller }),
      });
    }
  }
  return { emailed, sms };
}

async function saveOverflowLead(input: {
  shop: OverflowShop | null;
  caller: string;
  callSid: string;
  recordingUrl?: string;
}) {
  if (!input.shop || !isSupabaseConfigured() || !input.callSid) return;
  try {
    const supabase = createAdminClient();
    const summary = input.recordingUrl
      ? `Caller reached overflow voicemail. Recording: ${input.recordingUrl}`
      : 'Caller reached overflow voicemail because the receptionist could not take the call.';
    await supabase.from('ava_call_leads').upsert(
      {
        conversation_id: `overflow:${input.callSid}`,
        business_name: input.shop.businessName || null,
        caller_phone: input.caller || null,
        service_job_type: 'Overflow voicemail',
        summary,
        onboarding_id: input.shop.onboardingId,
      },
      { onConflict: 'conversation_id' },
    );
  } catch (error) {
    console.error('Overflow lead save failed', error instanceof Error ? error.message : error);
  }
}

/** POST overflow: play a short message, record voicemail, notify the owner. No shared busy flag. */
export async function handleOverflowIncoming(
  req: TwilioRequest,
  env: OverflowEnv,
  completeUrl: string,
  lookup: OverflowLookup = lookupOverflowShop,
  notify: OverflowNotify = notifyOverflowOwner,
): Promise<TwimlResponse> {
  const denied = authorize(req, env);
  if (denied) return denied;

  const caller = clean(req.params.From);
  const to = clean(req.params.To);
  const callSid = clean(req.params.CallSid);
  const reason = overflowReason(req.params);
  let shop: OverflowShop | null = null;
  try {
    shop = await lookup(to);
  } catch (error) {
    console.error('Overflow shop lookup failed', error instanceof Error ? error.message : error);
  }

  try {
    await notify({
      shop,
      caller: isE164(caller) ? caller : caller,
      receptionistNumber: to,
      reason,
    });
  } catch (error) {
    console.error('Overflow notify failed', error instanceof Error ? error.message : error);
  }
  await saveOverflowLead({ shop, caller, callSid });

  return { status: 200, body: overflowTwiml(completeUrl) };
}

/** POST overflow complete: thank the caller and email the recording link when Twilio provides one. */
export async function handleOverflowComplete(
  req: TwilioRequest,
  env: OverflowEnv,
  lookup: OverflowLookup = lookupOverflowShop,
  notify: OverflowNotify = notifyOverflowOwner,
): Promise<TwimlResponse> {
  const denied = authorize(req, env);
  if (denied) return denied;

  const recordingUrl = clean(req.params.RecordingUrl);
  const caller = clean(req.params.From);
  const to = clean(req.params.To);
  const callSid = clean(req.params.CallSid);
  let shop: OverflowShop | null = null;
  try {
    shop = await lookup(to);
  } catch (error) {
    console.error('Overflow shop lookup failed', error instanceof Error ? error.message : error);
  }

  if (recordingUrl) {
    try {
      await notify({
        shop,
        caller,
        receptionistNumber: to,
        reason: 'Voicemail recorded after the receptionist could not take the call.',
        recordingUrl,
        recordingDuration: clean(req.params.RecordingDuration),
      });
    } catch (error) {
      console.error('Overflow recording notify failed', error instanceof Error ? error.message : error);
    }
  }
  await saveOverflowLead({ shop, caller, callSid, recordingUrl });
  return { status: 200, body: overflowCompleteTwiml() };
}
