import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { FPG_SERVICES, fpgFooterColumns } from '@/lib/fpg/site';
import { gapLeadSubject } from '@/lib/fpg/gap-lead';
import { fpgLlmsSection } from '@/lib/fpg/llms';
import { llmsTxtForHost } from '@/lib/seo/llms-txt';
import { frontPorchGrowthSitemap } from '@/lib/seo/sitemaps';
import { SEO_DESCRIPTION_MAX, SEO_TITLE_MAX, pageSeo, renderedTitle } from '@/lib/seo/pages';
import {
  SAAS_BOOK_INTEREST,
  SAAS_LEAD_SOURCE,
  SAAS_PAGE_DESCRIPTION,
  SAAS_PAGE_TITLE,
  SAAS_PATH,
  SAAS_SAMPLE_INTEREST,
  SAAS_SERVICE_PRICE_LABEL,
} from '@/lib/saas/offer';
import { acceptSaasSummary, assertSaasUrl, scoreSaasSite, type FetchedText } from '@/lib/saas/score';

const HOME = `<!doctype html><html><head>
<title>Acme Analytics for product teams today</title>
<meta name="description" content="Acme Analytics helps product teams see activation, retention, and the questions buyers ask before they switch.">
<meta property="og:title" content="Acme Analytics">
<meta property="og:description" content="Product analytics for software teams that want a clear homepage.">
<meta property="og:image" content="https://acme.example/og.png">
<link rel="canonical" href="https://acme.example/">
<script type="application/ld+json">
{"@context":"https://schema.org","@graph":[
  {"@type":"Organization","name":"Acme"},
  {"@type":"SoftwareApplication","name":"Acme Analytics","applicationCategory":"BusinessApplication"},
  {"@type":"Product","name":"Acme Analytics"},
  {"@type":"FAQPage","mainEntity":[{"@type":"Question","name":"What is Acme?","acceptedAnswer":{"@type":"Answer","text":"Analytics software."}}]}
]}
</script>
</head><body>
<h1>Acme Analytics</h1>
<a href="/pricing">Pricing</a>
<a href="https://other.example/pricing">Their pricing</a>
<a href="/alternatives">Alternatives to Acme</a>
</body></html>`;

const ROBOTS = 'User-agent: *\nAllow: /\nSitemap: https://acme.example/sitemap.xml\n';
const SITEMAP = '<?xml version="1.0"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>https://acme.example/</loc></url></urlset>';
const LLMS = '# Acme Analytics\n\n> Product analytics.\n\n- Pricing: https://acme.example/pricing\n';

function file(body: string, contentType: string, status = 200): FetchedText {
  return { status, body, contentType };
}

function score(overrides: Partial<Parameters<typeof scoreSaasSite>[0]> = {}) {
  return scoreSaasSite({
    finalUrl: 'https://acme.example/',
    homepageHtml: HOME,
    truncated: false,
    robots: file(ROBOTS, 'text/plain'),
    sitemap: file(SITEMAP, 'application/xml'),
    llms: file(LLMS, 'text/plain'),
    ...overrides,
  });
}

