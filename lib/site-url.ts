const FALLBACK_SITE_URL = 'https://frontporchgrowth.com';

/** Previous production host. Page routes 308 to the public site. API and static files stay. */
export const LEGACY_VERCEL_HOST = 'ai-business-workforce.vercel.app';

function originOf(value: string | undefined) {
  const raw = value?.trim();
  if (!raw) return '';
  try {
    const withProtocol = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
    const url = new URL(withProtocol);
    if (url.protocol !== 'https:' && url.protocol !== 'http:') return '';
    return url.origin;
  } catch {
    return '';
  }
}

export function hostnameOf(value: string | null | undefined) {
  if (!value) return '';
  const first = value.split(',')[0]?.trim() || '';
  if (!first) return '';
  try {
    if (first.includes('://')) return new URL(first).hostname.toLowerCase();
    return new URL(`http://${first}`).hostname.toLowerCase();
  } catch {
    return '';
  }
}

/**
 * Public site origin.
 * NEXT_PUBLIC_SITE_URL || NEXT_PUBLIC_APP_URL || https://frontporchgrowth.com
 */
export function getSiteUrl() {
  return (
    originOf(process.env.NEXT_PUBLIC_SITE_URL) ||
    originOf(process.env.NEXT_PUBLIC_APP_URL) ||
    FALLBACK_SITE_URL
  );
}

export function absoluteUrl(origin: string, path: string) {
  const base = origin.replace(/\/$/, '');
  if (!path || path === '/') return `${base}/`;
  return `${base}${path.startsWith('/') ? path : `/${path}`}`;
}

export function absoluteSiteUrl(path: string) {
  return absoluteUrl(getSiteUrl(), path);
}

/**
 * Executive Receptionist-at-root mode. Off unless AVA_STANDALONE_HOST names a host that is
 * neither the public site nor the legacy Vercel host. Leave it unset:
 * YardMailer stays at / and Executive Receptionist stays at /ava.
 */
export function isAvaStandaloneHost(hostHeader: string | null | undefined) {
  const configured = hostnameOf(process.env.AVA_STANDALONE_HOST);
  if (!configured) return false;
  const host = hostnameOf(hostHeader);
  if (!host || host !== configured) return false;
  if (host === hostnameOf(getSiteUrl())) return false;
  if (host === LEGACY_VERCEL_HOST) return false;
  return true;
}

export const EXECUTIVE_RECEPTIONIST_APEX_HOST = 'executivereceptionist.com';
export const EXECUTIVE_RECEPTIONIST_WWW_HOST = 'www.executivereceptionist.com';
export const EXECUTIVE_RECEPTIONIST_ORIGIN = `https://${EXECUTIVE_RECEPTIONIST_APEX_HOST}`;
/** Permanent redirect for the www host. 301, not 308, so caches and Google treat it as a moved host. */
export const EXECUTIVE_RECEPTIONIST_WWW_REDIRECT_STATUS = 301;

const EXECUTIVE_RECEPTIONIST_HOSTS = new Set([
  EXECUTIVE_RECEPTIONIST_APEX_HOST,
  EXECUTIVE_RECEPTIONIST_WWW_HOST,
]);

/**
 * www.executivereceptionist.com → https://executivereceptionist.com, keeping path and query.
 * Returns null for every other host, including the apex.
 */
export function executiveReceptionistWwwRedirectUrl(hostHeader: string | null | undefined, requestUrl: URL) {
  if (hostnameOf(hostHeader) !== EXECUTIVE_RECEPTIONIST_WWW_HOST) return null;
  return new URL(`${requestUrl.pathname}${requestUrl.search}`, EXECUTIVE_RECEPTIONIST_ORIGIN);
}

/** Dedicated marketing host for the Executive Receptionist landing page. */
export function isExecutiveReceptionistHost(hostHeader: string | null | undefined) {
  return EXECUTIVE_RECEPTIONIST_HOSTS.has(hostnameOf(hostHeader));
}

/**
 * Origin for robots.txt, sitemap.xml, and host-specific canonicals.
 * Executive Receptionist hosts use their apex. Every other host keeps the public site origin.
 */
export function publicIndexOrigin(hostHeader: string | null | undefined) {
  if (isExecutiveReceptionistHost(hostHeader)) return EXECUTIVE_RECEPTIONIST_ORIGIN;
  return getSiteUrl();
}

/** Page paths that should leave the legacy Vercel host. Never /api, /_next, or files. */
export function isLegacyHostPagePath(pathname: string) {
  if (pathname === '/api' || pathname.startsWith('/api/')) return false;
  if (pathname === '/_next' || pathname.startsWith('/_next/')) return false;
  const leaf = pathname.split('/').pop() || '';
  if (leaf.includes('.')) return false;
  return true;
}

export const FRONT_PORCH_GROWTH_APEX_HOST = 'frontporchgrowth.com';
export const FRONT_PORCH_GROWTH_ORIGIN = `https://${FRONT_PORCH_GROWTH_APEX_HOST}`;
const FRONT_PORCH_GROWTH_HOSTS = new Set([FRONT_PORCH_GROWTH_APEX_HOST, `www.${FRONT_PORCH_GROWTH_APEX_HOST}`]);

/** frontporchgrowth.com (and www). Preview and localhost hosts are not included. */
export function isFrontPorchGrowthHost(hostHeader: string | null | undefined) {
  return FRONT_PORCH_GROWTH_HOSTS.has(hostnameOf(hostHeader));
}

/**
 * Hosts that are never treated as agency white-label domains.
 * Custom login domains must be customer subdomains (app.agency.com), not these.
 */
export function isPlatformOrLocalHost(hostHeader: string | null | undefined) {
  const host = hostnameOf(hostHeader);
  if (!host) return true;
  if (host === 'localhost' || host.endsWith('.localhost')) return true;
  if (host === '127.0.0.1' || host === '0.0.0.0') return true;
  if (host.endsWith('.vercel.app')) return true;
  if (host === LEGACY_VERCEL_HOST) return true;
  if (FRONT_PORCH_GROWTH_HOSTS.has(host)) return true;
  if (EXECUTIVE_RECEPTIONIST_HOSTS.has(host)) return true;
  const siteHost = hostnameOf(getSiteUrl());
  if (siteHost && host === siteHost) return true;
  return false;
}

/** Absolute executivereceptionist.com URL, for links from Front Porch Growth pages. */
export function executiveReceptionistUrl(path: string) {
  return absoluteUrl(EXECUTIVE_RECEPTIONIST_ORIGIN, path);
}

/** Permanent redirect status for receptionist pages moved off frontporchgrowth.com. */
export const RECEPTIONIST_HOME_REDIRECT_STATUS = 301;
