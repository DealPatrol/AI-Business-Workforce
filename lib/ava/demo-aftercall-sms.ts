import { isNoContentCall, MIN_CALL_SECS } from '@/lib/ava/post-call-gate';
import { phoneSafeToText, type ExtractedCallLead } from '@/lib/ava/post-call-lead';
import { toGsm7, gsm7Length, SMS_OPT_OUT } from '@/lib/ava/sms-format';
import { operatorSmsConsented } from '@/lib/ava/sms-consent';
import { twilioTransport, type SmsTransport } from '@/lib/ava/booking/sms-confirm';
import { createRateLimiter } from '@/lib/rate-limit';

/**
 * After-call text-back for the public demo line (Porchlight Heating & Air demo agent).
 *
 * Off unless AVA_DEMO_AFTERCALL_SMS_ENABLED is "1" or "true". Two texts per call, both sent ONLY from
 * AVA_BOOKING_SMS_FROM, which must be a verified toll-free number (never the demo line, never a local number):
 *   1. Caller: one short transactional text, only when the caller said yes to the verbal SMS consent
 *      question (data-collection field `sms_consent`) and we have a number the caller gave or caller ID.
 *   2. Owner: a short call summary to AVA_DEMO_OWNER_SMS_TO (or AVA_LEAD_SMS_TO), only when
 *      AVA_OPERATOR_SMS_CONSENT is exactly "true".
 * Nothing here is marketing. Both texts carry the STOP opt-out. Missing consent fails closed.
 */
export const DEMO_AGENT_ID = 'agent_7401m6jkzsstf0evm2www8r46kj6';
export const DEMO_LINE_E164 = '+12569524935';

export type DemoAfterCallEnv = {
  AVA_DEMO_AFTERCALL_SMS_ENABLED?: string;
  AVA_BOOKING_SMS_FROM?: string;
  AVA_DEMO_OWNER_SMS_TO?: string;
  AVA_LEAD_SMS_TO?: string;
  AVA_OPERATOR_SMS_CONSENT?: string;
  TWILIO_ACCOUNT_SID?: string;
  TWILIO_AUTH_TOKEN?: string;
};

const TOLL_FREE = /^\+1(800|833|844|855|866|877|888)\d{7}$/;
const NANP = /^\+1[2-9]\d{2}[2-9]\d{6}$/;

const DAY_MS = 24 * 60 * 60 * 1000;
const HOUR_MS = 60 * 60 * 1000;
let callerLimiter = createRateLimiter(1, DAY_MS); // one demo text per caller per 24h (best effort, per instance)
let ownerLimiter = createRateLimiter(20, HOUR_MS); // cap on owner summaries per hour
const handled = new Set<string>(); // conversation ids already processed (webhook retries), per instance

export function resetDemoAfterCallLimitsForTests() {
  callerLimiter = createRateLimiter(1, DAY_MS);
  ownerLimiter = createRateLimiter(20, HOUR_MS);
  handled.clear();
}

const clean = (v: string | undefined) => (v || '').trim();

export function isDemoAgent(agentId: string | undefined | null) {
  return clean(agentId || '') === DEMO_AGENT_ID;
}

export function demoAfterCallEnabled(env: DemoAfterCallEnv) {
  const flag = clean(env.AVA_DEMO_AFTERCALL_SMS_ENABLED).toLowerCase();
  return flag === '1' || flag === 'true';
}

/** The sender must be a verified toll-free number. Anything else (local, demo line, empty) is refused. */
export function demoSender(env: DemoAfterCallEnv) {
  const from = clean(env.AVA_BOOKING_SMS_FROM);
  return TOLL_FREE.test(from) ? from : '';
}

export function demoOwnerNumber(env: DemoAfterCallEnv) {
  const to = clean(env.AVA_DEMO_OWNER_SMS_TO) || clean(env.AVA_LEAD_SMS_TO);
  return NANP.test(to) ? to : '';
}

/** True only when the agent's `sms_consent` data-collection field came back as an explicit yes. */
export function callerSaidYesToText(event: unknown): boolean {
  const rec = (v: unknown): Record<string, unknown> => (v && typeof v === 'object' ? (v as Record<string, unknown>) : {});
  const collected = rec(rec(rec(rec(event).data).analysis).data_collection_results);
  const field = collected.sms_consent ?? collected.text_ok;
  const value = field && typeof field === 'object' ? (field as Record<string, unknown>).value : field;
  return value === true || (typeof value === 'string' && value.trim().toLowerCase() === 'true');
}

