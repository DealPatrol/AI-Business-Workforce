/**
 * "Draft the fixes" for the free Search Console action plan.
 *
 * Idea credit: KylonAI/self-driving-seo (MIT) runs an SEO loop where agents find the gaps, group the fixes into
 * one rolling draft, a person publishes once, and each released change is measured about 14 days later.
 * This file is written from scratch for Front Porch Growth. No code was copied.
 *
 * Everything here runs in the browser on the visitor's own export. Drafts carry [EDIT: ...] markers wherever only
 * the owner knows the truth (prices, hours, the real answer), so nothing is published as a made-up claim.
 */
import type { GscActionPlan, GscPlanItem } from './gsc-action-plan';

export const FIX_TITLE_MAX = 60;
export const FIX_DESCRIPTION_MAX = 155;
export const MEASURE_AFTER_DAYS = 14;
export const MAX_DRAFTS_PER_KIND = 5;

export type FixBusiness = {
  businessName: string;
  town: string;
  cta: string;
};

export type FixDraftKind = 'title-meta' | 'answer-section' | 'faq';

export type FixDraft = {
  id: string;
  kind: FixDraftKind;
  target: string;
  why: string;
  title?: string;
  description?: string;
  heading?: string;
  opening?: string;
  faqQuestion?: string;
  faqAnswer?: string;
  baseline: { impressions: number; clicks: number; ctr: number; position: number };
};

export type FixRelease = {
  id: string;
  target: string;
  change: string;
  publishedOn: string;
  measureOn: string;
  baseline: FixDraft['baseline'];
};

export type RollingDraft = {
  business: FixBusiness;
  drafts: FixDraft[];
  faqJsonLd: string | null;
  sample: boolean;
};

const EDIT = (hint: string) => `[EDIT: ${hint}]`;
const EDIT_PATTERN = /\[EDIT:[^\]]*\]/g;

export function cleanBusiness(raw: Partial<FixBusiness>): FixBusiness {
  const clip = (value: unknown, max: number) => String(value ?? '').replace(/\s+/g, ' ').trim().slice(0, max);
  return {
    businessName: clip(raw.businessName, 60) || 'Your business',
    town: clip(raw.town, 40),
    cta: clip(raw.cta, 40) || 'Call for a free quote',
  };
}

const SMALL_WORDS = new Set(['a', 'an', 'and', 'as', 'at', 'for', 'in', 'of', 'on', 'or', 'the', 'to', 'vs', 'with']);
const ACRONYMS = new Set(['ac', 'hvac', 'seo', 'ai', 'diy', 'llc', 'usa', 'faq', 'cpa', 'pc', 'tv']);

export function titleCase(text: string) {
  const words = text.trim().replace(/\s+/g, ' ').split(' ').filter(Boolean);
  return words
    .map((word, index) => {
      const lower = word.toLowerCase();
      if (ACRONYMS.has(lower)) return lower.toUpperCase();
      if (index > 0 && SMALL_WORDS.has(lower)) return lower;
      return lower.charAt(0).toUpperCase() + lower.slice(1);
    })
    .join(' ');
}

/** Cut at a word boundary so the result fits, without a trailing separator. */
export function fitLength(text: string, max: number) {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max + 1);
  const lastSpace = cut.lastIndexOf(' ');
  const base = (lastSpace > max * 0.5 ? cut.slice(0, lastSpace) : clean.slice(0, max)).trim();
  return base.replace(/[\s|,:;–-]+$/, '').trim();
}

/** "/ac-repair/" -> "AC Repair". Root -> "". */
export function topicFromPage(url: string) {
  let path = url;
  try {
    path = new URL(url).pathname;
  } catch {
    // keep raw
  }
  const last = path.split('/').filter(Boolean).pop() ?? '';
  const words = decodeURIComponent(last)
    .replace(/\.(html?|php|aspx?)$/i, '')
    .replace(/[-_]+/g, ' ')
    .trim();
  return words ? titleCase(words) : '';
}

function mentionsTown(text: string, town: string) {
  return Boolean(town) && text.toLowerCase().includes(town.toLowerCase());
}

/** Title tag: the searcher's words first, then the town, then the business. Max 60 characters. */
export function draftTitle(topic: string, business: FixBusiness) {
  const lead = titleCase(topic || 'Services');
  const withTown = business.town && !mentionsTown(lead, business.town) ? `${lead} in ${titleCase(business.town)}` : lead;
  const full = `${withTown} | ${business.businessName}`;
  if (full.length <= FIX_TITLE_MAX) return full;
  if (withTown.length <= FIX_TITLE_MAX) return withTown;
  return fitLength(withTown, FIX_TITLE_MAX);
}

