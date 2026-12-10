/**
 * Turns fetched public pages into an honest citation list.
 * "checked" means this run read a page. "suggested" means we did not.
 * "no" is used only when a readable page did not show the business name.
 */
import {
  BBB_GET_LISTED,
  DIRECTORIES,
  VERIFIED_CHAMBERS,
  isProfileLink,
  nicheForTrade,
  type Evidence,
  type ListingStatus,
  type SourceKind,
} from '@/lib/citations/catalog';
import { CITATION_DISCLAIMER } from '@/lib/citations/offer';
import { extractHttpLinks, findContactLink, looksLikeChamber, parseBbbSearch, textHasName } from '@/lib/citations/parse';
import { hostOf, namesMatch, searchLink, townMatches } from '@/lib/citations/text';

export type CitationRow = {
  id: string;
  name: string;
  kind: SourceKind;
  status: ListingStatus;
  evidence: Evidence;
  sourceUrl: string;
  contactUrl: string | null;
  note: string;
  draft: string | null;
};

export type CitationReport = {
  business: string;
  trade: string;
  town: string;
  website: string | null;
  checkedAt: string;
  disclaimer: string;
  websiteFetch: 'checked' | 'skipped' | 'failed';
  bbbFetch: 'checked' | 'unavailable';
  chamberFetch: 'checked' | 'unavailable' | 'not-applicable';
  rows: CitationRow[];
  method: string[];
};

export type BuildInput = {
  business: string;
  trade: string;
  town: string;
  website: string | null;
  contactName?: string;
  websiteFetch: 'checked' | 'skipped' | 'failed';
  homepageHtml: string | null;
  bbbHtml: string | null;
  chamberHtml: string | null;
  chamberFinalUrl?: string | null;
  now?: Date;
};

function draftFor(input: BuildInput, row: { name: string; status: ListingStatus; sourceUrl: string }) {
  if (row.status === 'yes') return null;
  const site = input.website || 'not provided';
  const ask =
    row.status === 'no'
      ? `A public page we could read (${row.sourceUrl}) did not show ${input.business}. Please add the listing if it is missing.`
      : `If ${input.business} is not already listed with ${row.name}, please add the business. We could not confirm a listing from the pages this check is allowed to read.`;
  const signoff = input.contactName?.trim() || input.business;
  return [
    `Subject: Listing request: ${input.business} in ${input.town}`,
    '',
    'Hello,',
    '',
    ask,
    '',
    `${input.business} is a ${input.trade} business in ${input.town}.`,
    `Website: ${site}`,
    '',
    'This draft is for you to copy. It has not been sent.',
    '',
    'Thank you,',
    signoff,
  ].join('\n');
}

function row(
  input: BuildInput,
  seed: {
    id: string;
    name: string;
    kind: SourceKind;
    status: ListingStatus;
    evidence: Evidence;
    sourceUrl: string;
    contactUrl: string | null;
    note: string;
  },
): CitationRow {
  return {
    ...seed,
    note: seed.note.slice(0, 700),
    draft: draftFor(input, seed),
  };
}

function directoryHostMatch(hosts: string[], linkHost: string) {
  return hosts.some((host) => linkHost === host || linkHost.endsWith(`.${host}`) || host.endsWith(`.${linkHost}`));
}

function profileLinks(html: string, base: string) {
  return extractHttpLinks(html, base).filter(isProfileLink);
}

