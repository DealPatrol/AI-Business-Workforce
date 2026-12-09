/**
 * Personal QR landing page for one aerial postcard.
 *
 * Access model (both parts are required to see a home's page):
 *   1. An unguessable page token in the URL: 16 random bytes, base64url (22 chars, 128 bits).
 *      The token is NOT the lead's database id and carries no address or name.
 *   2. A short code printed on the card. It is derived, not stored:
 *      code = HMAC-SHA256(AERIAL_PAGE_SECRET, "code|" + token), mapped to 6 characters.
 *      Re-rendering a card therefore prints the same code, and a database leak alone
 *      does not reveal any code.
 *
 * If AERIAL_PAGE_SECRET is missing or short, the feature is OFF: no code can be derived,
 * no page unlocks, and the card generator falls back to the business QR link without a code.
 */

import { createHmac, randomBytes, timingSafeEqual } from 'node:crypto';
import { estimatePrice, DEFAULT_PRICE_CONFIG, type PriceConfig } from './pricing';

export const PAGE_TOKEN_PATTERN = /^[A-Za-z0-9_-]{22}$/;
/** No 0/O/1/I/L so a code read off a card is hard to mistype. 31 symbols. */
const CODE_ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
export const PAGE_CODE_LENGTH = 6;
export const PAGE_COOKIE_MAX_AGE_SECONDS = 60 * 60 * 24 * 30;

export function newPageToken(): string {
  return randomBytes(16).toString('base64url');
}

export function isPageToken(value: unknown): value is string {
  return typeof value === 'string' && PAGE_TOKEN_PATTERN.test(value);
}

/** Server secret for codes and unlock cookies. Null (feature off) unless it is at least 32 characters. */
export function pageSecret(): string | null {
  const secret = process.env.AERIAL_PAGE_SECRET?.trim() ?? '';
  return secret.length >= 32 ? secret : null;
}

function mac(secret: string, label: string, token: string): Buffer {
  return createHmac('sha256', secret).update(`${label}|${token}`).digest();
}

/** The raw 6-character code, e.g. "K7M4QP". Null when the secret is not configured. */
export function pageCodeFor(token: string, secret: string | null = pageSecret()): string | null {
  if (!secret || !isPageToken(token)) return null;
  const digest = mac(secret, 'code', token);
  let out = '';
  for (let i = 0; i < PAGE_CODE_LENGTH; i++) out += CODE_ALPHABET[digest[i] % CODE_ALPHABET.length];
  return out;
}

/** "K7M-4QP" for printing. */
export function formatPageCode(code: string): string {
  return `${code.slice(0, 3)}-${code.slice(3)}`;
}

export function normalizeCodeInput(input: unknown): string {
  return typeof input === 'string' ? input.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 12) : '';
}

function safeEqual(a: string, b: string): boolean {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  return left.length === right.length && timingSafeEqual(left, right);
}

export function verifyPageCode(token: string, input: unknown, secret: string | null = pageSecret()): boolean {
  const expected = pageCodeFor(token, secret);
  if (!expected) return false;
  return safeEqual(expected, normalizeCodeInput(input));
}

/** Cookie set after the right code is entered: proves the visitor unlocked THIS token. */
export function unlockCookieName(token: string): string {
  return `fpg_c_${token.slice(0, 10)}`;
}

export function unlockCookieValue(token: string, secret: string | null = pageSecret()): string | null {
  if (!secret || !isPageToken(token)) return null;
  return mac(secret, 'session', token).toString('base64url');
}

export function verifyUnlockCookie(token: string, value: string | undefined, secret: string | null = pageSecret()): boolean {
  const expected = unlockCookieValue(token, secret);
  if (!expected || !value) return false;
  return safeEqual(expected, value);
}

export function landingUrl(origin: string, token: string): string {
  return `${origin.replace(/\/$/, '')}/c/${token}`;
}

/** Quote = max($150, sq ft x $0.30 rounded to the nearest $5). Same rule the card uses. */
export function landingQuote(sqft: number, config: PriceConfig = DEFAULT_PRICE_CONFIG): number {
  return estimatePrice(sqft, config);
}
