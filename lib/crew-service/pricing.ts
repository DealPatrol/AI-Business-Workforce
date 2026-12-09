/**
 * Monthly "we scan your town and mail it" service for local pressure-washing crews.
 *
 * Price = FPG service fee + cards x the published per-card price. No new per-card number is invented:
 *   - Per-card price  : $3.54 (4x6, postage + printing + mailing), from lib/postcards/pricing.ts
 *   - Per-card COST   : $1.18 = $3.54 / 3. That file states the per-card price is 3x the supplier cost,
 *                       so the implied supplier cost is a third of it. (Lob is test-mode only in this repo,
 *                       so there is no Lob invoice to read a cost from.)
 *   - Service fee     : $197 / month, FPG's charge for the scan, scoring, personal QR pages, booking
 *                       routing and the monthly report. PROPOSED, needs Cole's OK.
 * Cost side also counts card-processing fees (2.9% + $0.30, Stripe's standard US card rate) on the monthly charge.
 * FPG labor and the optional AI preview are NOT counted: scans run on free public imagery and the free digital preview.
 */

import { POSTCARD_MIN_QUANTITY, POSTCARD_SIZES } from '@/lib/postcards/pricing';

export const CARD_PRICE_CENTS = POSTCARD_SIZES['4x6'].unitCents; // 354
/** Implied supplier cost per 4x6 card. Per-card price is 3x supplier cost (see lib/postcards/pricing.ts). */
export const CARD_COST_CENTS = Math.round(CARD_PRICE_CENTS / 3); // 118
export const SERVICE_FEE_CENTS = 19700;
export const PROCESSING_PERCENT = 0.029;
export const PROCESSING_FIXED_CENTS = 30;

export type CrewTierKey = 'starter' | 'crew' | 'town';

export type CrewTier = {
  key: CrewTierKey;
  name: string;
  cardsPerMonth: number;
  blurb: string;
};

export const CREW_TIERS: readonly CrewTier[] = [
  { key: 'starter', name: 'Starter', cardsPerMonth: 100, blurb: 'One neighborhood a month.' },
  { key: 'crew', name: 'Crew', cardsPerMonth: 250, blurb: 'A few neighborhoods a month.' },
  { key: 'town', name: 'Town', cardsPerMonth: 500, blurb: 'Most of a small town, a few streets at a time.' },
];

export function isCrewTierKey(value: unknown): value is CrewTierKey {
  return value === 'starter' || value === 'crew' || value === 'town';
}

export function crewTier(key: CrewTierKey): CrewTier {
  const tier = CREW_TIERS.find((t) => t.key === key);
  if (!tier) throw new Error(`Unknown tier ${key}`);
  return tier;
}

export type TierEconomics = {
  key: CrewTierKey;
  cards: number;
  /** What the crew pays each month. */
  priceCents: number;
  cardsRevenueCents: number;
  serviceFeeCents: number;
  /** Mail cost: cards x implied supplier cost. */
  mailCostCents: number;
  processingCents: number;
  contributionCents: number;
  /** contribution / price, 0..1 */
  margin: number;
  /** Effective price per card (price / cards). */
  perCardAllInCents: number;
  /** Booked jobs at the $150 minimum quote needed to cover one month's price. Arithmetic, not a forecast. */
  breakEvenJobsAtMinQuote: number;
};

export const MIN_QUOTE_DOLLARS = 150;

export function tierEconomics(tier: CrewTier): TierEconomics {
  const cards = tier.cardsPerMonth;
  const cardsRevenueCents = cards * CARD_PRICE_CENTS;
  const priceCents = cardsRevenueCents + SERVICE_FEE_CENTS;
  const mailCostCents = cards * CARD_COST_CENTS;
  const processingCents = Math.round(priceCents * PROCESSING_PERCENT + PROCESSING_FIXED_CENTS);
  const contributionCents = priceCents - mailCostCents - processingCents;
  return {
    key: tier.key,
    cards,
    priceCents,
    cardsRevenueCents,
    serviceFeeCents: SERVICE_FEE_CENTS,
    mailCostCents,
    processingCents,
    contributionCents,
    margin: contributionCents / priceCents,
    perCardAllInCents: priceCents / cards,
    breakEvenJobsAtMinQuote: Math.ceil(priceCents / 100 / MIN_QUOTE_DOLLARS),
  };
}

export function allTierEconomics(): TierEconomics[] {
  return CREW_TIERS.map(tierEconomics);
}

export function dollars(cents: number): string {
  const whole = Math.trunc(cents / 100);
  const rem = Math.abs(cents % 100);
  const grouped = String(whole).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return rem === 0 ? `$${grouped}` : `$${grouped}.${String(rem).padStart(2, '0')}`;
}

export function percent(fraction: number): string {
  return `${(fraction * 100).toFixed(1)}%`;
}

// Every tier must respect the card minimum used by the YardMailer product.
for (const tier of CREW_TIERS) {
  if (tier.cardsPerMonth < POSTCARD_MIN_QUANTITY) throw new Error(`${tier.key} is below the ${POSTCARD_MIN_QUANTITY}-card minimum`);
}