export function buildCitationReport(input: BuildInput): CitationReport {
  const links =
    input.homepageHtml && input.website && input.websiteFetch === 'checked' ? profileLinks(input.homepageHtml, input.website) : [];
  const bbb = input.bbbHtml ? parseBbbSearch(input.bbbHtml) : { readable: false, businesses: [] };
  const bbbHit = bbb.readable ? bbb.businesses.find((item) => namesMatch(item.name, input.business)) || null : null;
  const bbbSearch = DIRECTORIES.find((item) => item.id === 'bbb')!;

  const rows: CitationRow[] = DIRECTORIES.map((directory) => {
    const searchUrl = directory.searchUrl(input);
    const siteLink = links.find((link) => directoryHostMatch(directory.hosts, hostOf(link))) || null;
    if (directory.id === 'bbb' && bbb.readable && bbbHit) {
      const also = siteLink ? ` Your website also links to ${siteLink}.` : '';
      return row(input, {
        id: directory.id,
        name: directory.name,
        kind: 'directory',
        status: 'yes',
        evidence: 'checked',
        sourceUrl: bbbHit.url,
        contactUrl: null,
        note: `Checked. BBB’s public search listed “${bbbHit.name}”.${also}`,
      });
    }
    if (directory.id === 'bbb' && bbb.readable && !bbbHit) {
      if (siteLink) {
        return row(input, {
          id: directory.id,
          name: directory.name,
          kind: 'directory',
          status: 'unknown',
          evidence: 'checked',
          sourceUrl: siteLink,
          contactUrl: BBB_GET_LISTED,
          note: `Checked the public search, and “${input.business}” was not in those business names. Your website still links to ${siteLink}, which we did not treat as a confirmed listing because that profile page is separate. Not a yes or no.`,
        });
      }
      return row(input, {
        id: directory.id,
        name: directory.name,
        kind: 'directory',
        status: 'no',
        evidence: 'checked',
        sourceUrl: searchUrl,
        contactUrl: BBB_GET_LISTED,
        note: `Checked. BBB’s public search for this name near ${input.town} loaded, and the business name was not among the named results. That page is not the entire BBB database.`,
      });
    }
    if (siteLink) {
      return row(input, {
        id: directory.id,
        name: directory.name,
        kind: 'directory',
        status: 'unknown',
        evidence: 'checked',
        sourceUrl: siteLink,
        contactUrl: directory.contactUrl,
        note: `Checked your website only. It links to ${siteLink}. We did not read that listing page, so this is not a yes or no.`,
      });
    }
    return row(input, {
      id: directory.id,
      name: directory.name,
      kind: 'directory',
      status: 'unknown',
      evidence: 'suggested',
      sourceUrl: searchUrl,
      contactUrl: directory.contactUrl,
      note: directory.suggestedNote,
    });
  });

  const chamber = VERIFIED_CHAMBERS.find((item) => item.towns.some((key) => townMatches(input.town, key)));
  if (chamber) {
    const html = input.chamberHtml || '';
    const readable = Boolean(html) && !html.slice(0, 800).toLowerCase().includes('just a moment') && looksLikeChamber(html);
    const pageUrl = input.chamberFinalUrl || chamber.home;
    if (readable) {
      const contact = findContactLink(html, pageUrl);
      const named = textHasName(html, input.business, namesMatch);
      rows.push(
        row(input, {
          id: chamber.id,
          name: chamber.name,
          kind: 'chamber',
          status: named ? 'yes' : 'unknown',
          evidence: 'checked',
          sourceUrl: pageUrl,
          contactUrl: named ? null : contact,
          note: named
            ? `Checked. The chamber homepage text includes this business name.`
            : `Checked the chamber homepage (${pageUrl}). The business name was not on that homepage. The member directory at ${chamber.directory} is a separate page and did not return a readable list to this server, so membership is unknown. Not a yes or no.`,
        }),
      );
    } else {
      rows.push(
        row(input, {
          id: chamber.id,
          name: chamber.name,
          kind: 'chamber',
          status: 'unknown',
          evidence: 'suggested',
          sourceUrl: chamber.home,
          contactUrl: null,
          note: 'Suggested on this run. The chamber homepage did not return readable HTML, so membership is unknown.',
        }),
      );
    }
  } else {
    rows.push(
      row(input, {
        id: 'local-chamber',
        name: 'Local chamber of commerce',
        kind: 'chamber',
        status: 'unknown',
        evidence: 'suggested',
        sourceUrl: searchLink(`${input.town} chamber of commerce`),
        contactUrl: null,
        note: 'Suggested search. We do not guess chamber website addresses, and we did not open a chamber site for this town.',
      }),
    );
  }

  rows.push(
    row(input, {
      id: 'local-news',
      name: 'Local news and “best of” lists',
      kind: 'news',
      status: 'unknown',
      evidence: 'suggested',
      sourceUrl: searchLink(`best ${input.trade} in ${input.town}`),
      contactUrl: null,
      note: 'Suggested search link. We did not open news sites or “best of” articles, and we did not query Google AI Overviews.',
    }),
  );

  const niche = nicheForTrade(input.trade);
  if (niche.length) {
    for (const site of niche) {
      rows.push(
        row(input, {
          id: site.id,
          name: site.name,
          kind: 'niche',
          status: 'unknown',
          evidence: 'suggested',
          sourceUrl: site.url,
          contactUrl: null,
          note: site.note,
        }),
      );
    }
  } else {
    rows.push(
      row(input, {
        id: 'trade-directory',
        name: `${input.trade} trade directories`,
        kind: 'niche',
        status: 'unknown',
        evidence: 'suggested',
        sourceUrl: searchLink(`${input.trade} association directory ${input.town}`),
        contactUrl: null,
        note: 'Suggested search. We do not have a verified member list for this trade, so this is not a yes or no.',
      }),
    );
  }

  const method = [
    CITATION_DISCLAIMER,
    input.websiteFetch === 'checked'
      ? 'Checked the business website for links to directory profile pages.'
      : input.websiteFetch === 'failed'
        ? 'The business website did not load, so outbound links were not checked.'
        : 'No website was entered, so outbound links were not checked.',
    bbb.readable
      ? 'Checked BBB’s public search for this business name. A name that is missing there is marked no. That is the search page, not a full database dump.'
      : 'BBB’s public search did not return a readable page on this run, so BBB stays a suggestion unless the website linked a profile.',
    chamber
      ? 'A verified chamber homepage for this town was requested. The member directory is not marked yes or no unless the name is on a page we could read.'
      : 'No verified chamber homepage is on file for this town, so the chamber row is only a search link.',
    'Google Business Profile, Yelp, Angi, HomeAdvisor, Thumbtack, Nextdoor, and Facebook are suggestions unless the business website links to a profile. We do not mark those “no” just because we could not read them.',
    'Outreach text is a draft. Nothing is sent, and no form is submitted.',
  ];

  return {
    business: input.business,
    trade: input.trade,
    town: input.town,
    website: input.website,
    checkedAt: (input.now || new Date()).toISOString(),
    disclaimer: CITATION_DISCLAIMER,
    websiteFetch: input.websiteFetch,
    bbbFetch: bbb.readable ? 'checked' : 'unavailable',
    chamberFetch: chamber ? (input.chamberHtml && looksLikeChamber(input.chamberHtml) ? 'checked' : 'unavailable') : 'not-applicable',
    rows,
    method,
  };
}

export function citationLeadNotes(report: CitationReport) {
  const lines = report.rows.map((item) => `${item.name}: ${item.status} (${item.evidence}) ${item.sourceUrl}`);
  return [`Source: citation-prospecting`, `Website: ${report.website || 'not provided'}`, ...report.method, ...lines]
    .join('\n')
    .slice(0, 2000);
}
