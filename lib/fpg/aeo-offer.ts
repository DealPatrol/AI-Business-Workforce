/**
 * Locked Front Porch Growth AI Search Visibility offer (Cole, Nov 25–26, 2026).
 * Source of truth for live-site prices, terms and guarantee copy.
 * Never put "ChatGPT" in a product name, plan name or page title.
 */

export const CITATION_SPRINT_PAYMENT_URL = 'https://buy.stripe.com/00wfZj2Vg68l05Hbus0Ba0k';
/** Found is $1,997/mo with no setup fee (Cole, Dec 1, 2026). This link has only the $1,997/mo line item. */
export const FOUND_PAYMENT_URL = 'https://buy.stripe.com/9B64gBanIfIVaKleGE0Ba0m';
export const RECOMMENDED_PAYMENT_URL = 'https://buy.stripe.com/3cI14p2Vg8gt8CdgOM0Ba0n';
/** Used when Cole agrees to waive setup (6-month term or prepay). Not a public button. */
export const RECOMMENDED_SETUP_WAIVED_PAYMENT_URL = 'https://buy.stripe.com/dRmfZj1RceER3hT6a80Ba0o';

export const AEO_PRICES = {
  sprint: 497,
  found: 1997,
  recommended: 3497,
  marketLeader: 6997,
  recommendedSetup: 1250,
  marketLeaderSetup: 2500,
  pwnSetup: 497,
  pwnFound: 2297,
  pwnRecommended: 3797,
  extraLocationFoundRec: 500,
  extraLocationMarketLeader: 1500,
} as const;

export const AEO_PRICE_LABELS = {
  sprint: '$497',
  found: '$1,997',
  recommended: '$3,497',
  marketLeader: '$6,997+',
  recommendedSetup: '$1,250',
  marketLeaderSetup: '$2,500',
  pwnSetup: '$497',
  pwnFound: '$2,297',
  pwnRecommended: '$3,797',
} as const;

/** Short ladder used in comparison rows and nav. */
export const AEO_LADDER_SHORT = 'Free Gap Report · $497 Sprint · from $1,997/mo';

/** Meta / OG line. Keep <= 155 characters when used as a description. */
export const AEO_SEO_DESCRIPTION =
  'Get named in ChatGPT, Google AI Overviews and Perplexity: trades, dental, med spa, law, B2B. Free Gap Report. Plans from $1,997/mo.';

export const GUARANTEE_HEADLINE = 'Named in ChatGPT or Google AI Overviews, or we work free until you are.';

export const GUARANTEE_SHORT =
  'By day 90 you’re named in at least 3 of your 10 money questions on Found, 4 on Recommended, or 5 on Market Leader (per market) in ChatGPT or Google AI Overviews, or we work free (up to 90 more days, then your last month back). Visibility only; never calls, cases, patients or revenue.';

export const GUARANTEE_BODY =
  'In week 1 we agree on your 10 money questions: the questions your buyers actually ask, like “best plumber in Gadsden AL.” By day 90, you’ll be named in at least 3 of those 10 questions in ChatGPT or Google AI Overviews on Found, 4 on Recommended, or 5 on Market Leader (per market). If you’re not, we keep working free until you are, for up to 90 more days. If we still haven’t hit it, we refund your last paid month. This guarantee covers AI visibility only. It never covers calls, leads, cases, patients, bookings or revenue, and we never promise a #1 spot. Full terms are in your agreement.';

export const GUARANTEE_LINE_FOUND =
  'By day 90 you’re named in at least 3 of your 10 money questions in ChatGPT or Google AI Overviews, or we work free (up to 90 more days, then your last month back). Visibility only; never calls, cases, patients or revenue.';

export const GUARANTEE_LINE_RECOMMENDED =
  'By day 90 you’re named in at least 4 of your 10 money questions in ChatGPT or Google AI Overviews, or we work free (up to 90 more days, then your last month back). Visibility only; never calls, cases, patients or revenue.';

export const GUARANTEE_LINE_MARKET_LEADER =
  'By day 90 you’re named in at least 5 of your 10 money questions per market in ChatGPT or Google AI Overviews, or we work free (up to 90 more days, then your last month back). Visibility only; never calls, cases, patients or revenue.';

