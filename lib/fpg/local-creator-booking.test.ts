import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';
import {
  CREATOR_CITY_PAGES,
  CREATOR_FAQS,
  CREATOR_INTEREST,
  CREATOR_MANAGED_PRICE_LABEL,
  CREATOR_PAGE_DESCRIPTION,
  CREATOR_PAGE_TITLE,
  CREATOR_PATH,
  SAMPLE_BUSINESS,
  SAMPLE_CREATORS,
  SAMPLE_CSV,
  draftOffer,
  findCreatorLinks,
  normalizeHandle,
  parseCreatorsCsv,
  parseCreatorInput,
  safeHttpUrl,
  sampleScoredCreators,
  sanitizeWorkspace,
  scoreCreator,
  scoreCreators,
} from './local-creator-booking';
import { FPG_FREE_TOOLS, fpgFooterColumns } from './site';
import { fpgLlmsSection } from './llms';
import { FPG_PAGE_SEO } from './seo';
import { SEO_DESCRIPTION_MAX, SEO_TITLE_MAX } from '@/lib/seo/pages';
import { llmsTxtForHost } from '@/lib/seo/llms-txt';
import { frontPorchGrowthSitemap } from '@/lib/seo/sitemaps';
import { gapLeadHeading, gapLeadSubject } from '@/lib/fpg/gap-lead';
import { fpgMarkdown } from '@/lib/fpg/markdown';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');

