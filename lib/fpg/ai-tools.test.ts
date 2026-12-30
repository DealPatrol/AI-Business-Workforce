import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';
import {
  AI_TOOL_CATEGORIES,
  AI_TOOL_LISTINGS,
  AI_TOOLS_FEATURED_PRICE_LABEL,
  AI_TOOLS_PAGE_DESCRIPTION,
  AI_TOOLS_PAGE_TITLE,
  AI_TOOLS_PATH,
  AI_TOOLS_SPONSOR_PRICE_LABEL,
  AI_TOOLS_SUBMIT_INTEREST,
  featuredAiToolListings,
} from '@/lib/fpg/ai-tools';
import { aiToolSubmissionLead, aiToolSubmissionRow, parseAiToolSubmission } from '@/lib/fpg/ai-tools-submit';
import { FPG_FREE_TOOLS, fpgFooterColumns } from '@/lib/fpg/site';
import { gapLeadHeading, gapLeadSubject } from '@/lib/fpg/gap-lead';
import { fpgLlmsSection } from '@/lib/fpg/llms';
import { FPG_PAGE_SEO } from '@/lib/fpg/seo';
import { SEO_DESCRIPTION_MAX, SEO_TITLE_MAX } from '@/lib/seo/pages';
import { llmsTxtForHost } from '@/lib/seo/llms-txt';
import { frontPorchGrowthSitemap } from '@/lib/seo/sitemaps';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');

describe('AI tools directory catalog', () => {
  it('covers every requested category with real outbound or on-site links', () => {
    assert.deepEqual(
      AI_TOOL_CATEGORIES.map((category) => category.id),
      ['receptionist', 'reviews', 'booking', 'invoicing', 'social', 'ai-search', 'crm'],
    );
    for (const name of ['Google Business Profile', 'Jobber', 'Housecall Pro', 'Calendly', 'Square', 'Invoice Jot', 'AllInOneBio']) {
      assert.ok(
        AI_TOOL_LISTINGS.some((listing) => listing.name === name),
        name,
      );
    }
    assert.ok(AI_TOOL_LISTINGS.some((listing) => listing.own));
    for (const listing of AI_TOOL_LISTINGS) {
      assert.ok(listing.description.length > 20, listing.slug);
      assert.ok(listing.href.startsWith('http') || listing.href.startsWith('/'), listing.slug);
      assert.ok(listing.pricing === 'see site' || listing.own, `${listing.slug} should not invent a third-party price`);
    }
    assert.equal(featuredAiToolListings().length >= 1, true);
  });

  it('keeps the title and description inside the snippet limits', () => {
    assert.equal(FPG_PAGE_SEO[AI_TOOLS_PATH].title, AI_TOOLS_PAGE_TITLE);
    assert.equal(FPG_PAGE_SEO[AI_TOOLS_PATH].description, AI_TOOLS_PAGE_DESCRIPTION);
    assert.ok(AI_TOOLS_PAGE_TITLE.length <= SEO_TITLE_MAX, String(AI_TOOLS_PAGE_TITLE.length));
    assert.ok(AI_TOOLS_PAGE_DESCRIPTION.length <= SEO_DESCRIPTION_MAX, String(AI_TOOLS_PAGE_DESCRIPTION.length));
  });
});

