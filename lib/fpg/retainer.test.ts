import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';
import { gapLeadHeading, gapLeadSubject } from '@/lib/fpg/gap-lead';
import { fpgLlmsSection } from '@/lib/fpg/llms';
import { fpgMarkdown } from '@/lib/fpg/markdown';
import { fpgPriceRowsData } from '@/lib/fpg/prices';
import {
  RETAINER_FAQS,
  RETAINER_GUARANTEE_BODY,
  RETAINER_GUARANTEE_HEADING,
  RETAINER_INCLUDED,
  RETAINER_INTEREST,
  RETAINER_MINIMUM_LABEL,
  RETAINER_PAGE_DESCRIPTION,
  RETAINER_PAGE_TITLE,
  RETAINER_PATH,
  RETAINER_PRICE,
  RETAINER_PRICE_LABEL,
  RETAINER_REDDIT_BODY,
} from '@/lib/fpg/retainer';
import { FPG_SERVICES, fpgFooterColumns } from '@/lib/fpg/site';
import { SEO_DESCRIPTION_MAX, SEO_TITLE_MAX, pageSeo, renderedTitle } from '@/lib/seo/pages';
import { llmsTxtForHost } from '@/lib/seo/llms-txt';
import { frontPorchGrowthSitemap } from '@/lib/seo/sitemaps';
import { SAAS_MONTHLY_PRICE, SAAS_MONTHLY_PRICE_LABEL } from '@/lib/saas/offer';
import { AEO_PRICES, AEO_PRICE_LABELS } from '@/lib/fpg/aeo-offer';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');

describe('AI visibility retainer offer', () => {
  it('keeps the display price aligned with the existing $2,000/mo AI-search offer', () => {
    assert.equal(RETAINER_PRICE, 2000);
    assert.equal(RETAINER_PRICE_LABEL, '$2,000/mo');
    assert.equal(RETAINER_PRICE, SAAS_MONTHLY_PRICE);
    assert.equal(RETAINER_PRICE_LABEL, SAAS_MONTHLY_PRICE_LABEL);
    assert.equal(RETAINER_MINIMUM_LABEL, '3-month minimum');
    assert.equal(AEO_PRICES.found, 1997);
    assert.equal(AEO_PRICE_LABELS.found, '$1,997');
    assert.equal(AEO_PRICES.sprint, 497);
    assert.equal(AEO_PRICES.recommended, 3497);
  });

  it('keeps the title and description inside the snippet limits', () => {
    const seo = pageSeo(RETAINER_PATH);
    assert.equal(renderedTitle(seo), RETAINER_PAGE_TITLE);
    assert.equal(seo.description, RETAINER_PAGE_DESCRIPTION);
    assert.ok(RETAINER_PAGE_TITLE.length <= SEO_TITLE_MAX, RETAINER_PAGE_TITLE);
    assert.ok(RETAINER_PAGE_DESCRIPTION.length <= SEO_DESCRIPTION_MAX, String(RETAINER_PAGE_DESCRIPTION.length));
    assert.equal(RETAINER_PAGE_TITLE.includes('ChatGPT'), false);
  });

  it('describes the monthly work, the non-binding guarantee, and the Reddit approval rule', () => {
    assert.equal(RETAINER_INCLUDED.length, 4);
    assert.match(RETAINER_INCLUDED.map((item) => item.body).join(' '), /50/);
    assert.match(RETAINER_INCLUDED.map((item) => item.body).join(' '), /ChatGPT and Google AI/);
    assert.match(RETAINER_GUARANTEE_HEADING, /Ask us about the month-one guarantee/);
    assert.match(RETAINER_GUARANTEE_BODY, /subject to agreement/);
    assert.match(RETAINER_REDDIT_BODY, /Nothing is posted without approval/);
    assert.ok(RETAINER_FAQS.length >= 5);
  });
});

describe('AI visibility retainer wiring', () => {
  it('tags the inquiry with ai-visibility-retainer and leaves other subjects alone', () => {
    assert.match(RETAINER_INTEREST, /ai-visibility-retainer/);
    assert.equal(gapLeadSubject(RETAINER_INTEREST), 'AI visibility retainer request');
    assert.equal(gapLeadHeading(RETAINER_INTEREST), 'New AI visibility retainer request');
    assert.equal(gapLeadSubject('AI Visibility Gap Report (/ai-search-visibility)'), 'Gap Report request');
  });

  it('links the offer from services, the footer, sitemap, llms.txt, and markdown without a checkout URL', () => {
    const service = FPG_SERVICES.find((item) => item.href === RETAINER_PATH);
    assert.equal(service?.label, 'AI Visibility Retainer');
    const row = fpgPriceRowsData().find((item) => item.href === RETAINER_PATH);
    assert.equal(row?.price, RETAINER_PRICE_LABEL);
    assert.match(row?.billing ?? '', /confirmed before any invoice/i);
    const paths = frontPorchGrowthSitemap('https://frontporchgrowth.com', new Date('2026-12-23T00:00:00.000Z')).map(
      (item) => new URL(item.url).pathname,
    );
    const footerHrefs = fpgFooterColumns().flatMap((column) => column.links.map((link) => link.href));
    assert.ok(footerHrefs.includes(RETAINER_PATH));
    assert.ok(paths.includes(RETAINER_PATH));
    assert.match(fpgLlmsSection(), new RegExp(RETAINER_PATH));
    assert.match(llmsTxtForHost('frontporchgrowth.com'), new RegExp(RETAINER_PATH));
    const markdown = fpgMarkdown('ai-visibility-retainer') ?? '';
    assert.match(markdown, /\$2,000\/mo/);
    assert.match(markdown, /Ask us about the month-one guarantee/);
    const page = readFileSync(path.join(root, 'app/ai-visibility-retainer/page.tsx'), 'utf8');
    const offer = readFileSync(path.join(root, 'lib/fpg/retainer.ts'), 'utf8');
    assert.match(page, /FAQPage/);
    assert.match(page, /ItemList/);
    assert.match(page, /Service/);
    assert.match(page, /\/ai-search-visibility#gap-report/);
    assert.match(offer, /Ask us about the month-one guarantee/);
    assert.match(offer, /Nothing is posted without approval/);
    assert.equal(page.includes('buy.stripe.com'), false);
    assert.equal(page.includes('stripe.com'), false);
    assert.match(page, /You will not be charged on this page/);
  });

  it('cross-links the retainer from the AEO pages without changing those live prices', () => {
    const hub = readFileSync(path.join(root, 'app/ai-search-visibility/page.tsx'), 'utf8');
    const slug = readFileSync(path.join(root, 'app/ai-search-visibility/[slug]/page.tsx'), 'utf8');
    const saas = readFileSync(path.join(root, 'app/ai-search-for-saas/page.tsx'), 'utf8');
    const cite = readFileSync(path.join(root, 'app/who-does-ai-cite/page.tsx'), 'utf8');
    for (const source of [hub, slug, saas, cite]) {
      assert.match(source, /\/ai-visibility-retainer/);
    }
    assert.match(hub, /\$1,997/);
    assert.match(saas, /\$2,000/);
    assert.match(cite, /does not query ChatGPT, Perplexity, or Google AI/);
  });
});
