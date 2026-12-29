import assert from 'node:assert/strict';
import { beforeEach, describe, test } from 'node:test';
import { ConnectNotConfigured } from './connect/config';
import { signPayToken, verifyPayToken } from './connect/tokens';
import { createDepositCheckout, type StripeLike } from './connect/service';
import { platformStripe } from './connect/stripe-client';
import {
  createPhotoQuote,
  ownerPageModel,
  ownerReview,
  submitPhotoQuote,
  uploadPageModel,
} from './flow';
import { preparePhotoQuoteForMissedCall } from './missed-call';
import { resetPhotoQuoteStore } from './store';
import {
  DEFAULT_MISSED_CALL_TEXT_TEMPLATE,
  handleVoiceStatus,
  resetMissedCallLimitsForTests,
  type MissedCallEnv,
  type SendSms,
} from '../twilio/missed-call';
import { computeTwilioSignature } from '../twilio/signature';

const TOKEN = 'test-auth-token';
const STATUS_URL = 'https://frontporchgrowth.com/api/twilio/voice/status';
const ON = {
  PHOTO_QUOTE_ENABLED: 'true',
  PHOTO_QUOTE_BUSINESS_NAME: 'Summit Ridge Home Services',
  PHOTO_QUOTE_DEPOSIT_PERCENT: '30',
  NEXT_PUBLIC_APP_URL: 'https://frontporchgrowth.com',
};

const smsEnv: MissedCallEnv = {
  TWILIO_ACCOUNT_SID: 'ACtest',
  TWILIO_AUTH_TOKEN: TOKEN,
  TWILIO_FROM_NUMBER: '+12565550100',
  MISSED_CALL_FORWARD_NUMBER: '+12565550199',
  AVA_LEAD_SMS_TO: '+12565550188',
  ...ON,
};

const book = {
  rates: { laborRate: 85, tripFee: 0, markupPct: 0, minimumJob: 0, taxRate: 0 },
  priceBook: [{ id: 'panel', name: 'Privacy fence panel', unit: 'panel', unitPrice: 92, kind: 'materials' as const }],
};

const LINK_SECRET = 'test-link-secret-32-characters-min';
const ACCOUNT = 'acct_1234567890';

function signed(params: Record<string, string>) {
  return { urls: [STATUS_URL], params, signature: computeTwilioSignature(TOKEN, STATUS_URL, params) };
}

function recorder() {
  const sent: { to: string; body: string }[] = [];
  const send: SendSms = async (opts) => {
    sent.push(opts);
    return { sent: true, sid: `SM${sent.length}` };
  };
  return { sent, send };
}

function tinyJpeg() {
  return { mediaType: 'image/jpeg', dataBase64: Buffer.from('job-photo').toString('base64') };
}

function modelDraft(text: string) {
  return Response.json({ content: [{ type: 'text', text }] });
}

const FENCED_DRAFT = `\`\`\`json
${JSON.stringify({
  title: 'Fence from photos',
  scope: 'Install the fence shown in the photos.',
  assumptions: ['Ordinary soil'],
  phases: [{ name: 'Posts', description: 'Set posts', durationDays: 1 }],
  items: [
    { kind: 'labor', description: 'Set posts', quantity: 4, unit: 'hr', unitPrice: 999 },
    { kind: 'materials', description: 'Privacy fence panels, 8 ft', quantity: 10, unit: 'panel', unitPrice: 1 },
    { kind: 'materials', description: 'Gold-plated hinges', quantity: 2, unit: 'ea', unitPrice: 50 },
  ],
})}
\`\`\``;

function mockFetch(assertPrompt = true): typeof fetch {
  return (async (url, init) => {
    assert.equal(String(url), 'https://api.anthropic.com/v1/messages');
    const body = JSON.parse(String(init?.body)) as { messages: Array<{ content: Array<{ text?: string }> }> };
    const text = body.messages[0].content.at(-1)?.text || '';
    if (assertPrompt) {
      assert.match(text, /Privacy fence panel/);
      assert.match(text, /unitPrice to 0/);
    }
    return modelDraft(FENCED_DRAFT);
  }) as typeof fetch;
}