export const DEMO_CALLER_TEXT =
  `Executive Receptionist demo for Porchlight Heating & Air: thanks for calling! This was a demo, so no service visit was booked. ${SMS_OPT_OUT}`;

export function demoOwnerSummaryText(lead: Pick<ExtractedCallLead, 'callerName' | 'callerPhone' | 'need' | 'summary' | 'callDurationSecs'>) {
  const clip = (v: string, n: number) => {
    const t = toGsm7(v || '');
    return t.length <= n ? t : `${t.slice(0, n - 3).trimEnd()}...`;
  };
  const who = [clip(lead.callerName, 24), clip(lead.callerPhone, 16)].filter(Boolean).join(' ');
  const parts = [
    'Executive Receptionist demo call (Porchlight).',
    who ? `Caller: ${who}.` : '',
    lead.need ? `Need: ${clip(lead.need, 50)}.` : '',
  ].filter(Boolean);
  const tail = ` ${SMS_OPT_OUT}`;
  let body = parts.join(' ');
  const room = 300 - gsm7Length(body) - gsm7Length(tail) - ' Summary: '.length;
  if (lead.summary && room > 20) body += ` Summary: ${clip(lead.summary, room)}`;
  return `${body}${tail}`;
}

export type DemoAfterCallStatus = {
  caller: string; // sent | failed | skipped:<reason>
  owner: string;
};

type Input = { lead: ExtractedCallLead; event: unknown };

/** Never throws. Returns statuses only (no phone numbers) so it is safe to log and return in the webhook JSON. */
export async function runDemoAfterCallSms(
  { lead, event }: Input,
  env: DemoAfterCallEnv,
  transport?: SmsTransport,
): Promise<DemoAfterCallStatus> {
  const skip = (reason: string): DemoAfterCallStatus => ({ caller: `skipped:${reason}`, owner: `skipped:${reason}` });
  try {
    if (!isDemoAgent(lead.agentId)) return skip('not_demo_agent');
    if (!demoAfterCallEnabled(env)) return skip('disabled');
    const from = demoSender(env);
    if (!from || !clean(env.TWILIO_ACCOUNT_SID) || !clean(env.TWILIO_AUTH_TOKEN)) return skip('not_configured');
    if (!lead.conversationId) return skip('no_conversation');
    if (handled.has(lead.conversationId)) return skip('duplicate');
    if (isNoContentCall(lead) || (typeof lead.callDurationSecs === 'number' && lead.callDurationSecs < MIN_CALL_SECS)) {
      return skip('no_content');
    }
    handled.add(lead.conversationId);
    const send = transport ?? twilioTransport(env);
    const status: DemoAfterCallStatus = { caller: 'skipped:no_consent', owner: 'skipped:operator_consent_off' };
    const sids: { caller?: string; owner?: string } = {};

    // (a) caller text: needs a recorded verbal yes and a safe number (caller-given or caller ID).
    const to = phoneSafeToText(lead);
    if (!callerSaidYesToText(event)) status.caller = 'skipped:no_consent';
    else if (!NANP.test(to)) status.caller = 'skipped:bad_phone';
    else if (to === from || to === DEMO_LINE_E164 || to === demoOwnerNumber(env)) status.caller = 'skipped:own_number';
    else if (!callerLimiter(to).ok) status.caller = 'skipped:rate_limited';
    else {
      const r = await send({ to, from, body: DEMO_CALLER_TEXT });
      status.caller = r.error ? 'failed' : 'sent';
      if (r.sid) sids.caller = r.sid;
      if (r.error) console.error('Demo after-call caller text failed', r.error);
    }

    // (b) owner summary: operator opt-in must be exactly "true".
    const owner = demoOwnerNumber(env);
    if (!operatorSmsConsented(env as Record<string, string | undefined>)) status.owner = 'skipped:operator_consent_off';
    else if (!owner) status.owner = 'skipped:no_owner_number';
    else if (!ownerLimiter('owner').ok) status.owner = 'skipped:rate_limited';
    else {
      const r = await send({ to: owner, from, body: demoOwnerSummaryText(lead) });
      status.owner = r.error ? 'failed' : 'sent';
      if (r.sid) sids.owner = r.sid;
      if (r.error) console.error('Demo after-call owner text failed', r.error);
    }
    // Runtime-log line for verification: statuses and Twilio message SIDs only (no phone numbers, no secrets).
    console.info('Demo after-call texts', JSON.stringify({ conversation: lead.conversationId, ...status, sids }));
    return status;
  } catch (error) {
    console.error('Demo after-call text failed', error instanceof Error ? error.message : error);
    return { caller: 'failed', owner: 'failed' };
  }
}
