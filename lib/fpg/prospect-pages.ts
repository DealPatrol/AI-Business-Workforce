/**
 * Personalized /for/<shop-slug> close pages for Cole's phone calls.
 * Shop name and town come only from rows 1–8 of the Dec 1, 2026 call list.
 * Do not invent contacts, testimonials, stats, or extra shop details.
 */

import { AVA_DEMO_LINE } from '@/lib/ava/demo-line';

/** Locked AI Answer Guarantee wording from revenue-empire/offers/ai-answer-guarantee/spec.md §2. */
export const AI_ANSWER_GUARANTEE_TEXT =
  "If your shop isn't named in the answer for at least 3 of 10 tracked local queries within 60 days, your next month is free. A query counts when at least two of these four — ChatGPT, Perplexity, Google AI Overviews, and Gemini — name your business in the answer. We lock the 10 queries with you at kickoff and score them on the same day each month. Paid ads and wrong-business matches don't count.";

/** Locked Catch-5 wording from the same spec, already approved for Core and Elite. */
export const CATCH_5_TEXT =
  "If Ava doesn't catch at least 5 missed calls in your first 30 days, your next month is free. Spam, vendors, and wrong numbers don't count, and spam is credited.";

/**
 * Live Workspace (acct_1TfxBvRJZZUpaweB) payment link used for Core $397/mo, no setup fee.
 *
 * Stripe product name is "Executive Receptionist - Pro" (1,200 included minutes),
 * $397/mo recurring only. This is the only active $397/mo Ava link without a setup fee.
 * The newer "Core" link (https://buy.stripe.com/cNicN753oeERcSteGE0Ba0s,
 * plink_1Uh7BgRJZZUpaweBrCtpk2Cz) is $397/mo plus a $497 setup fee, so it was not used.
 */
export const CORE_PAYMENT_URL = 'https://buy.stripe.com/bJe28t3ZkbsF7y9dCA0Ba07';
export const CORE_PAYMENT_LINK_ID = 'plink_1Ub3vqRJZZUpaweBoYiJLVqQ';
export const CORE_PAYMENT_PRODUCT_NAME = 'Executive Receptionist - Pro';

/**
 * Live Workspace payment link used for Elite $789/mo, no setup fee.
 *
 * Stripe product name is "Executive Receptionist - Elite" (2,000 included minutes),
 * $789/mo recurring only. The "Full Shop" $789 link
 * (https://buy.stripe.com/dRm14panI54hcSt7ec0Ba0t, plink_1Uh7BhRJZZUpaweB85MdtuIO)
 * is $789/mo plus a $997 setup fee, so it was not used.
 */
export const ELITE_PAYMENT_URL = 'https://buy.stripe.com/4gM00lcvQ1S54lX2XW0Ba08';
export const ELITE_PAYMENT_LINK_ID = 'plink_1Ub3vtRJZZUpaweBKIjs00pC';
export const ELITE_PAYMENT_PRODUCT_NAME = 'Executive Receptionist - Elite';

export const PROSPECT_DEMO_LINE = AVA_DEMO_LINE;

export type ProspectShop = {
  slug: string;
  name: string;
  town: string;
};

/** Rows 1–8 of /workspace/growth-desk/call-list-2026-12-01.csv, name and town only. */
export const PROSPECT_SHOPS: readonly ProspectShop[] = [
  { slug: 'dye-hvac', name: 'Dye HVAC', town: 'Cullman, AL' },
  { slug: 'davis-heating-cooling', name: 'Davis Heating & Cooling', town: 'Guntersville, AL' },
  { slug: 'early-services', name: 'Early Services Inc.', town: 'Decatur, AL' },
  { slug: 'bama-air-systems', name: 'Bama Air Systems Mechanical Contractors', town: 'Cullman, AL' },
  { slug: 'jackson-plumbing', name: 'Jackson Plumbing, Heating & Cooling', town: 'Decatur, AL' },
  { slug: 'us-hvac-services', name: 'US HVAC Services', town: 'Madison / Huntsville, AL' },
  { slug: 'blake-brothers', name: 'Blake Brothers Service Corp.', town: 'Huntsville, AL' },
  { slug: 'all-systems-go', name: 'All Systems Go Heating & Cooling', town: 'Southside / Gadsden, AL' },
] as const;

const shopsBySlug = new Map(PROSPECT_SHOPS.map((shop) => [shop.slug, shop]));

export function prospectShopBySlug(slug: string): ProspectShop | undefined {
  return shopsBySlug.get(slug);
}

export function prospectPath(slug: string) {
  return `/for/${slug}`;
}

export function paymentUrlForPlan(plan: 'core' | 'elite', slug: string) {
  const base = plan === 'core' ? CORE_PAYMENT_URL : ELITE_PAYMENT_URL;
  const url = new URL(base);
  url.searchParams.set('client_reference_id', slug);
  return url.toString();
}

export function prospectPageTitle(shop: ProspectShop) {
  return `${shop.name} in ${shop.town}`;
}

export function prospectPageDescription(shop: ProspectShop) {
  return `For ${shop.name} in ${shop.town}. Call the demo line, or start Core ($397/mo) or Elite ($789/mo). No setup fee.`;
}

export const PROSPECT_PLANS = [
  {
    key: 'core' as const,
    name: 'Core',
    priceLabel: '$397',
    period: '/mo',
    summary: 'No setup fee. Month to month.',
    includesGuarantee: false,
    startLabel: 'Start Core',
  },
  {
    key: 'elite' as const,
    name: 'Elite',
    priceLabel: '$789',
    period: '/mo',
    summary: 'Includes AI Answer Guarantee at no extra charge. No setup fee. Month to month.',
    includesGuarantee: true,
    startLabel: 'Start Elite',
  },
] as const;
