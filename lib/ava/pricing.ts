/**
 * Executive Receptionist pricing.
 *
 * Public ladder (approved by Cole, Nov 2026):
 * - Text-Back $97/month, no setup, no AI voice. Not for sale until carrier/A2P
 *   verification is approved (docs/MISSED_CALL_TEXT_BACK.md). The Stripe price exists;
 *   the site keeps it on the waitlist.
 * - Core $397/month, 300 AI minutes then $0.35/min, $497 one-time setup.
 * - Full Shop $789/month, 1,000 AI minutes then $0.25/min, $997 one-time setup.
 * Promo code FOUNDING (coupon STRIPE_AVA_FOUNDING_COUPON_ID) waives setup only.
 * Overage prices are manual invoice items, never Checkout line items
 * (docs/AVA_OVERFLOW_BILLING.md).
 *
 * Overflow, Starter, Growth, Pro, and Elite stay in this map as grandfathered plans.
 * avaPlanForPriceId and /buy/{plan} still resolve them. Do not deactivate those Stripe
 * prices and do not change existing subscriptions.
 */
export const AVA_PLANS = {
  textback: {
    key: 'textback',
    label: 'Text-Back',
    productName: 'Executive Receptionist - Text-Back',
    status: 'public',
    purchasable: false,
    voice: false,
    monthlyCents: 9700,
    monthlyLabel: '$97',
    minutes: 0,
    minutesLabel: 'No AI voice',
    perMinuteLabel: '$97/mo',
    firstMonthCents: null,
    firstMonthLabel: null,
    overageCentsPerMinute: null,
    overageLabel: null,
    setupCents: null,
    setupLabel: null,
    priceEnv: 'STRIPE_AVA_TEXTBACK_PRICE_ID',
    setupPriceEnv: null,
    overagePriceEnv: null,
    couponEnv: null,
    description:
      'No AI voice. Planned at $97 a month with no setup fee. Missed-call texts are not sent until carrier verification is approved, so this plan is a waitlist, not a live checkout.',
    features: [
      'No AI voice receptionist',
      'No setup fee',
      'Not for sale until carrier verification is approved',
      'Join the waitlist. No texts are sent from the site today.',
    ],
    valueNote: '',
    badge: 'Waitlist',
    featured: false,
  },
  core: {
    key: 'core',
    label: 'Core',
    productName: 'Executive Receptionist - Core',
    status: 'public',
    purchasable: true,
    voice: true,
    monthlyCents: 39700,
    monthlyLabel: '$397',
    minutes: 300,
    minutesLabel: '300 minutes',
    perMinuteLabel: '$1.32/min',
    firstMonthCents: null,
    firstMonthLabel: null,
    overageCentsPerMinute: 35,
    overageLabel: '$0.35/min after 300',
    setupCents: 49700,
    setupLabel: '$497',
    priceEnv: 'STRIPE_AVA_CORE_PRICE_ID',
    setupPriceEnv: 'STRIPE_AVA_CORE_SETUP_PRICE_ID',
    overagePriceEnv: 'STRIPE_AVA_CORE_OVERAGE_PRICE_ID',
    couponEnv: null,
    description: 'Ava answers the line. 300 AI minutes a month, then $0.35 a minute on the next invoice. $497 one-time setup.',
    features: [
      '300 AI minutes, then $0.35/min on the next invoice',
      '$497 one-time setup (promo code FOUNDING waives setup)',
      'AI voice answers the calls you forward',
      'Everything listed below',
    ],
    valueNote: '300 AI minutes, then $0.35/min.',
    badge: 'Most shops',
    featured: true,
  },
  fullshop: {
    key: 'fullshop',
    label: 'Full Shop',
    productName: 'Executive Receptionist - Full Shop',
    status: 'public',
    purchasable: true,
    voice: true,
    monthlyCents: 78900,
    monthlyLabel: '$789',
    minutes: 1000,
    minutesLabel: '1,000 minutes',
    perMinuteLabel: '$0.79/min',
    firstMonthCents: null,
    firstMonthLabel: null,
    overageCentsPerMinute: 25,
    overageLabel: '$0.25/min after 1,000',
    setupCents: 99700,
    setupLabel: '$997',
    priceEnv: 'STRIPE_AVA_FULLSHOP_PRICE_ID',
    setupPriceEnv: 'STRIPE_AVA_FULLSHOP_SETUP_PRICE_ID',
    overagePriceEnv: 'STRIPE_AVA_FULLSHOP_OVERAGE_PRICE_ID',
    couponEnv: null,
    description: 'For the busiest lines. 1,000 AI minutes a month, then $0.25 a minute on the next invoice. $997 one-time setup.',
    features: [
      '1,000 AI minutes, then $0.25/min on the next invoice',
      '$997 one-time setup (promo code FOUNDING waives setup)',
      'AI voice answers the calls you forward',
      'Everything listed below',
    ],
    valueNote: '1,000 AI minutes, then $0.25/min.',
    badge: '',
    featured: false,
  },
  overflow: {
    key: 'overflow',
    label: 'Overflow',
    productName: 'Executive Receptionist - Overflow',
    status: 'grandfathered',
    purchasable: true,
    voice: true,
    monthlyCents: 2500,
    monthlyLabel: '$25',
    minutes: 60,
    minutesLabel: '60 minutes',
    perMinuteLabel: '$0.42/min',
    firstMonthCents: null,
    firstMonthLabel: null,
    overageCentsPerMinute: 100,
    overageLabel: '$1/min after 60',
    setupCents: null,
    setupLabel: null,
    priceEnv: 'STRIPE_AVA_OVERFLOW_PRICE_ID',
    setupPriceEnv: null,
    overagePriceEnv: 'STRIPE_AVA_OVERFLOW_MINUTE_PRICE_ID',
    couponEnv: null,
    description: 'Grandfathered. Ava covers your line during set hours or as overflow when you can’t pick up.',
    features: [
      '60 minutes included, then $1/min after 60',
      'Answers your calls 24/7',
      'Captures the caller’s name, number, and what they need',
      'Emails you a summary of every call',
    ],
    valueNote: '',
    badge: '',
    featured: false,
  },
  starter: {
    key: 'starter',
    label: 'Starter',
    productName: 'Executive Receptionist - Starter',
    status: 'grandfathered',
    purchasable: true,
    voice: true,
    monthlyCents: 7900,
    monthlyLabel: '$79',
    minutes: 100,
    minutesLabel: '100 minutes',
    perMinuteLabel: '$0.79/min',
    firstMonthCents: 100,
    firstMonthLabel: '$1',
    overageCentsPerMinute: null,
    overageLabel: null,
    setupCents: null,
    setupLabel: null,
    priceEnv: 'STRIPE_AVA_STARTER_PRICE_ID',
    setupPriceEnv: null,
    overagePriceEnv: null,
    couponEnv: 'STRIPE_AVA_STARTER_FIRST_MONTH_COUPON_ID',
    description: 'Grandfathered. First month $1, then $79/month, for shops already on this plan.',
    features: ['100 minutes of Ava answering each month', 'Everything listed below'],
    valueNote: '',
    badge: '',
    featured: false,
  },
  growth: {
    key: 'growth',
    label: 'Growth',
    productName: 'Executive Receptionist - Growth',
    status: 'grandfathered',
    purchasable: true,
    voice: true,
    monthlyCents: 19700,
    monthlyLabel: '$197',
    minutes: 300,
    minutesLabel: '300 minutes',
    perMinuteLabel: '$0.66/min',
    firstMonthCents: null,
    firstMonthLabel: null,
    overageCentsPerMinute: null,
    overageLabel: null,
    setupCents: null,
    setupLabel: null,
    priceEnv: 'STRIPE_AVA_GROWTH_PRICE_ID',
    setupPriceEnv: null,
    overagePriceEnv: null,
    couponEnv: null,
    description: 'Grandfathered. 300 minutes at the price this plan was sold at.',
    features: ['300 minutes of Ava answering each month', 'Everything listed below'],
    valueNote: '',
    badge: '',
    featured: false,
  },
  pro: {
    key: 'pro',
    label: 'Pro',
    productName: 'Executive Receptionist - Pro',
    status: 'grandfathered',
    purchasable: true,
    voice: true,
    monthlyCents: 39700,
    monthlyLabel: '$397',
    minutes: 1200,
    minutesLabel: '1,200 minutes',
    perMinuteLabel: '$0.33/min',
    firstMonthCents: null,
    firstMonthLabel: null,
    overageCentsPerMinute: null,
    overageLabel: null,
    setupCents: null,
    setupLabel: null,
    priceEnv: 'STRIPE_AVA_PRO_PRICE_ID',
    setupPriceEnv: null,
    overagePriceEnv: null,
    couponEnv: null,
    description: 'Grandfathered. 1,200 minutes at the price this plan was sold at.',
    features: ['1,200 minutes of Ava answering each month', 'Everything listed below'],
    valueNote: '',
    badge: '',
    featured: false,
  },
  elite: {
    key: 'elite',
    label: 'Elite',
    productName: 'Executive Receptionist - Elite',
    status: 'grandfathered',
    purchasable: true,
    voice: true,
    monthlyCents: 78900,
    monthlyLabel: '$789',
    minutes: 2000,
    minutesLabel: '2,000 minutes',
    perMinuteLabel: '$0.39/min',
    firstMonthCents: null,
    firstMonthLabel: null,
    overageCentsPerMinute: null,
    overageLabel: null,
    setupCents: null,
    setupLabel: null,
    priceEnv: 'STRIPE_AVA_ELITE_PRICE_ID',
    setupPriceEnv: null,
    overagePriceEnv: null,
    couponEnv: null,
    description: 'Grandfathered. 2,000 minutes at the price this plan was sold at.',
    features: ['2,000 minutes of Ava answering each month', 'Everything listed below'],
    valueNote: '',
    badge: '',
    featured: false,
  },
} as const;

