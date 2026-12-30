import type { MetadataRoute } from 'next';
import { AGENTS } from '@/lib/agents/catalog';
import { BLOG_POSTS } from '@/lib/blog/all-posts';
import { CALL_SCRIPTS } from '@/lib/er/call-scripts';
import { COMPETITORS } from '@/lib/er/competitors';
import { avaGuideSlugs } from '@/lib/ava/trade-pages';
import { POSTCARD_TRADES } from '@/lib/postcards/trade-pages';
import { MERGED_AVA_GUIDES } from '@/lib/seo/receptionist-home';
import { absoluteUrl, isExecutiveReceptionistHost, publicIndexOrigin } from '@/lib/site-url';
import { TRADE_PAGES } from '@/lib/trades/pages';
import { FPG_EXTRA_INDEX_PATHS } from '@/lib/fpg/seo';
import { FPG_AEO_PAGES } from '@/lib/fpg/aeo-pages';

type ChangeFrequency = NonNullable<MetadataRoute.Sitemap[number]['changeFrequency']>;

type IndexEntry = {
  path: string;
  changeFrequency: ChangeFrequency;
  priority: number;
};

/**
 * Public indexable pages of the Executive Receptionist host.
 * `/` is the receptionist landing (middleware rewrites it). `/receptionist` is the same
 * document and already canonicalizes to `/`, so it is not listed again.
 * Front Porch Growth suite pages (postcards, agents, trades, and the rest) stay on that host.
 * /sms and /sms-consent canonicalize to frontporchgrowth.com, so they are listed only there.
 */
export const EXECUTIVE_RECEPTIONIST_INDEX: IndexEntry[] = [
  { path: '/', changeFrequency: 'weekly', priority: 1 },
  { path: '/start', changeFrequency: 'weekly', priority: 0.95 },
  { path: '/receptionist-demo', changeFrequency: 'weekly', priority: 0.8 },
  { path: '/pricing', changeFrequency: 'monthly', priority: 0.8 },
  { path: '/ava', changeFrequency: 'weekly', priority: 0.95 },
  { path: '/hvac', changeFrequency: 'weekly', priority: 0.9 },
  { path: '/gadsden', changeFrequency: 'weekly', priority: 0.85 },
  { path: '/business', changeFrequency: 'weekly', priority: 0.9 },
  { path: '/dental', changeFrequency: 'weekly', priority: 0.85 },
  { path: '/law', changeFrequency: 'weekly', priority: 0.85 },
  { path: '/salon', changeFrequency: 'weekly', priority: 0.85 },
  { path: '/auto-repair', changeFrequency: 'weekly', priority: 0.85 },
  { path: '/med-spa', changeFrequency: 'weekly', priority: 0.85 },
  { path: '/real-estate', changeFrequency: 'weekly', priority: 0.85 },
  { path: '/receptionist/missed-calls', changeFrequency: 'weekly', priority: 0.9 },
  { path: '/receptionist/packages', changeFrequency: 'weekly', priority: 0.9 },
  { path: '/receptionist/book-a-demo', changeFrequency: 'weekly', priority: 0.85 },
  { path: '/industries', changeFrequency: 'weekly', priority: 0.85 },
  { path: '/compare', changeFrequency: 'monthly', priority: 0.85 },
  { path: '/tools', changeFrequency: 'monthly', priority: 0.8 },
  { path: '/tools/call-forwarding-codes', changeFrequency: 'monthly', priority: 0.75 },
  { path: '/tools/answering-service-cost-calculator', changeFrequency: 'monthly', priority: 0.75 },
  { path: '/tools/after-hours-greeting-generator', changeFrequency: 'monthly', priority: 0.75 },
  { path: '/tools/holiday-call-coverage-planner', changeFrequency: 'monthly', priority: 0.75 },
  { path: '/try-your-voice', changeFrequency: 'weekly', priority: 0.85 },
  { path: '/applicant-screening', changeFrequency: 'monthly', priority: 0.75 },
  { path: '/templates', changeFrequency: 'monthly', priority: 0.7 },
  { path: '/terms', changeFrequency: 'yearly', priority: 0.3 },
  { path: '/privacy', changeFrequency: 'yearly', priority: 0.3 },
  { path: '/about', changeFrequency: 'monthly', priority: 0.5 },
];

/**
 * /ava guides that are still their own page. Merged guides (the HVAC guide now lives on /hvac)
 * redirect, so they are not listed.
 */
export function indexedAvaGuideSlugs() {
  return avaGuideSlugs().filter((slug) => !(slug in MERGED_AVA_GUIDES));
}

function entry(origin: string, path: string, now: Date, changeFrequency: ChangeFrequency, priority: number): MetadataRoute.Sitemap[number] {
  return {
    url: absoluteUrl(origin, path),
    lastModified: now,
    changeFrequency,
    priority,
  };
}