export const GUARANTEE_FAQ = GUARANTEE_BODY;

export const GUARANTEE_REGULATED =
  'Visibility and deliverables only. No outcome promises. In week 1 we agree on your 10 money questions. By day 90 you’ll be named in at least 3 of them on Found, 4 on Recommended, or 5 on Market Leader in ChatGPT or Google AI Overviews, or we keep working free for up to 90 more days, then refund your last paid month. We also promise every listed monthly deliverable; miss one and that month is 50% off. We don’t promise patients, cases, treatments, case results or revenue, and every piece of content is approved by your designated compliance approver before it’s published. Full terms are in your agreement.';

export const SETUP_WAIVERS =
  'Found has no setup fee. Recommended setup is waived with a 6-month first term, Market Leader setup with a 12-month first term, or if you prepay the first term. If you bought the Citation Sprint in the last 30 days, its $497 is credited toward month 1 when you upgrade.';

export const AEO_PRICES_SENTENCE =
  'Front Porch Growth’s published prices: a free Competitor Gap Report, a $497 Citation Sprint (one time, credited toward month 1 if you upgrade within 30 days), Found at $1,997 a month with no setup fee (90-day first term), Recommended at $3,497 a month plus $1,250 setup (90-day first term), and Market Leader from $6,997 a month plus $2,500 setup (6-month first term), or Pay When Named ($497 setup, then $2,297 or $3,797 a month once named). Recommended setup is waived with a 6-month term, Market Leader setup with a 12-month term, or if you prepay the first term.';

export const AEO_PRICES_FOOTER =
  'Published prices: free Gap Report, $497 Citation Sprint, Found $1,997/mo with no setup fee (90-day first term), Recommended $3,497/mo plus $1,250 setup (90-day first term), Market Leader from $6,997/mo plus $2,500 setup (6-month first term), or Pay When Named. Monthly plans carry a visibility guarantee and a report every Friday.';

export const PWN_BODY =
  'On Found or Recommended, pay the $497 setup, then nothing monthly until you are named on 3 of your 10 money questions in our logged checks for two consecutive weekly runs. Then Found is $2,297 a month and Recommended is $3,797, with a 3-month minimum. If it has not happened by day 90, you owe nothing more and keep everything we built. Limited spots each month.';

export const SPRINT_CREDIT_LINE =
  '100% credited toward month 1 if you upgrade within 30 days.';

export const NO_PROMISE_TRADES = {
  q: 'Can you guarantee AI will name my shop?',
  a: 'No one can promise a single AI answer; they change from one run to the next. Monthly plans promise a visibility number: by day 90 you’re named in at least 3 of your 10 money questions on Found, 4 on Recommended, or 5 on Market Leader (per market) in ChatGPT or Google AI Overviews. If not, we work free for up to 90 more days, then refund your last paid month. This covers visibility only — never calls, leads, cases, patients, bookings or revenue — and we never promise a #1 spot. Full terms are in your agreement. Pay When Named lets you skip the monthly bill until you are named.',
};


function firstQueryValue(value: string | string[] | undefined): string {
  if (Array.isArray(value)) return (value[0] ?? '').trim();
  return (value ?? '').trim();
}

/**
 * Confirmation copy for Stripe return URLs on /ai-search-visibility.
 * Handles ?paid=sprint|found|recommended and optional &setup=waived.
 */
export function paidThankYouMessage(
  paid: string | string[] | undefined,
  setup?: string | string[] | undefined,
): string | null {
  const plan = firstQueryValue(paid).toLowerCase();
  const waived = firstQueryValue(setup).toLowerCase() === 'waived';
  if (plan === 'sprint') {
    return 'Thanks — your Citation Sprint payment went through. Cole will email you within one business day to collect access and start the 10-business-day work.';
  }
  if (plan === 'found') {
    // Found has no setup fee, so ?setup=waived (set on the live Found link) reads the same as no param.
    return 'Thanks — your Found plan payment went through. Cole will email you within one business day to start onboarding and agree on your 10 money questions.';
  }
  if (plan === 'recommended') {
    return waived
      ? 'Thanks — your Recommended plan payment went through, with the setup fee waived. Cole will email you within one business day to start onboarding and agree on your 10 money questions.'
      : 'Thanks — your Recommended plan payment went through, including the $1,250 setup fee. Cole will email you within one business day to start onboarding and agree on your 10 money questions.';
  }
  return null;
}

