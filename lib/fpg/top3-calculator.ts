/**
 * Top-3 SEO Ranking Gap Calculator (frontporchgrowth.com/free-tools/top-3-calculator).
 *
 * Google has no fixed universal post count. Targets are relative to the current
 * Top-3 competitors across 10 highest-intent buyer keywords. Rank buffers and
 * the 90-day production rules are planning multipliers, not published Google
 * ranking factors. Social posts are an indirect lever.
 */

export const TOP3_CALCULATOR_PATH = '/free-tools/top-3-calculator';
export const TOP3_WEEKS = 13;
export const CORE_KEYWORD_PAGES = 10;
export const ON_PAGE_PLACEMENTS_PER_PAGE = 6;
export const MIN_SUPPORTING_BLOGS = 30;
export const LOCAL_CITATIONS_TARGET = 40;
export const GBP_POSTS_PER_WEEK = 1;
export const BRAND_SOCIAL_POSTS_PER_WEEK = 3;
export const DISTRIBUTION_POSTS_PER_ASSET = 3;

export type TargetRank = 1 | 2 | 3;
export type BusinessPreset = 'local' | 'saas' | 'ecom';

export const RANK_BUFFERS: Record<TargetRank, number> = {
  3: 1,
  2: 1.15,
  1: 1.3,
};

export const RANK_OPTIONS: Array<{ rank: TargetRank; label: string; bufferLabel: string }> = [
  { rank: 3, label: 'Reach #3', bufferLabel: '1.00× buffer' },
  { rank: 2, label: 'Reach #2', bufferLabel: '1.15× buffer' },
  { rank: 1, label: 'Reach #1', bufferLabel: '1.30× buffer' },
];

export type PresetSpec = {
  id: BusinessPreset;
  label: string;
  competitorRD: number;
  competitorBlogs: number;
  competitorReviews: number;
  rdNote: string;
  showLocalLevers: boolean;
};

export const PRESETS: Record<BusinessPreset, PresetSpec> = {
  local: {
    id: 'local',
    label: 'Local Service / Alabama Trade',
    competitorRD: 106,
    competitorBlogs: 30,
    competitorReviews: 50,
    rdNote:
      'Starting referring-domain default 106, from Krstic SEO’s May 2025 page-one general contractor average (106 referring domains) across 10 large U.S. cities. Smaller Alabama markets are often lower. Replace this with the median of your real Top-3 competitors.',
    showLocalLevers: true,
  },
  saas: {
    id: 'saas',
    label: 'Niche SaaS / Software',
    competitorRD: 1117,
    competitorBlogs: 30,
    competitorReviews: 0,
    rdNote:
      'Starting referring-domain default 1,117, from WebFX’s October 2026 Computers & Electronics page-one median. Replace this with the median of your real Top-3 competitors.',
    showLocalLevers: false,
  },
  ecom: {
    id: 'ecom',
    label: 'Competitive E-commerce / National',
    competitorRD: 907,
    competitorBlogs: 30,
    competitorReviews: 0,
    rdNote:
      'Starting referring-domain default 907, from WebFX’s October 2026 cross-industry page-one median. Replace this with the median of your real Top-3 competitors.',
    showLocalLevers: false,
  },
};

export const ON_PAGE_PLACEMENTS = [
  'Title tag',
  'H1',
  'URL slug',
  'First 100 words',
  'At least one H2',
  'Internal link anchors',
] as const;

export const CORE_WEB_VITALS_CHECKLIST = [
  'Largest Contentful Paint (LCP) within 2.5 seconds',
  'Interaction to Next Paint (INP) under 200 milliseconds',
  'Cumulative Layout Shift (CLS) under 0.1',
  'HTTPS on every page',
  'Mobile layout with no horizontal overflow',
  'Each core buyer-keyword page indexable, with a unique title and H1',
] as const;

export type Top3Input = {
  name: string;
  place: string;
  rank: TargetRank;
  preset: BusinessPreset;
  currentRD: number;
  currentCorePages: number;
  currentBlogs: number;
  currentVideos: number;
  currentReviews: number;
  competitorRD: number;
  competitorBlogs: number;
  competitorReviews: number;
};

