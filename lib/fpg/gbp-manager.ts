/**
 * Free Google Business Profile starter tool (frontporchgrowth.com/google-business-profile-manager).
 * Deterministic templates run in the browser. Drafts use only facts the owner types.
 * Rankings, citations, and results are never invented. Nothing is posted, published,
 * emailed, texted, or connected to a Google account.
 */

export const GBP_MANAGER_PATH = '/google-business-profile-manager';
export const GBP_MANAGER_LEAD_SOURCE = 'google-business-profile-manager';
export const GBP_MANAGER_INTEREST = `Ask about Google Business Profile starter (${GBP_MANAGER_LEAD_SOURCE})`;
export const GBP_MANAGER_PRICE_LABEL = '$99/mo';
export const GBP_MANAGER_PAGE_TITLE = 'Free Google Business Profile Manager | Front Porch Growth';
export const GBP_MANAGER_PAGE_DESCRIPTION =
  'Draft a month of Google posts, review replies, and a monthly report from facts you type. Free, in your browser. Nothing is posted.';
export const GBP_MANAGER_H1 = 'Draft a month of Google posts and review replies.';
export const GBP_MANAGER_STORAGE_KEY = 'fpg-gbp-manager-v1';
export const GBP_POST_MAX = 1500;
export const GBP_REPLY_MAX = 800;
export const GBP_REVIEW_CAP = 20;
export const GBP_RANK_CAP = 12;
export const GBP_LISTING_CAP = 12;

export const LISTING_STATUSES = ['listed', 'missing', 'mismatch', 'not-checked'] as const;
export type ListingStatus = (typeof LISTING_STATUSES)[number];

export type GbpBusiness = {
  name: string;
  trade: string;
  city: string;
  towns: string;
  services: string;
  phone: string;
  offer: string;
  month: string;
};

export type GbpReviewInput = {
  id: string;
  rating: number | null;
  reviewer: string;
  text: string;
};

export type GbpRankRow = {
  id: string;
  query: string;
  town: string;
  position: string;
  notes: string;
};

export type GbpListingRow = {
  id: string;
  directory: string;
  status: ListingStatus;
  notes: string;
};

export type GbpMetrics = {
  calls: string;
  directions: string;
  websiteClicks: string;
};

export type GbpDraft = {
  id: string;
  kind: 'post' | 'reply';
  label: string;
  text: string;
  approved: boolean;
};

export type GbpWorkspace = {
  sample: boolean;
  business: GbpBusiness;
  reviewsText: string;
  rankings: GbpRankRow[];
  listings: GbpListingRow[];
  metrics: GbpMetrics;
  posts: GbpDraft[];
  replies: GbpDraft[];
};

export const SAMPLE_GBP_BUSINESS: GbpBusiness = {
  name: 'Porchlight Heating & Air',
  trade: 'HVAC',
  city: 'Cullman',
  towns: 'Cullman, Hanceville, Good Hope',
  services: 'AC repair, furnace repair, seasonal tune-ups',
  phone: '(256) 555-0148',
  offer: '',
  month: 'January 2027',
};

export const SAMPLE_GBP_REVIEWS = `5 stars — Jordan M.
Showed up the same afternoon and got the upstairs cooling again.

2 stars — Casey R.
The visit ran late and nobody called ahead.`;

export const SAMPLE_GBP_RANKINGS: GbpRankRow[] = [
  {
    id: 'sample-rank-1',
    query: 'AC repair',
    town: 'Cullman',
    position: 'SAMPLE 8',
    notes: 'Made-up sample rank for the demo. Not a live Google result.',
  },
];

export const SAMPLE_GBP_LISTINGS: GbpListingRow[] = [
  {
    id: 'sample-list-1',
    directory: 'Google Business Profile',
    status: 'listed',
    notes: 'Sample row. The visitor typed this; the tool did not look it up.',
  },
  {
    id: 'sample-list-2',
    directory: 'Yelp',
    status: 'not-checked',
    notes: 'Sample row left unchecked on purpose.',
  },
];

