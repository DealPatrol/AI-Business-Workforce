import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';
import { DIRECTORIES } from '@/lib/citations/catalog';
import { CITATION_DISCLAIMER, CITATION_INTEREST, CITATION_PAGE_DESCRIPTION, CITATION_PAGE_TITLE, CITATION_PATH } from '@/lib/citations/offer';
import { buildCitationReport, citationLeadNotes } from '@/lib/citations/report';
import { namesMatch } from '@/lib/citations/text';
import { FPG_FREE_TOOLS, fpgFooterColumns } from '@/lib/fpg/site';
import { gapLeadHeading, gapLeadSubject } from '@/lib/fpg/gap-lead';
import { fpgLlmsSection } from '@/lib/fpg/llms';
import { FPG_PAGE_SEO } from '@/lib/fpg/seo';
import { SEO_DESCRIPTION_MAX, SEO_TITLE_MAX } from '@/lib/seo/pages';
import { llmsTxtForHost } from '@/lib/seo/llms-txt';
import { frontPorchGrowthSitemap } from '@/lib/seo/sitemaps';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');

const BBB_YES = `<!doctype html><html><head><title>Search results for Cullman Heating &amp; Air near Cullman, AL | Search | Better Business Bureau</title></head><body>
<script type="application/ld+json">
{"@context":"https://schema.org","@type":"SearchResultsPage","mainEntity":{"@type":"ItemList","itemListElement":[
{"@type":"ListItem","item":{"@type":"LocalBusiness","name":"Cullman Heating & Air","url":"https://www.bbb.org/us/al/cullman/profile/heating-and-air-conditioning/cullman-heating-air-0513-900281954"}},
{"@type":"ListItem","item":{"@type":"LocalBusiness","name":"Dye HVAC","url":"https://www.bbb.org/us/al/cullman/profile/heating-and-air-conditioning/dye-hvac-0513-900084845"}}
]}}
</script>
<a href="mailto:staff.person@bbb.example">staff</a>
</body></html>`;

const BBB_NO = BBB_YES.replace('Cullman Heating & Air', 'Some Other Heating Company');

const BBB_BLOCKED = `<!doctype html><html><head><title>Just a moment...</title></head><body>Enable JavaScript and cookies to continue</body></html>`;

const SITE = `<!doctype html><html><head><title>Cullman Heating &amp; Air</title>
<script type="application/ld+json">{"@context":"https://schema.org","@type":"LocalBusiness","name":"Cullman Heating & Air","sameAs":["https://www.yelp.com/biz/cullman-heating-and-air"]}</script>
</head><body>
<a href="https://www.bbb.org/us/al/cullman/profile/heating-and-air-conditioning/cullman-heating-air-0513-900281954">BBB</a>
<a href="mailto:owner.personal@gmail.com">Email the owner</a>
<a href="https://www.facebook.com/sharer.php?u=https://example.com">share</a>
<p>Call Jane at jane.tech@gmail.com</p>
</body></html>`;

const CHAMBER = `<!doctype html><html><head><title>Cullman Chamber</title></head><body>
<p>The Cullman Chamber of Commerce helps local members.</p>
<a href="https://www.cullmanchamber.org/contact-us/">Contact Us</a>
<a href="mailto:director.personal@chamber.example">director</a>
</body></html>`;

const query = {
  business: 'Cullman Heating & Air',
  trade: 'HVAC',
  town: 'Cullman, AL',
  website: 'https://www.cullmanheatingandair.com/',
  contactName: 'Alex',
  now: new Date('2026-12-10T12:00:00.000Z'),
};

describe('citation name matching', () => {
  it('matches the same shop and ignores a different shop that shares a trade word', () => {
    assert.equal(namesMatch('Cullman Heating & Air', 'Cullman Heating and Air LLC'), true);
    assert.equal(namesMatch('High Caliber Mechanical LLC', 'Cullman Heating & Air'), false);
    assert.equal(namesMatch('Dye HVAC', 'Dye HVAC'), true);
    assert.equal(namesMatch('Heating', 'Cullman Heating & Air'), false);
  });
});

