import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';
import { gapLeadHeading, gapLeadSubject } from './gap-lead';
import {
  GBP_MANAGER_FAQS,
  GBP_MANAGER_INTEREST,
  GBP_MANAGER_PAGE_DESCRIPTION,
  GBP_MANAGER_PAGE_TITLE,
  GBP_MANAGER_PATH,
  GBP_MANAGER_PRICE_LABEL,
  GBP_POST_MAX,
  SAMPLE_GBP_BUSINESS,
  SAMPLE_GBP_RANKINGS,
  SAMPLE_GBP_REVIEWS,
  buildMonthlyReport,
  draftReviewReplies,
  draftWeeklyPosts,
  emptyWorkspace,
  generateDrafts,
  parseReviews,
  sampleWorkspace,
  sanitizeWorkspace,
  workspaceToMarkdown,
} from './gbp-manager';
import { fpgMarkdown } from './markdown';
import { FPG_PAGE_SEO } from './seo';
import { FPG_FREE_TOOLS, fpgFooterColumns } from './site';
import { fpgLlmsSection } from './llms';
import { SEO_DESCRIPTION_MAX, SEO_TITLE_MAX } from '@/lib/seo/pages';
import { llmsTxtForHost } from '@/lib/seo/llms-txt';
import { frontPorchGrowthSitemap } from '@/lib/seo/sitemaps';
import { GBP_CARE } from '@/lib/ava/gbp-packages';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');