export const GBP_MANAGER_FAQS: Array<{ q: string; a: string }> = [
  {
    q: 'Does this post to Google or reply to reviews for me?',
    a: 'No. The tool writes drafts in your browser. You edit, approve, copy, download, or print them, then paste them into Google yourself if you choose. It does not connect to a Google account, post, publish review replies, or send email or texts.',
  },
  {
    q: 'Will the monthly report invent rankings or citations?',
    a: 'No. The report uses only the ranking rows and directory listing rows you type. If you leave a rank or listing blank, the report says it was not entered. Sample ranks in the demo are labeled SAMPLE and are made up.',
  },
  {
    q: 'Do I need an account or an AI key?',
    a: 'No. Drafts come from templates in the browser, so the tool works with no signup and no AI provider. If an AI rewrite is unavailable, the same templates stay in place.',
  },
  {
    q: 'What is the $99/mo starter?',
    a: `If you want Front Porch Growth to draft the weekly posts, review replies, and monthly report for you, the starter is ${GBP_MANAGER_PRICE_LABEL}. You approve each item before anything would be used. We confirm the price with you before anything is billed. You will not be charged on this page. Existing Profile Care prices on this site are unchanged.`,
  },
  {
    q: 'How is this different from Profile Care?',
    a: 'This page is a free do-it-yourself draft tool plus an optional starter where you approve each item. Existing Google profile setup stays $99 one time, and Profile Care stays $99/mo or $179/mo on the management page.',
  },
];

export function cleanFact(value: string) {
  return value.replace(/\s+/g, ' ').trim();
}

export function clip(value: string, max: number) {
  const cleaned = value.replace(/\r\n/g, '\n').trim();
  if (cleaned.length <= max) return cleaned;
  const cut = cleaned.slice(0, max);
  const lastBreak = Math.max(cut.lastIndexOf('\n'), cut.lastIndexOf(' '));
  if (lastBreak >= Math.floor(max * 0.55)) return cut.slice(0, lastBreak).trim();
  return cut.trim();
}

export function emptyBusiness(): GbpBusiness {
  return { name: '', trade: '', city: '', towns: '', services: '', phone: '', offer: '', month: '' };
}

export function emptyMetrics(): GbpMetrics {
  return { calls: '', directions: '', websiteClicks: '' };
}

export function emptyWorkspace(): GbpWorkspace {
  return {
    sample: false,
    business: emptyBusiness(),
    reviewsText: '',
    rankings: [],
    listings: [],
    metrics: emptyMetrics(),
    posts: [],
    replies: [],
  };
}

function asString(value: unknown, max = 400) {
  return typeof value === 'string' ? value.slice(0, max) : '';
}

function listingStatus(value: unknown): ListingStatus {
  return LISTING_STATUSES.includes(value as ListingStatus) ? (value as ListingStatus) : 'not-checked';
}

export function parseBusiness(input: Partial<GbpBusiness> | GbpBusiness): GbpBusiness {
  return {
    name: cleanFact(input.name ?? '').slice(0, 120),
    trade: cleanFact(input.trade ?? '').slice(0, 80),
    city: cleanFact(input.city ?? '').slice(0, 80),
    towns: cleanFact(input.towns ?? '').slice(0, 200),
    services: cleanFact(input.services ?? '').slice(0, 240),
    phone: cleanFact(input.phone ?? '').slice(0, 40),
    offer: cleanFact(input.offer ?? '').slice(0, 300),
    month: cleanFact(input.month ?? '').slice(0, 40),
  };
}

export function businessReady(business: GbpBusiness) {
  return Boolean(business.name && business.trade && business.city);
}

export function parseReviews(text: string): GbpReviewInput[] {
  const blocks = text
    .replace(/\r\n/g, '\n')
    .split(/\n\s*\n+/)
    .map((block) => block.trim())
    .filter(Boolean)
    .slice(0, GBP_REVIEW_CAP);

  return blocks.map((block, index) => {
    const lines = block.split('\n').map((line) => line.trim()).filter(Boolean);
    const header = readReviewHeader(lines[0] ?? '') ?? (lines[1] ? readReviewHeader(lines[1]) : null);
    const headerIndex = header ? (readReviewHeader(lines[0] ?? '') ? 0 : 1) : -1;
    const reviewerFromNameLine =
      headerIndex === 1 && lines[0] && !readReviewHeader(lines[0]) ? cleanFact(lines[0]).slice(0, 80) : '';
    const bodyLines = lines.filter((_, lineIndex) => lineIndex !== headerIndex && !(headerIndex === 1 && lineIndex === 0 && reviewerFromNameLine));
    const body = clip(bodyLines.join(' '), 1200);
    return {
      id: `review-${index + 1}`,
      rating: header?.rating ?? null,
      reviewer: header?.reviewer || reviewerFromNameLine,
      text: body || clip(block, 1200),
    };
  });
}