export type GapMetric = {
  key: string;
  label: string;
  lever: 'direct' | 'indirect' | 'local';
  current: number;
  target: number;
  gap: number;
  unit: string;
  note?: string;
};

export type WeekPlan = {
  week: number;
  corePages: number;
  blogs: number;
  videos: number;
  referringDomains: number;
  reviews: number;
  citations: number;
  gbpPosts: number;
  socialPosts: number;
  onPagePlacements: number;
};

export type Top3Result = {
  buffer: number;
  local: boolean;
  metrics: GapMetric[];
  referringDomains: GapMetric;
  corePages: GapMetric;
  blogs: GapMetric;
  videos: GapMetric;
  reviews: GapMetric | null;
  onPageTarget: number;
  onPageRemaining: number;
  socialPosts: number;
  citationsTarget: number;
  gbpPosts: number;
  weeks: WeekPlan[];
};

export function clampInt(value: number, min: number, max: number) {
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, Math.round(value)));
}

export function defaultInput(preset: BusinessPreset = 'local'): Top3Input {
  const spec = PRESETS[preset];
  return {
    name: '',
    place: '',
    rank: 3,
    preset,
    currentRD: 0,
    currentCorePages: 0,
    currentBlogs: 0,
    currentVideos: 0,
    currentReviews: 0,
    competitorRD: spec.competitorRD,
    competitorBlogs: spec.competitorBlogs,
    competitorReviews: spec.competitorReviews,
  };
}

export function applyPreset(input: Top3Input, preset: BusinessPreset): Top3Input {
  const spec = PRESETS[preset];
  return {
    ...input,
    preset,
    competitorRD: spec.competitorRD,
    competitorBlogs: spec.competitorBlogs,
    competitorReviews: spec.competitorReviews,
  };
}

/** Reset numeric counts and competitor medians, keeping the client, place, rank, and preset. */
export function resetCounts(input: Top3Input): Top3Input {
  const clean = normalizeInput(input);
  return {
    ...defaultInput(clean.preset),
    name: clean.name,
    place: clean.place,
    rank: clean.rank,
    preset: clean.preset,
  };
}

export function normalizeInput(raw: Partial<Top3Input> & { preset?: string; rank?: number }): Top3Input {
  const preset: BusinessPreset = raw.preset === 'saas' || raw.preset === 'ecom' || raw.preset === 'local' ? raw.preset : 'local';
  const rank: TargetRank = raw.rank === 1 || raw.rank === 2 || raw.rank === 3 ? raw.rank : 3;
  const base = defaultInput(preset);
  return {
    name: String(raw.name ?? '').slice(0, 80),
    place: String(raw.place ?? '').slice(0, 80),
    rank,
    preset,
    currentRD: clampInt(Number(raw.currentRD ?? base.currentRD), 0, 1_000_000),
    currentCorePages: clampInt(Number(raw.currentCorePages ?? base.currentCorePages), 0, CORE_KEYWORD_PAGES),
    currentBlogs: clampInt(Number(raw.currentBlogs ?? base.currentBlogs), 0, 10_000),
    currentVideos: clampInt(Number(raw.currentVideos ?? base.currentVideos), 0, 10_000),
    currentReviews: clampInt(Number(raw.currentReviews ?? base.currentReviews), 0, 100_000),
    competitorRD: clampInt(Number(raw.competitorRD ?? base.competitorRD), 0, 1_000_000),
    competitorBlogs: clampInt(Number(raw.competitorBlogs ?? base.competitorBlogs), 0, 10_000),
    competitorReviews: clampInt(Number(raw.competitorReviews ?? base.competitorReviews), 0, 100_000),
  };
}

export function spreadOverWeeks(total: number, weeks = TOP3_WEEKS): number[] {
  const n = Math.max(0, Math.round(total));
  const base = Math.floor(n / weeks);
  const extra = n % weeks;
  return Array.from({ length: weeks }, (_, i) => base + (i < extra ? 1 : 0));
}