/** 12 months for the price of 10 ("2 months free"). Applies to the monthly AI Search Visibility plans. */
export const ANNUAL_PREPAY_MONTHS_PAID = 10;

export function annualPrepayCents(monthlyDollars: number) {
  return monthlyDollars * ANNUAL_PREPAY_MONTHS_PAID * 100;
}

function dollars(value: number) {
  return `$${value.toLocaleString('en-US')}`;
}

export const ANNUAL_PREPAY = {
  found: { name: 'Found', monthly: AEO_PRICES.found, annual: AEO_PRICES.found * ANNUAL_PREPAY_MONTHS_PAID },
  recommended: { name: 'Recommended', monthly: AEO_PRICES.recommended, annual: AEO_PRICES.recommended * ANNUAL_PREPAY_MONTHS_PAID },
} as const;

export const ANNUAL_PREPAY_LABELS = {
  found: dollars(ANNUAL_PREPAY.found.annual),
  recommended: dollars(ANNUAL_PREPAY.recommended.annual),
  foundSaves: dollars(AEO_PRICES.found * 2),
  recommendedSaves: dollars(AEO_PRICES.recommended * 2),
} as const;

/**
 * Stripe Payment Link URLs for annual prepay. EMPTY ON PURPOSE: no annual Stripe prices exist yet, and creating
 * live Stripe objects needs Cole's approval. While a URL is empty the pricing page shows an email link instead
 * of a pay button, so nothing points at a link that does not exist. Paste the buy.stripe.com URL here once the
 * annual price and link are created (Found $19,970 once a year; Recommended $34,970 once a year).
 */
export const ANNUAL_PAYMENT_URLS: { found: string; recommended: string } = { found: '', recommended: '' };

export function annualPaymentUrl(plan: 'found' | 'recommended', urls: { found: string; recommended: string } = ANNUAL_PAYMENT_URLS) {
  const url = urls[plan];
  return /^https:\/\/buy\.stripe\.com\/[A-Za-z0-9_]+$/.test(url) ? url : '';
}

export const EXTRA_LOCATION = {
  foundRecommendedMonthly: AEO_PRICES.extraLocationFoundRec,
  marketLeaderMonthly: AEO_PRICES.extraLocationMarketLeader,
  foundRecommendedLabel: dollars(AEO_PRICES.extraLocationFoundRec),
  marketLeaderLabel: dollars(AEO_PRICES.extraLocationMarketLeader),
} as const;

export const MONTHLY_OFFERS: Array<{ name: string; price: number }> = [
  { name: 'Found', price: AEO_PRICES.found },
  { name: 'Recommended', price: AEO_PRICES.recommended },
  { name: 'Market Leader', price: AEO_PRICES.marketLeader },
];

/**
 * Optional paid next step shown after someone requests the free Gap Report.
 * Scope comes from the Citation Sprint tier on /ai-search-visibility; the price and link are the
 * live ones above. Nothing here changes a price. Keep the "optional" and "free either way" wording.
 */
export const SPRINT_NEXT_STEP = {
  heading: 'Want the fixes started now? (optional)',
  intro: 'The report stays free either way. If you would rather skip the wait and have us start on the fixes, the Citation Sprint is a one-time paid first step.',
  price: AEO_PRICE_LABELS.sprint,
  priceNote: 'one time · delivered in 10 business days',
  includes: [
    '25 customer questions checked on 4 AI tools, 2 runs each, with the full log',
    'Schema on your homepage and 1 service page',
    '1 answer-first page for your biggest gap',
    'Google Business Profile and listings fix list',
    '30-minute walkthrough',
  ],
  credit: SPRINT_CREDIT_LINE,
  ctaLabel: `Pay ${AEO_PRICE_LABELS.sprint} for the Sprint`,
  ctaHref: CITATION_SPRINT_PAYMENT_URL,
  detailsLabel: 'See exactly what is included',
  detailsHref: '/ai-search-visibility',
} as const;
