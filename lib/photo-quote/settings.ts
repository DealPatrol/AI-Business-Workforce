import { normalizeSettings, type ShopSettings } from './price-book';

type Env = Record<string, string | undefined>;

/** Sample book used until PHOTO_QUOTE_PRICE_BOOK is set. Prices are examples, not a live rate card. */
export const SAMPLE_PRICE_BOOK = [
  { id: 'fence-panel', name: 'Privacy fence panel', unit: 'panel', unitPrice: 92, kind: 'materials' as const },
  { id: 'fence-post', name: 'Ground-contact fence post', unit: 'post', unitPrice: 28, kind: 'materials' as const },
  { id: 'concrete', name: 'Concrete mix', unit: 'bag', unitPrice: 8, kind: 'materials' as const },
  { id: 'gate', name: 'Walk gate kit', unit: 'kit', unitPrice: 248, kind: 'materials' as const },
  { id: 'haul', name: 'Haul-off', unit: 'trip', unitPrice: 165, kind: 'other' as const },
  { id: 'heater', name: 'Water heater 40 gal', unit: 'ea', unitPrice: 689, kind: 'materials' as const },
  { id: 'paint', name: 'Interior paint', unit: 'gal', unitPrice: 54, kind: 'materials' as const },
  { id: 'mulch', name: 'Hardwood mulch', unit: 'yard', unitPrice: 48, kind: 'materials' as const },
  { id: 'shingles', name: 'Architectural shingles', unit: 'square', unitPrice: 128, kind: 'materials' as const },
  { id: 'pavers', name: 'Concrete pavers', unit: 'sq ft', unitPrice: 5.5, kind: 'materials' as const },
];

const SAMPLE_RATES = { laborRate: 85, tripFee: 75, markupPct: 0, minimumJob: 0, taxRate: 0 };

function num(raw: string | undefined, fallback: number): number {
  if (raw == null || raw.trim() === '') return fallback;
  const value = Number(raw);
  return Number.isFinite(value) ? value : fallback;
}

export function shopSettings(env: Env = process.env, override?: ShopSettings): ShopSettings {
  if (override) return normalizeSettings(override);
  const raw = env.PHOTO_QUOTE_PRICE_BOOK?.trim();
  if (raw) {
    try {
      const parsed = JSON.parse(raw) as { rates?: unknown; priceBook?: unknown };
      return normalizeSettings({
        rates: parsed.rates && typeof parsed.rates === 'object' ? parsed.rates as Partial<typeof SAMPLE_RATES> : undefined,
        priceBook: parsed.priceBook,
      });
    } catch (error) {
      console.error('PHOTO_QUOTE_PRICE_BOOK is not valid JSON; using the sample price book.');
      console.error(error instanceof Error ? error.message : 'invalid JSON');
    }
  }
  return normalizeSettings({
    rates: {
      laborRate: num(env.PHOTO_QUOTE_LABOR_RATE, SAMPLE_RATES.laborRate),
      tripFee: num(env.PHOTO_QUOTE_TRIP_FEE, SAMPLE_RATES.tripFee),
      markupPct: num(env.PHOTO_QUOTE_MARKUP_PERCENT, SAMPLE_RATES.markupPct),
      minimumJob: num(env.PHOTO_QUOTE_MINIMUM_JOB, SAMPLE_RATES.minimumJob),
      taxRate: num(env.PHOTO_QUOTE_TAX_PERCENT, SAMPLE_RATES.taxRate),
    },
    priceBook: SAMPLE_PRICE_BOOK,
  });
}

export function businessName(env: Env = process.env): string {
  const name = (env.PHOTO_QUOTE_BUSINESS_NAME || 'Ava').trim().slice(0, 80);
  return name || 'Ava';
}

export function depositPercent(env: Env = process.env): number {
  const n = Number(env.PHOTO_QUOTE_DEPOSIT_PERCENT);
  if (!Number.isFinite(n) || n <= 0) return 30;
  return Math.min(90, Math.max(1, Math.round(n)));
}

export function siteBase(env: Env = process.env): string {
  const raw = (env.NEXT_PUBLIC_APP_URL || env.NEXT_PUBLIC_SITE_URL || 'https://frontporchgrowth.com').trim();
  return raw.replace(/\/+$/, '') || 'https://frontporchgrowth.com';
}
