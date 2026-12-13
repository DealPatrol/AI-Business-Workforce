import assert from 'node:assert/strict';
import { beforeEach, describe, it } from 'node:test';
import { extractPostCallLead } from '@/lib/ava/post-call-lead';
import {
  PERSONAL_TEXTBACK_BODY,
  resetPersonalTextBackForTests,
  runPersonalTextBack,
  textBackFits,
} from '@/lib/ava/personal-textback';

function event(opts: { consent?: unknown; callType?: string; callerId?: string; secs?: number } = {}) {
  const collected: Record<string, unknown> = { caller_name: { value: 'Dale' }, need: { value: 'call me' } };
  if (opts.consent !== undefined) collected.sms_consent = { value: opts.consent };
  if (opts.callType) collected.call_type = { value: opts.callType };
  return {
    type: 'post_call_transcription',
    data: {
      conversation_id: 'conv_' + Math.random().toString(36).slice(2),
      agent_id: 'agent_p',
      analysis: { transcript_summary: 's', data_collection_results: collected },
      metadata: { call_duration_secs: opts.secs ?? 60, phone_call: { external_number: opts.callerId ?? '+12565550142' } },
      transcript: [{ role: 'user', message: 'Hi', time_in_call_secs: 1 }],
    },
  };
}

const on = { PERSONAL_LINE_TEXTBACK_ENABLED: '1', AVA_BOOKING_SMS_FROM: '+18553603990', TWILIO_ACCOUNT_SID: 'x', TWILIO_AUTH_TOKEN: 'y' };

async function run(ev: ReturnType<typeof event>, env: Record<string, string>) {
  const sent: Array<{ to: string; from: string; body: string }> = [];
  const status = await runPersonalTextBack({ lead: extractPostCallLead(ev)!, event: ev }, env, async (m) => {
    sent.push(m);
    return { sid: 'SM1' };
  });
  return { status, sent };
}

describe('personal line text-back', () => {
  beforeEach(() => resetPersonalTextBackForTests());

  it('is off by default', async () => {
    const r = await run(event({ consent: true }), { ...on, PERSONAL_LINE_TEXTBACK_ENABLED: '' });
    assert.equal(r.status, 'skipped:disabled');
    assert.equal(r.sent.length, 0);
  });

  it('sends one text from the toll-free number when enabled and the caller said yes', async () => {
    const r = await run(event({ consent: true }), on);
    assert.equal(r.status, 'sent');
    assert.equal(r.sent[0].from, '+18553603990');
    assert.equal(r.sent[0].to, '+12565550142');
    assert.match(r.sent[0].body, /Cole Collins's assistant/);
    assert.match(r.sent[0].body, /STOP/);
    assert.ok(textBackFits(PERSONAL_TEXTBACK_BODY) <= 306, 'at most 2 segments');
  });

  it('fails closed: no consent, local sender, junk, own number', async () => {
    assert.equal((await run(event(), on)).status, 'skipped:no_consent');
    assert.equal((await run(event({ consent: false }), on)).status, 'skipped:no_consent');
    assert.equal((await run(event({ consent: true }), { ...on, AVA_BOOKING_SMS_FROM: '+12566637007' })).status, 'skipped:not_configured');
    assert.equal((await run(event({ consent: true, callType: 'spam_or_sales' }), on)).status, 'skipped:junk_call');
    assert.equal((await run(event({ consent: true, callerId: '+18553603990' }), on)).status, 'skipped:own_number');
  });

  it('texts a caller only once per day', async () => {
    assert.equal((await run(event({ consent: true }), on)).status, 'sent');
    assert.equal((await run(event({ consent: true }), on)).status, 'skipped:rate_limited');
  });
});
