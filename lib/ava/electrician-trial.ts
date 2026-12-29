import { AVA_PLANS } from '@/lib/ava/pricing';
import { buildAvaCheckoutParams, readStripePriceId } from '@/lib/stripe-checkout';

export const AVA_ELECTRICIAN_TRIAL_OFFER = 'electrician_core_trial_14d';
export const AVA_ELECTRICIAN_TRIAL_DAYS = 14;

/** Private campaign only. Do not hook this into /api/checkout or a public plan selector. */
export function buildElectricianTrialParams(input: {
  origin: string;
  /** A Core price verified against the same Stripe sandbox or account creating the session. */
  corePriceId: string;
}) {
  const priceId = readStripePriceId(input.corePriceId);
  if (!priceId) throw new Error('A verified Core price is required');
  const core = AVA_PLANS.core;
  // Fail closed rather than silently changing a quoted campaign price or introducing a setup fee.
  if (core.monthlyCents !== 39700 || core.setupCents !== null || core.firstMonthCents !== null) {
    throw new Error('The Core catalog no longer matches the electrician trial terms');
  }

  const params = buildAvaCheckoutParams({ origin: input.origin, planKey: 'core', priceId });
  params.delete('allow_promotion_codes');
  params.delete('metadata[overage_cents]');
  params.delete('subscription_data[metadata][overage_cents]');
  params.set('subscription_data[trial_period_days]', String(AVA_ELECTRICIAN_TRIAL_DAYS));
  params.set('subscription_data[trial_settings][end_behavior][missing_payment_method]', 'cancel');
  params.set('metadata[offer]', AVA_ELECTRICIAN_TRIAL_OFFER);
  params.set('subscription_data[metadata][offer]', AVA_ELECTRICIAN_TRIAL_OFFER);
  params.set('subscription_data[metadata][trial_overage_waived]', 'true');
  params.set('cancel_url', `${input.origin}/receptionist/electrical#demo`);
  params.set(
    'custom_text[submit][message]',
    'Today: $0. Cancel before the 14-day trial ends and pay $0 total. Otherwise, $397/month beginning at trial end; renews automatically until canceled. No setup fee or trial usage charges. After trial: 300 AI minutes/month, then $0.35/min.',
  );
  return params;
}