describe('AI tools directory submissions', () => {
  it('accepts a complete submission and holds it for review', () => {
    const parsed = parseAiToolSubmission({
      name: 'Example Tool',
      url: 'https://example.com/tool',
      category: 'crm',
      description: 'A sample tool.',
      contact: 'Pat',
      email: 'Pat@Example.com',
      notes: '',
    });
    assert.equal(parsed.ok, true);
    if (!parsed.ok) return;
    const row = aiToolSubmissionRow(parsed.value);
    assert.equal(row.status, 'pending_review');
    assert.equal(row.email, 'pat@example.com');
    const lead = aiToolSubmissionLead(parsed.value);
    assert.equal(lead.interest, AI_TOOLS_SUBMIT_INTEREST);
    assert.match(lead.notes, /Do not publish until approved/);
  });

  it('rejects a missing URL and treats the honeypot as a drop', () => {
    const missing = parseAiToolSubmission({
      name: 'Example Tool',
      url: 'not-a-url',
      category: 'crm',
      contact: 'Pat',
      email: 'pat@example.com',
    });
    assert.equal(missing.ok, false);
    const honey = parseAiToolSubmission({
      name: 'Example Tool',
      url: 'https://example.com',
      category: 'crm',
      contact: 'Pat',
      email: 'pat@example.com',
      company_site: 'https://spam.example',
    });
    assert.equal(honey.ok, false);
    if (!honey.ok) assert.equal(honey.error, 'honeypot');
  });
});

describe('AI tools directory wiring', () => {
  it('links the directory from free tools, the footer, the sitemap, and llms.txt', () => {
    assert.ok(FPG_FREE_TOOLS.some((item) => item.href === AI_TOOLS_PATH));
    const footer = fpgFooterColumns().flatMap((column) => column.links.map((link) => link.href));
    assert.ok(footer.includes(AI_TOOLS_PATH));
    const paths = frontPorchGrowthSitemap('https://frontporchgrowth.com', new Date('2026-12-22T00:00:00.000Z')).map(
      (item) => new URL(item.url).pathname,
    );
    assert.ok(paths.includes(AI_TOOLS_PATH));
    assert.match(fpgLlmsSection(), new RegExp(AI_TOOLS_PATH));
    assert.match(llmsTxtForHost('frontporchgrowth.com'), new RegExp(AI_TOOLS_PATH));
  });

  it('keeps featured and sponsor prices display-only, with no checkout on the page', () => {
    const page = readFileSync(path.join(root, 'app/ai-tools-for-local-businesses/page.tsx'), 'utf8');
    assert.match(page, /ItemList/);
    assert.match(page, /\/ai-search-visibility/);
    assert.match(page, /\/who-does-ai-cite/);
    assert.match(page, /\/ai-search-for-saas/);
    assert.equal(page.includes('buy.stripe.com'), false);
    assert.equal(page.includes('stripe.com'), false);
    assert.match(page, /You will not be charged on this page/);
    assert.equal(AI_TOOLS_FEATURED_PRICE_LABEL, '$4.99');
    assert.equal(AI_TOOLS_SPONSOR_PRICE_LABEL, '$10/week');
    const submitRoute = readFileSync(path.join(root, 'app/api/fpg/ai-tools-submit/route.ts'), 'utf8');
    const submitLib = readFileSync(path.join(root, 'lib/fpg/ai-tools-submit.ts'), 'utf8');
    assert.match(submitLib, /pending_review/);
    assert.match(submitRoute, /published: false/);
    assert.match(submitRoute, /ai_tool_submissions/);
    assert.equal(gapLeadSubject(AI_TOOLS_SUBMIT_INTEREST), 'AI tools directory submission');
    assert.equal(gapLeadHeading(AI_TOOLS_SUBMIT_INTEREST), 'New AI tools directory submission');
  });

  it('cross-links the AEO pages and leaves the existing citation and SaaS pages in place', () => {
    const aeo = readFileSync(path.join(root, 'app/ai-search-visibility/[slug]/page.tsx'), 'utf8');
    const hub = readFileSync(path.join(root, 'app/ai-search-visibility/page.tsx'), 'utf8');
    const cite = readFileSync(path.join(root, 'app/who-does-ai-cite/page.tsx'), 'utf8');
    const saas = readFileSync(path.join(root, 'app/ai-search-for-saas/page.tsx'), 'utf8');
    for (const source of [aeo, hub, cite, saas]) {
      assert.match(source, /ai-tools-for-local-businesses/);
    }
    assert.match(cite, /does not query ChatGPT, Perplexity, or Google AI/);
    assert.match(saas, /You will not be charged on this page/);
  });
});