function stripeMock() {
  const calls: Array<{ params: { line_items: Array<{ price_data: { unit_amount: number; product_data: { name: string } } }>; payment_intent_data?: { application_fee_amount?: number } }; options?: { stripeAccount?: string } }> = [];
  const stripe = {
    checkout: {
      sessions: {
        create: async (params: (typeof calls)[number]['params'], options?: { stripeAccount?: string }) => {
          calls.push({ params, options });
          return { id: 'cs_test_photo', url: 'https://checkout.stripe.com/c/pay/cs_test_photo' };
        },
      },
    },
    paymentIntents: {
      list: async function* () { /* no prior payments */ },
      update: async () => ({}),
    },
    webhooks: { constructEvent: () => { throw new Error('webhook not used'); } },
    v2: {
      core: {
        accounts: {
          create: async () => { throw new Error('account create not used'); },
          retrieve: async () => ({
            id: ACCOUNT,
            display_name: 'Summit Ridge',
            configuration: { merchant: { capabilities: { card_payments: { status: 'active' } } } },
            requirements: { entries: [] },
            defaults: { currency: 'usd' },
          }),
        },
        accountLinks: { create: async () => ({ url: 'https://stripe.example/onboard' }) },
      },
    },
  } as unknown as StripeLike;
  return { calls, stripe };
}

