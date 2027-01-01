import assert from 'node:assert/strict';
import test, { beforeEach } from 'node:test';
import { computeTwilioSignature } from './signature';
import {
  handleOverflowComplete,
  handleOverflowIncoming,
  overflowCompleteTwiml,
  overflowSmsBody,
  overflowTwiml,
  resetOverflowLimitsForTests,
  type OverflowNotify,
  type OverflowShop,
} from './receptionist-overflow';

const TOKEN = 'test-auth-token';
const OVERFLOW_URL = 'https://executivereceptionist.com/api/twilio/receptionist/overflow';
const COMPLETE_URL = 'https://executivereceptionist.com/api/twilio/receptionist/overflow/complete';

const env = { TWILIO_AUTH_TOKEN: TOKEN };

function signed(url: string, params: Record<string, string>, token = TOKEN) {
  return { urls: [url], params, signature: computeTwilioSignature(token, url, params) };
}

const shop: OverflowShop = {
  onboardingId: 'onb_1',
  businessName: 'Porchlight Heating & Air',
  staffEmail: 'owner@example.com',
  staffPhone: '+12565550142',
  smsConsent: true,
};

beforeEach(() => resetOverflowLimitsForTests());

test('overflow TwiML says a short message and records voicemail', () => {
  const xml = overflowTwiml(COMPLETE_URL);
  assert.match(xml, /<Say voice="Polly.Joanna">/);
  assert.match(xml, /helping other callers/);
  assert.match(xml, /<Record /);
  assert.match(xml, /action="https:\/\/executivereceptionist.com\/api\/twilio\/receptionist\/overflow\/complete"/);
  assert.doesNotMatch(xml, /<Reject/);
  assert.doesNotMatch(xml, /busy/);
});

test('two simultaneous overflow calls each get their own voicemail TwiML', async () => {
  const notices: string[] = [];
  const notify: OverflowNotify = async (input) => {
    notices.push(input.caller);
    return { emailed: true };
  };
  const lookup = async () => shop;
  const first = signed(OVERFLOW_URL, {
    From: '+12565550111',
    To: '+12565550100',
    CallSid: 'CAaaa',
    ErrorCode: '11200',
  });
  const second = signed(OVERFLOW_URL, {
    From: '+12565550222',
    To: '+12565550100',
    CallSid: 'CAbbb',
    ErrorCode: '11200',
  });

  const [a, b] = await Promise.all([
    handleOverflowIncoming(first, env, COMPLETE_URL, lookup, notify),
    handleOverflowIncoming(second, env, COMPLETE_URL, lookup, notify),
  ]);

  assert.equal(a.status, 200);
  assert.equal(b.status, 200);
  assert.match(a.body, /<Record /);
  assert.match(b.body, /<Record /);
  assert.deepEqual(notices.sort(), ['+12565550111', '+12565550222']);
});

test('overflow rejects a bad Twilio signature and still has no busy lock', async () => {
  const req = signed(OVERFLOW_URL, { From: '+12565550111', To: '+12565550100', CallSid: 'CAaaa' }, 'wrong');
  const result = await handleOverflowIncoming(req, env, COMPLETE_URL, async () => shop, async () => ({ emailed: false }));
  assert.equal(result.status, 403);
});

test('complete callback thanks the caller and can include a recording', async () => {
  const notices: Array<{ recordingUrl?: string }> = [];
  const notify: OverflowNotify = async (input) => {
    notices.push({ recordingUrl: input.recordingUrl });
    return { emailed: true };
  };
  const req = signed(COMPLETE_URL, {
    From: '+12565550111',
    To: '+12565550100',
    CallSid: 'CAaaa',
    RecordingUrl: 'https://api.twilio.com/recordings/RE123',
    RecordingDuration: '12',
  });
  const result = await handleOverflowComplete(req, env, async () => shop, notify);
  assert.equal(result.status, 200);
  assert.equal(result.body, overflowCompleteTwiml());
  assert.equal(notices[0]?.recordingUrl, 'https://api.twilio.com/recordings/RE123');
});

test('overflow SMS includes the caller number and STOP', () => {
  const body = overflowSmsBody({ caller: '+12565550111', businessName: 'Porchlight' });
  assert.match(body, /\+12565550111/);
  assert.match(body, /STOP/);
});
