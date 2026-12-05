/**
 * Query params the Are you the answer? audit form reads.
 * The Chrome extension opens /are-you-the-answer?business=&website=&town=&trade=&source=chrome-extension
 */

const LIMITS = { business: 120, website: 300, town: 160, trade: 60, source: 40 } as const;

export type AuditPrefill = {
  business: string;
  website: string;
  town: string;
  trade: string;
  source: string;
};

type SearchLike = { get(name: string): string | null };

function clean(value: string | null, max: number) {
  return String(value ?? '')
    .replace(/[\u0000-\u001f\u007f<>]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, max);
}

function pick(params: SearchLike, max: number, ...keys: string[]) {
  for (const key of keys) {
    const value = clean(params.get(key), max);
    if (value) return value;
  }
  return '';
}

export function auditPrefillFromSearch(params: SearchLike): AuditPrefill {
  const website = pick(params, LIMITS.website, 'website', 'site');
  const source = pick(params, LIMITS.source, 'source');
  return {
    business: pick(params, LIMITS.business, 'business', 'name'),
    website: /^(javascript|data|vbscript):/i.test(website) ? '' : website,
    town: pick(params, LIMITS.town, 'town', 'city'),
    trade: pick(params, LIMITS.trade, 'trade'),
    source: source === 'chrome-extension' ? source : '',
  };
}