export function frontPorchGrowthSitemap(origin: string, now: Date): MetadataRoute.Sitemap {
  return [
    entry(origin, '/', now, 'weekly', 1),
    entry(origin, '/postcards', now, 'weekly', 0.9),
    entry(origin, '/pricing', now, 'monthly', 0.8),
    entry(origin, '/compare', now, 'monthly', 0.8),
    entry(origin, '/reputation', now, 'weekly', 0.8),
    entry(origin, '/lead-scout', now, 'weekly', 0.7),
    entry(origin, '/pressure-washing', now, 'weekly', 0.8),
    entry(origin, '/pressure-washing/white-label', now, 'monthly', 0.6),
    entry(origin, '/leads', now, 'weekly', 0.8),
    entry(origin, '/leads/hot', now, 'weekly', 0.8),
    entry(origin, '/agents', now, 'weekly', 0.7),
    entry(origin, '/terms', now, 'yearly', 0.3),
    entry(origin, '/google-profile', now, 'weekly', 0.8),
    entry(origin, '/google-profile/management', now, 'weekly', 0.85),
    entry(origin, '/ai-visibility', now, 'weekly', 0.85),
    entry(origin, '/ai-search-visibility', now, 'weekly', 0.85),
    entry(origin, '/ai-search-for-saas', now, 'weekly', 0.85),
    entry(origin, '/ai-visibility-retainer', now, 'weekly', 0.85),
    entry(origin, '/are-you-the-answer', now, 'weekly', 0.9),
    entry(origin, '/who-does-ai-cite', now, 'weekly', 0.85),
    entry(origin, '/ai-tools-for-local-businesses', now, 'weekly', 0.85),
    ...FPG_AEO_PAGES.map((page) => entry(origin, `/ai-search-visibility/${page.slug}`, now, 'monthly', 0.8)),
    entry(origin, '/privacy', now, 'yearly', 0.3),
    entry(origin, '/about', now, 'monthly', 0.5),
    entry(origin, '/sms', now, 'yearly', 0.3),
    entry(origin, '/sms-consent', now, 'yearly', 0.3),
    ...POSTCARD_TRADES.map((trade) => entry(origin, `/postcards/${trade.slug}`, now, 'monthly', 0.8)),
    ...AGENTS.map((agent) => entry(origin, `/agents/${agent.id}`, now, 'monthly', 0.6)),
    ...TRADE_PAGES.map((page) => entry(origin, `/trades/${page.slug}`, now, 'monthly', 0.7)),
    ...FPG_EXTRA_INDEX_PATHS.map((path) => entry(origin, path, now, 'monthly', 0.75)),
    entry(origin, '/blog', now, 'weekly', 0.7),
    ...BLOG_POSTS.filter((post) => post.site === 'fpg').map((post) => entry(origin, `/blog/${post.slug}`, now, 'monthly', 0.75)),
  ];
}

/**
 * Executive Receptionist's sitemap <lastmod>. It used to be the request time, so every URL looked
 * changed on every crawl (the same bug FPG_CONTENT_UPDATED fixed for Front Porch Growth).
 * Bump this date when Executive Receptionist pages change.
 */
export const ER_CONTENT_UPDATED = new Date('2026-12-28T13:00:00.000Z');

export function executiveReceptionistSitemap(origin: string, now: Date = ER_CONTENT_UPDATED): MetadataRoute.Sitemap {
  return [
    ...EXECUTIVE_RECEPTIONIST_INDEX.map((page) => entry(origin, page.path, now, page.changeFrequency, page.priority)),
    ...COMPETITORS.map((c) => entry(origin, `/compare/${c.slug}`, now, 'monthly', 0.8)),
    ...CALL_SCRIPTS.map((t) => entry(origin, `/templates/${t.slug}`, now, 'monthly', 0.65)),
    ...indexedAvaGuideSlugs().map((slug) => entry(origin, `/ava/${slug}`, now, 'weekly', 0.88)),
    entry(origin, '/blog', now, 'weekly', 0.7),
    ...BLOG_POSTS.filter((post) => post.site === 'er').map((post) => entry(origin, `/blog/${post.slug}`, now, 'monthly', 0.75)),
  ];
}

/**
 * Front Porch Growth's sitemap <lastmod>. It used to be the request time, so every URL looked
 * changed on every crawl and search engines learn to ignore lastmod that always moves.
 * Bump this date when Front Porch Growth pages change.
 */
export const FPG_CONTENT_UPDATED = new Date('2026-12-30T13:00:00.000Z');

export function sitemapForHost(hostHeader: string | null | undefined): MetadataRoute.Sitemap {
  const origin = publicIndexOrigin(hostHeader);
  if (isExecutiveReceptionistHost(hostHeader)) return executiveReceptionistSitemap(origin, ER_CONTENT_UPDATED);
  return frontPorchGrowthSitemap(origin, FPG_CONTENT_UPDATED);
}

const ROBOT_ALLOW = ['/', '/prospector/unsubscribe'];
const ROBOT_DISALLOW = ['/api/', '/onboarding/', '/dashboard/', '/login', '/sales', '/demo', '/audit'];

/**
 * Search and AI answer-engine crawlers, named so it is explicit that they may read public pages.
 * A named group replaces the * group for that crawler, so it repeats the same allow and disallow lists.
 */
export const NAMED_CRAWLERS = [
  'Googlebot',
  'Bingbot',
  'Google-Extended',
  'GPTBot',
  'OAI-SearchBot',
  'ChatGPT-User',
  'ClaudeBot',
  'Claude-SearchBot',
  'Claude-User',
  'anthropic-ai',
  'PerplexityBot',
  'Perplexity-User',
  'Applebot',
  'Applebot-Extended',
  'DuckAssistBot',
  'Amazonbot',
  'meta-externalagent',
  'MistralAI-User',
  'cohere-ai',
  'YouBot',
  'CCBot',
];

const ROBOT_RULES: NonNullable<MetadataRoute.Robots['rules']> = [
  { userAgent: '*', allow: ROBOT_ALLOW, disallow: ROBOT_DISALLOW },
  { userAgent: NAMED_CRAWLERS, allow: ROBOT_ALLOW, disallow: ROBOT_DISALLOW },
];

export function robotsForHost(hostHeader: string | null | undefined): MetadataRoute.Robots {
  return {
    rules: ROBOT_RULES,
    sitemap: absoluteUrl(publicIndexOrigin(hostHeader), '/sitemap.xml'),
  };
}