function metric(
  key: string,
  label: string,
  lever: GapMetric['lever'],
  current: number,
  target: number,
  unit: string,
  note?: string,
): GapMetric {
  return { key, label, lever, current, target, gap: Math.max(0, target - current), unit, note };
}

export function computeTop3(input: Top3Input): Top3Result {
  const clean = normalizeInput(input);
  const buffer = RANK_BUFFERS[clean.rank];
  const local = PRESETS[clean.preset].showLocalLevers;

  const referringDomains = metric(
    'rd',
    'Referring domains',
    'direct',
    clean.currentRD,
    Math.ceil(clean.competitorRD * buffer),
    'domains',
    'Direct lever. Count unique linking sites, not raw backlinks.',
  );
  const corePages = metric(
    'pages',
    'Core buyer-keyword pages',
    'direct',
    clean.currentCorePages,
    CORE_KEYWORD_PAGES,
    'pages',
    'One dedicated service or product page per core keyword.',
  );
  const blogs = metric(
    'blogs',
    'Supporting blog posts',
    'direct',
    clean.currentBlogs,
    Math.ceil(Math.max(clean.competitorBlogs, MIN_SUPPORTING_BLOGS) * buffer),
    'posts',
    'At least 3 supporting posts per core page (30 minimum), then match or beat the Top-3 median.',
  );
  const videos = metric(
    'videos',
    'Videos',
    'direct',
    clean.currentVideos,
    CORE_KEYWORD_PAGES,
    'videos',
    'One YouTube video, embedded on the matching core page. Direct for video SERPs; dwell and brand are indirect.',
  );
  const reviews = local
    ? metric(
        'reviews',
        'Google reviews',
        'local',
        clean.currentReviews,
        Math.ceil(clean.competitorReviews * buffer),
        'reviews',
        'Local pack lever. Ask every finished job; do not gate or buy reviews.',
      )
    : null;

  const onPageTarget = CORE_KEYWORD_PAGES * ON_PAGE_PLACEMENTS_PER_PAGE;
  const onPageRemaining = corePages.gap * ON_PAGE_PLACEMENTS_PER_PAGE;
  const socialPosts =
    DISTRIBUTION_POSTS_PER_ASSET * (corePages.gap + blogs.gap + videos.gap) + BRAND_SOCIAL_POSTS_PER_WEEK * TOP3_WEEKS;
  const citationsTarget = local ? LOCAL_CITATIONS_TARGET : 0;
  const gbpPosts = local ? GBP_POSTS_PER_WEEK * TOP3_WEEKS : 0;

  const pageWeeks = spreadOverWeeks(corePages.gap);
  const blogWeeks = spreadOverWeeks(blogs.gap);
  const videoWeeks = spreadOverWeeks(videos.gap);
  const rdWeeks = spreadOverWeeks(referringDomains.gap);
  const reviewWeeks = spreadOverWeeks(reviews?.gap ?? 0);
  const citationWeeks = spreadOverWeeks(citationsTarget);
  const socialWeeks = spreadOverWeeks(socialPosts);

  const weeks: WeekPlan[] = Array.from({ length: TOP3_WEEKS }, (_, i) => ({
    week: i + 1,
    corePages: pageWeeks[i],
    blogs: blogWeeks[i],
    videos: videoWeeks[i],
    referringDomains: rdWeeks[i],
    reviews: reviewWeeks[i],
    citations: citationWeeks[i],
    gbpPosts: local ? GBP_POSTS_PER_WEEK : 0,
    socialPosts: socialWeeks[i],
    onPagePlacements: pageWeeks[i] * ON_PAGE_PLACEMENTS_PER_PAGE,
  }));

  const metrics: GapMetric[] = [referringDomains, corePages, blogs, videos];
  if (reviews) metrics.push(reviews);

  return {
    buffer,
    local,
    metrics,
    referringDomains,
    corePages,
    blogs,
    videos,
    reviews,
    onPageTarget,
    onPageRemaining,
    socialPosts,
    citationsTarget,
    gbpPosts,
    weeks,
  };
}

