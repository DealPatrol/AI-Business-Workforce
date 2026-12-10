/** Pure HTML readers. They do not collect email addresses. */
import { jsonLdNodes, titleOf, visibleText } from '@/lib/grader/html';
import { hostOf } from '@/lib/citations/text';

export type NamedLink = { name: string; url: string };

export function pageBlocked(html: string) {
  const title = titleOf(html);
  const head = html.slice(0, 1200).toLowerCase();
  if (/just a moment|attention required|access denied|captcha|cf-browser-verification/i.test(title)) return true;
  if (head.includes('cf-challenge') || head.includes('enable javascript and cookies to continue')) return true;
  if (/<title[^>]*>\s*just a moment/i.test(html.slice(0, 1500))) return true;
  return false;
}

export function extractHttpLinks(html: string, base: string) {
  const hrefs = [...html.matchAll(/<a\b[^>]*href\s*=\s*(?:"([^"]+)"|'([^']+)')/gi)].map((match) => match[1] || match[2] || '');
  for (const node of jsonLdNodes(html)) {
    const same = node.sameAs;
    const list = Array.isArray(same) ? same : same ? [same] : [];
    for (const item of list) {
      if (typeof item === 'string') hrefs.push(item);
    }
  }
  const out: string[] = [];
  const seen = new Set<string>();
  for (const href of hrefs) {
    if (!href || /^mailto:|^tel:|^javascript:|^data:/i.test(href)) continue;
    try {
      const url = new URL(href, base);
      if (url.protocol !== 'http:' && url.protocol !== 'https:') continue;
      url.hash = '';
      const value = url.toString();
      if (seen.has(value)) continue;
      seen.add(value);
      out.push(value);
    } catch {
      continue;
    }
  }
  return out;
}

/** A public contact page. Mailto links are ignored on purpose. */
export function findContactLink(html: string, base: string) {
  const re = /<a\b[^>]*href\s*=\s*(?:"([^"]+)"|'([^']+)'|([^\s>]+))[^>]*>([\s\S]*?)<\/a>/gi;
  let match: RegExpExecArray | null;
  while ((match = re.exec(html))) {
    const href = match[1] || match[2] || match[3] || '';
    const text = match[4].replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
    if (/^(mailto|tel|javascript|data):/i.test(href)) continue;
    const path = href.toLowerCase();
    if (!/contact/.test(path) && !/^contact\b/i.test(text)) continue;
    try {
      const url = new URL(href, base);
      if (url.protocol !== 'http:' && url.protocol !== 'https:') continue;
      url.hash = '';
      return url.toString();
    } catch {
      continue;
    }
  }
  return null;
}

function absoluteBbb(raw: string) {
  if (!raw) return '';
  if (raw.startsWith('/')) return `https://www.bbb.org${raw}`;
  try {
    const url = new URL(raw);
    return url.protocol === 'http:' || url.protocol === 'https:' ? url.toString() : '';
  } catch {
    return '';
  }
}

function pushBusiness(out: NamedLink[], name: unknown, url: unknown) {
  if (typeof name !== 'string' || !name.trim()) return;
  const cleanName = name.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
  const cleanUrl = typeof url === 'string' ? absoluteBbb(url) : '';
  if (!cleanName || !cleanUrl) return;
  if (!hostOf(cleanUrl).endsWith('bbb.org')) return;
  if (out.some((item) => item.url === cleanUrl && item.name === cleanName)) return;
  out.push({ name: cleanName, url: cleanUrl });
}

function walkBbb(value: unknown, out: NamedLink[], depth: number) {
  if (depth > 8 || !value || typeof value !== 'object') return;
  if (Array.isArray(value)) {
    for (const item of value) walkBbb(item, out, depth + 1);
    return;
  }
  const node = value as Record<string, unknown>;
  const type = node['@type'];
  const types = Array.isArray(type) ? type : [type];
  if (types.includes('LocalBusiness') || typeof node.businessName === 'string') {
    pushBusiness(out, node.name || node.businessName, node.url || node.reportUrl);
  }
  for (const child of Object.values(node)) {
    if (child && typeof child === 'object') walkBbb(child, out, depth + 1);
  }
}

/**
 * BBB's public search HTML includes a SearchResultsPage JSON-LD list when the
 * page actually loaded. A challenge page is not a readable result.
 */
export function parseBbbSearch(html: string): { readable: boolean; businesses: NamedLink[] } {
  if (!html || pageBlocked(html)) return { readable: false, businesses: [] };
  const title = titleOf(html);
  const hasResultsTitle = /search results/i.test(title) && /better business bureau/i.test(title);
  const hasResultsType = html.includes('SearchResultsPage');
  if (!hasResultsTitle && !hasResultsType) return { readable: false, businesses: [] };

  const businesses: NamedLink[] = [];
  const re = /<script\b[^>]*type\s*=\s*["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi;
  let match: RegExpExecArray | null;
  while ((match = re.exec(html))) {
    try {
      walkBbb(JSON.parse(match[1].trim()), businesses, 0);
    } catch {
      continue;
    }
  }
  if (!businesses.length) {
    const state = html.match(/window\.__PRELOADED_STATE__\s*=\s*(\{[\s\S]*?\})\s*<\/script>/);
    if (state) {
      try {
        walkBbb(JSON.parse(state[1]), businesses, 0);
      } catch {
        // The results title was enough to call the page readable.
      }
    }
  }
  return { readable: true, businesses };
}

export function textHasName(html: string, business: string, namesMatch: (candidate: string, business: string) => boolean) {
  return namesMatch(visibleText(html).slice(0, 20000), business) || namesMatch(titleOf(html), business);
}

export function looksLikeChamber(html: string) {
  const title = titleOf(html).toLowerCase();
  const text = visibleText(html).slice(0, 4000).toLowerCase();
  return title.includes('chamber') || text.includes('chamber of commerce') || (text.includes('chamber') && text.includes('member'));
}
