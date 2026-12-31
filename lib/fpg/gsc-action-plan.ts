/**
 * Free Search Console action plan (frontporchgrowth.com/search-console-action-plan).
 * Parses a visitor's own Performance export in the browser. Nothing is uploaded,
 * stored, or connected to any Search Console account.
 */

export const GSC_PLAN_PATH = '/search-console-action-plan';
export const GSC_PLAN_LEAD_SOURCE = 'search-console-action-plan';
export const GSC_PLAN_INTEREST = `Ask about a monthly done-for-you SEO and AI-search plan (${GSC_PLAN_LEAD_SOURCE})`;

export const GSC_PLAN_PAGE_TITLE = 'Search Console Action Plan | Front Porch Growth';
export const GSC_PLAN_PAGE_DESCRIPTION =
  'Upload your Search Console Queries and Pages CSV, or paste the rows. Get a monthly SEO and AI-search action plan. Free, in your browser.';

export const GSC_PLAN_H1 = 'Turn your Search Console export into a monthly action plan';

/** Planning CTR by rounded position. These are rules of thumb for this tool, not Google quotas. */
export const EXPECTED_CTR_BY_POSITION: Array<{ maxPosition: number; ctr: number }> = [
  { maxPosition: 1, ctr: 0.28 },
  { maxPosition: 2, ctr: 0.15 },
  { maxPosition: 3, ctr: 0.1 },
  { maxPosition: 5, ctr: 0.06 },
  { maxPosition: 10, ctr: 0.03 },
  { maxPosition: 20, ctr: 0.012 },
];

export type GscMetricRow = {
  key: string;
  clicks: number;
  impressions: number;
  ctr: number;
  position: number;
};

export type GscPlanItem = {
  priority: number;
  kind: 'striking-distance' | 'low-ctr' | 'ai-question' | 'content';
  title: string;
  detail: string;
  query?: string;
  page?: string;
  impressions?: number;
  clicks?: number;
  ctr?: number;
  position?: number;
};

export type GscActionPlan = {
  sample: boolean;
  queryCount: number;
  pageCount: number;
  strikingDistance: GscPlanItem[];
  lowCtrPages: GscPlanItem[];
  aiQuestions: GscPlanItem[];
  suggestedContent: GscPlanItem[];
  monthly: GscPlanItem[];
};

export type GscParseResult = {
  queries: GscMetricRow[];
  pages: GscMetricRow[];
  warnings: string[];
};

const QUERY_HEADERS = ['query', 'queries', 'top queries', 'search query'];
const PAGE_HEADERS = ['page', 'pages', 'top pages', 'landing page', 'url'];

export function expectedCtr(position: number) {
  const rounded = Math.max(1, position);
  for (const band of EXPECTED_CTR_BY_POSITION) {
    if (rounded <= band.maxPosition) return band.ctr;
  }
  return 0.008;
}

