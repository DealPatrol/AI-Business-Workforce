/**
 * Free local creator collaboration tool (frontporchgrowth.com/local-creator-booking).
 * Scores a visitor-supplied creator list in the browser. Nothing is scraped, sent,
 * posted, or booked. Sample rows are fictional and labeled.
 */

import { parseCsv } from '@/lib/fpg/gsc-action-plan';

export const CREATOR_PATH = '/local-creator-booking';
export const CREATOR_LEAD_SOURCE = 'local-creator-booking';
export const CREATOR_INTEREST = `Ask about managed local creator collaborations (${CREATOR_LEAD_SOURCE})`;
export const CREATOR_MANAGED_PRICE_LABEL = '$399/mo';
export const CREATOR_PAGE_TITLE = 'Local Creator Booking Tool | Front Porch Growth';
export const CREATOR_PAGE_DESCRIPTION =
  'Score local Instagram, TikTok, and YouTube creators for a restaurant or trade. Copy collab drafts. Free, in your browser.';
export const CREATOR_H1 = 'Score local creators and copy a collaboration draft.';
export const CREATOR_STORAGE_KEY = 'fpg-local-creator-booking-v1';
export const CREATOR_CSV_ROW_CAP = 200;
export const CREATOR_CSV_CHAR_CAP = 400_000;

export const CREATOR_PLATFORMS = ['instagram', 'tiktok', 'youtube'] as const;
export type CreatorPlatform = (typeof CREATOR_PLATFORMS)[number];
export type BusinessKind = 'restaurant' | 'trade';
export type CollabStatus = 'shortlisted' | 'drafted' | 'contacted' | 'agreed' | 'posted' | 'declined';

export const COLLAB_STATUSES: CollabStatus[] = ['shortlisted', 'drafted', 'contacted', 'agreed', 'posted', 'declined'];

export type BusinessProfile = {
  name: string;
  kind: BusinessKind;
  city: string;
  niche: string;
  offer: string;
};

export type CreatorRecord = {
  id: string;
  handle: string;
  name: string;
  platform: CreatorPlatform;
  city: string;
  niche: string;
  followers: number | null;
  avgLikes: number | null;
  avgComments: number | null;
  avgViews: number | null;
  notes: string;
};

export type ScoredCreator = CreatorRecord & {
  score: number;
  band: 'Strong fit' | 'Possible fit' | 'Weak fit';
  locationPoints: number;
  nichePoints: number;
  engagementPoints: number;
  reasons: string[];
};

export type CollabRecord = {
  id: string;
  creatorId: string;
  handle: string;
  platform: CreatorPlatform;
  status: CollabStatus;
  offerDraft: string;
  postUrl: string;
  postNotes: string;
  updatedAt: string;
};

export type CreatorWorkspace = {
  business: BusinessProfile;
  creators: CreatorRecord[];
  collabs: CollabRecord[];
};

export type CreatorCityPage = {
  slug: string;
  city: string;
  title: string;
  description: string;
  h1: string;
  eyebrow: string;
  lede: string;
  searchNotes: string[];
  neighborhoods: string[];
  queries: string[];
  faqs: Array<{ q: string; a: string }>;
};

const FOOD_WORDS = [
  'food',
  'restaurant',
  'dining',
  'eat',
  'eats',
  'chef',
  'bbq',
  'barbecue',
  'seafood',
  'brunch',
  'coffee',
  'bakery',
  'taco',
  'pizza',
  'sushi',
  'vegan',
  'soul food',
  'southern',
  'cafe',
  'bar',
  'brewery',
  'dessert',
  'cuisine',
];

const TRADE_WORDS = [
  'hvac',
  'plumb',
  'roof',
  'electric',
  'lawn',
  'landscap',
  'contractor',
  'remodel',
  'paint',
  'fence',
  'concrete',
  'pressure wash',
  'home repair',
  'handyman',
  'garage',
  'pest',
  'clean',
  'tree',
  'gutter',
  'siding',
];

const NEARBY: Record<string, string[]> = {
  huntsville: ['madison', 'athens', 'harvest', 'meridianville', 'hazel green', 'owens cross roads', 'hampton cove', 'madison county'],
  madison: ['huntsville', 'harvest', 'madison county'],
  birmingham: ['homewood', 'hoover', 'vestavia hills', 'mountain brook', 'trussville', 'pelham', 'irondale', 'bessemer', 'helena'],
  homewood: ['birmingham', 'vestavia hills', 'mountain brook'],
  hoover: ['birmingham', 'pelham', 'vestavia hills'],
  mobile: ['daphne', 'fairhope', 'spanish fort', 'saraland', 'prichard', 'semmes', 'tillmans corner', 'baldwin county'],
  daphne: ['mobile', 'fairhope', 'spanish fort'],
  fairhope: ['mobile', 'daphne', 'spanish fort'],
};