/** Meta description: what, where, the next step. Max 155 characters. */
export function draftDescription(topic: string, business: FixBusiness) {
  const what = topic ? topic.toLowerCase() : 'local service';
  const where = business.town ? ` in ${titleCase(business.town)}` : '';
  const sentence1 = `${business.businessName} handles ${what}${where}.`;
  const sentence2 = `${business.cta.replace(/[.!]+$/, '')} today.`;
  const sentence3 = 'Clear pricing and a real person on the phone.';
  const parts = [sentence1, sentence2, sentence3];
  let out = '';
  for (const part of parts) {
    const next = out ? `${out} ${part}` : part;
    if (next.length > FIX_DESCRIPTION_MAX) break;
    out = next;
  }
  return out || fitLength(sentence1, FIX_DESCRIPTION_MAX);
}

export function asQuestion(query: string) {
  const q = query.trim().replace(/\s+/g, ' ').replace(/\?+$/, '');
  if (!q) return '';
  return `${q.charAt(0).toUpperCase()}${q.slice(1)}?`;
}

function baselineOf(row: GscPlanItem): FixDraft['baseline'] {
  return {
    impressions: row.impressions ?? 0,
    clicks: row.clicks ?? 0,
    ctr: row.ctr ?? 0,
    position: row.position ?? 0,
  };
}

