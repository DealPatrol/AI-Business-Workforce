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
} as const;

/** Short ladder used in comparison rows and nav. */
export const AEO_LADDER_SHORT = 'Free Gap Report · $497 Sprint · from $1,997/mo';

/** Meta / OG line. Keep <= 155 characters when used as a description. */
export const AEO_SEO_DESCRIPTION =
  'Done-for-you AI search visibility work for local home-service trades: HVAC, plumbing, electrical, roofing and lawn. Free Gap Report. Plans from $1,997/mo.';

/**
 * Process-only guarantees. They cover delivery dates and deliverables, never a result.
 * Do not promise being named or cited, rankings, leads, calls, booked jobs or revenue.
 */
export const GUARANTEE_SPRINT_LINE = 'The Citation Sprint is delivered within 10 business days, or the $497 is refunded.';
export const GUARANTEE_FIXES_LINE = 'Approved fixes go live within 14 days, or the next month is free.';
export const GUARANTEE_REPORT_LINE = 'A report arrives every Friday, or that month is free.';
export const GUARANTEE_DELIVERABLES_LINE = 'All monthly deliverables are completed, or that month is half off.';

export const GUARANTEE_HEADLINE = 'We guarantee the work and the schedule, not what an AI tool says.';

export const GUARANTEE_SHORT =
  'Approved fixes go live within 14 days, or the next month is free. A report every Friday, or that month is free. All monthly deliverables completed, or that month is half off.';

export const GUARANTEE_BODY =
  'Our guarantees cover what we do and when we do it. The Citation Sprint is delivered within 10 business days, or the $497 is refunded. On monthly plans, approved fixes go live within 14 days, or the next month is free. A report arrives every Friday, or that month is free. All monthly deliverables are completed, or that month is half off. We never promise that an AI tool will name or cite you, a ranking, leads, calls or revenue, because nobody controls those. Full terms are in your agreement.';

export const GUARANTEE_LINE_FOUND = GUARANTEE_SHORT;

export const GUARANTEE_LINE_RECOMMENDED = GUARANTEE_SHORT;

export const GUARANTEE_LINE_MARKET_LEADER = GUARANTEE_SHORT;

export const GUARANTEE_FAQ = GUARANTEE_BODY;

export const SETUP_WAIVERS =
  'Found has no setup fee. Recommended setup is waived with a 6-month first term, Market Leader setup with a 12-month first term, or if you prepay the first term. If you bought the Citation Sprint in the last 30 days, its $497 is credited toward month 1 when you upgrade.';

export const AEO_PRICES_SENTENCE =
  'Front Porch Growth’s published prices: a free Competitor Gap Report, a $497 Citation Sprint (one time, credited toward month 1 if you upgrade within 30 days), Found at $1,997 a month with no setup fee (90-day first term), Recommended at $3,497 a month plus $1,250 setup (90-day first term), and Market Leader from $6,997 a month plus $2,500 setup (6-month first term). Recommended setup is waived with a 6-month term, Market Leader setup with a 12-month term, or if you prepay the first term.';

export const AEO_PRICES_FOOTER =
  'Published prices: free Gap Report, $497 Citation Sprint, Found $1,997/mo with no setup fee (90-day first term), Recommended $3,497/mo plus $1,250 setup (90-day first term), Market Leader from $6,997/mo plus $2,500 setup (6-month first term). Monthly plans carry process guarantees and a report every Friday.';

export const SPRINT_CREDIT_LINE =
  '100% credited toward month 1 if you upgrade within 30 days.';

export const NO_PROMISE_TRADES = {
  q: 'Can you guarantee AI will name my shop?',
  a: 'No. Nobody can promise a single AI answer; they change from one run to the next, and we never promise being named or cited, a ranking, leads, calls or revenue. What we guarantee is the work: the Citation Sprint is delivered within 10 business days or the $497 is refunded; approved fixes go live within 14 days or the next month is free; a report arrives every Friday or that month is free; and all monthly deliverables are completed or that month is half off. Full terms are in your agreement.',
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