export type AvaPlanKey = keyof typeof AVA_PLANS;
export type AvaPlan = (typeof AVA_PLANS)[AvaPlanKey];

export const AVA_PLAN_KEYS = Object.keys(AVA_PLANS) as AvaPlanKey[];

/** Plans shown on pricing pages. Grandfathered keys stay out of this list. */
export const AVA_PUBLIC_PLAN_KEYS = AVA_PLAN_KEYS.filter((key) => AVA_PLANS[key].status === 'public');

/** True on the AI voice plans. Text-Back does not answer calls. */
export const AVA_PLAN_INCLUDES = [
  'Answers your business line 24/7 with a greeting written for your shop',
  'Takes the caller’s name, callback number, address, and what the job is',
  'Emails you a summary of every call',
  'Switches to Spanish when the caller does',
  'Flags emergencies so you see them first',
  'Your Desk: every call and lead in one place',
  'Month to month. Cancel anytime.',
] as const;

/** Shared offer facts used across the site. */
export const AVA_OFFER = {
  summary:
    'Three plans: Text-Back $97 a month (no setup, no AI voice; waitlist until carrier verification, not for sale yet), Core $397 a month (300 AI minutes, then $0.35/min) with a $497 one-time setup, and Full Shop $789 a month (1,000 AI minutes, then $0.25/min) with a $997 one-time setup. Promo code FOUNDING waives the setup fee. Month to month. Cancel anytime.',
  starterIntro: 'Starter is grandfathered: first month $1, then $79/month, only on existing /buy/starter links.',
  renewalNote: 'Plans renew monthly at the listed price until you cancel. Cancel anytime.',
  guarantee:
    "30-day money-back guarantee: if you are not satisfied within 30 days of signing up for Core or Full Shop, email colecollins763@gmail.com and we refund your first month's subscription. The one-time setup fee is not refundable (promo code FOUNDING waives it), and extra minutes billed after the first month are not covered.",
  guaranteeShort: "30-day money-back guarantee on your first month's subscription. The setup fee is not covered (promo code FOUNDING waives it).",
  guaranteeDays: 30,
  overageNote:
    'Core includes 300 AI minutes, then $0.35 per minute. Full Shop includes 1,000 AI minutes, then $0.25 per minute. Those extra minutes are added to the next invoice. They are not a Checkout line item. Text-Back has no AI voice minutes and is not for sale until carrier verification is approved. Overflow, Starter, Growth, Pro, and Elite stay on the terms they were sold with. Overflow is the grandfathered plan that bills $1 per minute after 60.',
  overflowLine: 'Overflow is grandfathered at $25/month: 60 minutes included, then $1/min after 60, billed on the next invoice.',
  demoUrl: 'https://elevenlabs.io/app/talk-to?agent_id=agent_0001m6k8pwnaebqver0sztwknn72',
  contactPhoneDisplay: '(256) 595-3354',
  contactPhoneHref: 'tel:+12565953354',
  contactEmail: 'colecollins763@gmail.com',
  setupCity: 'Gadsden',
  footerLine: 'Executive Receptionist is operated by Cole Collins DBA Executive Receptionist, 12476 County Road 747, Hanceville, AL 35077',
} as const;

