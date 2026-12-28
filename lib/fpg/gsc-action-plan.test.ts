import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  GSC_PLAN_FAQS,
  GSC_PLAN_PAGE_DESCRIPTION,
  GSC_PLAN_PAGE_TITLE,
  GSC_PLAN_PATH,
  SAMPLE_PAGES_CSV,
  SAMPLE_QUERIES_CSV,
  buildGscActionPlan,
  csvFilesFromZip,
  isQuestionQuery,
  parseCsv,
  parseGscUploads,
  planToCsv,
  planToMarkdown,
  rowsFromCsv,
  samplePlan,
} from './gsc-action-plan';
import { FPG_PAGE_SEO } from './seo';
import { SEO_DESCRIPTION_MAX, SEO_TITLE_MAX } from '@/lib/seo/pages';

function storedZip(files: Array<{ name: string; text: string }>) {
  const encoder = new TextEncoder();
  const chunks: Uint8Array[] = [];
  let offset = 0;
  const centrals: Uint8Array[] = [];
  for (const file of files) {
    const name = encoder.encode(file.name);
    const data = encoder.encode(file.text);
    const local = new Uint8Array(30 + name.length + data.length);
    const view = new DataView(local.buffer);
    view.setUint32(0, 0x04034b50, true);
    view.setUint16(8, 0, true);
    view.setUint32(18, data.length, true);
    view.setUint32(22, data.length, true);
    view.setUint16(26, name.length, true);
    local.set(name, 30);
    local.set(data, 30 + name.length);
    chunks.push(local);

    const central = new Uint8Array(46 + name.length);
    const cview = new DataView(central.buffer);
    cview.setUint32(0, 0x02014b50, true);
    cview.setUint16(10, 0, true);
    cview.setUint32(20, data.length, true);
    cview.setUint32(24, data.length, true);
    cview.setUint16(28, name.length, true);
    cview.setUint32(42, offset, true);
    central.set(name, 46);
    centrals.push(central);
    offset += local.length;
  }
  const centralSize = centrals.reduce((sum, part) => sum + part.length, 0);
  const end = new Uint8Array(22);
  const eview = new DataView(end.buffer);
  eview.setUint32(0, 0x06054b50, true);
  eview.setUint16(8, files.length, true);
  eview.setUint16(10, files.length, true);
  eview.setUint32(12, centralSize, true);
  eview.setUint32(16, offset, true);
  const out = new Uint8Array(offset + centralSize + 22);
  let cursor = 0;
  for (const chunk of [...chunks, ...centrals, end]) {
    out.set(chunk, cursor);
    cursor += chunk.length;
  }
  return out.buffer;
}

describe('Search Console action plan parser', () => {
  it('reads quoted CSV cells and Search Console headers', () => {
    const rows = parseCsv('Top queries,Clicks\n"ac, repair",3\n');
    assert.deepEqual(rows[1], ['ac, repair', '3']);
    const queries = rowsFromCsv(SAMPLE_QUERIES_CSV, 'query');
    const pages = rowsFromCsv(SAMPLE_PAGES_CSV, 'page');
    assert.equal(queries.kind, 'query');
    assert.equal(pages.kind, 'page');
    assert.ok(queries.rows.length >= 6);
    assert.equal(queries.rows[0].key, 'hvac repair cullman');
    assert.ok(queries.rows[0].ctr > 0.01 && queries.rows[0].ctr < 0.03);
  });

  it('reads Queries and Pages CSV files out of a ZIP', async () => {
    const zip = storedZip([
      { name: 'Queries.csv', text: SAMPLE_QUERIES_CSV },
      { name: 'Pages.csv', text: SAMPLE_PAGES_CSV },
    ]);
    const files = await csvFilesFromZip(zip);
    assert.equal(files.length, 2);
    const parsed = await parseGscUploads([{ name: 'Performance.zip', buffer: zip }]);
    assert.ok(parsed.queries.length >= 6);
    assert.ok(parsed.pages.length >= 4);
  });

  it('flags question queries and builds a prioritized monthly plan from the sample', () => {
    assert.equal(isQuestionQuery('how much does ac repair cost'), true);
    assert.equal(isQuestionQuery('hvac repair cullman'), false);
    const plan = samplePlan();
    assert.equal(plan.sample, true);
    assert.ok(plan.strikingDistance.some((row) => row.query === 'hvac repair cullman'));
    assert.ok(plan.lowCtrPages.some((row) => row.page?.includes('/ac-repair')));
    assert.ok(plan.aiQuestions.some((row) => row.query?.startsWith('how much')));
    assert.ok(plan.suggestedContent.length > 0);
    assert.ok(plan.monthly.length > 0);
    assert.match(planToMarkdown(plan), /SAMPLE DATASET/);
    assert.match(planToCsv(plan), /striking-distance/);
    assert.equal(planToMarkdown(plan).includes('googleapis.com'), false);
    const small = buildGscActionPlan({
      queries: rowsFromCsv(
        'Top queries,Clicks,Impressions,CTR,Position\nhow much does ac repair cost,6,410,1.46%,11.2\nhvac repair cullman,18,920,1.96%,8.4\n',
        'query',
      ).rows,
      pages: [],
    });
    assert.ok(small.strikingDistance.some((row) => row.query === 'hvac repair cullman'));
    assert.ok(small.aiQuestions.some((row) => row.query === 'how much does ac repair cost'));
  });

  it('does not treat a real upload as sample data', () => {
    const plan = buildGscActionPlan({
      queries: rowsFromCsv(SAMPLE_QUERIES_CSV, 'query').rows,
      pages: rowsFromCsv(SAMPLE_PAGES_CSV, 'page').rows,
    });
    assert.equal(plan.sample, false);
    assert.equal(planToMarkdown(plan).includes('SAMPLE DATASET'), false);
  });
});

describe('Search Console action plan page copy', () => {
  it('keeps the title and description inside the snippet limits', () => {
    assert.equal(FPG_PAGE_SEO[GSC_PLAN_PATH].title, GSC_PLAN_PAGE_TITLE);
    assert.equal(FPG_PAGE_SEO[GSC_PLAN_PATH].description, GSC_PLAN_PAGE_DESCRIPTION);
    assert.ok(GSC_PLAN_PAGE_TITLE.length <= SEO_TITLE_MAX, GSC_PLAN_PAGE_TITLE);
    assert.ok(GSC_PLAN_PAGE_DESCRIPTION.length <= SEO_DESCRIPTION_MAX, String(GSC_PLAN_PAGE_DESCRIPTION.length));
    assert.ok(GSC_PLAN_FAQS.length >= 4);
  });
});