const PARAM_KEYS = {
  name: 'name',
  place: 'place',
  rank: 'rank',
  preset: 'type',
  currentRD: 'rd',
  currentCorePages: 'pages',
  currentBlogs: 'blogs',
  currentVideos: 'videos',
  currentReviews: 'reviews',
  competitorRD: 'crd',
  competitorBlogs: 'cblogs',
  competitorReviews: 'creviews',
} as const;

export function inputFromSearchParams(params: URLSearchParams | Record<string, string | string[] | undefined>): Top3Input {
  const get = (key: string) => {
    if (params instanceof URLSearchParams) return params.get(key) ?? undefined;
    const value = params[key];
    return Array.isArray(value) ? value[0] : value;
  };
  const presetRaw = get(PARAM_KEYS.preset);
  const preset: BusinessPreset = presetRaw === 'saas' || presetRaw === 'ecom' || presetRaw === 'local' ? presetRaw : 'local';
  const rankRaw = Number(get(PARAM_KEYS.rank));
  return normalizeInput({
    name: get(PARAM_KEYS.name) ?? '',
    place: get(PARAM_KEYS.place) ?? '',
    rank: rankRaw === 1 || rankRaw === 2 || rankRaw === 3 ? rankRaw : 3,
    preset,
    currentRD: numOrUndef(get(PARAM_KEYS.currentRD)),
    currentCorePages: numOrUndef(get(PARAM_KEYS.currentCorePages)),
    currentBlogs: numOrUndef(get(PARAM_KEYS.currentBlogs)),
    currentVideos: numOrUndef(get(PARAM_KEYS.currentVideos)),
    currentReviews: numOrUndef(get(PARAM_KEYS.currentReviews)),
    competitorRD: numOrUndef(get(PARAM_KEYS.competitorRD)),
    competitorBlogs: numOrUndef(get(PARAM_KEYS.competitorBlogs)),
    competitorReviews: numOrUndef(get(PARAM_KEYS.competitorReviews)),
  });
}

function numOrUndef(value: string | undefined) {
  if (value == null || value === '') return undefined;
  const n = Number(value);
  return Number.isFinite(n) ? n : undefined;
}

export function searchParamsFromInput(input: Top3Input): URLSearchParams {
  const clean = normalizeInput(input);
  const params = new URLSearchParams();
  if (clean.name) params.set(PARAM_KEYS.name, clean.name);
  if (clean.place) params.set(PARAM_KEYS.place, clean.place);
  params.set(PARAM_KEYS.rank, String(clean.rank));
  params.set(PARAM_KEYS.preset, clean.preset);
  params.set(PARAM_KEYS.currentRD, String(clean.currentRD));
  params.set(PARAM_KEYS.currentCorePages, String(clean.currentCorePages));
  params.set(PARAM_KEYS.currentBlogs, String(clean.currentBlogs));
  params.set(PARAM_KEYS.currentVideos, String(clean.currentVideos));
  if (PRESETS[clean.preset].showLocalLevers) params.set(PARAM_KEYS.currentReviews, String(clean.currentReviews));
  params.set(PARAM_KEYS.competitorRD, String(clean.competitorRD));
  params.set(PARAM_KEYS.competitorBlogs, String(clean.competitorBlogs));
  if (PRESETS[clean.preset].showLocalLevers) params.set(PARAM_KEYS.competitorReviews, String(clean.competitorReviews));
  return params;
}

export function sharePath(input: Top3Input) {
  const query = searchParamsFromInput(input).toString();
  return query ? `${TOP3_CALCULATOR_PATH}?${query}` : TOP3_CALCULATOR_PATH;
}

function weeklyPace(gap: number) {
  if (gap <= 0) return 'already at target';
  const per = gap / TOP3_WEEKS;
  return per >= 1 ? `${Math.ceil(per)} per week` : `about 1 every ${Math.ceil(TOP3_WEEKS / gap)} weeks`;
}

