import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { extractPostCallLead } from '@/lib/ava/post-call-lead';
import { extractPersonalRecord, isPersonalAgent, personalEmailHtml, personalEmailSubject } from '@/lib/ava/personal-line';

const event = {
  type: 'post_call_transcription',
  data: {
    conversation_id: 'conv_p1',
    agent_id: 'agent_personal',
    analysis: {
      transcript_summary: 'Dale from Dale Roofing wants Cole to call about the Smith job.',
      data_collection_results: {
        caller_name: { value: 'Dale Reed' },
        message_for_cole: { value: 'Gutters are done, needs a signed sheet.' },
        other_number_offered: { value: '2565550199' },
        company: { value: 'Dale Roofing' },
        need: { value: 'Wants a callback about the Smith job' },
        call_details: { value: 'Gutters on the Smith job are done; needs a signed sheet.' },
        property_address: { value: '12 Oak St, Hanceville' },
        urgency: { value: 'today' },
        urgency_reason: { value: 'Crew leaves Friday' },
        best_time_to_call: { value: 'After 3 PM weekdays' },
        call_type: { value: 'existing_job' },
      },
    },
    metadata: { call_duration_secs: 90, phone_call: { external_number: '+12565550142' } },
    transcript: [{ role: 'user', message: 'Hi', time_in_call_secs: 1 }],
  },
};

describe('personal line', () => {
  it('is off unless AVA_PERSONAL_AGENT_ID matches exactly', () => {
    assert.equal(isPersonalAgent('agent_personal', {}), false);
    assert.equal(isPersonalAgent('agent_personal', { AVA_PERSONAL_AGENT_ID: ' ' }), false);
    assert.equal(isPersonalAgent('other', { AVA_PERSONAL_AGENT_ID: 'agent_personal' }), false);
    assert.equal(isPersonalAgent('', { AVA_PERSONAL_AGENT_ID: 'agent_personal' }), false);
    assert.equal(isPersonalAgent('agent_personal', { AVA_PERSONAL_AGENT_ID: 'agent_personal' }), true);
  });

  it('reads every intake field from the call', () => {
    const lead = extractPostCallLead(event)!;
    const record = extractPersonalRecord(event, lead);
    assert.equal(record.callerName, 'Dale Reed');
    assert.equal(record.callerPhone, '+12565550142'); // caller ID
    assert.equal(record.otherNumber, '+12565550199');
    assert.equal(record.message, 'Gutters are done, needs a signed sheet.');
    assert.equal(record.company, 'Dale Roofing');
    assert.equal(record.bestTime, 'After 3 PM weekdays');
    assert.equal(record.urgency, 'today');
    assert.equal(record.address, '12 Oak St, Hanceville');
    assert.match(personalEmailSubject(record), /^\[URGENT\] Ava took a message for you: Dale Reed/);
    const html = personalEmailHtml(record, lead);
    assert.match(html, /Dale Roofing/);
    assert.match(html, /Crew leaves Friday/);
    assert.match(html, /tel:\+12565550142/);
    assert.match(html, /Different number offered/);
    assert.match(html, /signed sheet/);
  });

  it('shows Not provided for empty fields and escapes caller text', () => {
    const bad = JSON.parse(JSON.stringify(event));
    bad.data.analysis.data_collection_results.company = { value: '<script>x<\/script>' };
    delete bad.data.analysis.data_collection_results.best_time_to_call;
    const lead = extractPostCallLead(bad)!;
    const html = personalEmailHtml(extractPersonalRecord(bad, lead), lead);
    assert.ok(!html.includes('<script>'));
    assert.match(html, /Not provided/);
  });
});
