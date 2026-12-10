/** Text helpers for the citation checker. No network. */

const SUFFIX =
  /\b(llc|l l c|inc|incorporated|co|company|ltd|pllc|corp|corporation)\b/g;

const GENERIC = new Set([
  'heating',
  'cooling',
  'hvac',
  'plumbing',
  'plumber',
  'electric',
  'electrical',
  'electrician',
  'roofing',
  'roofer',
  'service',
  'services',
  'repair',
  'home',
  'and',
  'the',
  'air',
]);

export function cleanField(value: unknown, max: number) {
  return String(value ?? '')
    .replace(/[\u0000-\u001f\u007f<>]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, max);
}

export function normalizeName(value: string) {
  return value
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/[^a-z0-9]+/g, ' ')
    .replace(SUFFIX, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * True when the candidate looks like the same business, not merely the same trade.
 * A shared word such as "heating" is not enough.
 */
export function namesMatch(candidate: string, business: string) {
  const want = normalizeName(business);
  const got = normalizeName(candidate);
  if (want.length < 4 || got.length < 4) return false;
  const shorter = want.length <= got.length ? want : got;
  const longer = want.length <= got.length ? got : want;
  if (longer.includes(shorter)) {
    const tokens = shorter.split(' ').filter((token) => token.length >= 3);
    if (tokens.length >= 2 || shorter.length >= 12) return true;
  }
  const distinctive = want.split(' ').filter((token) => token.length >= 4 && !GENERIC.has(token));
  return distinctive.length >= 2 && distinctive.every((token) => got.includes(token));
}

export function townMatches(town: string, key: string) {
  const norm = town.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  return new RegExp(`\\b${key}\\b`).test(norm);
}

export function hostOf(raw: string) {
  try {
    return new URL(raw).hostname.toLowerCase().replace(/^www\./, '').replace(/\.$/, '');
  } catch {
    return '';
  }
}

export function searchLink(query: string) {
  return `https://www.google.com/search?q=${encodeURIComponent(query)}`;
}
