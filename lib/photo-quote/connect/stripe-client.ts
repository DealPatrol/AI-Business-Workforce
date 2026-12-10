import { createHmac, timingSafeEqual } from 'node:crypto';
import { ConnectNotConfigured } from './config';
import { ConnectError, type CheckoutCreateParams, type StripeEventLike, type StripeLike } from './service';

/**
 * Fetch-based Stripe client. The stripe npm package is not a dependency of this repo.
 * Live keys are refused unless PHOTO_QUOTE_CONNECT_ALLOW_LIVE=true. Missing keys throw
 * only when a payment is actually started.
 */
export function platformStripe(env: Record<string, string | undefined> = process.env): StripeLike {
  const key = (env.STRIPE_SECRET_KEY || '').trim();
  if (!key) throw new ConnectNotConfigured('STRIPE_SECRET_KEY is missing');
  const allowLive = env.PHOTO_QUOTE_CONNECT_ALLOW_LIVE === 'true' || env.INVOICEJOT_CONNECT_ALLOW_LIVE === 'true';
  if (/^(sk|rk)_live_/.test(key) && !allowLive) {
    throw new ConnectNotConfigured('live Stripe key refused; set PHOTO_QUOTE_CONNECT_ALLOW_LIVE=true to go live');
  }
  return createFetchStripe(key);
}

function notReady(what: string): never {
  throw new ConnectError(`${what} is not set up for photo quotes.`, 501, 'not_implemented');
}

function formEncode(params: CheckoutCreateParams): URLSearchParams {
  const body = new URLSearchParams();
  body.set('mode', params.mode);
  body.set('success_url', params.success_url);
  body.set('cancel_url', params.cancel_url);
  const item = params.line_items[0];
  body.set('line_items[0][quantity]', String(item?.quantity ?? 1));
  body.set('line_items[0][price_data][currency]', item?.price_data.currency ?? 'usd');
  body.set('line_items[0][price_data][unit_amount]', String(item?.price_data.unit_amount ?? 0));
  body.set('line_items[0][price_data][product_data][name]', item?.price_data.product_data.name ?? 'Deposit');
  if (params.client_reference_id) body.set('client_reference_id', params.client_reference_id);
  for (const [key, value] of Object.entries(params.metadata ?? {})) body.set(`metadata[${key}]`, value);
  if (params.payment_intent_data?.description) body.set('payment_intent_data[description]', params.payment_intent_data.description);
  if (params.payment_intent_data?.application_fee_amount) {
    body.set('payment_intent_data[application_fee_amount]', String(params.payment_intent_data.application_fee_amount));
  }
  for (const [key, value] of Object.entries(params.payment_intent_data?.metadata ?? {})) {
    body.set(`payment_intent_data[metadata][${key}]`, value);
  }
  return body;
}

export function constructStripeEvent(payload: string, header: string, secret: string): StripeEventLike {
  const parts = header.split(',').map((part) => part.trim());
  let timestamp = '';
  const signatures: string[] = [];
  for (const part of parts) {
    const [key, value] = part.split('=');
    if (key === 't') timestamp = value || '';
    if (key === 'v1' && value) signatures.push(value);
  }
  const ageSeconds = Math.abs(Math.floor(Date.now() / 1000) - Number(timestamp));
  const expected = createHmac('sha256', secret).update(`${timestamp}.${payload}`, 'utf8').digest('hex');
  const expectedBuf = Buffer.from(expected, 'utf8');
  const valid = Boolean(timestamp) && signatures.length > 0 && Number.isFinite(ageSeconds) && ageSeconds <= 300 && signatures.some((signature) => {
    const actualBuf = Buffer.from(signature, 'utf8');
    return actualBuf.length === expectedBuf.length && timingSafeEqual(actualBuf, expectedBuf);
  });
  if (!valid) throw new Error('Invalid signature');
  return JSON.parse(payload) as StripeEventLike;
}

export function createFetchStripe(secret: string): StripeLike {
  return {
    checkout: {
      sessions: {
        async create(params, options) {
          const headers: Record<string, string> = {
            Authorization: `Bearer ${secret}`,
            'Content-Type': 'application/x-www-form-urlencoded',
          };
          if (options?.stripeAccount) headers['Stripe-Account'] = options.stripeAccount;
          const response = await fetch('https://api.stripe.com/v1/checkout/sessions', {
            method: 'POST',
            headers,
            body: formEncode(params).toString(),
            cache: 'no-store',
          });
          const data = await response.json().catch(() => ({})) as { id?: string; url?: string; error?: { message?: string } };
          if (!response.ok || !data.url) {
            throw new ConnectError(data.error?.message || 'Stripe could not start checkout.', 502, 'stripe_error');
          }
          return { id: data.id, url: data.url };
        },
      },
    },
    paymentIntents: {
      list() {
        return notReady('Payment status');
      },
      async update() {
        return notReady('Payment update');
      },
    },
    webhooks: {
      constructEvent(payload, signature, webhookSecret) {
        return constructStripeEvent(payload, signature, webhookSecret);
      },
    },
    v2: {
      core: {
        accounts: {
          async create() {
            return notReady('Connected accounts');
          },
          async retrieve() {
            return notReady('Connected accounts');
          },
        },
        accountLinks: {
          async create() {
            return notReady('Connected accounts');
          },
        },
      },
    },
  };
}
