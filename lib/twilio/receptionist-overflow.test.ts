import assert from 'node:assert/strict';
import test, { beforeEach } from 'node:test';
import { computeTwilioSignature } from './signature';
import {
  finishOverflowComplete,
  finishOverflowIncoming,
  finishOverflowRecording,
  handleOverflowComplete,
  handleOverflowIncoming,
  handleOverflowRecording,
  overflowCompleteTwiml,
  overflowSmsBody,
  overflowTwiml,
  mergeOverflowLeadFields,
  recordingDeliveryKey,
  resetOverflowLimitsForTests,
  type OverflowNotify,
  type OverflowShop,
} from './receptionist-overflow';

const TOKEN = 'test-auth-token';
const OVERFLOW_URL = 'https://executivereceptionist.com/api/twilio/receptionist/overflow';
const COMPLETE_URL = 'https://executivereceptionist.com/api/twilio/receptionist/overflow/complete';
const RECORDING_URL = 'https://executivereceptionist.com/api/twilio/receptionist/overflow/recording';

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

test('overflow TwiML says a short message, records voicemail, and asks for a recording callback', () => {
  const xml = overflowTwiml(COMPLETE_URL, RECORDING_URL);
  assert.match(xml, /<Say voice="Polly.Joanna">/);
  assert.match(xml, /helping other callers/);
  assert.match(xml, /<Record /);
  assert.match(xml, /action="https:\/\/executivereceptionist.com\/api\/twilio\/receptionist\/overflow\/complete"/);
  assert.match(xml, /recordingStatusCallback="https:\/\/executivereceptionist.com\/api\/twilio\/receptionist\/overflow\/recording"/);
  assert.doesNotMatch(xml, /<Reject/);
  assert.doesNotMatch(xml, /busy/);
});

test('overflow incoming returns TwiML without waiting on notify', () => {
  const req = signed(OVERFLOW_URL, {
    From: '+12565550111',
    To: '+12565550100',
    CallSid: 'CAaaa',
    ErrorCode: '11200',
  });
  const started = Date.now();
  const result = handleOverflowIncoming(req, env, COMPLETE_URL, RECORDING_URL);
  assert.equal(result.status, 200);
  assert.match(result.body, /<Record /);
  assert.ok(Date.now() - started < 50);
});