export function isAvaPlanKey(value: string): value is AvaPlanKey {
  return Object.prototype.hasOwnProperty.call(AVA_PLANS, value);
}

/** Smallest public AI-voice plan whose included minutes cover the estimate. Past Full Shop, Full Shop. */
export function avaVoicePlanForMinutes(minutes: number): AvaPlanKey {
  const voice = AVA_PUBLIC_PLAN_KEYS.filter((key) => AVA_PLANS[key].voice && AVA_PLANS[key].minutes > 0);
  for (const key of voice) {
    if (AVA_PLANS[key].minutes >= minutes) return key;
  }
  return voice[voice.length - 1] ?? 'fullshop';
}

/** "Core $397/month, 300 minutes" style line. */
export function avaPlanPriceLine(planKey: AvaPlanKey = 'core') {
  const plan = AVA_PLANS[planKey];
  return `${plan.label} ${plan.monthlyLabel}/month, ${plan.minutesLabel} included`;
}

/** What the buyer pays today and after, for one plan. */
export function avaPlanBillingLine(planKey: AvaPlanKey) {
  const plan = AVA_PLANS[planKey];
  if (!plan.purchasable) {
    return `${plan.monthlyLabel}/month planned. No setup fee and no AI voice. Not for sale until carrier verification is approved.`;
  }
  const setup = plan.setupLabel ? ` ${plan.setupLabel} one-time setup.` : '';
  const over = plan.overageLabel ? ` ${plan.minutesLabel} included, then ${plan.overageLabel}, billed on the next invoice.` : '';
  if (plan.firstMonthLabel) {
    return `First month ${plan.firstMonthLabel}, then ${plan.monthlyLabel}/month. Renews automatically. Cancel anytime.`;
  }
  return `${plan.monthlyLabel}/month, billed today and monthly after.${setup}${over} Cancel anytime.`;
}

export function avaPricingSummaryCopy() {
  return AVA_OFFER.summary;
}
