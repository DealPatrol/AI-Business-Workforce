import { buildElectricianTrialParams } from '@/lib/ava/electrician-trial';
import { createStripeCheckoutSession, readStripePriceId, STRIPE_API_VERSION } from '@/lib/stripe-checkout';

async function main() {
  const secret = process.env.AVA_TRIAL_STRIPE_TEST_KEY?.trim() ?? '';
  const corePriceId = readStripePriceId(process.env.AVA_TRIAL_STRIPE_TEST_CORE_PRICE_ID);
  const origin = new URL(process.env.AVA_TRIAL_PREVIEW_ORIGIN ?? 'http://localhost:3000');
  const isLocal = origin.hostname === 'localhost' || origin.hostname === '127.0.0.1';
  if (
    !/^(?:sk|rk)_test_[A-Za-z0-9]+$/.test(secret) ||
    !corePriceId ||
    (!isLocal && (origin.protocol !== 'https:' || !origin.hostname.endsWith('.vercel.app'))) ||
    origin.href !== origin.origin + '/'
  ) throw new Error('Use a test Stripe key, sandbox Core price, and bare local or Vercel preview origin');

  const response = await fetch(`https://api.stripe.com/v1/prices/${corePriceId}`, {
    headers: { Authorization: `Bearer ${secret}`, 'Stripe-Version': STRIPE_API_VERSION },
  });
  if (!response.ok) throw new Error(`Unable to verify sandbox Core price (HTTP ${response.status})`);
  const price = await response.json();
  if (
    price.id !== corePriceId || price.livemode !== false || price.active !== true ||
    price.type !== 'recurring' || price.currency !== 'usd' || price.unit_amount !== 39700 ||
    price.recurring?.interval !== 'month' || price.recurring?.interval_count !== 1 ||
    price.recurring?.usage_type !== 'licensed'
  ) throw new Error('Sandbox price must be an active USD $397 monthly flat-rate price');

  const params = buildElectricianTrialParams({ origin: origin.origin, corePriceId });
  params.set('integration_identifier', 'ava_electrician_trial_cgfvmirz');
  const result = await createStripeCheckoutSession(secret, params);
  if ('error' in result) throw new Error('Stripe did not create the sandbox Checkout Session');
  // The URL is for the sandbox operator, not for real customers.
  console.log(result.url);
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : 'Sandbox Checkout failed');
  process.exitCode = 1;
});