export function parseNumber(value: string) {
  const cleaned = value.replace(/[%,"\s]/g, '').replace(/,/g, '');
  if (!cleaned) return 0;
  const n = Number(cleaned);
  return Number.isFinite(n) ? n : 0;
}

export function parseCtr(value: string) {
  const trimmed = value.trim();
  if (!trimmed) return 0;
  if (trimmed.includes('%')) return parseNumber(trimmed) / 100;
  const n = parseNumber(trimmed);
  return n > 1 ? n / 100 : n;
}

/** RFC-style CSV split that keeps quoted commas. */
export function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let quoted = false;
  const input = text.replace(/^\uFEFF/, '');
  for (let i = 0; i < input.length; i += 1) {
    const ch = input[i];
    if (quoted) {
      if (ch === '"') {
        if (input[i + 1] === '"') {
          cell += '"';
          i += 1;
        } else {
          quoted = false;
        }
      } else {
        cell += ch;
      }
      continue;
    }
    if (ch === '"') {
      quoted = true;
      continue;
    }
    if (ch === ',') {
      row.push(cell);
      cell = '';
      continue;
    }
    if (ch === '\n') {
      row.push(cell);
      if (row.some((value) => value.trim())) rows.push(row);
      row = [];
      cell = '';
      continue;
    }
    if (ch === '\r') continue;
    cell += ch;
  }
  row.push(cell);
  if (row.some((value) => value.trim())) rows.push(row);
  return rows;
}

function headerIndex(headers: string[], names: string[]) {
  const normalized = headers.map((header) => header.trim().toLowerCase());
  for (const name of names) {
    const index = normalized.indexOf(name);
    if (index >= 0) return index;
  }
  return -1;
}

function metricIndex(headers: string[], names: string[]) {
  return headerIndex(headers, names);
}

export function rowsFromCsv(text: string, kind: 'query' | 'page' | 'auto' = 'auto'): { kind: 'query' | 'page' | null; rows: GscMetricRow[] } {
  const table = parseCsv(text);
  if (table.length < 2) return { kind: null, rows: [] };
  const headers = table[0];
  const queryCol = headerIndex(headers, QUERY_HEADERS);
  const pageCol = headerIndex(headers, PAGE_HEADERS);
  const clicksCol = metricIndex(headers, ['clicks']);
  const impressionsCol = metricIndex(headers, ['impressions']);
  const ctrCol = metricIndex(headers, ['ctr']);
  const positionCol = metricIndex(headers, ['position', 'avg. position', 'average position']);
  if (clicksCol < 0 || impressionsCol < 0 || positionCol < 0) return { kind: null, rows: [] };

  let resolved: 'query' | 'page' | null = kind === 'auto' ? null : kind;
  if (!resolved) {
    if (queryCol >= 0 && pageCol < 0) resolved = 'query';
    else if (pageCol >= 0 && queryCol < 0) resolved = 'page';
    else if (queryCol >= 0) resolved = 'query';
    else if (pageCol >= 0) resolved = 'page';
  }
  const keyCol = resolved === 'page' ? pageCol : queryCol;
  if (!resolved || keyCol < 0) return { kind: null, rows: [] };

  const rows: GscMetricRow[] = [];
  for (const cells of table.slice(1)) {
    const key = (cells[keyCol] ?? '').trim();
    if (!key) continue;
    const clicks = parseNumber(cells[clicksCol] ?? '0');
    const impressions = parseNumber(cells[impressionsCol] ?? '0');
    const ctr = ctrCol >= 0 ? parseCtr(cells[ctrCol] ?? '') : impressions > 0 ? clicks / impressions : 0;
    const position = parseNumber(cells[positionCol] ?? '0');
    rows.push({ key, clicks, impressions, ctr, position });
  }
  return { kind: resolved, rows };
}

function u16(view: DataView, offset: number) {
  return view.getUint16(offset, true);
}
function u32(view: DataView, offset: number) {
  return view.getUint32(offset, true);
}

async function inflateRaw(bytes: Uint8Array) {
  if (typeof DecompressionStream !== 'function') {
    throw new Error('This browser cannot unpack a ZIP export. Paste the CSV files instead.');
  }
  const copy = new Uint8Array(bytes.byteLength);
  copy.set(bytes);
  const stream = new Blob([copy]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
  return new Uint8Array(await new Response(stream).arrayBuffer());
}

function findEocd(view: DataView, length: number) {
  const min = Math.max(0, length - 22 - 65535);
  for (let offset = length - 22; offset >= min; offset -= 1) {
    if (u32(view, offset) === 0x06054b50) return offset;
  }
  return -1;
}

/** Read CSV files from a Search Console ZIP (stored or deflated). */
export async function csvFilesFromZip(buffer: ArrayBuffer): Promise<Array<{ name: string; text: string }>> {
  const view = new DataView(buffer);
  const bytes = new Uint8Array(buffer);
  const files: Array<{ name: string; text: string }> = [];
  const eocd = findEocd(view, bytes.length);
  if (eocd < 0) return files;
  const entries = u16(view, eocd + 10);
  let offset = u32(view, eocd + 16);
  for (let i = 0; i < entries; i += 1) {
    if (offset + 46 > bytes.length || u32(view, offset) !== 0x02014b50) break;
    const method = u16(view, offset + 10);
    const compressed = u32(view, offset + 20);
    const nameLen = u16(view, offset + 28);
    const extraLen = u16(view, offset + 30);
    const commentLen = u16(view, offset + 32);
    const localOffset = u32(view, offset + 42);
    const name = new TextDecoder().decode(bytes.slice(offset + 46, offset + 46 + nameLen));
    offset += 46 + nameLen + extraLen + commentLen;
    if (!name.toLowerCase().endsWith('.csv')) continue;
    if (localOffset + 30 > bytes.length || u32(view, localOffset) !== 0x04034b50) continue;
    const localNameLen = u16(view, localOffset + 26);
    const localExtraLen = u16(view, localOffset + 28);
    const dataStart = localOffset + 30 + localNameLen + localExtraLen;
    const payload = bytes.slice(dataStart, dataStart + compressed);
    let raw = payload;
    if (method === 8) raw = await inflateRaw(payload);
    else if (method !== 0) continue;
    files.push({ name, text: new TextDecoder().decode(raw) });
  }
  return files;
}

export function classifyExportName(name: string): 'query' | 'page' | null {
  const lower = name.toLowerCase();
  if (lower.includes('quer')) return 'query';
  if (lower.includes('page')) return 'page';
  return null;
}

export async function parseGscUploads(files: Array<{ name: string; text?: string; buffer?: ArrayBuffer }>): Promise<GscParseResult> {
  const queries: GscMetricRow[] = [];
  const pages: GscMetricRow[] = [];
  const warnings: string[] = [];

  const ingestCsv = (text: string, hint: 'query' | 'page' | 'auto') => {
    const parsed = rowsFromCsv(text, hint);
    if (!parsed.kind || parsed.rows.length === 0) {
      warnings.push('A CSV did not look like a Search Console Queries or Pages export.');
      return;
    }
    if (parsed.kind === 'query') queries.push(...parsed.rows);
    else pages.push(...parsed.rows);
  };

  for (const file of files) {
    const lower = file.name.toLowerCase();
    if (lower.endsWith('.zip') && file.buffer) {
      const csvs = await csvFilesFromZip(file.buffer);
      if (csvs.length === 0) warnings.push('The ZIP did not contain CSV files.');
      for (const csv of csvs) ingestCsv(csv.text, classifyExportName(csv.name) ?? 'auto');
      continue;
    }
    if (file.text) ingestCsv(file.text, classifyExportName(file.name) ?? 'auto');
  }

  return { queries: dedupe(queries), pages: dedupe(pages), warnings };
}

function dedupe(rows: GscMetricRow[]) {
  const map = new Map<string, GscMetricRow>();
  for (const row of rows) {
    const prior = map.get(row.key);
    if (!prior || row.impressions > prior.impressions) map.set(row.key, row);
  }
  return [...map.values()];
}

export function isQuestionQuery(query: string) {
  const q = query.trim().toLowerCase();
  if (q.includes('?')) return true;
  return /^(who|what|when|where|why|how|can|does|do|is|are|should|will|which|whom)\b/.test(q);
}

function median(values: number[]) {
  if (values.length === 0) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
}

function item(partial: Omit<GscPlanItem, 'priority'> & { priority?: number }): GscPlanItem {
  return { priority: partial.priority ?? 0, ...partial };
}

export function buildGscActionPlan(input: { queries: GscMetricRow[]; pages: GscMetricRow[]; sample?: boolean }): GscActionPlan {
  const queries = input.queries;
  const pages = input.pages;
  const impressionFloor = queries.length < 8 ? 10 : Math.max(20, median(queries.map((row) => row.impressions)) || 20);

  const striking = queries
    .filter((row) => row.position >= 4 && row.position <= 20 && row.impressions >= impressionFloor)
    .sort((a, b) => b.impressions - a.impressions)
    .slice(0, 12)
    .map((row, index) =>
      item({
        priority: index + 1,
        kind: 'striking-distance',
        title: `Move “${row.key}” from position ${row.position.toFixed(1)}`,
        detail: `${row.impressions.toLocaleString()} impressions and ${row.clicks.toLocaleString()} clicks. This query is close enough to page one to work this month: tighten the matching page title, headings, and the answer in the first paragraph.`,
        query: row.key,
        impressions: row.impressions,
        clicks: row.clicks,
        ctr: row.ctr,
        position: row.position,
      }),
    );

  const pageFloor = pages.length < 8 ? 10 : Math.max(20, median(pages.map((row) => row.impressions)) || 20);
  const lowCtr = pages
    .filter((row) => {
      if (row.impressions < pageFloor || row.position <= 0) return false;
      return row.ctr < expectedCtr(row.position) * 0.5;
    })
    .sort((a, b) => b.impressions - a.impressions)
    .slice(0, 10)
    .map((row, index) =>
      item({
        priority: index + 1,
        kind: 'low-ctr',
        title: `Raise click-through on ${shortPage(row.key)}`,
        detail: `Position ${row.position.toFixed(1)}, CTR ${(row.ctr * 100).toFixed(1)}% vs a planning benchmark of ${(expectedCtr(row.position) * 100).toFixed(1)}% for that position. Rewrite the title and meta description so the result names the service, the town, and the next step.`,
        page: row.key,
        impressions: row.impressions,
        clicks: row.clicks,
        ctr: row.ctr,
        position: row.position,
      }),
    );

  const questions = queries
    .filter((row) => isQuestionQuery(row.key) && row.impressions >= Math.max(10, impressionFloor / 2))
    .sort((a, b) => b.impressions - a.impressions)
    .slice(0, 10)
    .map((row, index) =>
      item({
        priority: index + 1,
        kind: 'ai-question',
        title: `Answer “${row.key}” in plain language`,
        detail: `${row.impressions.toLocaleString()} impressions. Publish a short answer page or FAQ that states the answer in the first sentence, then the steps, price range if you publish one, and the towns you serve. AI search tools quote pages that answer the question directly.`,
        query: row.key,
        impressions: row.impressions,
        clicks: row.clicks,
        ctr: row.ctr,
        position: row.position,
      }),
    );

  const suggested: GscPlanItem[] = [];
  for (const row of striking.slice(0, 5)) {
    suggested.push(
      item({
        kind: 'content',
        title: `Strengthen the page that should rank for “${row.query}”`,
        detail: `Add a dedicated section that uses the query in a heading, answers it, and links to the service page and contact form.`,
        query: row.query,
      }),
    );
  }
  for (const row of questions.slice(0, 5)) {
    if (suggested.some((entry) => entry.query === row.query)) continue;
    suggested.push(
      item({
        kind: 'content',
        title: `Write a question page for “${row.query}”`,
        detail: `Use the query as the H1, give a two-sentence answer, then FAQs. Link it from the related service page.`,
        query: row.query,
      }),
    );
  }
  for (const row of lowCtr.slice(0, 3)) {
    suggested.push(
      item({
        kind: 'content',
        title: `Retitle ${shortPage(row.page || '')} for the click`,
        detail: `Keep the same URL. Change the title tag and description so searchers can see the service and the town before they click.`,
        page: row.page,
      }),
    );
  }

  const monthly = [...striking.slice(0, 4), ...lowCtr.slice(0, 3), ...questions.slice(0, 3), ...suggested.slice(0, 4)].map((entry, index) => ({
    ...entry,
    priority: index + 1,
  }));

  return {
    sample: Boolean(input.sample),
    queryCount: queries.length,
    pageCount: pages.length,
    strikingDistance: striking,
    lowCtrPages: lowCtr,
    aiQuestions: questions,
    suggestedContent: suggested.map((entry, index) => ({ ...entry, priority: index + 1 })),
    monthly,
  };
}

function shortPage(url: string) {
  try {
    const parsed = new URL(url);
    return parsed.pathname === '/' ? parsed.host : parsed.pathname;
  } catch {
    return url;
  }
}

export const SAMPLE_QUERIES_CSV = `Top queries,Clicks,Impressions,CTR,Position
hvac repair cullman,18,920,1.96%,8.4
how much does ac repair cost,6,410,1.46%,11.2
furnace not heating,9,280,3.21%,6.1
emergency hvac cullman,22,190,11.58%,3.2
what size air conditioner do i need,3,260,1.15%,14.8
why is my ac blowing warm air,4,340,1.18%,9.7
plumber near me,1,40,2.50%,18.0
best hvac company,2,75,2.67%,12.4
`;

export const SAMPLE_PAGES_CSV = `Top pages,Clicks,Impressions,CTR,Position
https://sample-hvac.example/,40,1500,2.67%,7.8
https://sample-hvac.example/ac-repair,12,880,1.36%,9.1
https://sample-hvac.example/furnace-repair,20,420,4.76%,5.4
https://sample-hvac.example/contact,8,210,3.81%,6.0
https://sample-hvac.example/about,3,190,1.58%,12.6
`;

export function samplePlan() {
  const queries = rowsFromCsv(SAMPLE_QUERIES_CSV, 'query').rows;
  const pages = rowsFromCsv(SAMPLE_PAGES_CSV, 'page').rows;
  return buildGscActionPlan({ queries, pages, sample: true });
}

function csvEscape(value: string | number | undefined) {
  const text = value == null ? '' : String(value);
  if (/[",\n]/.test(text)) return `"${text.replace(/"/g, '""')}"`;
  return text;
}

export function planToCsv(plan: GscActionPlan) {
  const header = ['priority', 'kind', 'title', 'detail', 'query', 'page', 'impressions', 'clicks', 'ctr', 'position'];
  const lines = [header.join(',')];
  for (const row of plan.monthly) {
    lines.push(
      [
        row.priority,
        row.kind,
        csvEscape(row.title),
        csvEscape(row.detail),
        csvEscape(row.query),
        csvEscape(row.page),
        row.impressions ?? '',
        row.clicks ?? '',
        row.ctr ?? '',
        row.position ?? '',
      ].join(','),
    );
  }
  return `${lines.join('\n')}\n`;
}

export function planToMarkdown(plan: GscActionPlan, origin = 'https://frontporchgrowth.com') {
  const banner = plan.sample
    ? '> SAMPLE DATASET. These rows are made up for the free tool. They are not a real Search Console account.\n\n'
    : '';
  const section = (title: string, rows: GscPlanItem[]) => {
    if (rows.length === 0) return `## ${title}\nNo rows matched this rule in the export.\n`;
    return `## ${title}\n${rows.map((row) => `${row.priority}. **${row.title}** — ${row.detail}`).join('\n')}\n`;
  };
  return `# Monthly SEO and AI-search action plan

${banner}Built from ${plan.queryCount} queries and ${plan.pageCount} pages. Processing stayed in the browser. This plan is a prioritized to-do list, not a ranking promise.

${section('Queries ranking 4–20 with high impressions', plan.strikingDistance)}
${section('Pages with low click-through for their position', plan.lowCtrPages)}
${section('Question-style queries to answer for AI search', plan.aiQuestions)}
${section('Suggested content', plan.suggestedContent)}
## This month, in order
${plan.monthly.map((row) => `${row.priority}. ${row.title}`).join('\n') || 'No actions yet.'}

Optional monthly done-for-you work: ${origin}/ai-visibility-retainer
Free tool: ${origin}${GSC_PLAN_PATH}
`;
}

export const GSC_PLAN_FAQS: Array<{ q: string; a: string }> = [
  {
    q: 'Does this tool connect to Google Search Console?',
    a: 'No. You upload or paste your own Queries and Pages export. The file stays in your browser. This public tool never connects to the site owner’s Search Console account.',
  },
  {
    q: 'Which files should I export?',
    a: 'In Search Console, open Performance, set the date range, then Export. Use the ZIP, or the Queries and Pages CSV files. You can also paste those CSV rows.',
  },
  {
    q: 'What does the plan prioritize?',
    a: 'Queries ranking 4–20 with high impressions, pages whose click-through is low for their position, question-style queries to answer for AI search, and suggested content for this month.',
  },
  {
    q: 'Does it write the fixes too?',
    a: 'Yes. Draft the fixes turns the plan into one rolling draft: new titles and meta descriptions, answer-first sections, FAQ answers with FAQPage markup, and a release log that tells you when to measure each change, 14 days after you publish it. Anything only you know, like prices, is left as an [EDIT] marker.',
  },
  {
    q: 'Is the sample dataset real?',
    a: 'No. The sample is labeled SAMPLE DATASET. It uses a made-up shop and made-up numbers so you can see the plan before you upload your own export.',
  },
  {
    q: 'Does the monthly done-for-you plan check out here?',
    a: 'No. The monthly plan is confirmed on a call before any invoice. Use the contact form on this page or read the AI Visibility Retainer. Existing prices and checkout on other pages are unchanged.',
  },
];
