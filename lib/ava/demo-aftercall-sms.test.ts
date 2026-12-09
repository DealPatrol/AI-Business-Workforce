import assert from 'node:assert/strict';
import { beforeEach, describe, it } from 'node:test';
import {
  DEMO_AGENT_ID,
  DEMO_CALLER_TEXT,
  callerSaidYesToText,
  demoOwnerSummaryText,
  demoSender,
  resetDemoAfterCallLimitsForTests,
  runDemoAfterCallSms,
  type DemoAfterCallEnv,
} from '@/lib/ava/demo-aftercall-sms';
import { smsSegmentInfo } from '@/lib/ava/sms-format';
import type { ExtractedCallLead } from '@/lib/ava/post-call-lead';

const env: DemoAfterCallEnv = {
  AVA_DEMO_AFTERCALL_SMS_ENABLED: 'true',
  AVA_BOOKING_SMS_FROM: '+18555550100',
  AVA_DEMO_OWNER_SMS_TO: '+12565550111',
  AVA_OPERATOR_SMS_CONSENT: 'true',
  TWILIO_ACCOUNT_SID: 'AC_test',
  TWILIO_AUTH_TOKEN: 'token_test',
};

const lead = (over: Partial<ExtractedCallLead> = {}): ExtractedCallLead => ({
  conversationId: 'conv_1',
  agentId: DEMO_AGENT_ID,
  callerName: 'Dana Whitfield',
  callerPhone: '+12565550142',
  callerPhoneSource: 'caller_id',
  spokenPhoneNote: '',
  need: 'No heat',
  summary: 'Caller reports no heat since last night. Not an emergency. Wants a callback tomorrow morning.',
  address: '',
  urgency: '',
  callType: '',
  orderNumber: '',
  email: '',
  escalationReason: '',
  transcript: [],
  callDurationSecs: 60,
  ...over,
});

const consentEvent = (value: unknown) => ({ data: { analysis: { data_collection_results: { sms_consent: { value } } } } });

function recorder() {
  const sent: Array<{ to: string; from: string; body: string }> = [];
  return { sent, transport: async (m: { to: string; from: string; body: string }) => (sent.push(m), { sid: 'SM_test' }) };
}

beforeEach(() => resetDemoAfterCallLimitsForTests());