describe('SaaS on-site score', () => {
  it('gives a full score when every on-site signal is present', () => {
    const report = score();
    assert.equal(report.checks.reduce((sum, check) => sum + check.weight, 0), 100);
    assert.equal(report.score, 100);
    assert.equal(report.grade, 'Strong');
    assert.equal(report.fixes.length, 0);
    assert.ok(report.method.some((line) => line.includes('does not query ChatGPT')));
  });

  it('fails robots when GPTBot is blocked and still allows the other crawlers to be named', () => {
    const report = score({
      robots: file('User-agent: *\nAllow: /\n\nUser-agent: GPTBot\nDisallow: /\n', 'text/plain'),
    });
    const robots = report.checks.find((check) => check.id === 'robots');
    assert.equal(robots?.status, 'fail');
    assert.match(robots?.found || '', /GPTBot/);
    assert.equal(report.score, 88);
  });

  it('does not treat an HTML fallback as llms.txt', () => {
    const report = score({ llms: file('<!doctype html><html><title>Not found</title></html>', 'text/html') });
    assert.equal(report.checks.find((check) => check.id === 'llms')?.status, 'fail');
  });

  it('ignores pricing links on a different host', () => {
    const html = HOME.replace('<a href="/pricing">Pricing</a>', '');
    const report = score({ homepageHtml: html });
    assert.equal(report.checks.find((check) => check.id === 'pricing')?.status, 'fail');
  });

  it('counts WebApplication as the software schema check', () => {
    const html = HOME.replace('"@type":"SoftwareApplication"', '"@type":"WebApplication"');
    const report = score({ homepageHtml: html });
    assert.equal(report.checks.find((check) => check.id === 'software')?.status, 'pass');
  });

  it('warns when Open Graph has no image', () => {
    const html = HOME.replace('<meta property="og:image" content="https://acme.example/og.png">', '');
    const report = score({ homepageHtml: html });
    assert.equal(report.checks.find((check) => check.id === 'opengraph')?.status, 'warn');
    assert.equal(report.score, 98);
  });

  it('drops an AI summary that claims an assistant cited the product', () => {
    const safe = 'The homepage is missing llms.txt, a pricing link, and FAQ schema. Those are the first on-site fixes.';
    assert.equal(acceptSaasSummary(safe), safe);
    assert.equal(acceptSaasSummary('ChatGPT cites this product on three prompts.'), null);
    assert.equal(acceptSaasSummary('too short'), null);
  });

  it('blocks private, local, and non-http URLs before a fetch', () => {
    assert.equal(assertSaasUrl('acme.example').protocol, 'https:');
    assert.throws(() => assertSaasUrl('http://127.0.0.1/'), /Private network/);
    assert.throws(() => assertSaasUrl('http://localhost/admin'));
    assert.throws(() => assertSaasUrl('file:///etc/passwd'));
    assert.throws(() => assertSaasUrl('http://169.254.169.254/latest/meta-data'));
  });
});

describe('SaaS offer wiring', () => {
  it('keeps the page title and description inside the snippet limits', () => {
    const seo = pageSeo(SAAS_PATH);
    assert.equal(renderedTitle(seo), SAAS_PAGE_TITLE);
    assert.equal(seo.description, SAAS_PAGE_DESCRIPTION);
    assert.ok(SAAS_PAGE_TITLE.length <= SEO_TITLE_MAX, SAAS_PAGE_TITLE);
    assert.ok(SAAS_PAGE_DESCRIPTION.length <= SEO_DESCRIPTION_MAX, String(SAAS_PAGE_DESCRIPTION.length));
  });

  it('tags both lead paths with saas-ai-visibility and does not change other subjects', () => {
    assert.match(SAAS_SAMPLE_INTEREST, new RegExp(SAAS_LEAD_SOURCE));
    assert.match(SAAS_BOOK_INTEREST, new RegExp(SAAS_LEAD_SOURCE));
    assert.equal(gapLeadSubject(SAAS_SAMPLE_INTEREST), 'SaaS AI visibility request');
    assert.equal(gapLeadSubject(SAAS_BOOK_INTEREST), 'SaaS AI visibility request');
    assert.equal(gapLeadSubject('Are you the answer? free audit (/are-you-the-answer)'), 'Are you the answer? audit request');
    assert.equal(gapLeadSubject('AI Visibility Gap Report (/ai-search-visibility)'), 'Gap Report request');
  });

  it('links the offer from services, the footer, sitemap, and llms.txt without a checkout URL', () => {
    const service = FPG_SERVICES.find((item) => item.href === SAAS_PATH);
    assert.equal(service?.price, SAAS_SERVICE_PRICE_LABEL);
    assert.equal(service?.label, 'AI Search Visibility for Software & SaaS');
    const paths = frontPorchGrowthSitemap('https://frontporchgrowth.com', new Date('2026-12-09T00:00:00.000Z')).map(
      (item) => new URL(item.url).pathname,
    );
    const footerHrefs = fpgFooterColumns().flatMap((column) => column.links.map((link) => link.href));
    assert.ok(footerHrefs.includes(SAAS_PATH));
    assert.ok(paths.includes(SAAS_PATH));
    assert.match(fpgLlmsSection(), new RegExp(SAAS_PATH));
    assert.match(llmsTxtForHost('frontporchgrowth.com'), new RegExp(SAAS_PATH));
    assert.equal(llmsTxtForHost('frontporchgrowth.com').includes('stripe.com'), false);
  });
});