export const SAMPLE_BUSINESS: BusinessProfile = {
  name: 'Porchlight Kitchen',
  kind: 'restaurant',
  city: 'Huntsville',
  niche: 'Southern plates',
  offer: '',
};

export const SAMPLE_CREATORS: CreatorRecord[] = [
  {
    id: 'sample-1',
    handle: 'sample.porch.plates',
    name: 'Sample Porch Plates',
    platform: 'instagram',
    city: 'Huntsville',
    niche: 'local food photos',
    followers: 8200,
    avgLikes: 410,
    avgComments: 38,
    avgViews: null,
    notes: 'Fictional example for the demo.',
  },
  {
    id: 'sample-2',
    handle: 'demo.rocket.eats',
    name: 'Demo Rocket Eats',
    platform: 'tiktok',
    city: 'Madison',
    niche: 'restaurant reviews',
    followers: 15400,
    avgLikes: 920,
    avgComments: 71,
    avgViews: 18000,
    notes: 'Fictional example for the demo.',
  },
  {
    id: 'sample-3',
    handle: 'sample.gulf.table',
    name: 'Sample Gulf Table',
    platform: 'youtube',
    city: 'Mobile',
    niche: 'seafood vlogs',
    followers: 6400,
    avgLikes: 180,
    avgComments: 22,
    avgViews: 4100,
    notes: 'Fictional example for the demo.',
  },
  {
    id: 'sample-4',
    handle: 'demo.trade.walkthrough',
    name: 'Demo Trade Walkthrough',
    platform: 'youtube',
    city: 'Birmingham',
    niche: 'home repair explainers',
    followers: 3100,
    avgLikes: 90,
    avgComments: 14,
    avgViews: 2200,
    notes: 'Fictional example for the demo.',
  },
];

export const SAMPLE_CSV = `handle,platform,name,city,niche,followers,avg_likes,avg_comments,avg_views,notes
sample.porch.plates,instagram,Sample Porch Plates,Huntsville,local food photos,8200,410,38,,Fictional example
demo.rocket.eats,tiktok,Demo Rocket Eats,Madison,restaurant reviews,15400,920,71,18000,Fictional example
sample.gulf.table,youtube,Sample Gulf Table,Mobile,seafood vlogs,6400,180,22,4100,Fictional example
demo.trade.walkthrough,youtube,Demo Trade Walkthrough,Birmingham,home repair explainers,3100,90,14,2200,Fictional example
`;

export const CREATOR_FAQS: Array<{ q: string; a: string }> = [
  {
    q: 'Does this find, message, or book creators for me?',
    a: 'No. You add creators you already found, or upload a CSV you built. The page scores fit and writes a draft you can copy. It does not scrape Instagram, TikTok, or YouTube, and it does not send messages, posts, or bookings.',
  },
  {
    q: 'Do you have a creator network?',
    a: 'No. Front Porch Growth does not keep a roster of real creators on this page. The sample list is fictional and labeled SAMPLE DATASET.',
  },
  {
    q: 'Where does the list live?',
    a: 'In this browser only, using local storage. Clearing site data removes it. Nothing is uploaded to Front Porch Growth unless you later use the inquiry form.',
  },
  {
    q: 'How is fit scored?',
    a: 'Location, niche, and engagement from the numbers you type. Missing engagement is not invented. A nearby city scores lower than the same city. A food creator scores higher for a restaurant than a home-repair channel does.',
  },
  {
    q: 'Do creators have to disclose a sponsored post?',
    a: 'Yes, if they received a free meal, payment, discount, or other value. Every draft reminds the creator to disclose the collaboration clearly, for example with #ad or the platform paid-partnership label.',
  },
  {
    q: 'What is the $399/mo managed option?',
    a: 'The monthly price if you want Front Porch Growth to help run collaborations each month. We confirm the price with you before anything is billed. You will not be charged on this page.',
  },
];