export function planMarkdown(input: Top3Input, result = computeTop3(input), origin = 'https://frontporchgrowth.com') {
  const clean = normalizeInput(input);
  const who = clean.name || 'this site';
  const where = clean.place ? ` (${clean.place})` : '';
  const lines = [
    `# 90-day Top-3 roadmap for ${who}${where}`,
    '',
    `Target rank: #${clean.rank} (${result.buffer.toFixed(2)}× buffer)`,
    `Business type: ${PRESETS[clean.preset].label}`,
    '',
    'Google has no fixed universal post count. These targets are relative to the current Top-3 competitors across 10 highest-intent buyer keywords. Rank buffers are planning multipliers, not a Google ranking formula. Social posts are an indirect lever: they help brand search and link earning; they are not a direct Google ranking signal.',
    '',
    '## Remaining gaps',
    `- Referring domains (direct): ${result.referringDomains.current} now → ${result.referringDomains.target} target · gap ${result.referringDomains.gap} · ${weeklyPace(result.referringDomains.gap)}`,
    `- Core buyer-keyword pages (direct): ${result.corePages.current} now → ${result.corePages.target} target · gap ${result.corePages.gap} · ${weeklyPace(result.corePages.gap)}`,
    `- Supporting blog posts (direct): ${result.blogs.current} now → ${result.blogs.target} target · gap ${result.blogs.gap} · ${weeklyPace(result.blogs.gap)}`,
    `- Videos (direct for video SERPs / indirect for dwell and brand): ${result.videos.current} now → ${result.videos.target} target · gap ${result.videos.gap} · ${weeklyPace(result.videos.gap)}`,
    `- On-page keyword placements (direct): ${result.onPageTarget} total, 6 per core page. Remaining on new pages: ${result.onPageRemaining}. Use the keyword once in the title, H1, slug, first 100 words, one H2, and internal anchors. Do not stuff.`,
    `- Social media posts (indirect lever): ${result.socialPosts} over 13 weeks · ${weeklyPace(result.socialPosts)}`,
  ];
  if (result.local && result.reviews) {
    lines.push(
      `- Google reviews (local): ${result.reviews.current} now → ${result.reviews.target} target · gap ${result.reviews.gap} · ${weeklyPace(result.reviews.gap)}`,
      `- Local citations: ${result.citationsTarget} core directory listings · ${weeklyPace(result.citationsTarget)}`,
      `- Google Business Profile posts: ${result.gbpPosts} over 90 days (1 per week)`,
      '- Technical baseline: pass Core Web Vitals (LCP ≤ 2.5s, INP < 200ms, CLS < 0.1) and keep core pages indexable.',
    );
  }
  lines.push('', '## 13-week production schedule');
  for (const week of result.weeks) {
    const bits = [
      week.corePages ? `${week.corePages} core page${week.corePages === 1 ? '' : 's'}` : '',
      week.blogs ? `${week.blogs} blog post${week.blogs === 1 ? '' : 's'}` : '',
      week.videos ? `${week.videos} video${week.videos === 1 ? '' : 's'}` : '',
      week.referringDomains ? `${week.referringDomains} referring domain${week.referringDomains === 1 ? '' : 's'}` : '',
      week.onPagePlacements ? `${week.onPagePlacements} on-page placements` : '',
      result.local && week.reviews ? `${week.reviews} review${week.reviews === 1 ? '' : 's'}` : '',
      result.local && week.citations ? `${week.citations} citation${week.citations === 1 ? '' : 's'}` : '',
      result.local ? `${week.gbpPosts} GBP post` : '',
      `${week.socialPosts} social post${week.socialPosts === 1 ? '' : 's'} (indirect)`,
    ].filter(Boolean);
    lines.push(`- Week ${week.week}: ${bits.join('; ')}`);
  }
  lines.push('', `Calculator: ${origin}${sharePath(clean)}`, 'Front Porch Growth · Hanceville, AL · (256) 595-3354');
  return lines.join('\n');
}

