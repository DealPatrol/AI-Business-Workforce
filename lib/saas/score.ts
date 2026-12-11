/**
 * On-site AI visibility score for a software / SaaS homepage.
 * Pure: it only reads the strings the caller already fetched. It does not call an AI assistant.
 */
import { PublicFetchError } from '@/lib/prospector/errors';
import { assertPublicUrl } from '@/lib/prospector/safe-fetch';
import { parseRobots, robotsBlocksRoot, normalizeWebsite } from '@/lib/grader/audit';
import { elementTexts, jsonLdNodes, linkRel, metaBy, parseAttributes, titleOf, typesOf } from '@/lib/grader/html';

export const SAAS_CRAWLERS = ['GPTBot', 'PerplexityBot', 'ClaudeBot', 'Google-Extended'] as const;

export type SaasCheckStatus = 'pass' | 'warn' | 'fail';

export type SaasCheck = {
  id: string;
  label: string;
  status: SaasCheckStatus;
  weight: number;
  found: string;
  fix: string;
};

export type FetchedText = {
  status: number;
  body: string;
  contentType: string;
} | null;

export type SaasScoreInput = {
  finalUrl: string;
  homepageHtml: string;
  truncated: boolean;
  robots: FetchedText;
  sitemap: FetchedText;
  llms: FetchedText;
};

export type SaasScore = {
  score: number;
  grade: 'Strong' | 'Fair' | 'Needs work';
  checks: SaasCheck[];
  fixes: Array<{ id: string; label: string; fix: string; weight: number }>;
  method: string[];
};

const SOFTWARE_TYPES = new Set(['softwareapplication', 'webapplication', 'mobileapplication']);

function hostKey(hostname: string) {
  return hostname.toLowerCase().replace(/^www\./, '');
}

function looksLikeHtml(body: string, contentType: string) {
  if (/html/i.test(contentType)) return true;
  const head = body.slice(0, 400).trim().toLowerCase();
  return head.startsWith('<!doctype') || head.startsWith('<html') || head.startsWith('<head');
}

function usableText(file: FetchedText) {
  if (!file || file.status !== 200) return null;
  if (looksLikeHtml(file.body, file.contentType)) return null;
  const text = file.body.replace(/^\uFEFF/, '').trim();
  return text.length ? text : null;
}

export function assertSaasUrl(raw: string): URL {
  return assertPublicUrl(normalizeWebsite(raw));
}

