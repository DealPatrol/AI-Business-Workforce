import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { samplePlan } from './gsc-action-plan';
import {
  FIX_DESCRIPTION_MAX,
  FIX_TITLE_MAX,
  addDays,
  asQuestion,
  buildRollingDraft,
  cleanBusiness,
  draftDescription,
  draftText,
  draftTitle,
  fitLength,
  releaseLog,
  releaseLogCsv,
  rollingDraftMarkdown,
  titleCase,
  topicFromPage,
  unfinishedMarkers,
} from './seo-fix-drafts';

const business = { businessName: 'Sample Heating & Air', town: 'cullman', cta: 'Call for a free quote' };

describe('seo fix drafts', () => {
  it('title-cases with acronyms and small words', () => {
    assert.equal(titleCase('hvac repair in cullman'), 'HVAC Repair in Cullman');
    assert.equal(titleCase('why is my ac blowing warm air'), 'Why Is My AC Blowing Warm Air');
  });

  it('reads a topic from a page URL', () => {
    assert.equal(topicFromPage('https://sample-hvac.example/ac-repair'), 'AC Repair');
    assert.equal(topicFromPage('https://sample-hvac.example/'), '');
    assert.equal(topicFromPage('/services/furnace_repair.html'), 'Furnace Repair');
  });

  it('keeps titles and descriptions inside Google limits', () => {
    const long = { ...business, businessName: 'A Very Long Family Owned Heating and Cooling Company of North Alabama' };
    const title = draftTitle('emergency furnace and heat pump repair', long);
    assert.ok(title.length <= FIX_TITLE_MAX, title);
    assert.ok(!/[|\s-]$/.test(title));
    assert.equal(draftTitle('AC Repair', cleanBusiness(business)), 'AC Repair in Cullman | Sample Heating & Air');
    const description = draftDescription('AC Repair', cleanBusiness(business));
    assert.ok(description.length <= FIX_DESCRIPTION_MAX);
    assert.match(description, /Cullman/);
    assert.ok(draftDescription('x'.repeat(200), cleanBusiness(long)).length <= FIX_DESCRIPTION_MAX);
  });

  it('fits text at a word boundary', () => {
    assert.equal(fitLength('one two three four', 9), 'one two');
    assert.equal(fitLength('short', 60), 'short');
  });

  it('turns a query into a question', () => {
    assert.equal(asQuestion('how much does ac repair cost'), 'How much does ac repair cost?');
    assert.equal(asQuestion('is it safe??'), 'Is it safe?');
  });

  it('builds a rolling draft from the sample plan', () => {
    const draft = buildRollingDraft(samplePlan(), business);
    assert.equal(draft.sample, true);
    assert.ok(draft.drafts.some((d) => d.kind === 'title-meta'));
    assert.ok(draft.drafts.some((d) => d.kind === 'answer-section'));
    assert.ok(draft.drafts.some((d) => d.kind === 'faq'));
    for (const d of draft.drafts) {
      if (d.kind === 'title-meta') {
        assert.ok((d.title ?? '').length <= FIX_TITLE_MAX);
        assert.ok((d.description ?? '').length <= FIX_DESCRIPTION_MAX);
      }
    }
    const ids = draft.drafts.map((d) => d.id);
    assert.equal(new Set(ids).size, ids.length);
    assert.ok(draft.faqJsonLd);
    const jsonLd = JSON.parse(draft.faqJsonLd!);
    assert.equal(jsonLd['@type'], 'FAQPage');
  });

  it('marks owner-only facts so nothing is published as a guess', () => {
    const draft = buildRollingDraft(samplePlan(), business);
    const faq = draft.drafts.find((d) => d.kind === 'faq')!;
    assert.ok(unfinishedMarkers(draftText(faq)).length > 0);
    assert.equal(unfinishedMarkers('All filled in.').length, 0);
  });

  it('schedules the measure date 14 days after release', () => {
    assert.equal(addDays('2026-12-31', 14), '2027-01-14');
    const log = releaseLog(buildRollingDraft(samplePlan(), business), '2026-12-31');
    assert.ok(log.length > 0);
    assert.ok(log.every((r) => r.measureOn === '2027-01-14'));
    const csv = releaseLogCsv(log);
    assert.match(csv.split('\n')[0], /^id,target,change,published_on,measure_on/);
  });

  it('writes a Markdown pack with the release log', () => {
    const md = rollingDraftMarkdown(buildRollingDraft(samplePlan(), business), '2026-12-31');
    assert.match(md, /SAMPLE DATASET/);
    assert.match(md, /## Release log/);
    assert.match(md, /2027-01-14/);
    assert.match(md, /FAQPage/);
  });

  it('falls back when the business is blank', () => {
    const b = cleanBusiness({});
    assert.equal(b.businessName, 'Your business');
    assert.equal(b.cta, 'Call for a free quote');
  });
});