function readReviewHeader(line: string): { rating: number; reviewer: string } | null {
  const leading = line.match(/^(\d)\s*(?:\/\s*5|stars?)\b(?:\s*[—\-:|]\s*(.+))?$/i) || line.match(/^rating\s*[:\-]?\s*(\d)(?:\s*[—\-:|]\s*(.+))?$/i);
  if (leading) {
    const rating = Number(leading[1]);
    if (rating >= 1 && rating <= 5) return { rating, reviewer: cleanFact(leading[2] ?? '').slice(0, 80) };
  }
  const trailing = line.match(/^(.{1,80}?)\s*[—\-:|]\s*(\d)\s*(?:\/\s*5|stars?)\s*$/i);
  if (trailing) {
    const rating = Number(trailing[2]);
    if (rating >= 1 && rating <= 5) return { rating, reviewer: cleanFact(trailing[1] ?? '').slice(0, 80) };
  }
  return null;
}

function townsPhrase(business: GbpBusiness) {
  return business.towns || business.city;
}

function servicesPhrase(business: GbpBusiness) {
  return business.services || business.trade;
}

function contactLine(business: GbpBusiness) {
  return business.phone ? ` Call ${business.phone}.` : '';
}

function offerLine(business: GbpBusiness) {
  return business.offer ? ` Current offer: ${business.offer}.` : '';
}

export function draftWeeklyPosts(businessInput: GbpBusiness): GbpDraft[] {
  const business = parseBusiness(businessInput);
  if (!businessReady(business)) return [];
  const month = business.month || 'this month';
  const towns = townsPhrase(business);
  const services = servicesPhrase(business);
  const weeks = [
    {
      label: `Week 1 · ${month}`,
      text: `${business.name} offers ${business.trade} service in ${business.city}. This week: ${services} in ${towns}.${offerLine(business)}${contactLine(business)} Send the details and we will confirm a time.`,
    },
    {
      label: `Week 2 · ${month}`,
      text: `Need ${business.trade} help in ${towns}? ${business.name} handles ${services}. Tell us the town, what is going on, and the best number to reach you.${contactLine(business)}`,
    },
    {
      label: `Week 3 · ${month}`,
      text: `${month} reminder from ${business.name}: if your ${business.trade} system or job needs attention in ${business.city}, schedule before the busy stretch. We serve ${towns}.${offerLine(business)}${contactLine(business)}`,
    },
    {
      label: `Week 4 · ${month}`,
      text: `Thanks to customers in ${towns} who trust ${business.name} for ${services}. If a recent job went well, an honest Google review helps neighbors decide. We reply to reviews we can see. We do not offer rewards for a rating.${contactLine(business)}`,
    },
  ];
  return weeks.map((week, index) => ({
    id: `post-${index + 1}`,
    kind: 'post' as const,
    label: week.label,
    text: clip(week.text, GBP_POST_MAX),
    approved: false,
  }));
}

function replyForReview(business: GbpBusiness, review: GbpReviewInput) {
  const name = review.reviewer || 'there';
  const shop = business.name || 'our shop';
  const city = business.city ? ` in ${business.city}` : '';
  if (review.rating !== null && review.rating <= 2) {
    return clip(
      `${name === 'there' ? 'Hello' : name}, thank you for writing this down. We are sorry the visit did not go the way it should have. We want to understand what happened${city} and make it right. Please call ${business.phone || 'the shop'} and ask for the owner so we can follow up on the details you shared.`,
      GBP_REPLY_MAX,
    );
  }
  if (review.rating === 3) {
    return clip(
      `${name === 'there' ? 'Hello' : name}, thank you for the honest review. We are glad some of the visit worked and sorry it was not a clear win. If you can share a little more about what ${shop} should fix, we will look at it.`,
      GBP_REPLY_MAX,
    );
  }
  if (review.rating !== null && review.rating >= 4) {
    return clip(
      `${name === 'there' ? 'Hello' : name}, thank you for the review. We are glad the ${business.trade || 'job'}${city} went well. ${shop} appreciates you taking the time to write it down.`,
      GBP_REPLY_MAX,
    );
  }
  return clip(
    `${name === 'there' ? 'Hello' : name}, thank you for the review. We read what you wrote and will follow up if anything still needs attention. ${shop} appreciates the note.`,
    GBP_REPLY_MAX,
  );
}