/** Keeps an optional model paragraph only when it stays a read of the checks. */
export function acceptSaasSummary(text: string): string | null {
  const compact = text.replace(/\s+/g, ' ').trim();
  if (compact.length < 40) return null;
  if (/\b(chatgpt|perplexity|claude|gemini|google ai overview|cited by|ranks? #|number one)\b/i.test(compact)) return null;
  return compact.slice(0, 500);
}

function pageLinks(html: string, base: URL) {
  const out: Array<{ href: string; path: string; text: string; sameSite: boolean }> = [];
  const re = /<a\b([^>]*)>([\s\S]*?)<\/a>/gi;
  let match: RegExpExecArray | null;
  while ((match = re.exec(html))) {
    const attrs = parseAttributes(`<a ${match[1]}>`);
    const href = (attrs.href || '').trim();
    if (!href || /^(mailto:|tel:|javascript:)/i.test(href)) continue;
    let url: URL;
    try {
      url = new URL(href, base);
    } catch {
      continue;
    }
    if (url.protocol !== 'http:' && url.protocol !== 'https:') continue;
    const text = match[2].replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
    out.push({
      href: url.toString(),
      path: `${url.pathname}${url.hash}`.toLowerCase(),
      text: text.toLowerCase(),
      sameSite: hostKey(url.hostname) === hostKey(base.hostname),
    });
  }
  return out;
}

function hasType(types: string[], name: string) {
  return types.some((type) => type.toLowerCase() === name.toLowerCase());
}

function check(partial: SaasCheck): SaasCheck {
  return partial;
}

function gradeFor(score: number): SaasScore['grade'] {
  if (score >= 80) return 'Strong';
  if (score >= 50) return 'Fair';
  return 'Needs work';
}

function points(item: SaasCheck) {
  if (item.status === 'pass') return item.weight;
  if (item.status === 'warn') return Math.round(item.weight / 2);
  return 0;
}

export function scoreSaasSite(input: SaasScoreInput): SaasScore {
  let base: URL;
  try {
    base = new URL(input.finalUrl);
  } catch {
    throw new PublicFetchError('The website address could not be read.');
  }

  const html = input.homepageHtml || '';
  const types = jsonLdNodes(html).flatMap(typesOf);
  const title = titleOf(html);
  const description = metaBy(html, 'name', 'description') || '';
  const h1s = elementTexts(html, 'h1').filter(Boolean);
  const links = pageLinks(html, base).filter((link) => link.sameSite);
  const cutoff = input.truncated
    ? ' The homepage was cut off at the size limit, so a link further down the page would not have been seen.'
    : '';

  const llmsText = usableText(input.llms);
  const robotsText = usableText(input.robots);
  const sitemapText = usableText(input.sitemap);
  const robots = robotsText ? parseRobots(robotsText) : { groups: [], sitemaps: [] };
  const sitemapXml = Boolean(sitemapText && /<(urlset|sitemapindex)\b/i.test(sitemapText));
  const sitemapListed = robots.sitemaps.length > 0;

  const blocked = SAAS_CRAWLERS.filter((bot) => robotsText && robotsBlocksRoot(robots.groups, bot));

  const pricing = links.filter(
    (link) => /\/(pricing|plans|price)(\/|$)/.test(link.path) || /\b(pricing|prices|plans)\b/.test(link.text),
  );
  const comparison = links.filter(
    (link) =>
      /\/(compare|comparison|alternatives?|versus)(\/|$)/.test(link.path) ||
      /-vs-/.test(link.path) ||
      /\/vs(\/|$)/.test(link.path) ||
      /\b(alternatives?|versus|comparison)\b/.test(link.text) ||
      /\bvs\.?\b/.test(link.text) ||
      /\bcompare\b/.test(link.text),
  );

  const ogTitle = metaBy(html, 'property', 'og:title') || '';
  const ogDescription = metaBy(html, 'property', 'og:description') || '';
  const ogImage = metaBy(html, 'property', 'og:image') || '';
  const canonical = linkRel(html, 'canonical');

  const checks: SaasCheck[] = [
    check({
      id: 'llms',
      label: 'llms.txt',
      weight: 8,
      status: llmsText && llmsText.length >= 20 ? 'pass' : 'fail',
      found: llmsText
        ? `Found /llms.txt (${llmsText.length.toLocaleString('en-US')} characters).`
        : input.llms && input.llms.status === 200
          ? '/llms.txt returned a page that is not a plain-text llms.txt file.'
          : 'No usable /llms.txt file.',
      fix:
        llmsText && llmsText.length >= 20
          ? ''
          : 'Publish a plain-text llms.txt at the site root that names the product and the pages an assistant should read, such as pricing, docs, and comparisons.',
    }),
    check({
      id: 'robots',
      label: 'AI crawlers allowed',
      weight: 12,
      status: blocked.length ? 'fail' : 'pass',
      found: !robotsText
        ? 'No robots.txt, so GPTBot, PerplexityBot, ClaudeBot, and Google-Extended are not blocked.'
        : blocked.length
          ? `robots.txt blocks ${blocked.join(', ')}.`
          : 'robots.txt does not block GPTBot, PerplexityBot, ClaudeBot, or Google-Extended.',
      fix: blocked.length
        ? `If those crawlers should read the site, remove the root Disallow for ${blocked.join(', ')} in robots.txt. Blocking them is a choice; this check only reports it.`
        : '',
    }),
    schemaCheck('organization', 'Organization JSON-LD', 8, hasType(types, 'Organization'), 'Organization', types),
    schemaCheck(
      'software',
      'SoftwareApplication JSON-LD',
      8,
      types.some((type) => SOFTWARE_TYPES.has(type.toLowerCase())),
      'SoftwareApplication',
      types,
    ),
    schemaCheck('product', 'Product JSON-LD', 6, hasType(types, 'Product'), 'Product', types),
    schemaCheck('faq', 'FAQ JSON-LD', 8, hasType(types, 'FAQPage'), 'FAQPage', types),
    titleCheck(title),
    descriptionCheck(description),
    h1Check(h1s),
    check({
      id: 'sitemap',
      label: 'Sitemap',
      weight: 8,
      status: sitemapXml || sitemapListed ? 'pass' : 'fail',
      found: sitemapXml
        ? 'Found an XML sitemap at /sitemap.xml.'
        : sitemapListed
          ? `robots.txt lists a sitemap (${robots.sitemaps[0]}).`
          : 'No XML sitemap at /sitemap.xml and no Sitemap line in robots.txt.',
      fix:
        sitemapXml || sitemapListed
          ? ''
          : 'Publish /sitemap.xml, or add a Sitemap line in robots.txt, listing the public URLs.',
    }),
    check({
      id: 'pricing',
      label: 'Pricing page linked',
      weight: 7,
      status: pricing.length ? 'pass' : 'fail',
      found: pricing.length
        ? `Homepage links to a pricing or plans URL (${pricing[0].href}).`
        : `No same-site pricing or plans link on the homepage.${cutoff}`,
      fix: pricing.length ? '' : 'Link a pricing or plans page from the homepage so a crawler can find what the product costs.',
    }),
    check({
      id: 'comparison',
      label: 'Comparison or alternatives page linked',
      weight: 7,
      status: comparison.length ? 'pass' : 'fail',
      found: comparison.length
        ? `Homepage links to a comparison or alternatives URL (${comparison[0].href}).`
        : `No same-site comparison or alternatives link on the homepage.${cutoff}`,
      fix: comparison.length
        ? ''
        : 'Link a comparison or alternatives page from the homepage, for example /compare, /alternatives, or a “vs” page.',
    }),
    openGraphCheck(ogTitle, ogDescription, ogImage),
    canonicalCheck(canonical, base),
  ];

  const score = checks.reduce((sum, item) => sum + points(item), 0);
  const fixes = checks
    .filter((item) => item.status !== 'pass' && item.fix)
    .sort((a, b) => Number(a.status === 'warn') - Number(b.status === 'warn') || b.weight - a.weight)
    .map((item) => ({ id: item.id, label: item.label, fix: item.fix, weight: item.weight }));

  return {
    score,
    grade: gradeFor(score),
    checks,
    fixes,
    method: [
      'This report reads the public homepage plus /robots.txt, /sitemap.xml, and /llms.txt.',
      'It scores on-site signals only. It does not query ChatGPT, Perplexity, Claude, or Google AI Overviews, and it does not say whether those tools cite this product.',
    ],
  };
}

function schemaCheck(id: string, label: string, weight: number, ok: boolean, expected: string, types: string[]): SaasCheck {
  const foundTypes = types.length ? types.join(', ') : 'none';
  return {
    id,
    label,
    weight,
    status: ok ? 'pass' : 'fail',
    found: ok ? `Found ${expected} JSON-LD.` : `No ${expected} JSON-LD. Types we could read: ${foundTypes}.`,
    fix: ok ? '' : `Add ${expected} JSON-LD to the homepage (or a layout that renders on it) so the product is described in structured data.`,
  };
}

function titleCheck(title: string): SaasCheck {
  const length = title.length;
  const status: SaasCheckStatus = !title ? 'fail' : length >= 15 && length <= 70 ? 'pass' : 'warn';
  return {
    id: 'title',
    label: 'Title',
    weight: 7,
    status,
    found: title ? `Title (${length} characters): ${title}` : 'No <title>.',
    fix:
      status === 'pass'
        ? ''
        : status === 'warn'
          ? 'Adjust the title so it is about 15 to 70 characters and still names the product.'
          : 'Add a <title> that names the product and what it does.',
  };
}

function descriptionCheck(description: string): SaasCheck {
  const length = description.length;
  const status: SaasCheckStatus = !description ? 'fail' : length >= 50 && length <= 170 ? 'pass' : 'warn';
  return {
    id: 'description',
    label: 'Meta description',
    weight: 7,
    status,
    found: description ? `Meta description (${length} characters).` : 'No meta description.',
    fix:
      status === 'pass'
        ? ''
        : status === 'warn'
          ? 'Aim for a meta description of about 50 to 170 characters that says who the product is for.'
          : 'Add a meta description that says who the product is for.',
  };
}

function h1Check(h1s: string[]): SaasCheck {
  const status: SaasCheckStatus = h1s.length === 1 ? 'pass' : h1s.length === 0 ? 'fail' : 'warn';
  return {
    id: 'h1',
    label: 'H1',
    weight: 6,
    status,
    found: h1s.length === 0 ? 'No H1.' : h1s.length === 1 ? `One H1: ${h1s[0]}` : `${h1s.length} H1s. First: ${h1s[0]}`,
    fix: status === 'pass' ? '' : status === 'warn' ? 'Keep a single H1 so the page has one clear topic.' : 'Add one H1 that states the product.',
  };
}

function openGraphCheck(ogTitle: string, ogDescription: string, ogImage: string): SaasCheck {
  const core = Boolean(ogTitle && ogDescription);
  const status: SaasCheckStatus = core && ogImage ? 'pass' : core ? 'warn' : 'fail';
  const present = [
    ogTitle ? 'og:title' : '',
    ogDescription ? 'og:description' : '',
    ogImage ? 'og:image' : '',
  ].filter(Boolean);
  return {
    id: 'opengraph',
    label: 'Open Graph tags',
    weight: 4,
    status,
    found: present.length ? `Found ${present.join(', ')}.` : 'No Open Graph title, description, or image.',
    fix:
      status === 'pass'
        ? ''
        : status === 'warn'
          ? 'Add og:image so link previews have a picture. og:title and og:description are already present.'
          : 'Add og:title, og:description, and og:image.',
  };
}

function canonicalCheck(canonical: string | null, base: URL): SaasCheck {
  const value = (canonical || '').trim();
  if (!value) {
    return {
      id: 'canonical',
      label: 'Canonical',
      weight: 4,
      status: 'fail',
      found: 'No rel=canonical link.',
      fix: 'Add a rel=canonical link to the preferred https URL of this page.',
    };
  }
  let absolute = false;
  let sameHost = false;
  try {
    const url = new URL(value, base);
    absolute = /^https?:\/\//i.test(value);
    sameHost = hostKey(url.hostname) === hostKey(base.hostname);
  } catch {
    absolute = false;
  }
  const status: SaasCheckStatus = absolute && sameHost ? 'pass' : 'warn';
  return {
    id: 'canonical',
    label: 'Canonical',
    weight: 4,
    status,
    found: `Canonical: ${value}`,
    fix:
      status === 'pass'
        ? ''
        : 'Point rel=canonical at the full https URL of this page on the same host.',
  };
}