describe('demo-line after-call texts', () => {
  it('is off by default and sends nothing', async () => {
    const r = recorder();
    const s = await runDemoAfterCallSms({ lead: lead(), event: consentEvent(true) }, { ...env, AVA_DEMO_AFTERCALL_SMS_ENABLED: '' }, r.transport);
    assert.equal(s.caller, 'skipped:disabled');
    assert.equal(r.sent.length, 0);
  });

  it('sends one caller text and one owner summary, both from the toll-free sender', async () => {
    const r = recorder();
    const s = await runDemoAfterCallSms({ lead: lead(), event: consentEvent(true) }, env, r.transport);
    assert.deepEqual(s, { caller: 'sent', owner: 'sent' });
    assert.equal(r.sent.length, 2);
    assert.ok(r.sent.every((m) => m.from === '+18555550100'));
    assert.equal(r.sent[0].to, '+12565550142');
    assert.equal(r.sent[0].body, DEMO_CALLER_TEXT);
    assert.equal(r.sent[1].to, '+12565550111');
  });

  it('keeps both texts GSM-7 with STOP, caller text one segment, and no marketing words', () => {
    const owner = demoOwnerSummaryText(lead());
    for (const body of [DEMO_CALLER_TEXT, owner]) {
      const info = smsSegmentInfo(body);
      assert.equal(info.encoding, 'GSM-7');
      assert.match(body, /Reply STOP to opt out\.$/);
      assert.doesNotMatch(body, /\b(sale|discount|offer|free|promo|buy|\$)/i);
    }
    assert.equal(smsSegmentInfo(DEMO_CALLER_TEXT).segments, 1);
    assert.ok(smsSegmentInfo(owner).segments <= 2);
  });

  it('fails closed on caller consent: no yes, no caller text (owner summary still goes)', async () => {
    for (const value of [undefined, false, 'false', 'no', 'unknown']) {
      resetDemoAfterCallLimitsForTests();
      const r = recorder();
      const s = await runDemoAfterCallSms({ lead: lead(), event: consentEvent(value) }, env, r.transport);
      assert.equal(s.caller, 'skipped:no_consent');
      assert.equal(s.owner, 'sent');
      assert.equal(r.sent.length, 1);
      assert.equal(r.sent[0].to, '+12565550111');
    }
    assert.equal(callerSaidYesToText({}), false);
    assert.equal(callerSaidYesToText(consentEvent('true')), true);
  });

  it('never texts a number planted in the transcript or one the caller said that differs', async () => {
    for (const over of [{ callerPhoneSource: 'transcript' as const }, { spokenPhoneNote: 'Caller also said +12565550999' }]) {
      resetDemoAfterCallLimitsForTests();
      const r = recorder();
      const s = await runDemoAfterCallSms({ lead: lead(over), event: consentEvent(true) }, env, r.transport);
      assert.equal(s.caller, 'skipped:bad_phone');
    }
  });

  it('refuses a non toll-free sender (local number or the demo line itself)', async () => {
    for (const from of ['+12569524935', '+12565550199', '', 'junk']) {
      resetDemoAfterCallLimitsForTests();
      const r = recorder();
      const s = await runDemoAfterCallSms({ lead: lead(), event: consentEvent(true) }, { ...env, AVA_BOOKING_SMS_FROM: from }, r.transport);
      assert.equal(s.caller, 'skipped:not_configured');
      assert.equal(r.sent.length, 0);
    }
    assert.equal(demoSender({ AVA_BOOKING_SMS_FROM: '+18553603990' }), '+18553603990');
  });

  it('owner summary needs AVA_OPERATOR_SMS_CONSENT exactly true and an owner number', async () => {
    let r = recorder();
    let s = await runDemoAfterCallSms({ lead: lead(), event: consentEvent(true) }, { ...env, AVA_OPERATOR_SMS_CONSENT: '1' }, r.transport);
    assert.equal(s.owner, 'skipped:operator_consent_off');
    assert.equal(s.caller, 'sent');
    resetDemoAfterCallLimitsForTests();
    r = recorder();
    s = await runDemoAfterCallSms({ lead: lead(), event: consentEvent(true) }, { ...env, AVA_DEMO_OWNER_SMS_TO: '', AVA_LEAD_SMS_TO: '' }, r.transport);
    assert.equal(s.owner, 'skipped:no_owner_number');
  });

  it('ignores other agents, empty calls, duplicate retries, and a caller who is the owner/demo line', async () => {
    let r = recorder();
    assert.equal((await runDemoAfterCallSms({ lead: lead({ agentId: 'agent_other' }), event: consentEvent(true) }, env, r.transport)).caller, 'skipped:not_demo_agent');
    assert.equal((await runDemoAfterCallSms({ lead: lead({ callDurationSecs: 2, callerName: '', need: '' }), event: consentEvent(true) }, env, r.transport)).caller, 'skipped:no_content');
    assert.equal(r.sent.length, 0);
    await runDemoAfterCallSms({ lead: lead(), event: consentEvent(true) }, env, r.transport);
    assert.equal((await runDemoAfterCallSms({ lead: lead(), event: consentEvent(true) }, env, r.transport)).caller, 'skipped:duplicate');
    assert.equal(r.sent.length, 2);
    resetDemoAfterCallLimitsForTests();
    r = recorder();
    const s = await runDemoAfterCallSms({ lead: lead({ callerPhone: '+12565550111' }), event: consentEvent(true) }, env, r.transport);
    assert.equal(s.caller, 'skipped:own_number');
  });

  it('reports failed without throwing when Twilio errors', async () => {
    const s = await runDemoAfterCallSms({ lead: lead(), event: consentEvent(true) }, env, async () => ({ error: 'boom' }));
    assert.deepEqual(s, { caller: 'failed', owner: 'failed' });
  });
});
