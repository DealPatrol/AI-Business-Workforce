import { parseFeeBps } from './money';

/** Server-side card-payment settings. Secrets come from env; nothing is hard-coded. */
export interface ConnectConfig {
  siteUrl: string;
  feeBps: number;
  linkSecret: string;
  webhookSecret: string | null;
  allowedOrigins: string[];
}

export class ConnectNotConfigured extends Error {
  constructor(what: string) {
    super(`Card payments are not set up on the server yet (${what}).`);
    this.name = 'ConnectNotConfigured';
  }
}

const DEFAULT_ORIGINS = ['http://localhost:3000'];

function first(env: Record<string, string | undefined>, keys: string[]): string {
  for (const key of keys) {
    const value = env[key]?.trim();
    if (value) return value;
  }
  return '';
}

export function connectConfig(env: Record<string, string | undefined> = process.env): ConnectConfig {
  const linkSecret = first(env, ['PHOTO_QUOTE_LINK_SECRET', 'INVOICEJOT_LINK_SECRET']);
  if (linkSecret.length < 32) throw new ConnectNotConfigured('PHOTO_QUOTE_LINK_SECRET must be at least 32 characters');
  const site = first(env, ['NEXT_PUBLIC_APP_URL', 'NEXT_PUBLIC_SITE_URL']).replace(/\/+$/, '') || 'https://frontporchgrowth.com';
  const extra = first(env, ['PHOTO_QUOTE_CONNECT_ORIGINS', 'INVOICEJOT_CONNECT_ORIGINS'])
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  return {
    siteUrl: site,
    feeBps: parseFeeBps(first(env, ['PHOTO_QUOTE_PLATFORM_FEE_BPS', 'INVOICEJOT_PLATFORM_FEE_BPS']) || undefined),
    linkSecret,
    webhookSecret: first(env, ['STRIPE_CONNECT_WEBHOOK_SECRET', 'STRIPE_WEBHOOK_SECRET']) || null,
    allowedOrigins: [...DEFAULT_ORIGINS, ...extra],
  };
}