test('two simultaneous overflow calls each get their own voicemail TwiML', async () => {
  const notices: Array<{ caller: string; sendSms?: boolean }> = [];
  const notify: OverflowNotify = async (input) => {
    notices.push({ caller: input.caller, sendSms: input.sendSms });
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

  const a = handleOverflowIncoming(first, env, COMPLETE_URL, RECORDING_URL);
  const b = handleOverflowIncoming(second, env, COMPLETE_URL, RECORDING_URL);
  assert.equal(a.status, 200);
  assert.equal(b.status, 200);
  assert.match(a.body, /<Record /);
  assert.match(b.body, /<Record /);

  await Promise.all([
    finishOverflowIncoming(first, lookup, notify),
    finishOverflowIncoming(second, lookup, notify),
  ]);
  assert.deepEqual(
    notices.map((n) => n.caller).sort(),
    ['+12565550111', '+12565550222'],
  );
  assert.ok(notices.every((n) => n.sendSms === true));
});

test('overflow rejects a bad Twilio signature and still has no busy lock', () => {
  const req = signed(OVERFLOW_URL, { From: '+12565550111', To: '+12565550100', CallSid: 'CAaaa' }, 'wrong');
  const result = handleOverflowIncoming(req, env, COMPLETE_URL, RECORDING_URL);
  assert.equal(result.status, 403);
});

test('complete callback thanks the caller immediately', () => {
  const req = signed(COMPLETE_URL, {
    From: '+12565550111',
    To: '+12565550100',
    CallSid: 'CAaaa',
    RecordingUrl: 'https://api.twilio.com/recordings/RE123',
    RecordingDuration: '12',
  });
  const result = handleOverflowComplete(req, env);
  assert.equal(result.status, 200);
  assert.equal(result.body, overflowCompleteTwiml());
});

test('recording callback delivers the hangup voicemail without a second SMS', async () => {
  const notices: Array<{ recordingUrl?: string; sendSms?: boolean }> = [];
  const notify: OverflowNotify = async (input) => {
    notices.push({ recordingUrl: input.recordingUrl, sendSms: input.sendSms });
    return { emailed: true };
  };
  const req = signed(RECORDING_URL, {
    From: '+12565550111',
    To: '+12565550100',
    CallSid: 'CAaaa',
    RecordingSid: 'REaaa',
    RecordingUrl: 'https://api.twilio.com/recordings/RE123',
    RecordingDuration: '12',
    RecordingStatus: 'completed',
  });
  const result = handleOverflowRecording(req, env);
  assert.equal(result.status, 200);
  await finishOverflowRecording(req, async () => shop, notify);
  assert.equal(notices.length, 1);
  assert.equal(notices[0]?.recordingUrl, 'https://api.twilio.com/recordings/RE123');
  assert.equal(notices[0]?.sendSms, false);
});

test('action and recording callbacks deliver the same recording only once', async () => {
  const notices: string[] = [];
  const notify: OverflowNotify = async (input) => {
    notices.push(input.recordingUrl || '');
    return { emailed: true };
  };
  const actionParams = {
    From: '+12565550111',
    To: '+12565550100',
    CallSid: 'CAaaa',
    RecordingUrl: 'https://api.twilio.com/recordings/RE123',
    RecordingDuration: '12',
  };
  const statusParams = {
    CallSid: 'CAaaa',
    RecordingSid: 'REaaa',
    RecordingUrl: 'https://api.twilio.com/recordings/RE123',
    RecordingDuration: '12',
    RecordingStatus: 'completed',
  };
  assert.equal(recordingDeliveryKey(actionParams), 'CAaaa');
  assert.equal(recordingDeliveryKey(statusParams), 'CAaaa');
  await finishOverflowComplete(signed(COMPLETE_URL, actionParams), async () => shop, notify);
  const recordingReq = signed(RECORDING_URL, statusParams);
  assert.equal(handleOverflowRecording(recordingReq, env).status, 200);
  await finishOverflowRecording(recordingReq, async () => shop, notify);
  assert.deepEqual(notices, ['https://api.twilio.com/recordings/RE123']);
});

test('a later overflow save keeps the recording link and caller number', () => {
  const merged = mergeOverflowLeadFields(
    {
      caller_phone: '+12565550111',
      summary: 'Caller reached overflow voicemail. Recording: https://api.twilio.com/recordings/RE123',
    },
    { caller: '' },
  );
  assert.equal(merged.callerPhone, '+12565550111');
  assert.match(merged.summary, /RE123/);
  const pending = mergeOverflowLeadFields(
    {
      caller_phone: '+12565550111',
      summary: 'Caller reached overflow voicemail. Recording pending: https://api.twilio.com/recordings/RE123',
    },
    { caller: '' },
  );
  assert.match(pending.summary, /Recording pending:/);
});

test('hangup recording callback recovers caller and shop from the Twilio call', async () => {
  const previousSid = process.env.TWILIO_ACCOUNT_SID;
  const previousToken = process.env.TWILIO_AUTH_TOKEN;
  const originalFetch = globalThis.fetch;
  process.env.TWILIO_ACCOUNT_SID = 'ACtest';
  process.env.TWILIO_AUTH_TOKEN = 'token';
  globalThis.fetch = (async (input: RequestInfo | URL) => {
    if (String(input).includes('/Calls/CAhang.json')) {
      return new Response(JSON.stringify({ from: '+12565550111', to: '+12565550100' }), { status: 200 });
    }
    return originalFetch(input);
  }) as typeof fetch;

  try {
    const notices: Array<{ caller: string; shop: string | undefined }> = [];
    const notify: OverflowNotify = async (input) => {
      notices.push({ caller: input.caller, shop: input.shop?.businessName });
      return { emailed: true };
    };
    const req = signed(RECORDING_URL, {
      CallSid: 'CAhang',
      RecordingSid: 'REhang',
      RecordingUrl: 'https://api.twilio.com/recordings/REhang',
      RecordingDuration: '9',
      RecordingStatus: 'completed',
    });
    await finishOverflowRecording(req, async (to) => (to === '+12565550100' ? shop : null), notify);
    assert.deepEqual(notices, [{ caller: '+12565550111', shop: 'Porchlight Heating & Air' }]);
  } finally {
    globalThis.fetch = originalFetch;
    if (previousSid === undefined) delete process.env.TWILIO_ACCOUNT_SID;
    else process.env.TWILIO_ACCOUNT_SID = previousSid;
    if (previousToken === undefined) delete process.env.TWILIO_AUTH_TOKEN;
    else process.env.TWILIO_AUTH_TOKEN = previousToken;
  }
});

test('overflow SMS includes the caller number and STOP', () => {
  const body = overflowSmsBody({ caller: '+12565550111', businessName: 'Porchlight' });
  assert.match(body, /\+12565550111/);
  assert.match(body, /STOP/);
});