export const TOP3_FAQS = [
  {
    q: 'Is there a magic number of blog posts that ranks a site in the Top 3?',
    a: 'No. Google has no fixed universal post count. Rankings are relative to the pages already in the Top 3 for your 10 highest-intent buyer keywords. This calculator turns those competitor medians into a 90-day production pace.',
  },
  {
    q: 'Do social media posts help Google rankings?',
    a: 'Not as a direct ranking signal. Google has said social likes, shares, and follower counts are not used as ranking factors. Posts still help indirectly: they can drive brand searches, visits, and links. The social number here is a distribution plan, not a ranking quota.',
  },
  {
    q: 'Should I keep the preset referring-domain numbers?',
    a: 'Only as a starting point. Replace them with the median referring domains, supporting posts, and (for local shops) Google reviews of the current Top-3 results for your own 10 buyer keywords.',
  },
  {
    q: 'Does this calculator save what I type?',
    a: 'The math runs in your browser. Nothing is sent unless you copy the plan or share the link. The shareable URL stores the inputs in the address so you can reopen or text the same calculation.',
  },
];

export const TOP3_SOURCES = [
  {
    label: 'Backlinko + Ahrefs ranking study',
    url: 'https://backlinko.com/search-engine-ranking',
    kind: 'study' as const,
    note: 'Pages with more backlinks and referring domains tend to rank higher. The #1 result averaged 3.8× more backlinks than positions #2–#10. Correlation, not a quota.',
  },
  {
    label: 'Ahrefs: links still correlate with rankings',
    url: 'https://ahrefs.com/blog/links-matter-less-but-still-matter/',
    kind: 'study' as const,
    note: 'January 2025 study of 1 million keywords: referring domains correlated with rankings (Spearman 0.255), stronger on local queries. There is still no universal link count.',
  },
  {
    label: 'Ahrefs free backlink checker',
    url: 'https://ahrefs.com/backlink-checker',
    kind: 'tool' as const,
    note: 'Use this to read referring domains for your site and the current Top-3 URLs.',
  },
  {
    label: 'WebFX 2026 backlink study',
    url: 'https://www.webfx.com/blog/seo/how-many-backlinks-do-i-need-to-rank-study/',
    kind: 'study' as const,
    note: 'Page-one domain medians: 907 referring domains cross-industry; 1,117 for Computers & Electronics. These are starting defaults, not your keyword’s Top-3 median.',
  },
  {
    label: 'Krstic SEO 2025 local SEO study',
    url: 'https://krsticseo.com/seo-guides/how-many-backlinks-do-you-need-to-rank-local-seo-study/',
    kind: 'study' as const,
    note: 'General contractor URLs on page one averaged 106 referring domains in 10 large U.S. cities. Smaller Alabama markets are often lower.',
  },
  {
    label: 'First Page Sage CTR by ranking position',
    url: 'https://firstpagesage.com/reports/google-click-through-rates-ctrs-by-ranking-position',
    kind: 'study' as const,
    note: 'Clicks concentrate in the Top 3. September 2026 blended organic CTR: #1 7.1%, #2 3.0%, #3 1.7%. Rank buffers in this tool are planning multipliers, not CTR math.',
  },
  {
    label: 'Whitespark 2026 Local Search Ranking Factors',
    url: 'https://whitespark.ca/local-search-ranking-factors/',
    kind: 'study' as const,
    note: 'Expert survey: Google review quantity, recency, and citation consistency remain local-pack factors. Social signals rank far lower.',
  },
  {
    label: 'Google Search Central: Core Web Vitals',
    url: 'https://developers.google.com/search/docs/appearance/core-web-vitals',
    kind: 'google' as const,
    note: 'Good thresholds: LCP within 2.5s, INP under 200ms, CLS under 0.1. Page experience can contribute; it does not replace relevant pages and links.',
  },
  {
    label: 'Google Search Central: spam policies',
    url: 'https://developers.google.com/search/docs/essentials/spam-policies',
    kind: 'google' as const,
    note: 'Keyword stuffing is spam. Place the buyer keyword in the six on-page spots; do not repeat it unnaturally.',
  },
];