describe('google business profile manager drafts', () => {
  it('writes four weekly posts from typed facts and does not invent an offer', () => {
    const posts = draftWeeklyPosts({ ...SAMPLE_GBP_BUSINESS, offer: '' });
    assert.equal(posts.length, 4);
    for (const post of posts) {
      assert.ok(post.text.includes('Porchlight Heating & Air'));
      assert.ok(post.text.includes('Cullman'));
      assert.ok(post.text.length <= GBP_POST_MAX);
      assert.equal(post.approved, false);
      assert.equal(/discount|% off|guarantee/i.test(post.text), false);
      assert.equal(/typed on this page|is booking|for homes/i.test(post.text), false);
    }
  });

  it('includes an offer only when the owner typed one', () => {
    const posts = draftWeeklyPosts({ ...SAMPLE_GBP_BUSINESS, offer: 'Free Saturday diagnostic' });
    assert.ok(posts.some((post) => post.text.includes('Free Saturday diagnostic')));
  });

  it('parses pasted reviews and drafts replies without posting', () => {
    const reviews = parseReviews(SAMPLE_GBP_REVIEWS);
    assert.equal(reviews.length, 2);
    assert.equal(reviews[0]?.rating, 5);
    assert.equal(reviews[1]?.rating, 2);
    const replies = draftReviewReplies(SAMPLE_GBP_BUSINESS, SAMPLE_GBP_REVIEWS);
    assert.equal(replies.length, 2);
    assert.match(replies[0]?.text ?? '', /thank you/i);
    assert.match(replies[1]?.text ?? '', /sorry/i);
    assert.equal(replies.some((reply) => /we posted|published/i.test(reply.text)), false);
    const unlabeled = parseReviews('They mentioned another shop with 5 stars, then fixed our leak.');
    assert.equal(unlabeled[0]?.rating, null);
    const namedFirst = parseReviews('Riley P. — 5 stars\nFixed the leak the same day.');
    assert.equal(namedFirst[0]?.rating, 5);
    assert.equal(namedFirst[0]?.reviewer, 'Riley P.');
    const ratingSecond = parseReviews('Morgan T.\n2 stars\nThey arrived late and did not call.');
    assert.equal(ratingSecond[0]?.rating, 2);
    assert.equal(ratingSecond[0]?.reviewer, 'Morgan T.');
  });

  it('does not invent rankings, citations, or profile numbers', () => {
    const workspace = generateDrafts({
      ...emptyWorkspace(),
      business: SAMPLE_GBP_BUSINESS,
      reviewsText: SAMPLE_GBP_REVIEWS,
    });
    const report = buildMonthlyReport(workspace);
    assert.match(report, /No ranking rows were entered/);
    assert.match(report, /does not invent a Google rank/);
    assert.match(report, /No directory listing rows were entered/);
    assert.match(report, /does not invent citations/);
    assert.match(report, /Calls: not entered/);
    assert.equal(/position 1|#1|ranked first/i.test(report), false);
  });

  it('drops sample ranks when the visitor drafts their own month', () => {
    const next = generateDrafts({
      ...sampleWorkspace(),
      business: { ...SAMPLE_GBP_BUSINESS, name: 'Ridge Line Plumbing', trade: 'Plumbing', city: 'Huntsville' },
    });
    assert.equal(next.sample, false);
    assert.equal(next.rankings.length, 0);
    assert.equal(next.listings.length, 0);
    assert.match(buildMonthlyReport(next), /No ranking rows were entered/);
    const edited = generateDrafts({
      ...sampleWorkspace(),
      rankings: [{ ...SAMPLE_GBP_RANKINGS[0]!, query: 'drain cleaning', town: 'Huntsville', position: '6', notes: 'checked myself' }],
    });
    assert.equal(edited.rankings[0]?.position, '6');
    assert.match(buildMonthlyReport(edited), /drain cleaning in Huntsville: entered rank: 6/);
  });

  it('restates only the ranking and listing rows the visitor typed', () => {
    const sample = sampleWorkspace();
    const report = buildMonthlyReport(sample);
    assert.match(report, /SAMPLE DATASET/);
    assert.match(report, /SAMPLE 8/);
    assert.match(report, /Yelp: not-checked/);
    assert.match(workspaceToMarkdown(sample), /SAMPLE DATASET/);
  });

  it('sanitizes stored browser data and drops junk', () => {
    const cleaned = sanitizeWorkspace({
      sample: true,
      business: { name: '  Shop  ', trade: 'HVAC', city: 'Cullman' },
      reviewsText: SAMPLE_GBP_REVIEWS,
      rankings: [{ query: 'AC repair', town: 'Cullman', position: '8', notes: '' }, 'nope'],
      listings: [{ directory: 'Yelp', status: 'listed', notes: '' }],
      posts: [{ id: 'post-1', label: 'Week 1', text: 'Hello', approved: true }],
      replies: [{ text: '' }],
    });
    assert.equal(cleaned.business.name, 'Shop');
    assert.equal(cleaned.rankings.length, 1);
    assert.equal(cleaned.posts[0]?.approved, true);
    assert.equal(cleaned.replies.length, 0);
  });
});

describe('google business profile manager page copy and wiring', () => {
  it('keeps the title and description inside the snippet limits', () => {
    assert.equal(FPG_PAGE_SEO[GBP_MANAGER_PATH].title, GBP_MANAGER_PAGE_TITLE);
    assert.equal(FPG_PAGE_SEO[GBP_MANAGER_PATH].description, GBP_MANAGER_PAGE_DESCRIPTION);
    assert.ok(GBP_MANAGER_PAGE_TITLE.length <= SEO_TITLE_MAX, GBP_MANAGER_PAGE_TITLE);
    assert.ok(GBP_MANAGER_PAGE_DESCRIPTION.length <= SEO_DESCRIPTION_MAX, String(GBP_MANAGER_PAGE_DESCRIPTION.length));
    assert.ok(GBP_MANAGER_FAQS.length >= 4);
  });

  it('links the tool from free tools, the footer, the sitemap, llms.txt, and markdown', () => {
    assert.ok(FPG_FREE_TOOLS.some((item) => item.href === GBP_MANAGER_PATH));
    const footer = fpgFooterColumns().flatMap((column) => column.links.map((link) => link.href));
    assert.ok(footer.includes(GBP_MANAGER_PATH));
    const paths = frontPorchGrowthSitemap('https://frontporchgrowth.com', new Date('2026-12-31T00:00:00.000Z')).map(
      (item) => new URL(item.url).pathname,
    );
    assert.ok(paths.includes(GBP_MANAGER_PATH));
    assert.match(fpgLlmsSection(), new RegExp(GBP_MANAGER_PATH));
    assert.match(llmsTxtForHost('frontporchgrowth.com'), new RegExp(GBP_MANAGER_PATH));
    assert.match(fpgMarkdown('google-business-profile-manager') ?? '', /SAMPLE DEMO|made-up/i);
  });

  it('keeps the starter display-only, reuses the gap-report form, and leaves existing GBP prices alone', () => {
    const page = readFileSync(path.join(root, 'app/google-business-profile-manager/page.tsx'), 'utf8');
    const form = readFileSync(path.join(root, 'components/fpg/GbpManagerInquiryForm.tsx'), 'utf8');
    assert.match(page, /We confirm the price with you before anything is billed/i);
    assert.match(page, /You will not be charged on this page/i);
    assert.match(page, /You approve each item/);
    assert.equal(page.includes('buy.stripe.com'), false);
    assert.equal(page.includes('stripe.com'), false);
    assert.equal(GBP_MANAGER_PRICE_LABEL, '$99/mo');
    assert.equal(GBP_CARE.care.monthlyCents, 9900);
    assert.equal(GBP_CARE.carePlus.monthlyCents, 17900);
    assert.match(form, /\/api\/fpg\/gap-report/);
    assert.equal(gapLeadSubject(GBP_MANAGER_INTEREST), 'Google Business Profile starter request');
    assert.equal(gapLeadHeading(GBP_MANAGER_INTEREST), 'New Google Business Profile starter request');
    const profile = readFileSync(path.join(root, 'app/google-profile/page.tsx'), 'utf8');
    const management = readFileSync(path.join(root, 'app/google-profile/management/page.tsx'), 'utf8');
    const reputation = readFileSync(path.join(root, 'app/reputation/page.tsx'), 'utf8');
    const trades = readFileSync(path.join(root, 'app/trades/page.tsx'), 'utf8');
    const trade = readFileSync(path.join(root, 'app/trades/[slug]/page.tsx'), 'utf8');
    const agents = readFileSync(path.join(root, 'app/agents/page.tsx'), 'utf8');
    const review = readFileSync(path.join(root, 'app/agents/[slug]/page.tsx'), 'utf8');
    const ads = readFileSync(path.join(root, 'app/local-ad-campaign-builder/page.tsx'), 'utf8');
    const city = readFileSync(path.join(root, 'app/ai-search-visibility/[slug]/page.tsx'), 'utf8');
    for (const source of [profile, management, reputation, trades, trade, agents, review, ads, city]) {
      assert.match(source, /google-business-profile-manager/);
    }
  });
});
