/**
 * Free citation and backlink prospecting page. No checkout and no new price.
 * Display-only language lives on the page; this module must not grow a Stripe URL.
 */

export const CITATION_PATH = '/who-does-ai-cite';
export const CITATION_LEAD_SOURCE = 'citation-prospecting';

export const CITATION_PAGE_TITLE = 'Who does AI cite for a local trade | Front Porch Growth';
export const CITATION_PAGE_DESCRIPTION =
  'Free list of directories, chambers, news, and trade sites AI answers often cite. We read public pages. We do not query ChatGPT.';

export const CITATION_DISCLAIMER =
  'This check does not query ChatGPT, Perplexity, or Google AI. It reads public pages we can fetch without a key. Everything else is labeled suggested.';

export const CITATION_INTEREST = `Who does AI cite? free list (${CITATION_LEAD_SOURCE})`;

export const CITATION_H1 = 'Who does AI cite for [trade] in [town]?';