function slug(text: string) {
  return text
    .toLowerCase()
    .replace(/https?:\/\//, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
}

export function buildRollingDraft(plan: GscActionPlan, rawBusiness: Partial<FixBusiness>): RollingDraft {
  const business = cleanBusiness(rawBusiness);
  const drafts: FixDraft[] = [];
  const whereFor = (text: string) => (business.town && !mentionsTown(text, business.town) ? ` in ${titleCase(business.town)}` : '');

  for (const row of plan.lowCtrPages.slice(0, MAX_DRAFTS_PER_KIND)) {
    const page = row.page ?? '';
    const topic = topicFromPage(page);
    drafts.push({
      id: `title-${slug(page)}`,
      kind: 'title-meta',
      target: page,
      why: `Position ${(row.position ?? 0).toFixed(1)} but only ${((row.ctr ?? 0) * 100).toFixed(1)}% of searchers click. A clearer title and description usually win clicks without moving rank.`,
      title: draftTitle(topic || business.businessName, business),
      description: draftDescription(topic, business),
      baseline: baselineOf(row),
    });
  }

  for (const row of plan.strikingDistance.slice(0, MAX_DRAFTS_PER_KIND)) {
    const query = row.query ?? '';
    if (!query) continue;
    drafts.push({
      id: `answer-${slug(query)}`,
      kind: 'answer-section',
      target: query,
      why: `Ranks ${(row.position ?? 0).toFixed(1)} with ${(row.impressions ?? 0).toLocaleString('en-US')} impressions. A section that names the query and answers it first can move it onto page one.`,
      heading: titleCase(query),
      opening: `${business.businessName} helps with ${query.toLowerCase()}${whereFor(query)}. ${EDIT('one sentence on what you do and how fast')} ${EDIT('price range or "free estimate"')}. ${business.cta.replace(/[.!]+$/, '')}.`,
      baseline: baselineOf(row),
    });
  }

  for (const row of plan.aiQuestions.slice(0, MAX_DRAFTS_PER_KIND)) {
    const query = row.query ?? '';
    if (!query) continue;
    if (drafts.some((d) => d.kind === 'answer-section' && d.target === query)) continue;
    drafts.push({
      id: `faq-${slug(query)}`,
      kind: 'faq',
      target: query,
      why: `${(row.impressions ?? 0).toLocaleString('en-US')} people asked this. AI answers and Google quote pages that answer in the first sentence.`,
      faqQuestion: asQuestion(query),
      faqAnswer: `${EDIT('the direct answer in one sentence')} ${business.businessName}${whereFor(query)} ${EDIT('what you would do for them')}. ${business.cta.replace(/[.!]+$/, '')}.`,
      baseline: baselineOf(row),
    });
  }

  const faqs = drafts.filter((d) => d.kind === 'faq');
  const faqJsonLd = faqs.length
    ? JSON.stringify(
        {
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: faqs.map((d) => ({
            '@type': 'Question',
            name: d.faqQuestion,
            acceptedAnswer: { '@type': 'Answer', text: d.faqAnswer },
          })),
        },
        null,
        2,
      )
    : null;

  return { business, drafts, faqJsonLd, sample: plan.sample };
}

/** Every [EDIT: ...] marker still in a draft. Publishing should wait until this is empty. */
export function unfinishedMarkers(text: string) {
  return text.match(EDIT_PATTERN) ?? [];
}

export function draftText(draft: FixDraft) {
  if (draft.kind === 'title-meta') return `<title>${draft.title}</title>\n<meta name="description" content="${draft.description}">`;
  if (draft.kind === 'answer-section') return `## ${draft.heading}\n\n${draft.opening}`;
  return `### ${draft.faqQuestion}\n\n${draft.faqAnswer}`;
}

function isoDate(date: Date) {
  return date.toISOString().slice(0, 10);
}

export function addDays(isoDay: string, days: number) {
  const date = new Date(`${isoDay}T12:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return isoDate(date);
}

export function changeLabel(draft: FixDraft) {
  if (draft.kind === 'title-meta') return 'New title and meta description';
  if (draft.kind === 'answer-section') return 'Answer-first section';
  return 'FAQ answer';
}

/** One release log row per draft: publish today, measure in 14 days against the baseline from this export. */
export function releaseLog(draft: RollingDraft, publishedOn = isoDate(new Date())): FixRelease[] {
  return draft.drafts.map((d) => ({
    id: d.id,
    target: d.target,
    change: changeLabel(d),
    publishedOn,
    measureOn: addDays(publishedOn, MEASURE_AFTER_DAYS),
    baseline: d.baseline,
  }));
}

function csvCell(value: string | number) {
  const text = String(value);
  return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

export function releaseLogCsv(rows: FixRelease[]) {
  const header = ['id', 'target', 'change', 'published_on', 'measure_on', 'baseline_impressions', 'baseline_clicks', 'baseline_ctr', 'baseline_position'];
  const lines = rows.map((r) =>
    [r.id, r.target, r.change, r.publishedOn, r.measureOn, r.baseline.impressions, r.baseline.clicks, r.baseline.ctr.toFixed(4), r.baseline.position.toFixed(1)]
      .map(csvCell)
      .join(','),
  );
  return `${[header.join(','), ...lines].join('\n')}\n`;
}

export function rollingDraftMarkdown(draft: RollingDraft, publishedOn = isoDate(new Date())) {
  const banner = draft.sample ? '> SAMPLE DATASET. Made-up rows for the free tool.\n\n' : '';
  const section = (title: string, kind: FixDraftKind) => {
    const rows = draft.drafts.filter((d) => d.kind === kind);
    if (!rows.length) return '';
    return `## ${title}\n\n${rows.map((d) => `**${d.target}**. ${d.why}\n\n\`\`\`\n${draftText(d)}\n\`\`\``).join('\n\n')}\n\n`;
  };
  const log = releaseLog(draft, publishedOn);
  const open = unfinishedMarkers(draft.drafts.map(draftText).join('\n')).length;
  return `# Rolling SEO fix draft for ${draft.business.businessName}

${banner}Review every draft, replace each [EDIT: ...] marker with the truth, then publish the batch in one sitting. ${open} marker${open === 1 ? '' : 's'} left to fill.

${section('Titles and meta descriptions', 'title-meta')}${section('Answer-first sections', 'answer-section')}${section('FAQ answers', 'faq')}${draft.faqJsonLd ? `## FAQPage structured data\n\nAdd this to the page that holds the FAQ answers, after you fill the answers.\n\n\`\`\`json\n${draft.faqJsonLd}\n\`\`\`\n\n` : ''}## Release log

Measure each change on its date with a new Search Console export for the same length of time. Compare clicks and CTR with the baseline.

| Change | Target | Published | Measure on | Baseline clicks | Baseline CTR | Baseline position |
| --- | --- | --- | --- | --- | --- | --- |
${log.map((r) => `| ${r.change} | ${r.target.replace(/\|/g, '/')} | ${r.publishedOn} | ${r.measureOn} | ${r.baseline.clicks} | ${(r.baseline.ctr * 100).toFixed(1)}% | ${r.baseline.position.toFixed(1)} |`).join('\n')}
`;
}