export const CREATOR_CITY_PAGES: CreatorCityPage[] = [
  {
    slug: 'huntsville',
    city: 'Huntsville',
    title: 'Huntsville Food Influencers | Front Porch Growth',
    description:
      'How a Huntsville or Madison restaurant can find local food creators on Instagram, TikTok, and YouTube, then score fit and copy a disclosed collab draft.',
    h1: 'Find local food influencers in Huntsville',
    eyebrow: 'HUNTSVILLE & MADISON COUNTY',
    lede: 'Huntsville diners search by neighborhood and by suburb. A creator who films downtown lunch spots is a different fit from one who only covers Bridge Street or Madison. This page shows free searches you can run yourself. It does not list real creators.',
    searchNotes: [
      'Start with Instagram and TikTok searches for “Huntsville food”, “Huntsville restaurants”, and “Madison AL eats”. Open profiles yourself. Do not paste a scraped dump into a spreadsheet from a third-party tool that violates platform terms.',
      'Campus 805, downtown, and Bridge Street draw different crowds. Note which area a creator actually films before you score them.',
      'YouTube is useful for longer “what I ate in Huntsville” videos. Search that phrase plus Madison or Hampton Cove if those towns matter to you.',
      'Record city, niche, follower count, and a recent average of likes or views from the profile. Leave a field blank if you cannot see it.',
    ],
    neighborhoods: ['Downtown Huntsville', 'Campus 805', 'Bridge Street / Town Madison', 'Five Points', 'Hampton Cove', 'Madison'],
    queries: ['Huntsville food', 'Huntsville restaurants TikTok', 'Madison AL restaurants', 'Huntsville food vlog', 'Campus 805 eats'],
    faqs: [
      {
        q: 'Does this page name real Huntsville creators?',
        a: 'No. Naming real people without checking their current work would be guesswork. Use the platform searches, then paste the handles you verified into the free scoring tool.',
      },
      {
        q: 'Should a Madison restaurant search only “Huntsville”?',
        a: 'No. Search Madison and Huntsville separately. A creator who never leaves Madison can still be a strong local fit.',
      },
    ],
  },
  {
    slug: 'birmingham',
    city: 'Birmingham',
    title: 'Birmingham Food Influencers | Front Porch Growth',
    description:
      'How a Birmingham, Homewood, or Hoover restaurant can find local food creators by neighborhood, score fit from a CSV, and copy a disclosed collab draft.',
    h1: 'Find local food influencers in Birmingham',
    eyebrow: 'BIRMINGHAM, HOMEWOOD, HOOVER',
    lede: 'Birmingham food coverage is neighborhood-first. Avondale, Homewood, Pepper Place, and Hoover are different beats. Search those names, then score the creators you actually open. This page does not keep a creator roster.',
    searchNotes: [
      'Search Instagram and TikTok for the neighborhood, not only “Birmingham food”. “Avondale restaurants”, “Homewood eats”, and “Pepper Place” surface different accounts.',
      'Saturday market and brewery coverage is common. Note whether a creator reviews sit-down restaurants or only events.',
      'Hoover and Vestavia Hills creators may rarely film downtown. Score city as the place they actually cover.',
      'On YouTube, search “Birmingham food vlog” and the suburb name. Longer videos help you judge whether the creator talks about the meal or only the aesthetic.',
    ],
    neighborhoods: ['Avondale', 'Homewood', 'Five Points South', 'Pepper Place', 'Lakeview', 'Hoover', 'Vestavia Hills'],
    queries: ['Birmingham food', 'Avondale restaurants', 'Homewood eats', 'Hoover restaurants TikTok', 'Birmingham food vlog'],
    faqs: [
      {
        q: 'Is a Birmingham-wide search enough?',
        a: 'Usually not. A Homewood restaurant should search Homewood and nearby suburbs. The scoring tool treats nearby cities as a partial location match, not a full match.',
      },
      {
        q: 'Can a trade shop use the same searches?',
        a: 'Yes, with different queries such as “Birmingham HVAC” or “Hoover roofing”. Switch the tool to local trade and score home-service creators instead of food accounts.',
      },
    ],
  },
  {
    slug: 'mobile',
    city: 'Mobile',
    title: 'Mobile AL Food Influencers | Front Porch Growth',
    description:
      'How a Mobile or Eastern Shore restaurant can find local food creators for Gulf seafood and downtown spots, score fit, and copy a disclosed collab draft.',
    h1: 'Find local food influencers in Mobile',
    eyebrow: 'MOBILE & THE EASTERN SHORE',
    lede: 'Mobile searches split between downtown, midtown, and the Eastern Shore. A seafood creator in Fairhope is not automatically a fit for a Dauphin Street restaurant. Search both sides of the bay, then score the list yourself.',
    searchNotes: [
      'Search “Mobile seafood”, “Mobile restaurants”, and “Dauphin Street food” separately from “Fairhope eats” and “Daphne restaurants”.',
      'Mardi Gras season floods local feeds. Check recent posts, not only a holiday spike, before you record engagement numbers.',
      'Gulf seafood is a distinct niche. A creator who only covers sweets or coffee may still be local, but the niche score will be lower for a seafood house.',
      'YouTube “Mobile food vlog” searches often mix travel videos with local reviewers. Prefer creators who name Mobile or Eastern Shore neighborhoods in recent titles.',
    ],
    neighborhoods: ['Downtown / Dauphin Street', 'Midtown', 'West Mobile', 'Saraland', 'Daphne', 'Fairhope', 'Spanish Fort'],
    queries: ['Mobile seafood', 'Mobile restaurants', 'Dauphin Street food', 'Fairhope eats', 'Daphne restaurants TikTok'],
    faqs: [
      {
        q: 'Should an Eastern Shore restaurant use the Mobile page?',
        a: 'Use this guide for search ideas, then type Fairhope, Daphne, or Spanish Fort as the business city in the tool. Nearby Mobile creators get a partial location score.',
      },
      {
        q: 'Does Front Porch Growth book Mobile creators?',
        a: 'Not from this free tool. Drafts are copy-only. The optional managed service is $399/mo. We confirm the price with you before anything is billed.',
      },
    ],
  },
];

