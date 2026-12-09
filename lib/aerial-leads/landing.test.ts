import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { cardCallRouting, phoneForCard, telHref } from './call-routing';
import {
  PAGE_CODE_LENGTH,
  formatPageCode,
  isPageToken,
  landingQuote,
  landingUrl,
  newPageToken,
  normalizeCodeInput,
  pageCodeFor,
  unlockCookieName,
  unlockCookieValue,
  verifyPageCode,
  verifyUnlockCookie,
} from './landing';
import { robotsForHost, sitemapForHost } from '@/lib/seo/sitemaps';
import { postcardBackSvg, qrSvgFor, type PostcardInput } from './postcard';

const SECRET = 'test-secret-test-secret-test-secret-1234';
const OTHER = 'another-secret-another-secret-another-9876';

describe('landing page token and code', () => {
  it('mints 22-char url-safe tokens that never repeat', () => {
    const seen = new Set<string>();
    for (let i = 0; i < 500; i++) {
      const t = newPageToken();
      assert.ok(isPageToken(t), t);
      seen.add(t);
    }
    assert.equal(seen.size, 500);
  });

  it('rejects anything that is not a token (uuid, short, odd characters)', () => {
    assert.equal(isPageToken('2f0c1a36-5b53-4c61-9e8e-0d3a4f6c7b21'), false);
    assert.equal(isPageToken('short'), false);
    assert.equal(isPageToken('a'.repeat(22) + '!'), false);
    assert.equal(isPageToken('../../etc/passwd/xxxxxx'), false);
    assert.equal(isPageToken(undefined), false);
  });

  it('derives a stable 6-character code from token + secret, never stored', () => {
    const t = newPageToken();
    const a = pageCodeFor(t, SECRET);
    assert.equal(a, pageCodeFor(t, SECRET));
    assert.match(a as string, new RegExp(`^[A-HJKMNP-Z2-9]{${PAGE_CODE_LENGTH}}$`));
    assert.notEqual(a, pageCodeFor(t, OTHER));
    assert.notEqual(a, pageCodeFor(newPageToken(), SECRET));
  });

  it('is OFF without a secret: no code, nothing verifies', () => {
    const t = newPageToken();
    assert.equal(pageCodeFor(t, null), null);
    assert.equal(verifyPageCode(t, 'ABCDEF', null), false);
    assert.equal(unlockCookieValue(t, null), null);
  });

  it('verifies the printed code, forgiving case, spaces and the dash', () => {
    const t = newPageToken();
    const code = pageCodeFor(t, SECRET) as string;
    const printed = formatPageCode(code);
    assert.match(printed, /^[A-Z2-9]{3}-[A-Z2-9]{3}$/);
    assert.equal(verifyPageCode(t, printed, SECRET), true);
    assert.equal(verifyPageCode(t, ` ${printed.toLowerCase()} `, SECRET), true);
    assert.equal(verifyPageCode(t, code, SECRET), true);
  });

  it('rejects wrong, empty and cross-token codes', () => {
    const t = newPageToken();
    const u = newPageToken();
    const code = pageCodeFor(t, SECRET) as string;
    assert.equal(verifyPageCode(t, '', SECRET), false);
    assert.equal(verifyPageCode(t, undefined, SECRET), false);
    assert.equal(verifyPageCode(u, code, SECRET), code === pageCodeFor(u, SECRET)); // only if two tokens collide on 6 chars
    const wrong = code === 'ZZZZZZ' ? 'YYYYYY' : 'ZZZZZZ';
    assert.equal(verifyPageCode(t, wrong, SECRET), false);
    assert.equal(verifyPageCode(t, code.slice(0, 5), SECRET), false);
    assert.equal(verifyPageCode(t, `${code}X`, SECRET), false);
  });

  it('keeps the guess space large enough and uses a non-ambiguous alphabet', () => {
    const t = newPageToken();
    const letters = new Set<string>();
    for (let i = 0; i < 400; i++) for (const c of pageCodeFor(newPageToken(), SECRET) as string) letters.add(c);
    for (const bad of ['0', 'O', '1', 'I', 'L']) assert.equal(letters.has(bad), false, bad);
    assert.ok(31 ** PAGE_CODE_LENGTH > 8e8);
    assert.ok(t.length * 6 >= 128);
  });

  it('unlock cookie is per token and tied to the secret', () => {
    const t = newPageToken();
    const u = newPageToken();
    const v = unlockCookieValue(t, SECRET) as string;
    assert.equal(verifyUnlockCookie(t, v, SECRET), true);
    assert.equal(verifyUnlockCookie(u, v, SECRET), false);
    assert.equal(verifyUnlockCookie(t, v, OTHER), false);
    assert.equal(verifyUnlockCookie(t, undefined, SECRET), false);
    assert.equal(verifyUnlockCookie(t, 'forged', SECRET), false);
    assert.notEqual(unlockCookieName(t), unlockCookieName(u));
  });

  it('normalizes code input safely', () => {
    assert.equal(normalizeCodeInput('k7m-4qp'), 'K7M4QP');
    assert.equal(normalizeCodeInput(null), '');
    assert.equal(normalizeCodeInput('x'.repeat(100)).length, 12);
  });

  it('builds the QR url from the site origin and token only (no code, no lead id)', () => {
    const t = newPageToken();
    assert.equal(landingUrl('https://frontporchgrowth.com/', t), `https://frontporchgrowth.com/c/${t}`);
    assert.ok(!landingUrl('https://x.com', t).includes('?'));
  });
});

