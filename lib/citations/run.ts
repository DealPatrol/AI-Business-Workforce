/**
 * Fetches only public pages we can read without a key:
 * the business website (if given), BBB's public search, and a chamber
 * homepage when we already know that town's real address.
 * It does not call ChatGPT, Perplexity, Google AI, or any paid API.
 */
import { graderFetch } from '@/lib/grader/fetch';
import { normalizeWebsite } from '@/lib/grader/audit';
import { pageBlocked } from '@/lib/citations/parse';
import { buildCitationReport, type CitationReport } from '@/lib/citations/report';
import { DIRECTORIES, VERIFIED_CHAMBERS } from '@/lib/citations/catalog';
import { cleanField, townMatches } from '@/lib/citations/text';
import { PublicFetchError } from '@/lib/prospector/errors';

export type CitationRequest = {
  business: string;
  trade: string;
  town: string;
  website?: string;
  contactName?: string;
};

async function readPublic(url: string) {
  try {
    const result = await graderFetch(url, { timeoutMs: 8_000, maxBytes: 500_000 });
    if (result.status >= 400 || pageBlocked(result.body)) return null;
    return result;
  } catch (error) {
    if (error instanceof PublicFetchError) return null;
    return null;
  }
}

export async function runCitationCheck(raw: CitationRequest): Promise<CitationReport> {
  const business = cleanField(raw.business, 120);
  const trade = cleanField(raw.trade, 60);
  const town = cleanField(raw.town, 80);
  const contactName = cleanField(raw.contactName, 120);
  if (business.length < 3) throw new PublicFetchError('Enter the business name.');
  if (trade.length < 2) throw new PublicFetchError('Enter the trade.');
  if (town.length < 2) throw new PublicFetchError('Enter the town.');

  let website: string | null = null;
  const typedSite = cleanField(raw.website, 300);
  if (typedSite) website = normalizeWebsite(typedSite);

  const bbbUrl = DIRECTORIES.find((item) => item.id === 'bbb')!.searchUrl({ business, trade, town });
  const chamber = VERIFIED_CHAMBERS.find((item) => item.towns.some((key) => townMatches(town, key)));

  const [homepage, bbb, chamberPage] = await Promise.all([
    website ? readPublic(website) : Promise.resolve(null),
    readPublic(bbbUrl),
    chamber ? readPublic(chamber.home) : Promise.resolve(null),
  ]);

  const websiteFetch = !website ? 'skipped' : homepage ? 'checked' : 'failed';

  return buildCitationReport({
    business,
    trade,
    town,
    website: homepage?.finalUrl || website,
    contactName,
    websiteFetch,
    homepageHtml: homepage?.body || null,
    bbbHtml: bbb?.body || null,
    chamberHtml: chamberPage?.body || null,
    chamberFinalUrl: chamberPage?.finalUrl || null,
  });
}