export function draftReviewReplies(businessInput: GbpBusiness, reviewsText: string): GbpDraft[] {
  const business = parseBusiness(businessInput);
  if (!business.name) return [];
  return parseReviews(reviewsText).map((review, index) => ({
    id: `reply-${index + 1}`,
    kind: 'reply' as const,
    label: review.rating ? `Reply · ${review.rating} star${review.rating === 1 ? '' : 's'}` : `Reply · review ${index + 1}`,
    text: replyForReview(business, review),
    approved: false,
  }));
}

function rankLine(row: GbpRankRow) {
  const query = cleanFact(row.query) || 'Query not entered';
  const town = cleanFact(row.town) || 'Town not entered';
  const position = cleanFact(row.position);
  const notes = cleanFact(row.notes);
  const rank = position ? `entered rank: ${position}` : 'rank not entered';
  return `- ${query} in ${town}: ${rank}${notes ? `. Notes: ${notes}` : ''}`;
}

function listingLine(row: GbpListingRow) {
  const directory = cleanFact(row.directory) || 'Directory not entered';
  const notes = cleanFact(row.notes);
  return `- ${directory}: ${row.status}${notes ? `. Notes: ${notes}` : ''}`;
}

function metricLine(label: string, value: string) {
  const cleaned = cleanFact(value);
  return `- ${label}: ${cleaned || 'not entered'}`;
}

export function buildMonthlyReport(workspace: GbpWorkspace) {
  const business = parseBusiness(workspace.business);
  const month = business.month || 'this month';
  const approvedPosts = workspace.posts.filter((item) => item.approved).length;
  const approvedReplies = workspace.replies.filter((item) => item.approved).length;
  const rankingLines = workspace.rankings.length
    ? workspace.rankings.slice(0, GBP_RANK_CAP).map(rankLine)
    : ['- No ranking rows were entered. This report does not invent a Google rank.'];
  const listingLines = workspace.listings.length
    ? workspace.listings.slice(0, GBP_LISTING_CAP).map(listingLine)
    : ['- No directory listing rows were entered. This report does not invent citations.'];

  return [
    `# Monthly Google Business Profile report · ${month}`,
    '',
    workspace.sample ? 'SAMPLE DATASET. Porchlight Heating & Air is a made-up shop. Sample ranks are not live Google results.' : 'Built from facts typed on this page. Nothing was looked up on Google.',
    '',
    `Business: ${business.name || 'not entered'}`,
    `Trade: ${business.trade || 'not entered'}`,
    `City: ${business.city || 'not entered'}`,
    `Towns: ${business.towns || 'not entered'}`,
    '',
    '## Drafts this month',
    `- Weekly post drafts: ${workspace.posts.length}`,
    `- Approved post drafts: ${approvedPosts}`,
    `- Review reply drafts: ${workspace.replies.length}`,
    `- Approved reply drafts: ${approvedReplies}`,
    '',
    '## Rankings you entered',
    ...rankingLines,
    '',
    '## Directory listings you entered',
    ...listingLines,
    '',
    '## Profile numbers you entered',
    metricLine('Calls', workspace.metrics.calls),
    metricLine('Direction requests', workspace.metrics.directions),
    metricLine('Website clicks', workspace.metrics.websiteClicks),
    '',
    'This report does not promise a ranking, a citation, or a result. It only restates what you typed and which drafts you approved.',
  ].join('\n');
}

export function workspaceToMarkdown(workspace: GbpWorkspace) {
  const posts = workspace.posts
    .map((item) => `### ${item.label}${item.approved ? ' · approved' : ' · draft'}\n\n${item.text}`)
    .join('\n\n');
  const replies = workspace.replies
    .map((item) => `### ${item.label}${item.approved ? ' · approved' : ' · draft'}\n\n${item.text}`)
    .join('\n\n');
  return [
    workspace.sample ? '# SAMPLE DATASET · Google Business Profile drafts' : '# Google Business Profile drafts',
    '',
    'Copy only. Nothing on this page posts to Google or publishes a review reply.',
    '',
    '## Weekly posts',
    posts || 'No posts drafted yet.',
    '',
    '## Review replies',
    replies || 'No review replies drafted yet.',
    '',
    buildMonthlyReport(workspace),
  ].join('\n');
}

export function sampleWorkspace(): GbpWorkspace {
  const business = SAMPLE_GBP_BUSINESS;
  return {
    sample: true,
    business,
    reviewsText: SAMPLE_GBP_REVIEWS,
    rankings: SAMPLE_GBP_RANKINGS,
    listings: SAMPLE_GBP_LISTINGS,
    metrics: { calls: '', directions: '', websiteClicks: '' },
    posts: draftWeeklyPosts(business),
    replies: draftReviewReplies(business, SAMPLE_GBP_REVIEWS),
  };
}