export function getCreatorCityPage(slug: string) {
  return CREATOR_CITY_PAGES.find((page) => page.slug === slug) ?? null;
}

export function creatorCityPath(slug: string) {
  return `${CREATOR_PATH}/${slug}`;
}

export function emptyBusiness(): BusinessProfile {
  return { name: '', kind: 'restaurant', city: '', niche: '', offer: '' };
}

export function emptyWorkspace(): CreatorWorkspace {
  return { business: emptyBusiness(), creators: [], collabs: [] };
}

export function normalizePlace(value: string) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\b(al|alabama|city)\b/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function cleanHandleToken(value: string) {
  const token = value.replace(/^@/, '').replace(/[^a-zA-Z0-9._-]/g, '').slice(0, 80);
  if (/^UC[\w-]{20,}$/.test(token)) return token;
  return token.toLowerCase();
}

function profileUrl(value: string) {
  const text = value.trim();
  if (!text) return null;
  try {
    if (/^https?:\/\//i.test(text)) return new URL(text);
    if (/^(www\.)?(instagram\.com|tiktok\.com|youtube\.com|youtu\.be)\//i.test(text)) return new URL(`https://${text}`);
  } catch {
    return null;
  }
  return null;
}

export function normalizeHandle(value: string) {
  const url = profileUrl(value);
  if (url) {
    const host = url.hostname.replace(/^www\./, '').toLowerCase();
    const parts = url.pathname.split('/').filter(Boolean);
    if (host === 'youtube.com' || host === 'm.youtube.com' || host === 'youtu.be') {
      if (parts[0]?.startsWith('@')) return cleanHandleToken(parts[0]);
      if ((parts[0] === 'channel' || parts[0] === 'c' || parts[0] === 'user') && parts[1]) return cleanHandleToken(parts[1]);
      if (parts[0] && parts[0] !== 'watch' && parts[0] !== 'shorts') return cleanHandleToken(parts[0]);
    }
    if (host === 'tiktok.com' || host === 'vm.tiktok.com') {
      const tagged = parts.find((part) => part.startsWith('@')) ?? parts[0] ?? '';
      return cleanHandleToken(tagged);
    }
    if (host === 'instagram.com') {
      if (parts[0] && !['p', 'reel', 'reels', 'stories', 'tv'].includes(parts[0].toLowerCase())) return cleanHandleToken(parts[0]);
    }
  }
  return cleanHandleToken(value.trim().replace(/^@/, '').split(/[/?#]/)[0] ?? '');
}

export function sameCreator(a: { handle: string; platform: string }, b: { handle: string; platform: string }) {
  return a.platform === b.platform && a.handle.toLowerCase() === b.handle.toLowerCase();
}

export function parsePlatform(value: string): CreatorPlatform | null {
  const text = value.trim().toLowerCase();
  if (!text) return null;
  if (text.includes('insta') || text === 'ig') return 'instagram';
  if (text.includes('tiktok') || text === 'tt') return 'tiktok';
  if (text.includes('youtube') || text === 'yt') return 'youtube';
  if ((CREATOR_PLATFORMS as readonly string[]).includes(text)) return text as CreatorPlatform;
  return null;
}

export function platformFromUrl(value: string): CreatorPlatform | null {
  const text = value.toLowerCase();
  if (text.includes('instagram.com')) return 'instagram';
  if (text.includes('tiktok.com')) return 'tiktok';
  if (text.includes('youtube.com') || text.includes('youtu.be')) return 'youtube';
  return null;
}

function parseCount(value: string): number | null {
  const text = value.trim().toLowerCase().replace(/,/g, '');
  if (!text) return null;
  const match = text.match(/^(\d+(?:\.\d+)?)([km])?$/);
  if (!match) {
    const digits = Number(text.replace(/[^\d.]/g, ''));
    return Number.isFinite(digits) && digits > 0 ? Math.round(digits) : null;
  }
  const base = Number(match[1]);
  if (!Number.isFinite(base)) return null;
  const factor = match[2] === 'm' ? 1_000_000 : match[2] === 'k' ? 1_000 : 1;
  return Math.round(base * factor);
}

function clip(value: string, max: number) {
  return value.trim().slice(0, max);
}

function newId(prefix: string) {
  return `${prefix}-${Math.random().toString(36).slice(2, 10)}`;
}

export function parseBusiness(input: Partial<BusinessProfile>): { ok: true; business: BusinessProfile } | { ok: false; error: string } {
  const name = clip(String(input.name ?? ''), 120);
  const city = clip(String(input.city ?? ''), 80);
  const niche = clip(String(input.niche ?? ''), 80);
  const offer = clip(String(input.offer ?? ''), 160);
  const kind: BusinessKind = input.kind === 'trade' ? 'trade' : 'restaurant';
  if (!name) return { ok: false, error: 'Enter the business name.' };
  if (!city) return { ok: false, error: 'Enter the city.' };
  if (!niche) return { ok: false, error: kind === 'restaurant' ? 'Enter the cuisine or restaurant type.' : 'Enter the trade or service.' };
  return { ok: true, business: { name, kind, city, niche, offer } };
}

type CreatorInput = {
  id?: string;
  handle?: string;
  name?: string;
  platform?: string;
  city?: string;
  niche?: string;
  followers?: number | string | null;
  avgLikes?: number | string | null;
  avgComments?: number | string | null;
  avgViews?: number | string | null;
  notes?: string;
};

function countOrNull(value: number | string | null | undefined) {
  if (typeof value === 'number') return Number.isFinite(value) && value > 0 ? value : null;
  return parseCount(String(value ?? ''));
}

export function parseCreatorInput(input: CreatorInput): { ok: true; creator: CreatorRecord } | { ok: false; error: string } {
  const rawHandle = String(input.handle ?? '');
  const handle = normalizeHandle(rawHandle);
  if (!handle) return { ok: false, error: 'Enter a creator handle.' };
  const platform = platformFromUrl(rawHandle) ?? parsePlatform(String(input.platform ?? ''));
  if (!platform) return { ok: false, error: 'Pick Instagram, TikTok, or YouTube.' };
  const followers = countOrNull(input.followers);
  return {
    ok: true,
    creator: {
      id: clip(String(input.id ?? ''), 40) || newId('c'),
      handle,
      name: clip(String(input.name ?? ''), 80) || handle,
      platform,
      city: clip(String(input.city ?? ''), 80),
      niche: clip(String(input.niche ?? ''), 80),
      followers,
      avgLikes: countOrNull(input.avgLikes),
      avgComments: countOrNull(input.avgComments),
      avgViews: countOrNull(input.avgViews),
      notes: clip(String(input.notes ?? ''), 240),
    },
  };
}

function headerIndex(headers: string[], names: string[]) {
  const normalized = headers.map((header) => header.trim().toLowerCase().replace(/[\s-]+/g, '_'));
  for (const name of names) {
    const index = normalized.indexOf(name);
    if (index >= 0) return index;
  }
  return -1;
}

function cell(row: string[], index: number) {
  return index >= 0 ? String(row[index] ?? '').trim() : '';
}

export function parseCreatorsCsv(
  text: string,
): { ok: true; creators: CreatorRecord[]; skipped: number; truncated: number } | { ok: false; error: string } {
  if (text.length > CREATOR_CSV_CHAR_CAP) return { ok: false, error: 'That CSV is too large for this browser tool.' };
  const rows = parseCsv(text);
  if (rows.length < 2) return { ok: false, error: 'Add a header row and at least one creator.' };
  const headers = rows[0] ?? [];
  const handleI = headerIndex(headers, ['handle', 'username', 'creator', 'profile']);
  const platformI = headerIndex(headers, ['platform', 'network', 'site']);
  if (handleI < 0) return { ok: false, error: 'The CSV needs a handle column.' };
  const creators: CreatorRecord[] = [];
  let skipped = 0;
  const dataRows = rows.slice(1);
  const truncated = Math.max(0, dataRows.length - CREATOR_CSV_ROW_CAP);
  for (const row of dataRows.slice(0, CREATOR_CSV_ROW_CAP)) {
    const rawHandle = cell(row, handleI);
    const platformGuess = cell(row, platformI) || rawHandle;
    const parsed = parseCreatorInput({
      handle: rawHandle,
      platform: platformGuess,
      name: cell(row, headerIndex(headers, ['name', 'creator_name', 'display_name'])),
      city: cell(row, headerIndex(headers, ['city', 'location', 'town'])),
      niche: cell(row, headerIndex(headers, ['niche', 'category', 'cuisine', 'topic'])),
      followers: cell(row, headerIndex(headers, ['followers', 'follower_count', 'subscribers'])),
      avgLikes: cell(row, headerIndex(headers, ['avg_likes', 'likes', 'average_likes'])),
      avgComments: cell(row, headerIndex(headers, ['avg_comments', 'comments', 'average_comments'])),
      avgViews: cell(row, headerIndex(headers, ['avg_views', 'views', 'average_views'])),
      notes: cell(row, headerIndex(headers, ['notes', 'note'])),
    });
    if (!parsed.ok) {
      skipped += 1;
      continue;
    }
    creators.push(parsed.creator);
  }
  if (!creators.length) return { ok: false, error: 'No usable creator rows were found. Check handle and platform.' };
  return { ok: true, creators, skipped, truncated };
}

function placeKeys(value: string) {
  const full = normalizePlace(value);
  const withoutCounty = full.replace(/\bcounty\b/g, ' ').replace(/\s+/g, ' ').trim();
  return [...new Set([full, withoutCounty].filter(Boolean))];
}

function nearbyMatch(businessCity: string, creatorCity: string) {
  const businessKeys = placeKeys(businessCity);
  const creatorKeys = placeKeys(creatorCity);
  for (const biz of businessKeys) {
    const from = NEARBY[biz] ?? [];
    if (creatorKeys.some((key) => from.includes(key) || from.includes(`${key} county`))) return true;
  }
  for (const creator of creatorKeys) {
    const reverse = NEARBY[creator] ?? [];
    if (businessKeys.some((key) => reverse.includes(key) || reverse.includes(`${key} county`))) return true;
  }
  return false;
}

function locationScore(businessCity: string, creatorCity: string): { points: number; reason: string } {
  const biz = normalizePlace(businessCity);
  const creator = normalizePlace(creatorCity);
  if (!creator) return { points: 10, reason: 'Creator city is blank, so location is only partly scored.' };
  if (biz && (creator === biz || placeKeys(businessCity).some((key) => placeKeys(creatorCity).includes(key)))) {
    return { points: 40, reason: `Same city: ${creatorCity.trim()}.` };
  }
  if (biz && creator.includes(biz)) return { points: 32, reason: 'Creator location includes the business city.' };
  if (biz && nearbyMatch(businessCity, creatorCity)) return { points: 28, reason: `${creatorCity.trim()} is treated as nearby ${businessCity.trim()}.` };
  if (/\balabama\b|\bal\b/i.test(creatorCity) && /\balabama\b|\bal\b/i.test(businessCity)) {
    return { points: 12, reason: 'Same state, different city.' };
  }
  return { points: 0, reason: `Creator city (${creatorCity.trim()}) does not match ${businessCity.trim()}.` };
}

function nicheHas(text: string, word: string) {
  const escaped = word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  if (word.includes(' ')) return new RegExp(`\\b${escaped}\\b`, 'i').test(text);
  if (word.length <= 4) return new RegExp(`\\b${escaped}(?:s|es|ie|ies|ing|er|ers|y)?\\b`, 'i').test(text);
  return new RegExp(`\\b${escaped}`, 'i').test(text);
}

function nicheScore(kind: BusinessKind, businessNiche: string, creatorNiche: string): { points: number; reason: string } {
  const creator = creatorNiche.toLowerCase();
  const biz = businessNiche.toLowerCase();
  if (!creator) return { points: 8, reason: 'Creator niche is blank, so niche is only partly scored.' };
  if (biz && creator.includes(biz)) return { points: 35, reason: `Niche mentions ${businessNiche.trim()}.` };
  const foodHit = FOOD_WORDS.some((word) => nicheHas(creator, word));
  const tradeHit = TRADE_WORDS.some((word) => nicheHas(creator, word));
  if (kind === 'restaurant') {
    if (foodHit) return { points: 28, reason: 'Creator niche looks food-related.' };
    if (tradeHit) return { points: 4, reason: 'Creator niche looks like a trade channel, not a food account.' };
    return { points: 12, reason: 'Creator niche is local but not clearly food.' };
  }
  if (tradeHit) return { points: 28, reason: 'Creator niche looks trade or home-service related.' };
  if (foodHit) return { points: 6, reason: 'Creator niche looks food-related, which is a weaker trade fit.' };
  return { points: 12, reason: 'Creator niche is local but not clearly trade-related.' };
}

export function engagementRate(creator: CreatorRecord): { rate: number | null; kind: 'engagement' | 'views' | null } {
  if (!creator.followers || creator.followers <= 0) return { rate: null, kind: null };
  if (creator.avgLikes != null || creator.avgComments != null) {
    const likes = creator.avgLikes ?? 0;
    const comments = creator.avgComments ?? 0;
    return { rate: (likes + comments) / creator.followers, kind: 'engagement' };
  }
  if (creator.avgViews != null) return { rate: creator.avgViews / creator.followers, kind: 'views' };
  return { rate: null, kind: null };
}

function engagementScore(creator: CreatorRecord): { points: number; reason: string } {
  const { rate, kind } = engagementRate(creator);
  if (rate == null) {
    if (creator.followers) return { points: 6, reason: 'Follower count is present, but likes, comments, or views were not provided.' };
    return { points: 5, reason: 'Engagement numbers were not provided, so none were invented.' };
  }
  const pct = rate * 100;
  const label = kind === 'views' ? `View rate about ${pct.toFixed(1)}% of followers.` : `Engagement about ${pct.toFixed(1)}% of followers.`;
  if (kind === 'views') {
    if (rate >= 1) return { points: 20, reason: label };
    if (rate >= 0.4) return { points: 14, reason: label };
    if (rate >= 0.15) return { points: 9, reason: label };
    return { points: 5, reason: label };
  }
  if (rate >= 0.05) return { points: 25, reason: label };
  if (rate >= 0.03) return { points: 20, reason: label };
  if (rate >= 0.015) return { points: 14, reason: label };
  if (rate >= 0.005) return { points: 8, reason: label };
  return { points: 4, reason: label };
}

export function scoreCreator(business: BusinessProfile, creator: CreatorRecord): ScoredCreator {
  const location = locationScore(business.city, creator.city);
  const niche = nicheScore(business.kind, business.niche, creator.niche);
  const engagement = engagementScore(creator);
  const score = Math.max(0, Math.min(100, location.points + niche.points + engagement.points));
  const band = score >= 75 ? 'Strong fit' : score >= 50 ? 'Possible fit' : 'Weak fit';
  return {
    ...creator,
    score,
    band,
    locationPoints: location.points,
    nichePoints: niche.points,
    engagementPoints: engagement.points,
    reasons: [location.reason, niche.reason, engagement.reason],
  };
}

export function scoreCreators(business: BusinessProfile, creators: CreatorRecord[]) {
  return creators.map((creator) => scoreCreator(business, creator)).sort((a, b) => b.score - a.score || a.handle.localeCompare(b.handle));
}

export function sampleScoredCreators() {
  return scoreCreators(SAMPLE_BUSINESS, SAMPLE_CREATORS);
}

const DISCLOSURE =
  'If you post about a visit, meal, service, discount, or payment, please disclose the collaboration clearly (for example #ad, Sponsored, or the platform paid-partnership label). Please only describe what you actually experienced.';

export function draftOffer(business: BusinessProfile, creator: CreatorRecord) {
  const who = creator.name && creator.name !== creator.handle ? `${creator.name} (@${creator.handle})` : `@${creator.handle}`;
  const offerLine = business.offer
    ? `If it helps, we can offer: ${business.offer}. We will only promise what we can actually provide.`
    : 'We are not attaching a discount or freebie in this draft. If a visit or perk is offered later, it should be stated plainly.';
  const kindLine =
    business.kind === 'restaurant'
      ? `${business.name} is a ${business.niche} restaurant in ${business.city}.`
      : `${business.name} is a ${business.niche} shop serving ${business.city}.`;
  return [
    `Hi ${who},`,
    '',
    `I run ${business.name}. ${kindLine} I came across your ${creator.platform} posts and thought a local collaboration might be a fit.`,
    '',
    'Would you be open to talking about a visit and an honest post? This note is a draft only. Nothing has been sent or booked.',
    '',
    offerLine,
    '',
    DISCLOSURE,
    '',
    'Thank you,',
    business.name,
  ].join('\n');
}

export function draftsFor(business: BusinessProfile, creators: CreatorRecord[]) {
  return scoreCreators(business, creators).map((creator) => ({
    creator,
    draft: draftOffer(business, creator),
  }));
}

export function findCreatorLinks(city: string, niche: string, kind: BusinessKind) {
  const place = city.trim() || 'your city';
  const topic = niche.trim() || (kind === 'restaurant' ? 'food' : 'home service');
  const q = encodeURIComponent(`${place} ${topic}`);
  return [
    {
      platform: 'Instagram',
      href: `https://www.instagram.com/explore/search/keyword/?q=${q}`,
      detail: `Open Instagram search for “${place} ${topic}”. Review profiles yourself. This site does not scrape Instagram.`,
    },
    {
      platform: 'TikTok',
      href: `https://www.tiktok.com/search?q=${q}`,
      detail: `Open TikTok search for “${place} ${topic}”. Save handles you verify. This site does not scrape TikTok.`,
    },
    {
      platform: 'YouTube',
      href: `https://www.youtube.com/results?search_query=${q}`,
      detail: `Open YouTube search for “${place} ${topic}”. Prefer recent local videos over old travel clips.`,
    },
  ];
}

export function sanitizeWorkspace(raw: unknown): CreatorWorkspace {
  const empty = emptyWorkspace();
  if (!raw || typeof raw !== 'object') return empty;
  const data = raw as Partial<CreatorWorkspace>;
  const business: BusinessProfile = data.business
    ? {
        name: clip(String(data.business.name ?? ''), 120),
        kind: data.business.kind === 'trade' ? 'trade' : 'restaurant',
        city: clip(String(data.business.city ?? ''), 80),
        niche: clip(String(data.business.niche ?? ''), 80),
        offer: clip(String(data.business.offer ?? ''), 160),
      }
    : empty.business;
  const creators = Array.isArray(data.creators)
    ? capCreators(
        data.creators
          .map((row) => parseCreatorInput(row as CreatorInput))
          .flatMap((row) => (row.ok ? [row.creator] : [])),
      ).creators
    : [];
  const collabs = Array.isArray(data.collabs)
    ? data.collabs.slice(0, CREATOR_CSV_ROW_CAP).flatMap((row) => {
        if (!row || typeof row !== 'object') return [];
        const item = row as Partial<CollabRecord>;
        const platform = parsePlatform(String(item.platform ?? '')) ?? 'instagram';
        const status = COLLAB_STATUSES.includes(item.status as CollabStatus) ? (item.status as CollabStatus) : 'shortlisted';
        const handle = normalizeHandle(String(item.handle ?? ''));
        if (!handle) return [];
        return [
          {
            id: clip(String(item.id ?? ''), 40) || newId('k'),
            creatorId: clip(String(item.creatorId ?? ''), 40),
            handle,
            platform,
            status,
            offerDraft: clip(String(item.offerDraft ?? ''), 4000),
            postUrl: safeHttpUrl(String(item.postUrl ?? '')),
            postNotes: clip(String(item.postNotes ?? ''), 400),
            updatedAt: clip(String(item.updatedAt ?? ''), 40) || new Date().toISOString(),
          } satisfies CollabRecord,
        ];
      })
    : [];
  return { business, creators, collabs };
}

export function workspaceToJson(workspace: CreatorWorkspace) {
  return JSON.stringify(sanitizeWorkspace(workspace));
}

export function safeHttpUrl(value: string) {
  let text = value.trim();
  if (!text) return '';
  if (!/^[a-z][a-z0-9+.-]*:/i.test(text) && /^[a-z0-9.-]+\.[a-z]{2,}([/:?#]|$)/i.test(text)) {
    text = `https://${text}`;
  }
  try {
    const url = new URL(text);
    if (url.protocol !== 'http:' && url.protocol !== 'https:') return '';
    return url.toString().slice(0, 300);
  } catch {
    return '';
  }
}

export function capCreators(creators: CreatorRecord[]) {
  if (creators.length <= CREATOR_CSV_ROW_CAP) return { creators, dropped: 0 };
  return { creators: creators.slice(0, CREATOR_CSV_ROW_CAP), dropped: creators.length - CREATOR_CSV_ROW_CAP };
}

export function collabFromCreator(creator: CreatorRecord, draft: string): CollabRecord {
  return {
    id: newId('k'),
    creatorId: creator.id,
    handle: creator.handle,
    platform: creator.platform,
    status: 'drafted',
    offerDraft: draft,
    postUrl: '',
    postNotes: '',
    updatedAt: new Date().toISOString(),
  };
}

export function creatorsToCsv(creators: CreatorRecord[]) {
  const header = 'handle,platform,name,city,niche,followers,avg_likes,avg_comments,avg_views,notes';
  const lines = creators.map((creator) =>
    [creator.handle, creator.platform, creator.name, creator.city, creator.niche, creator.followers ?? '', creator.avgLikes ?? '', creator.avgComments ?? '', creator.avgViews ?? '', creator.notes]
      .map((value) => {
        const text = String(value);
        return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
      })
      .join(','),
  );
  return [header, ...lines].join('\n');
}
