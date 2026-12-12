import { isWhiteLabelProductKey } from '@/lib/white-label/products';
import type {
  WhiteLabelCompanyInput,
  WhiteLabelTheme,
  WhiteLabelUsageType,
} from '@/lib/white-label/types';

export type WhiteLabelValidateResult =
  | { ok: true; value: WhiteLabelCompanyInput }
  | { ok: false; error: string };

const EMAIL = /^[^\s@<>"]+@[^\s@<>"]+\.[a-z]{2,}$/i;
const HEX = /^#[0-9A-Fa-f]{6}$/;
const SLUG = /^[a-z0-9]([a-z0-9-]{0,46}[a-z0-9])?$/;
const HOST = /^(?=.{1,253}$)(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,}$/i;
const RESERVED_SLUGS = new Set([
  'app',
  'www',
  'api',
  'admin',
  'login',
  'desk',
  'dashboard',
  'brand',
  'settings',
  'company',
  'frontporch',
  'front-porch',
  'frontporchgrowth',
  'executive-receptionist',
  'ava',
  'yardmailer',
]);

const PLATFORM_HOSTS = new Set([
  'frontporchgrowth.com',
  'www.frontporchgrowth.com',
  'executivereceptionist.com',
  'www.executivereceptionist.com',
  'ai-business-workforce.vercel.app',
]);

const PLATFORM_SUFFIXES = [
  '.frontporchgrowth.com',
  '.executivereceptionist.com',
  '.vercel.app',
];

function clean(text: unknown) {
  return String(text ?? '')
    .replace(/[\u0000-\u0008\u000b-\u001f\u007f]/g, ' ')
    .replace(/[ \t]+/g, ' ')
    .trim();
}

function cleanMultiline(text: unknown) {
  return String(text ?? '')
    .replace(/[\u0000-\u0008\u000b-\u001f\u007f]/g, ' ')
    .replace(/\r\n?/g, '\n')
    .trim();
}

/** Only https URLs; rejects javascript:, data:, and relative paths. */
export function cleanHttpsUrl(value: unknown, field: string, max = 500): string | { error: string } {
  const raw = clean(value);
  if (!raw) return '';
  if (raw.length > max) return { error: `${field} is too long.` };
  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    return { error: `${field} must be a full https URL.` };
  }
  if (url.protocol !== 'https:') return { error: `${field} must use https.` };
  if (url.username || url.password) return { error: `${field} cannot include credentials.` };
  return url.toString();
}