function sanitizeDraft(value: unknown, kind: 'post' | 'reply', index: number): GbpDraft | null {
  if (!value || typeof value !== 'object') return null;
  const row = value as Record<string, unknown>;
  const text = clip(asString(row.text, kind === 'post' ? GBP_POST_MAX : GBP_REPLY_MAX), kind === 'post' ? GBP_POST_MAX : GBP_REPLY_MAX);
  if (!text) return null;
  return {
    id: asString(row.id, 40) || `${kind}-${index + 1}`,
    kind,
    label: cleanFact(asString(row.label, 80)) || `${kind} ${index + 1}`,
    text,
    approved: row.approved === true,
  };
}

export function sanitizeWorkspace(value: unknown): GbpWorkspace {
  if (!value || typeof value !== 'object') return emptyWorkspace();
  const row = value as Record<string, unknown>;
  const business = parseBusiness((row.business ?? {}) as Partial<GbpBusiness>);
  const rankings = Array.isArray(row.rankings)
    ? row.rankings.slice(0, GBP_RANK_CAP).flatMap((item, index) => {
        if (!item || typeof item !== 'object') return [];
        const rank = item as Record<string, unknown>;
        return [
          {
            id: asString(rank.id, 40) || `rank-${index + 1}`,
            query: cleanFact(asString(rank.query, 80)),
            town: cleanFact(asString(rank.town, 80)),
            position: cleanFact(asString(rank.position, 40)),
            notes: cleanFact(asString(rank.notes, 200)),
          },
        ];
      })
    : [];
  const listings = Array.isArray(row.listings)
    ? row.listings.slice(0, GBP_LISTING_CAP).flatMap((item, index) => {
        if (!item || typeof item !== 'object') return [];
        const listing = item as Record<string, unknown>;
        return [
          {
            id: asString(listing.id, 40) || `listing-${index + 1}`,
            directory: cleanFact(asString(listing.directory, 80)),
            status: listingStatus(listing.status),
            notes: cleanFact(asString(listing.notes, 200)),
          },
        ];
      })
    : [];
  const metricsRow = row.metrics && typeof row.metrics === 'object' ? (row.metrics as Record<string, unknown>) : {};
  return {
    sample: row.sample === true,
    business,
    reviewsText: asString(row.reviewsText, 8000),
    rankings,
    listings,
    metrics: {
      calls: cleanFact(asString(metricsRow.calls, 40)),
      directions: cleanFact(asString(metricsRow.directions, 40)),
      websiteClicks: cleanFact(asString(metricsRow.websiteClicks, 40)),
    },
    posts: Array.isArray(row.posts) ? row.posts.slice(0, 8).flatMap((item, index) => sanitizeDraft(item, 'post', index) ?? []) : [],
    replies: Array.isArray(row.replies)
      ? row.replies.slice(0, GBP_REVIEW_CAP).flatMap((item, index) => sanitizeDraft(item, 'reply', index) ?? [])
      : [],
  };
}

function isUneditedSampleRank(row: GbpRankRow) {
  return SAMPLE_GBP_RANKINGS.some(
    (sample) =>
      sample.id === row.id &&
      sample.query === row.query &&
      sample.town === row.town &&
      sample.position === row.position &&
      sample.notes === row.notes,
  );
}

function isUneditedSampleListing(row: GbpListingRow) {
  return SAMPLE_GBP_LISTINGS.some(
    (sample) =>
      sample.id === row.id && sample.directory === row.directory && sample.status === row.status && sample.notes === row.notes,
  );
}

export function generateDrafts(workspace: GbpWorkspace) {
  const business = parseBusiness(workspace.business);
  const leavingSample = workspace.sample;
  return {
    ...workspace,
    sample: false,
    business: {
      ...workspace.business,
      name: business.name,
      trade: business.trade,
      city: business.city,
    },
    rankings: leavingSample ? workspace.rankings.filter((row) => !isUneditedSampleRank(row)) : workspace.rankings,
    listings: leavingSample ? workspace.listings.filter((row) => !isUneditedSampleListing(row)) : workspace.listings,
    posts: draftWeeklyPosts(business),
    replies: draftReviewReplies(business, workspace.reviewsText),
  };
}