describe('citation report honesty', () => {
  it('marks BBB yes only when the readable search page names the business', () => {
    const report = buildCitationReport({
      ...query,
      websiteFetch: 'checked',
      homepageHtml: SITE,
      bbbHtml: BBB_YES,
      chamberHtml: CHAMBER,
      chamberFinalUrl: 'https://www.cullmanchamber.org/',
    });
    const bbb = report.rows.find((item) => item.id === 'bbb');
    assert.equal(bbb?.status, 'yes');
    assert.equal(bbb?.evidence, 'checked');
    assert.match(bbb?.sourceUrl || '', /bbb\.org\/us\/al\/cullman\/profile/);
    assert.equal(bbb?.draft, null);
    assert.match(bbb?.note || '', /also links/);
    assert.equal(report.bbbFetch, 'checked');
    assert.equal(report.disclaimer, CITATION_DISCLAIMER);
  });

  it('marks BBB no when the readable page lists other businesses and not this one', () => {
    const report = buildCitationReport({
      ...query,
      business: 'Porchlight Heating and Air',
      website: null,
      websiteFetch: 'skipped',
      homepageHtml: null,
      bbbHtml: BBB_NO,
      chamberHtml: null,
    });
    const bbb = report.rows.find((item) => item.id === 'bbb');
    assert.equal(bbb?.status, 'no');
    assert.equal(bbb?.evidence, 'checked');
    assert.match(bbb?.draft || '', /Porchlight Heating and Air/);
    assert.match(bbb?.draft || '', /has not been sent/);
    assert.match(bbb?.draft || '', /did not show/);
    assert.equal((bbb?.draft || '').includes('gmail.com'), false);
  });

  it('does not turn a blocked directory into a no, and does not scrape emails', () => {
    const report = buildCitationReport({
      ...query,
      websiteFetch: 'checked',
      homepageHtml: SITE,
      bbbHtml: BBB_BLOCKED,
      chamberHtml: CHAMBER,
      chamberFinalUrl: 'https://www.cullmanchamber.org/',
    });
    const yelp = report.rows.find((item) => item.id === 'yelp');
    assert.equal(yelp?.status, 'unknown');
    assert.equal(yelp?.evidence, 'checked');
    assert.match(yelp?.sourceUrl || '', /yelp\.com\/biz\//);
    assert.match(yelp?.note || '', /not a yes or no/i);
    const angi = report.rows.find((item) => item.id === 'angi');
    assert.equal(angi?.status, 'unknown');
    assert.equal(angi?.evidence, 'suggested');
    const facebook = report.rows.find((item) => item.id === 'facebook');
    assert.equal(facebook?.evidence, 'suggested');
    assert.equal(facebook?.sourceUrl.includes('sharer'), false);
    const dumped = JSON.stringify(report);
    assert.equal(dumped.includes('mailto:'), false);
    assert.equal(dumped.includes('gmail.com'), false);
    assert.equal(dumped.includes('@'), false);
    const required = ['google-business-profile', 'yelp', 'bbb', 'angi', 'homeadvisor', 'thumbtack', 'nextdoor', 'facebook'];
    for (const id of required) assert.ok(report.rows.some((item) => item.id === id), id);
    assert.equal(DIRECTORIES.map((item) => item.id).join(), required.join());
  });

  it('reads a known chamber homepage and leaves membership unknown when the name is not on it', () => {
    const report = buildCitationReport({
      ...query,
      websiteFetch: 'skipped',
      homepageHtml: null,
      bbbHtml: null,
      chamberHtml: CHAMBER,
      chamberFinalUrl: 'https://www.cullmanchamber.org/',
    });
    const chamber = report.rows.find((item) => item.id === 'cullman-chamber');
    assert.equal(chamber?.evidence, 'checked');
    assert.equal(chamber?.status, 'unknown');
    assert.equal(chamber?.contactUrl, 'https://www.cullmanchamber.org/contact-us/');
    assert.match(chamber?.note || '', /member directory/i);
    assert.match(chamber?.draft || '', /If Cullman Heating & Air is not already listed/);
  });

  it('suggests a search link for a town without a verified chamber site', () => {
    const report = buildCitationReport({
      ...query,
      town: 'Huntsville, AL',
      websiteFetch: 'skipped',
      homepageHtml: null,
      bbbHtml: null,
      chamberHtml: null,
    });
    const chamber = report.rows.find((item) => item.kind === 'chamber');
    assert.equal(chamber?.evidence, 'suggested');
    assert.match(chamber?.sourceUrl || '', /google\.com\/search/);
    assert.match(chamber?.note || '', /do not guess/i);
    assert.equal(report.chamberFetch, 'not-applicable');
    const news = report.rows.find((item) => item.id === 'local-news');
    assert.equal(news?.evidence, 'suggested');
    assert.match(news?.note || '', /did not open news/i);
    assert.ok(report.rows.some((item) => item.id === 'acca' && item.evidence === 'suggested'));
  });

  it('tags the lead the same way the gap-report mailer reads it', () => {
    const report = buildCitationReport({
      ...query,
      websiteFetch: 'skipped',
      homepageHtml: null,
      bbbHtml: BBB_NO,
      chamberHtml: null,
    });
    const notes = citationLeadNotes(report);
    assert.match(notes, /citation-prospecting/);
    assert.equal(gapLeadSubject(CITATION_INTEREST), 'Citation prospecting request');
    assert.equal(gapLeadHeading(CITATION_INTEREST), 'New citation prospecting request');
    assert.equal(gapLeadSubject('Are you the answer? free audit'), 'Are you the answer? audit request');
    assert.equal(gapLeadSubject('AI Visibility Gap Report'), 'Gap Report request');
    assert.ok(notes.length <= 2000);
  });
});

describe('citation page wiring', () => {
  it('keeps the title and description inside the snippet limits', () => {
    assert.equal(FPG_PAGE_SEO[CITATION_PATH].title, CITATION_PAGE_TITLE);
    assert.equal(FPG_PAGE_SEO[CITATION_PATH].description, CITATION_PAGE_DESCRIPTION);
    assert.ok(CITATION_PAGE_TITLE.length <= SEO_TITLE_MAX, String(CITATION_PAGE_TITLE.length));
    assert.ok(CITATION_PAGE_DESCRIPTION.length <= SEO_DESCRIPTION_MAX, String(CITATION_PAGE_DESCRIPTION.length));
  });

  it('links the tool from the homepage tools, the footer, the sitemap, and llms.txt', () => {
    assert.ok(FPG_FREE_TOOLS.some((item) => item.href === CITATION_PATH));
    const footer = fpgFooterColumns().flatMap((column) => column.links.map((link) => link.href));
    assert.ok(footer.includes(CITATION_PATH));
    const paths = frontPorchGrowthSitemap('https://frontporchgrowth.com', new Date('2026-12-10T00:00:00.000Z')).map(
      (item) => new URL(item.url).pathname,
    );
    assert.ok(paths.includes(CITATION_PATH));
    assert.match(fpgLlmsSection(), new RegExp(CITATION_PATH));
    assert.match(llmsTxtForHost('frontporchgrowth.com'), new RegExp(CITATION_PATH));
    const page = readFileSync(path.join(root, 'app/who-does-ai-cite/page.tsx'), 'utf8');
    const home = readFileSync(path.join(root, 'app/page.tsx'), 'utf8');
    assert.match(page, /does not query ChatGPT, Perplexity, or Google AI/);
    assert.match(home, /who-does-ai-cite/);
    assert.equal(page.includes('buy.stripe.com'), false);
    assert.equal(page.includes('stripe.com'), false);
    assert.match(page, /not charged until we confirm it with you/i);
  });
});