describe('landing quote', () => {
  it('is max($150, sqft x $0.30 rounded to the nearest $5)', () => {
    assert.equal(landingQuote(100), 150);
    assert.equal(landingQuote(500), 150);
    assert.equal(landingQuote(501), 150);
    assert.equal(landingQuote(620), 185); // 186 -> 185
    assert.equal(landingQuote(700), 210);
    assert.equal(landingQuote(1000), 300);
    assert.equal(landingQuote(1017), 305); // 305.1 -> 305
    assert.equal(landingQuote(0), 150);
    assert.equal(landingQuote(Number.NaN), 150);
  });
});

describe('missed-call routing config', () => {
  it('is unconfigured by default and prints the crew phone', () => {
    const r = cardCallRouting({});
    assert.equal(r.configured, false);
    assert.equal(phoneForCard('(256) 555-0100', {}), '(256) 555-0100');
  });

  it('uses a valid E.164 value as the card number', () => {
    const env = { AERIAL_CARD_RECEPTIONIST_NUMBER: '+12565550123' };
    const r = cardCallRouting(env);
    assert.equal(r.configured, true);
    assert.equal(phoneForCard('(256) 555-0100', env), '(256) 555-0123');
    assert.equal(telHref('(256) 555-0123'), 'tel:2565550123');
  });

  it('ignores malformed values', () => {
    assert.equal(cardCallRouting({ AERIAL_CARD_RECEPTIONIST_NUMBER: '256-555-0123' }).configured, false);
  });
});

describe('postcard back prints the QR and the short code', () => {
  const base: Omit<PostcardInput, 'qrSvg'> = {
    business: { name: 'Sample Pressure Washing Co.', phone: '(256) 555-0100', qrUrl: 'https://example.com' },
    priceDollars: 185,
    drivewaySqft: 620,
    ratePerSqft: 0.3,
    currentImage: Buffer.from([0xff, 0xd8, 0xff]),
    cleanedImage: Buffer.from([0xff, 0xd8, 0xff]),
    imageryLabel: 'sample',
    previewBadge: 'Digital preview',
  };

  it('includes the code under the QR when given, and nothing extra when not', async () => {
    const t = newPageToken();
    const qrSvg = await qrSvgFor(landingUrl('https://frontporchgrowth.com', t));
    const code = formatPageCode(pageCodeFor(t, SECRET) as string);
    const withCode = postcardBackSvg({ ...base, qrSvg, pageCode: code });
    assert.ok(withCode.includes('Your code'));
    assert.ok(withCode.includes(code));
    assert.ok(withCode.includes('Scan to book'));
    const without = postcardBackSvg({ ...base, qrSvg });
    assert.equal(without.includes('Your code'), false);
  });
});

describe('landing pages stay out of search', () => {
  it('are not in either sitemap and are disallowed in robots.txt', () => {
    for (const host of ['frontporchgrowth.com', 'executivereceptionist.com', null]) {
      const urls = sitemapForHost(host).map((entry) => entry.url);
      assert.equal(urls.some((u) => /\/c\//.test(u) || /\/crews/.test(u)), false, String(host));
    }
    const rules = robotsForHost(null).rules;
    const list = Array.isArray(rules) ? rules : [rules];
    for (const rule of list) {
      const dis = Array.isArray(rule.disallow) ? rule.disallow : [rule.disallow];
      assert.ok(dis.includes('/c/'));
      assert.ok(dis.includes('/crews'));
    }
  });
});
