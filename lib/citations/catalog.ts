/**
 * Sources AI answer engines commonly cite for a local trade.
 * A row is "checked" only after this server reads a public page.
 * The notes below are the suggested-state copy: we do not pretend a blocked
 * directory was searched.
 */
import { searchLink } from '@/lib/citations/text';

export type SourceKind = 'directory' | 'chamber' | 'news' | 'niche';
export type ListingStatus = 'yes' | 'no' | 'unknown';
export type Evidence = 'checked' | 'suggested';

export type Query = { business: string; trade: string; town: string };

export type DirectorySeed = {
  id: string;
  name: string;
  hosts: string[];
  contactUrl: string | null;
  suggestedNote: string;
  searchUrl: (query: Query) => string;
};

export const BBB_GET_LISTED = 'https://www.bbb.org/get-listed';
export const YELP_FOR_BUSINESS = 'https://business.yelp.com/';

export const DIRECTORIES: DirectorySeed[] = [
  {
    id: 'google-business-profile',
    name: 'Google Business Profile',
    hosts: ['google.com', 'g.page', 'goo.gl', 'maps.google.com'],
    contactUrl: null,
    suggestedNote:
      'Suggested. Google Business Profile has no keyless API we can query, and Google listing pages do not return a readable result to this server. Open the maps link yourself. This is not a yes or no.',
    searchUrl: ({ business, trade, town }) =>
      `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${business} ${trade} ${town}`)}`,
  },
  {
    id: 'yelp',
    name: 'Yelp',
    hosts: ['yelp.com'],
    contactUrl: YELP_FOR_BUSINESS,
    suggestedNote:
      'Suggested. Yelp blocks automated reads from this server, so we do not mark a listing yes or no. The search link is for you to open.',
    searchUrl: ({ business, town }) =>
      `https://www.yelp.com/search?find_desc=${encodeURIComponent(business)}&find_loc=${encodeURIComponent(town)}`,
  },
  {
    id: 'bbb',
    name: 'Better Business Bureau',
    hosts: ['bbb.org'],
    contactUrl: BBB_GET_LISTED,
    suggestedNote:
      'Suggested on this run. BBB’s public search did not return a readable results page, so this is not a yes or no.',
    searchUrl: ({ business, town }) => {
      const url = new URL('https://www.bbb.org/search');
      url.searchParams.set('find_text', business);
      url.searchParams.set('find_loc', town);
      url.searchParams.set('find_country', 'USA');
      return url.toString();
    },
  },
  {
    id: 'angi',
    name: 'Angi',
    hosts: ['angi.com', 'angieslist.com'],
    contactUrl: null,
    suggestedNote:
      'Suggested. Angi blocks automated reads from this server, so we do not mark a listing yes or no.',
    searchUrl: () => 'https://www.angi.com/',
  },
  {
    id: 'homeadvisor',
    name: 'HomeAdvisor',
    hosts: ['homeadvisor.com'],
    contactUrl: null,
    suggestedNote:
      'Suggested. HomeAdvisor blocks automated reads from this server, so we do not mark a listing yes or no.',
    searchUrl: () => 'https://www.homeadvisor.com/',
  },
  {
    id: 'thumbtack',
    name: 'Thumbtack',
    hosts: ['thumbtack.com'],
    contactUrl: null,
    suggestedNote:
      'Suggested. Thumbtack’s public town search does not return a readable listing page to this server, so this is not a yes or no.',
    searchUrl: () => 'https://www.thumbtack.com/',
  },
  {
    id: 'nextdoor',
    name: 'Nextdoor',
    hosts: ['nextdoor.com'],
    contactUrl: null,
    suggestedNote:
      'Suggested. Nextdoor business pages are not available as a reliable public search from this server, so this is not a yes or no.',
    searchUrl: ({ business, town }) => searchLink(`${business} ${town} site:nextdoor.com`),
  },
  {
    id: 'facebook',
    name: 'Facebook',
    hosts: ['facebook.com', 'fb.com'],
    contactUrl: null,
    suggestedNote:
      'Suggested. Facebook’s public page is a login wall, so we do not check whether a Page exists.',
    searchUrl: ({ business, town }) => searchLink(`${business} ${town} site:facebook.com`),
  },
];

export type VerifiedChamber = {
  id: string;
  towns: string[];
  name: string;
  home: string;
  directory: string;
};

/** Homepages we have opened and confirmed. Do not add a town without reading the page. */
export const VERIFIED_CHAMBERS: VerifiedChamber[] = [
  {
    id: 'cullman-chamber',
    towns: ['cullman'],
    name: 'Cullman Chamber',
    home: 'https://www.cullmanchamber.org/',
    directory: 'https://business.cullmanchamber.org/list',
  },
];

export type NicheSeed = {
  id: string;
  name: string;
  url: string;
  trades: RegExp;
  note: string;
};

export const NICHE_SITES: NicheSeed[] = [
  {
    id: 'acca',
    name: 'ACCA (Air Conditioning Contractors of America)',
    url: 'https://www.acca.org/',
    trades: /hvac|heating|air condition/,
    note: 'Suggested trade association. This check does not search an ACCA member list, so this is not a yes or no.',
  },
  {
    id: 'energy-star',
    name: 'ENERGY STAR',
    url: 'https://www.energystar.gov/',
    trades: /hvac|heating|air condition/,
    note: 'Suggested. We link the public ENERGY STAR site. We do not search its partner list, so this is not a yes or no.',
  },
  {
    id: 'phcc',
    name: 'PHCC (Plumbing-Heating-Cooling Contractors Association)',
    url: 'https://www.phccweb.org/',
    trades: /plumb/,
    note: 'Suggested trade association. This check does not search a PHCC member list, so this is not a yes or no.',
  },
  {
    id: 'nrca',
    name: 'NRCA (National Roofing Contractors Association)',
    url: 'https://www.nrca.net/',
    trades: /roof/,
    note: 'Suggested trade association. This check does not search an NRCA member list, so this is not a yes or no.',
  },
];

export function nicheForTrade(trade: string) {
  const hay = trade.toLowerCase();
  return NICHE_SITES.filter((site) => site.trades.test(hay));
}

export function isProfileLink(raw: string) {
  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    return false;
  }
  const host = url.hostname.toLowerCase().replace(/^www\./, '');
  const path = url.pathname.toLowerCase();
  if (host === 'bbb.org' || host.endsWith('.bbb.org')) return path.includes('/profile/');
  if (host === 'yelp.com' || host.endsWith('.yelp.com')) return path.includes('/biz/');
  if (host === 'angi.com' || host.endsWith('.angi.com') || host.endsWith('angieslist.com')) {
    return path.includes('/companylist/') || path.includes('/company');
  }
  if (host === 'facebook.com' || host.endsWith('.facebook.com') || host === 'fb.com') {
    return path.length > 1 && !path.startsWith('/sharer') && !path.startsWith('/share') && !path.startsWith('/login');
  }
  if (host === 'g.page' || host.endsWith('.goo.gl')) return true;
  if (host === 'google.com' || host.endsWith('.google.com')) return path.includes('/maps');
  if (host === 'thumbtack.com' || host.endsWith('.thumbtack.com')) return path.split('/').filter(Boolean).length >= 2;
  if (host === 'nextdoor.com' || host.endsWith('.nextdoor.com')) return path.includes('/pages/') || path.includes('/business');
  if (host === 'homeadvisor.com' || host.endsWith('.homeadvisor.com')) return path.length > 1 && path !== '/';
  return false;
}
