/**
 * TEST-MODE-ONLY Stripe Checkout for the crew service.
 *
 * Uses its own env var, CREW_SERVICE_STRIPE_TEST_KEY, and refuses anything that does not start with "sk_test_".
 * It never reads STRIPE_SECRET_KEY, so the live key cannot be used here by accident. With no test key set the
 * signup page just records the request ("placeholder checkout"); nothing is charged and no Stripe object is created.
 * Going live is a separate change that needs Cole's explicit approval.
 */

import { crewTier, tierEconomics, type CrewTierKey } from './pricing';

export function stripeTestKey(): string | null {
  const key = process.env.CREW_SERVICE_STRIPE_TEST_KEY?.trim() ?? '';
  return key.startsWith('sk_test_') ? key : null;
}

export function checkoutMode(): 'stripe_test' | 'request' {
  return stripeTestKey() ? 'stripe_test' : 'request';
}

export async function createTestCheckout(input: { tier: CrewTierKey; email: string; origin: string; signupId: string }): Promise<{ id: string; url: string }> {
  const key = stripeTestKey();
  if (!key) throw new Error('Stripe test checkout is not configured.');
  const tier = crewTier(input.tier);
  const econ = tierEconomics(tier);
  const form = new URLSearchParams();
  form.set('mode', 'subscription');
  form.set('customer_email', input.email);
  form.set('client_reference_id', input.signupId);
  form.set('success_url', `${input.origin}/crews?checkout=test-success`);
  form.set('cancel_url', `${input.origin}/crews?checkout=cancelled`);
  form.set('line_items[0][quantity]', '1');
  form.set('line_items[0][price_data][currency]', 'usd');
  form.set('line_items[0][price_data][unit_amount]', String(econ.priceCents));
  form.set('line_items[0][price_data][recurring][interval]', 'month');
  form.set('line_items[0][price_data][product_data][name]', `Crew postcard service: ${tier.name} (TEST)`);
  form.set('metadata[product]', 'crew-postcard-service');
  form.set('metadata[tier]', tier.key);
  form.set('metadata[mode]', 'test');
  const res = await fetch('https://api.stripe.com/v1/checkout/sessions', {
    method: 'POST',
    headers: { authorization: `Bearer ${key}`, 'content-type': 'application/x-www-form-urlencoded' },
    body: form,
  });
  const json = (await res.json().catch(() => ({}))) as { id?: string; url?: string; error?: { message?: string } };
  if (!res.ok || !json.id || !json.url) throw new Error(`Stripe test checkout failed: ${json.error?.message ?? res.status}`);
  return { id: json.id, url: json.url };
}