describe('local creator booking scoring and drafts', () => {
  it('scores a same-city food creator higher than a mismatched trade channel', () => {
    const food = scoreCreator(SAMPLE_BUSINESS, SAMPLE_CREATORS[0]!);
    const trade = scoreCreator(SAMPLE_BUSINESS, SAMPLE_CREATORS[3]!);
    assert.ok(food.score > trade.score, `${food.score} vs ${trade.score}`);
    assert.equal(food.band, 'Strong fit');
    assert.ok(food.locationPoints >= 40);
    assert.ok(trade.locationPoints === 0);
  });

  it('treats Madison as nearby Huntsville and does not invent engagement', () => {
    const nearby = scoreCreator(SAMPLE_BUSINESS, SAMPLE_CREATORS[1]!);
    assert.equal(nearby.locationPoints, 28);
    const blank = parseCreatorInput({ handle: '@plain.local', platform: 'instagram', city: 'Huntsville', niche: 'food' });
    assert.equal(blank.ok, true);
    if (!blank.ok) return;
    const scored = scoreCreator(SAMPLE_BUSINESS, blank.creator);
    assert.match(scored.reasons.join(' '), /none were invented|not provided/i);
    assert.equal(blank.creator.followers, null);
  });

  it('parses CSV aliases, skips bad rows, and keeps the sample labeled as fictional in drafts', () => {
    const parsed = parseCreatorsCsv(SAMPLE_CSV);
    assert.equal(parsed.ok, true);
    if (!parsed.ok) return;
    assert.equal(parsed.creators.length, 4);
    const bad = parseCreatorsCsv('handle,platform\n,instagram\nok.handle,tiktok');
    assert.equal(bad.ok, true);
    if (!bad.ok) return;
    assert.equal(bad.creators.length, 1);
    assert.equal(bad.skipped, 1);
    const draft = draftOffer(SAMPLE_BUSINESS, SAMPLE_CREATORS[0]!);
    assert.match(draft, /disclose/i);
    assert.match(draft, /#ad/);
    assert.match(draft, /Nothing has been sent or booked/);
    assert.equal(draft.toLowerCase().includes('free meal'), false);
    const ranked = scoreCreators(SAMPLE_BUSINESS, SAMPLE_CREATORS);
    assert.equal(ranked[0]?.handle, 'sample.porch.plates');
    assert.equal(sampleScoredCreators().length, 4);
  });

  it('builds official platform search links and sanitizes stored workspace data', () => {
    const links = findCreatorLinks('Huntsville', 'food', 'restaurant');
    assert.equal(links.length, 3);
    assert.match(links[0]!.href, /^https:\/\/www\.instagram\.com\//);
    assert.match(links[1]!.href, /^https:\/\/www\.tiktok\.com\//);
    assert.match(links[2]!.href, /^https:\/\/www\.youtube\.com\//);
    const clean = sanitizeWorkspace({
      business: SAMPLE_BUSINESS,
      creators: [{ handle: '<script>alert(1)</script>', platform: 'instagram', city: 'Huntsville', niche: 'food' }],
      collabs: [{ handle: 'sample.porch.plates', platform: 'instagram', status: 'posted', postUrl: 'javascript:alert(1)' }],
    });
    assert.equal(clean.creators[0]?.handle.includes('<'), false);
    assert.equal(clean.collabs[0]?.status, 'posted');
    assert.equal(clean.collabs[0]?.postUrl, '');
  });

  it('keeps YouTube channel URLs distinct, infers platform from a pasted URL, and ignores handle case', () => {
    assert.equal(normalizeHandle('https://www.youtube.com/channel/UCabcdefghijklmnopqrstuv'), 'UCabcdefghijklmnopqrstuv');
    assert.equal(normalizeHandle('https://www.youtube.com/c/SampleGulfTable'), 'samplegulftable');
    assert.notEqual(normalizeHandle('https://www.youtube.com/channel/UCabcdefghijklmnopqrstuv'), 'channel');
    const pasted = parseCreatorInput({ handle: 'https://www.tiktok.com/@Demo.Eats', platform: 'instagram' });
    assert.equal(pasted.ok, true);
    if (!pasted.ok) return;
    assert.equal(pasted.creator.platform, 'tiktok');
    assert.equal(pasted.creator.handle, 'demo.eats');
    const named = parseCreatorInput({ handle: 'instant.eats', platform: 'tiktok', city: 'Huntsville', niche: 'food' });
    assert.equal(named.ok, true);
    if (!named.ok) return;
    assert.equal(named.creator.platform, 'tiktok');
    assert.equal(named.creator.handle, 'instant.eats');
    const mixed = parseCreatorInput({ handle: '@LocalEats', platform: 'instagram', city: 'Huntsville', niche: 'food' });
    assert.equal(mixed.ok, true);
    if (!mixed.ok) return;
    assert.equal(mixed.creator.handle, 'localeats');
  });

  it('does not treat weather, barber, or street as food or tree niches, and scores county and city-in-location correctly', () => {
    const weather = parseCreatorInput({ handle: 'wx', platform: 'instagram', city: 'Huntsville', niche: 'weather' });
    const barber = parseCreatorInput({ handle: 'cuts', platform: 'instagram', city: 'Huntsville', niche: 'barber' });
    const street = parseCreatorInput({ handle: 'roads', platform: 'youtube', city: 'Huntsville', niche: 'street food' });
    assert.equal(weather.ok && barber.ok && street.ok, true);
    if (!weather.ok || !barber.ok || !street.ok) return;
    assert.ok(scoreCreator(SAMPLE_BUSINESS, weather.creator).nichePoints < 28);
    assert.ok(scoreCreator(SAMPLE_BUSINESS, barber.creator).nichePoints < 28);
    assert.ok(scoreCreator(SAMPLE_BUSINESS, street.creator).nichePoints >= 28);
    const foodie = parseCreatorInput({ handle: 'plates', platform: 'instagram', city: 'Huntsville', niche: 'foodie tacos cafes bars' });
    const roofing = parseCreatorInput({ handle: 'roofs', platform: 'youtube', city: 'Huntsville', niche: 'roofing' });
    assert.equal(foodie.ok && roofing.ok, true);
    if (!foodie.ok || !roofing.ok) return;
    assert.ok(scoreCreator(SAMPLE_BUSINESS, foodie.creator).nichePoints >= 28);
    assert.ok(scoreCreator({ ...SAMPLE_BUSINESS, kind: 'trade', niche: 'roofing' }, roofing.creator).nichePoints >= 28);
    const tradeBiz = { ...SAMPLE_BUSINESS, kind: 'trade' as const, niche: 'HVAC' };
    assert.ok(scoreCreator(tradeBiz, street.creator).nichePoints < 28);
    const mobile = { ...SAMPLE_BUSINESS, city: 'Mobile', niche: 'seafood' };
    const county = parseCreatorInput({ handle: 'gulf', platform: 'youtube', city: 'Baldwin County', niche: 'seafood vlogs' });
    assert.equal(county.ok, true);
    if (!county.ok) return;
    assert.equal(scoreCreator(mobile, county.creator).locationPoints, 28);
    const greater = parseCreatorInput({ handle: 'hsv', platform: 'instagram', city: 'Greater Huntsville, AL', niche: 'food' });
    assert.equal(greater.ok, true);
    if (!greater.ok) return;
    assert.equal(scoreCreator({ ...SAMPLE_BUSINESS, city: 'Huntsville, AL' }, greater.creator).locationPoints, 32);
  });

  it('encodes YouTube searches, keeps scheme-less post URLs, and reports CSV truncation', () => {
    const links = findCreatorLinks('Huntsville', 'BBQ & wings', 'restaurant');
    assert.match(links[2]!.href, /search_query=Huntsville%20BBQ%20%26%20wings/);
    assert.equal(safeHttpUrl('instagram.com/p/abc'), 'https://instagram.com/p/abc');
    assert.equal(safeHttpUrl('javascript:alert(1)'), '');
    const rows = ['handle,platform,city,niche'];
    for (let i = 0; i < 205; i += 1) rows.push(`creator${i},instagram,Huntsville,food`);
    const parsed = parseCreatorsCsv(rows.join('\n'));
    assert.equal(parsed.ok, true);
    if (!parsed.ok) return;
    assert.equal(parsed.creators.length, 200);
    assert.equal(parsed.truncated, 5);
  });
});

describe('local creator booking page copy and wiring', () => {
  it('keeps titles and descriptions inside snippet limits', () => {
    assert.equal(FPG_PAGE_SEO[CREATOR_PATH].title, CREATOR_PAGE_TITLE);
    assert.equal(FPG_PAGE_SEO[CREATOR_PATH].description, CREATOR_PAGE_DESCRIPTION);
    assert.ok(CREATOR_PAGE_TITLE.length <= SEO_TITLE_MAX, CREATOR_PAGE_TITLE);
    assert.ok(CREATOR_PAGE_DESCRIPTION.length <= SEO_DESCRIPTION_MAX, String(CREATOR_PAGE_DESCRIPTION.length));
    assert.ok(CREATOR_FAQS.length >= 4);
    for (const page of CREATOR_CITY_PAGES) {
      assert.ok(page.title.length <= SEO_TITLE_MAX, page.title);
      assert.ok(page.description.length <= SEO_DESCRIPTION_MAX, `${page.slug} ${page.description.length}`);
    }
  });

  it('links the tool from free tools, the footer, the sitemap, llms.txt, and markdown', () => {
    assert.ok(FPG_FREE_TOOLS.some((item) => item.href === CREATOR_PATH));
    const footer = fpgFooterColumns().flatMap((column) => column.links.map((link) => link.href));
    assert.ok(footer.includes(CREATOR_PATH));
    const paths = frontPorchGrowthSitemap('https://frontporchgrowth.com', new Date('2026-12-30T00:00:00.000Z')).map(
      (item) => new URL(item.url).pathname,
    );
    assert.ok(paths.includes(CREATOR_PATH));
    for (const page of CREATOR_CITY_PAGES) {
      assert.ok(paths.includes(`${CREATOR_PATH}/${page.slug}`), page.slug);
    }
    assert.match(fpgLlmsSection(), new RegExp(CREATOR_PATH));
    assert.match(llmsTxtForHost('frontporchgrowth.com'), new RegExp(CREATOR_PATH));
    assert.match(fpgMarkdown('local-creator-booking') ?? '', /SAMPLE DATASET|fictional/i);
  });

  it('keeps managed collaborations display-only and reuses the working gap-report form', () => {
    const page = readFileSync(path.join(root, 'app/local-creator-booking/page.tsx'), 'utf8');
    const form = readFileSync(path.join(root, 'components/fpg/LocalCreatorInquiryForm.tsx'), 'utf8');
    assert.match(page, /We confirm the price with you before anything is billed/i);
    assert.match(page, /You will not be charged on this page/i);
    assert.equal(page.includes('buy.stripe.com'), false);
    assert.equal(page.includes('stripe.com'), false);
    assert.equal(CREATOR_MANAGED_PRICE_LABEL, '$399/mo');
    assert.match(form, /\/api\/fpg\/gap-report/);
    assert.equal(gapLeadSubject(CREATOR_INTEREST), 'Local creator booking request');
    assert.equal(gapLeadHeading(CREATOR_INTEREST), 'New local creator booking request');
    const trades = readFileSync(path.join(root, 'app/trades/page.tsx'), 'utf8');
    const trade = readFileSync(path.join(root, 'app/trades/[slug]/page.tsx'), 'utf8');
    const ads = readFileSync(path.join(root, 'app/local-ad-campaign-builder/page.tsx'), 'utf8');
    const huntsville = readFileSync(path.join(root, 'app/ai-search-visibility/[slug]/page.tsx'), 'utf8');
    for (const source of [trades, trade, ads, huntsville]) {
      assert.match(source, /local-creator-booking/);
    }
  });
});