export function cleanHostname(value: unknown, field: string): string | { error: string } {
  const raw = clean(value).toLowerCase().replace(/^https?:\/\//, '').replace(/\/.*$/, '');
  if (!raw) return '';
  if (!HOST.test(raw)) return { error: `${field} must be a subdomain like app.youragency.com.` };
  if (PLATFORM_HOSTS.has(raw) || PLATFORM_SUFFIXES.some((suffix) => raw.endsWith(suffix))) {
    return { error: `${field} cannot use a Front Porch Growth or Vercel host.` };
  }
  if (!raw.includes('.')) return { error: `${field} needs a real domain.` };
  const labels = raw.split('.');
  if (labels.length < 3) {
    return { error: `${field} should be a subdomain (for example app.yourdomain.com), not the root domain.` };
  }
  return raw;
}

/** Decode CSS escapes so filters cannot be bypassed with e.g. `\40import`. */
function decodeCssEscapes(css: string) {
  return css
    .replace(/\\([0-9a-fA-F]{1,6})[ \t\n\r\f]?/g, (_full, hex: string) => {
      const code = Number.parseInt(hex, 16);
      if (!Number.isFinite(code) || code === 0) return '';
      try {
        return String.fromCodePoint(code);
      } catch {
        return '';
      }
    })
    .replace(/\\(.)/g, '$1');
}

/**
 * Strip anything that could break out of a style tag or run code.
 * Custom CSS is unsupported and owner-controlled; keep it display-only safe.
 */
export function sanitizeCustomCss(value: unknown, max = 8000): string | { error: string } {
  let css = cleanMultiline(value);
  if (!css) return '';
  if (css.length > max) return { error: `Keep custom CSS under ${max} characters.` };
  const decoded = decodeCssEscapes(css);
  if (/<\/?style/i.test(decoded) || /<\/?script/i.test(decoded) || /@import/i.test(decoded)) {
    return { error: 'Custom CSS cannot include style/script tags or @import.' };
  }
  if (/expression\s*\(|behavior\s*:|binding\s*:|-moz-binding/i.test(decoded)) {
    return { error: 'Custom CSS uses a blocked pattern.' };
  }
  // Work from the decoded form so escapes cannot hide blocked patterns.
  css = decoded;
  // Drop url() that is not https or a site-relative path (strips javascript:/data:).
  css = css.replace(/url\s*\(\s*(['"]?)([^)'"]+)\1\s*\)/gi, (_full, _q, inner: string) => {
    const target = inner.trim();
    if (/^https:\/\//i.test(target) || /^\/(?!\/)/.test(target)) {
      return `url("${target.replace(/"/g, '')}")`;
    }
    return '/* url removed */';
  });
  if (/javascript\s*:/i.test(css)) {
    return { error: 'Custom CSS uses a blocked pattern.' };
  }
  return css;
}

export function slugifyCompanyName(name: string) {
  return clean(name)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48)
    .replace(/-+$/g, '');
}

export function cleanWhiteLabelInput(body: unknown): WhiteLabelValidateResult {
  if (!body || typeof body !== 'object') return { ok: false, error: 'Nothing to save.' };
  const raw = body as Record<string, unknown>;
  const value: WhiteLabelCompanyInput = {};

  if ('companyName' in raw) {
    const companyName = clean(raw.companyName);
    if (companyName.length < 2) return { ok: false, error: 'Enter your company name.' };
    if (companyName.length > 120) return { ok: false, error: 'Company name is too long.' };
    value.companyName = companyName;
  }

  if ('companyEmail' in raw) {
    const email = clean(raw.companyEmail).toLowerCase();
    if (!email) {
      value.companyEmail = '';
    } else if (!EMAIL.test(email) || email.length > 200) {
      return { ok: false, error: 'Enter a valid company email.' };
    } else {
      value.companyEmail = email;
    }
  }

  if ('companyPhone' in raw) {
    const phone = clean(raw.companyPhone);
    if (phone.length > 40) return { ok: false, error: 'Phone number is too long.' };
    value.companyPhone = phone;
  }

  if ('websiteUrl' in raw) {
    const website = cleanHttpsUrl(raw.websiteUrl, 'Website URL');
    if (typeof website === 'object') return { ok: false, error: website.error };
    value.websiteUrl = website;
  }

  if ('businessCategory' in raw) {
    const category = clean(raw.businessCategory);
    if (category.length > 80) return { ok: false, error: 'Business category is too long.' };
    value.businessCategory = category;
  }

  if ('usageType' in raw) {
    const usage = clean(raw.usageType) as WhiteLabelUsageType;
    if (usage !== 'agency' && usage !== 'business') {
      return { ok: false, error: 'Usage type must be agency or business.' };
    }
    value.usageType = usage;
  }

  for (const [key, field, max] of [
    ['addressLine1', 'addressLine1', 120],
    ['addressCity', 'addressCity', 80],
    ['addressState', 'addressState', 40],
    ['addressPostal', 'addressPostal', 20],
    ['addressCountry', 'addressCountry', 40],
    ['timezone', 'timezone', 64],
  ] as const) {
    if (key in raw) {
      const text = clean(raw[key]);
      if (text.length > max) return { ok: false, error: `${field} is too long.` };
      (value as Record<string, string>)[field] = text;
    }
  }

  if ('slug' in raw) {
    const slug = clean(raw.slug).toLowerCase();
    if (!SLUG.test(slug)) {
      return { ok: false, error: 'Slug must be 2–48 characters: lowercase letters, numbers, and hyphens.' };
    }
    if (RESERVED_SLUGS.has(slug)) return { ok: false, error: 'That slug is reserved. Pick another.' };
    value.slug = slug;
  }

  for (const [key, label] of [
    ['logoUrl', 'Logo URL'],
    ['iconUrl', 'Icon URL'],
    ['faviconUrl', 'Favicon URL'],
    ['privacyPolicyUrl', 'Privacy Policy URL'],
    ['termsUrl', 'Terms URL'],
  ] as const) {
    if (key in raw) {
      const url = cleanHttpsUrl(raw[key], label);
      if (typeof url === 'object') return { ok: false, error: url.error };
      value[key] = url;
    }
  }

  if ('primaryColor' in raw) {
    const color = clean(raw.primaryColor);
    if (!HEX.test(color)) return { ok: false, error: 'Primary color must be a hex value like #1E2620.' };
    value.primaryColor = color.toUpperCase();
  }

  if ('accentColor' in raw) {
    const color = clean(raw.accentColor);
    if (!HEX.test(color)) return { ok: false, error: 'Accent color must be a hex value like #E84630.' };
    value.accentColor = color.toUpperCase();
  }

  if ('loginDomain' in raw) {
    const host = cleanHostname(raw.loginDomain, 'White-label domain');
    if (typeof host === 'object') return { ok: false, error: host.error };
    value.loginDomain = host;
  }

  if ('linkDomain' in raw) {
    const host = cleanHostname(raw.linkDomain, 'Branded link domain');
    if (typeof host === 'object') return { ok: false, error: host.error };
    value.linkDomain = host;
  }

  if ('customCss' in raw) {
    const css = sanitizeCustomCss(raw.customCss);
    if (typeof css === 'object') return { ok: false, error: css.error };
    value.customCss = css;
  }

  if ('theme' in raw) {
    const theme = clean(raw.theme) as WhiteLabelTheme;
    if (theme !== 'light' && theme !== 'dark') return { ok: false, error: 'Theme must be light or dark.' };
    value.theme = theme;
  }

  if ('hidePoweredBy' in raw) {
    value.hidePoweredBy = Boolean(raw.hidePoweredBy);
  }

  if ('enabledProducts' in raw) {
    if (!Array.isArray(raw.enabledProducts)) {
      return { ok: false, error: 'Enabled products must be a list.' };
    }
    const products: string[] = [];
    for (const item of raw.enabledProducts) {
      const key = clean(item);
      if (!key) continue;
      if (!isWhiteLabelProductKey(key)) return { ok: false, error: `Unknown product: ${key}` };
      if (!products.includes(key)) products.push(key);
    }
    value.enabledProducts = products;
  }

  if (!Object.keys(value).length) return { ok: false, error: 'Nothing to save.' };
  return { ok: true, value };
}