describe('photo quotes', { concurrency: 1 }, () => {
  beforeEach(() => {
    resetPhotoQuoteStore();
    resetMissedCallLimitsForTests();
  });

  test('upload page is token protected and hidden while the flag is off', () => {
    const quote = createPhotoQuote({ caller: '+12565551234', env: ON });
    const open = uploadPageModel(quote.uploadToken, ON);
    assert.equal(open.ok, true);
    if (open.ok) {
      assert.equal(open.state, 'upload');
      assert.equal(open.businessName, 'Summit Ridge Home Services');
    }
    assert.deepEqual(uploadPageModel(quote.ownerToken, ON), { ok: false, reason: 'not_found' });
    assert.deepEqual(uploadPageModel('a'.repeat(24), ON), { ok: false, reason: 'not_found' });
    assert.deepEqual(uploadPageModel('short', ON), { ok: false, reason: 'not_found' });
    assert.deepEqual(uploadPageModel(quote.uploadToken, {}), { ok: false, reason: 'disabled' });
    assert.deepEqual(ownerPageModel(quote.uploadToken, ON), { ok: false, reason: 'not_found' });
  });

  test('drafts an estimate from a mocked model and prices it from the book', async () => {
    const quote = createPhotoQuote({ caller: '+12565551234', env: ON });
    let calls = 0;
    const fetchImpl: typeof fetch = async (url, init) => {
      calls += 1;
      return mockFetch()(url, init);
    };
    const result = await submitPhotoQuote(quote.uploadToken, {
      notes: '80 feet of privacy fence',
      images: [tinyJpeg()],
    }, {
      env: { ...ON, ANTHROPIC_API_KEY: 'test-key' },
      settings: book,
      fetch: fetchImpl,
    });
    assert.deepEqual(result, { ok: true, received: true });
    assert.equal(calls, 1);

    const page = ownerPageModel(quote.ownerToken, ON);
    assert.equal(page.ok, true);
    if (!page.ok) return;
    assert.equal(page.quote.title, 'Fence from photos');
    assert.equal(page.quote.draftSource, 'anthropic');
    const labor = page.quote.lines.find((line) => line.description === 'Set posts');
    const panels = page.quote.lines.find((line) => line.description.includes('Privacy fence'));
    const hinges = page.quote.lines.find((line) => line.description === 'Gold-plated hinges');
    assert.equal(labor?.unitPrice, 85);
    assert.equal(labor?.priceSource, 'rate');
    assert.notEqual(labor?.unitPrice, 999);
    assert.equal(panels?.unitPrice, 92);
    assert.equal(panels?.priceSource, 'book');
    assert.equal(hinges?.unitPrice, 0);
    assert.equal(hinges?.priceSource, 'needs_price');
    assert.equal(page.quote.needsPrice, 1);

    const blocked = await ownerReview(quote.ownerToken, { action: 'approve' }, { env: ON, stripe: null });
    assert.equal(blocked.ok, false);
    if (!blocked.ok) assert.equal(blocked.status, 400);
    const stillDraft = ownerPageModel(quote.ownerToken, ON);
    assert.equal(stillDraft.ok && stillDraft.quote.status, 'draft');

    const received = uploadPageModel(quote.uploadToken, ON);
    assert.equal(received.ok && received.state, 'received');
  });

  test('missing model key drafts from notes and does not call the network', async () => {
    const quote = createPhotoQuote({ caller: '+12565551234', env: ON });
    let calls = 0;
    const result = await submitPhotoQuote(quote.uploadToken, {
      notes: 'Replace 40 feet of privacy fence',
      images: [],
    }, {
      env: ON,
      settings: book,
      fetch: async () => {
        calls += 1;
        throw new Error('network should not be used');
      },
    });
    assert.equal(result.ok, true);
    assert.equal(calls, 0);
    const page = ownerPageModel(quote.ownerToken, ON);
    assert.equal(page.ok && page.quote.draftSource, 'demo');
    assert.match(page.ok ? page.quote.title : '', /privacy fence/);
  });

  test('owner can edit a line and approve; the customer token cannot', async () => {
    const quote = createPhotoQuote({ caller: '+12565551234', env: ON });
    await submitPhotoQuote(quote.uploadToken, {
      notes: 'privacy fence',
      images: [tinyJpeg()],
    }, { env: { ...ON, ANTHROPIC_API_KEY: 'test-key' }, settings: book, fetch: mockFetch(false) });
    const denied = await ownerReview(quote.uploadToken, { action: 'approve' }, { env: ON, stripe: null });
    assert.equal(denied.ok, false);
    if (!denied.ok) assert.equal(denied.status, 404);

    const view = ownerPageModel(quote.ownerToken, ON);
    assert.equal(view.ok, true);
    if (!view.ok) return;
    const hinges = view.quote.lines.find((line) => line.priceSource === 'needs_price');
    assert.ok(hinges);
    const approved = await ownerReview(quote.ownerToken, {
      action: 'approve',
      items: view.quote.lines.map((line) => ({
        id: line.id,
        quantity: line.quantity,
        unitPrice: line.id === hinges?.id ? 12 : line.description.includes('Privacy fence') ? 100 : line.unitPrice,
      })),
    }, { env: ON, stripe: null });
    assert.equal(approved.ok, true);
    if (!approved.ok) return;
    assert.equal(approved.estimate.status, 'approved');
    assert.equal(approved.estimate.depositUrl, null);
    assert.match(approved.estimate.depositMessage || '', /STRIPE_SECRET_KEY/);
    const panel = approved.estimate.lines.find((line) => line.description.includes('Privacy fence'));
    const hinge = approved.estimate.lines.find((line) => line.id === hinges?.id);
    assert.equal(panel?.unitPrice, 100);
    assert.equal(hinge?.unitPrice, 12);
    assert.equal(approved.estimate.total, 4 * 85 + 10 * 100 + 2 * 12);
  });

  test('approval creates a Stripe deposit link with a mocked client and does not call Stripe twice', async () => {
    const quote = createPhotoQuote({ caller: '+12565551234', env: ON });
    const priced = `\`\`\`json
${JSON.stringify({
  title: 'Fence from photos',
  scope: 'Install the fence shown in the photos.',
  assumptions: [],
  items: [
    { kind: 'labor', description: 'Set posts', quantity: 4, unit: 'hr', unitPrice: 0 },
    { kind: 'materials', description: 'Privacy fence panels, 8 ft', quantity: 10, unit: 'panel', unitPrice: 0 },
  ],
})}
\`\`\``;
    await submitPhotoQuote(quote.uploadToken, {
      notes: 'privacy fence',
      images: [tinyJpeg()],
    }, {
      env: { ...ON, ANTHROPIC_API_KEY: 'test-key' },
      settings: book,
      fetch: (async () => modelDraft(priced)) as typeof fetch,
    });
    const { calls, stripe } = stripeMock();
    const cfg = {
      siteUrl: 'https://frontporchgrowth.com',
      feeBps: 100,
      linkSecret: LINK_SECRET,
      webhookSecret: null,
      allowedOrigins: [],
    };
    const env = { ...ON, PHOTO_QUOTE_STRIPE_ACCOUNT_ID: ACCOUNT };
    const approved = await ownerReview(quote.ownerToken, { action: 'approve' }, { env, stripe, cfg });
    assert.equal(approved.ok, true);
    if (!approved.ok) return;
    assert.equal(approved.estimate.total, 1260);
    assert.equal(approved.estimate.depositAmount, 378);
    assert.equal(approved.estimate.depositUrl, 'https://checkout.stripe.com/c/pay/cs_test_photo');
    assert.equal(calls.length, 1);
    assert.equal(calls[0].params.line_items[0].price_data.unit_amount, 37800);
    assert.match(calls[0].params.line_items[0].price_data.product_data.name, /Deposit/);
    assert.equal(calls[0].options?.stripeAccount, ACCOUNT);
    assert.equal(calls[0].params.payment_intent_data?.application_fee_amount, 378);

    const again = await ownerReview(quote.ownerToken, { action: 'approve' }, { env, stripe, cfg });
    assert.equal(again.ok, true);
    assert.equal(calls.length, 1);
  });

  test('missed call texts the upload link only when the flag is on', async () => {
    const off = recorder();
    let prepared = false;
    await handleVoiceStatus(
      signed({ From: '+12565551001', DialCallStatus: 'no-answer' }),
      { ...smsEnv, PHOTO_QUOTE_ENABLED: '' },
      off.send,
      async () => {
        prepared = true;
        return { callerBody: 'should not send' };
      },
    );
    assert.equal(prepared, false);
    assert.equal(off.sent[0].body, DEFAULT_MISSED_CALL_TEXT_TEMPLATE);
    assert.equal(off.sent[0].body.includes('/q/photo/'), false);

    const on = recorder();
    const res = await handleVoiceStatus(
      signed({ From: '+12565551002', DialCallStatus: 'no-answer' }),
      smsEnv,
      on.send,
      preparePhotoQuoteForMissedCall,
    );
    assert.equal(res.outcome?.photoQuote, true);
    assert.match(on.sent[0].body, /https:\/\/frontporchgrowth\.com\/q\/photo\/[A-Za-z0-9_-]+/);
    assert.match(on.sent[0].body, /Reply STOP to opt out/);
    assert.match(on.sent[1].body, /\/q\/photo\/review\//);
    const upload = on.sent[0].body.match(/\/q\/photo\/([A-Za-z0-9_-]+)/);
    assert.ok(upload);
    const page = uploadPageModel(upload[1], ON);
    assert.equal(page.ok && page.state, 'upload');
    assert.match(res.body, /photos of the job/);
  });

  test('pay tokens round-trip and a live Stripe key is refused without calling Stripe', () => {
    const payload = { v: 1 as const, a: ACCOUNT, m: 37800, c: 'USD', n: 'PQ-1001', r: 'pq_ref1234', i: 1_700_000_000 };
    const token = signPayToken(LINK_SECRET, payload);
    assert.deepEqual(verifyPayToken(LINK_SECRET, token), payload);
    assert.equal(verifyPayToken(LINK_SECRET, `${token}x`), null);
    assert.throws(() => platformStripe({}), ConnectNotConfigured);
    assert.throws(() => platformStripe({ STRIPE_SECRET_KEY: 'sk_live_secret' }), ConnectNotConfigured);
    assert.equal(platformStripe({ STRIPE_SECRET_KEY: 'sk_test_secret' }).checkout.sessions.create instanceof Function, true);
  });

  test('deposit checkout can be created directly with the mocked Stripe client', async () => {
    const { calls, stripe } = stripeMock();
    const link = await createDepositCheckout(stripe, {
      siteUrl: 'https://frontporchgrowth.com',
      feeBps: 100,
      linkSecret: LINK_SECRET,
      webhookSecret: null,
      allowedOrigins: [],
    }, {
      accountId: ACCOUNT,
      total: 1260,
      percent: 30,
      currency: 'USD',
      invoiceNumber: 'PQ-1001',
      ref: 'pq_ref1234',
      title: 'Fence from photos',
    });
    assert.equal(link.url, 'https://checkout.stripe.com/c/pay/cs_test_photo');
    assert.equal(link.amount, 378);
    assert.equal(calls[0].params.line_items[0].price_data.unit_amount, 37800);
  });
});
