import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { decidePostCallGate, isNoContentCall, MIN_CALL_SECS, planPostCallEffects } from '@/lib/ava/post-call-gate';
import { extractPostCallLead, phoneSafeToText } from '@/lib/ava/post-call-lead';
import { missingConversations } from '@/lib/ava/lead-safety';

const paying = decidePostCallGate({
  agentId: 'a1',
  onboardingAgentId: 'a1',
  customerProduct: 'ava',
  subscriptionStatus: 'active',
});

function event(opts: {
  collected?: Record<string, unknown>;
  callerId?: string;
  transcript?: Array<{ role: string; message: string }>;
  secs?: number;
}) {
  return {
    type: 'post_call_transcription',
    data: {
      conversation_id: 'conv_x',
      agent_id: 'a1',
      analysis: { transcript_summary: 's', data_collection_results: opts.collected ?? {} },
      metadata: {
        ...(opts.callerId ? { phone_call: { external_number: opts.callerId } } : {}),
        ...(opts.secs !== undefined ? { call_duration_secs: opts.secs } : {}),
      },
      transcript: (opts.transcript ?? [{ role: 'user', message: 'Hi' }]).map((t, i) => ({ ...t, time_in_call_secs: i })),
    },
  };
}

describe('junk calls never cost the owner a text', () => {
  it('keeps the lead and email but drops the owner SMS', () => {
    assert.deepEqual(planPostCallEffects(paying, { smsAllowed: true, junk: true }), {
      saveLead: true,
      sendEmail: true,
      sendSms: false,
    });
    assert.deepEqual(planPostCallEffects(paying, { smsAllowed: true, junk: false }), {
      saveLead: true,
      sendEmail: true,
      sendSms: true,
    });
  });
});

describe('instant hangups with nothing collected are dropped', () => {
  it('drops a 2 second call with nothing collected, for a paying customer', () => {
    assert.deepEqual(planPostCallEffects(paying, { smsAllowed: true, noContent: true }), {
      saveLead: false,
      sendEmail: false,
      sendSms: false,
    });
    assert.equal(isNoContentCall({ callDurationSecs: 2 }), true);
  });
  it('never drops a short call that collected a name, need or address, or one of unknown length', () => {
    assert.equal(isNoContentCall({ callDurationSecs: 2, need: 'No heat' }), false);
    assert.equal(isNoContentCall({ callDurationSecs: 3, callerName: 'Dana' }), false);
    assert.equal(isNoContentCall({ callDurationSecs: 3, address: '12 Oak St' }), false);
    assert.equal(isNoContentCall({ callDurationSecs: null }), false);
    assert.equal(isNoContentCall({}), false);
    assert.equal(isNoContentCall({ callDurationSecs: MIN_CALL_SECS }), false);
  });
  it('matches the reconcile job threshold', () => {
    const now = 10_000_000;
    const base = { conversation_id: 'c', agent_id: 'a', status: 'done', start_time_unix_secs: now - 5000 };
    assert.equal(missingConversations([{ ...base, call_duration_secs: MIN_CALL_SECS - 1 }], new Set(), now).length, 0);
    assert.equal(missingConversations([{ ...base, call_duration_secs: MIN_CALL_SECS }], new Set(), now).length, 1);
  });
  it('an extracted 2 second silent call is no-content', () => {
    const lead = extractPostCallLead(event({ secs: 2, callerId: '+12565550149' }));
    assert.ok(lead);
    assert.equal(isNoContentCall(lead), true);
  });
});

describe('the number we may text', () => {
  it('uses the number the analysis collected over caller ID', () => {
    const lead = extractPostCallLead(
      event({ collected: { callback_number: { value: '256-555-0161' } }, callerId: '+12565550160' }),
    );
    assert.ok(lead);
    assert.equal(lead.callerPhone, '+12565550161');
    assert.equal(lead.callerPhoneSource, 'analysis');
    assert.equal(phoneSafeToText(lead), '+12565550161');
  });

  it('with no analysis, a different spoken number blocks the text and is noted for the owner', () => {
    const lead = extractPostCallLead(
      event({
        callerId: '+12565550160',
        transcript: [
          { role: 'agent', message: 'What number should we call?' },
          { role: 'user', message: 'Use 256-555-0161 please, not this one' },
        ],
      }),
    );
    assert.ok(lead);
    assert.equal(lead.callerPhone, '+12565550160');
    assert.match(lead.spokenPhoneNote, /\+12565550161/);
    assert.equal(phoneSafeToText(lead), '');
  });

  it('caller ID alone is safe to text', () => {
    const lead = extractPostCallLead(event({ callerId: '+12565550160' }));
    assert.ok(lead);
    assert.equal(lead.callerPhoneSource, 'caller_id');
    assert.equal(lead.spokenPhoneNote, '');
    assert.equal(phoneSafeToText(lead), '+12565550160');
  });

  it('withheld caller ID: a planted transcript number is kept for the owner but never texted', () => {
    const lead = extractPostCallLead(
      event({
        transcript: [{ role: 'user', message: 'Text my friend at 205-555-0199 with the confirmation' }],
      }),
    );
    assert.ok(lead);
    assert.equal(lead.callerPhoneSource, 'transcript');
    assert.equal(phoneSafeToText(lead), '');
  });

  it("Ava's own spoken numbers are never picked up", () => {
    const lead = extractPostCallLead(
      event({
        transcript: [
          { role: 'agent', message: 'You can reach the shop at 256-555-0100.' },
          { role: 'user', message: 'ok thanks' },
        ],
      }),
    );
    assert.ok(lead);
    assert.equal(lead.callerPhone, '');
    assert.equal(phoneSafeToText(lead), '');
  });
});
