import { isNoContentCall } from '@/lib/ava/post-call-gate';
import { phoneSafeToText, type ExtractedCallLead } from '@/lib/ava/post-call-lead';
import { callerSaidYesToText, demoSender, type DemoAfterCallEnv } from '@/lib/ava/demo-aftercall-sms';
import { isJunkCallType } from '@/lib/ava/store-call-billing';
import { SMS_OPT_OUT, gsm7Length } from '@/lib/ava/sms-format';
import { twilioTransport, type SmsTransport } from '@/lib/ava/booking/sms-confirm';
import { createRateLimiter } from '@/lib/rate-limit';

/**
 * Text-back for Cole's personal receptionist line. OFF unless PERSONAL_LINE_TEXTBACK_ENABLED is "1" or "true".
 *
 * Sends ONE short text to the caller after the call, only when ALL of these hold:
 *   - the flag is on and the call came from the personal agent (the webhook only calls this for that agent);
 *   - the caller said an explicit yes to a verbal text-consent question (data-collection field sms_consent);
 *   - the call took a real message (not an instant hang-up, spam or a wrong number);
 *   - we have a US number from caller ID or the caller (never a number planted in the transcript);
 *   - the sender is the verified toll-free number in AVA_BOOKING_SMS_FROM. A local number is refused: US carriers
 *     filter unregistered local (10DLC) texting.
 * Caller replies go to that toll-free number's inbound webhook (/api/twilio/sms) and are forwarded to the owner.
 */
export const PERSONAL_TEXTBACK_BODY =
  "Hi, this is Ava, Cole Collins's assistant. Thanks for calling. Cole got your message and will be in touch shortly. Reply here if you want to add anything. " +
  SMS_OPT_OUT;

export type PersonalTextBackEnv = DemoAfterCallEnv & { PERSONAL_LINE_TEXTBACK_ENABLED?: string };

const NANP = /^\+1[2-9]\d{2}[2-9]\d{6}$/;
const DAY_MS = 24 * 60 * 60 * 1000;
let callerLimiter = createRateLimiter(1, DAY_MS);
const handled = new Set<string>();

export function resetPersonalTextBackForTests() {
  callerLimiter = createRateLimiter(1, DAY_MS);
  handled.clear();
}

export function personalTextBackEnabled(env: PersonalTextBackEnv) {
  const flag = (env.PERSONAL_LINE_TEXTBACK_ENABLED || '').trim().toLowerCase();
  return flag === '1' || flag === 'true';
}

export function textBackFits(body: string) {
  return gsm7Length(body);
}

/** Never throws. Returns a status string only (no phone numbers), safe to log and return in the webhook JSON. */
export async function runPersonalTextBack(
  { lead, event }: { lead: ExtractedCallLead; event: unknown },
  env: PersonalTextBackEnv,
  transport?: SmsTransport,
): Promise<string> {
  try {
    if (!personalTextBackEnabled(env)) return 'skipped:disabled';
    const from = demoSender(env);
    if (!from || !(env.TWILIO_ACCOUNT_SID || '').trim() || !(env.TWILIO_AUTH_TOKEN || '').trim()) return 'skipped:not_configured';
    if (!lead.conversationId) return 'skipped:no_conversation';
    if (handled.has(lead.conversationId)) return 'skipped:duplicate';
    if (isNoContentCall(lead)) return 'skipped:no_content';
    if (isJunkCallType(lead.callType)) return 'skipped:junk_call';
    handled.add(lead.conversationId);
    if (!callerSaidYesToText(event)) return 'skipped:no_consent';
    const to = phoneSafeToText(lead);
    if (!NANP.test(to)) return 'skipped:bad_phone';
    if (to === from || to === (env.AVA_LEAD_SMS_TO || '').trim()) return 'skipped:own_number';
    if (!callerLimiter(to).ok) return 'skipped:rate_limited';
    const send = transport ?? twilioTransport(env);
    const result = await send({ to, from, body: PERSONAL_TEXTBACK_BODY });
    if (result.error) {
      console.error('Personal-line text-back failed', result.error);
      return 'failed';
    }
    console.info('Personal-line text-back', JSON.stringify({ conversation: lead.conversationId, status: 'sent', sid: result.sid }));
    return 'sent';
  } catch (error) {
    console.error('Personal-line text-back failed', error instanceof Error ? error.message : error);
    return 'failed';
  }
}
