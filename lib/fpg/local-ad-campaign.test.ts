import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';
import {
  GOOGLE_DESCRIPTION_MAX,
  GOOGLE_HEADLINE_MAX,
  GOOGLE_PATH_MAX,
  LOCAL_AD_CONTACT_PATH,
  LOCAL_AD_FAQS,
  LOCAL_AD_MANAGED_PRICE_LABEL,
  LOCAL_AD_PAGE_DESCRIPTION,
  LOCAL_AD_PAGE_TITLE,
  LOCAL_AD_PATH,
  META_HEADLINE_MAX,
  META_LINK_DESCRIPTION_MAX,
  META_PRIMARY_MAX,
  SAMPLE_LOCAL_AD_INPUT,
  buildLocalAdCampaign,
  campaignToMarkdown,
  fitChars,
  parseLocalAdInput,
  sampleLocalAdCampaign,
} from './local-ad-campaign';
import { FPG_FREE_TOOLS, fpgFooterColumns } from './site';
import { fpgLlmsSection } from './llms';
import { FPG_PAGE_SEO } from './seo';
import { SEO_DESCRIPTION_MAX, SEO_TITLE_MAX } from '@/lib/seo/pages';
import { llmsTxtForHost } from '@/lib/seo/llms-txt';
import { frontPorchGrowthSitemap } from '@/lib/seo/sitemaps';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');

function assertFits(lines: Array<{ text: string; chars: number; max: number }>, max: number) {
  for (const line of lines) {
    assert.ok(line.text.length <= max, `${line.text} is ${line.text.length}`);
    assert.equal(line.chars, line.text.length);
    assert.equal(line.max, max);
  }
}

describe('local ad campaign builder', () => {
  it('builds a complete campaign that respects character limits', () => {
    const campaign = buildLocalAdCampaign(SAMPLE_LOCAL_AD_INPUT, false);
    assert.equal('error' in campaign, false);
    if ('error' in campaign) return;
    assert.ok(campaign.google.headlines.length >= 5);
    assert.ok(campaign.google.descriptions.length >= 3);
    assertFits(campaign.google.headlines, GOOGLE_HEADLINE_MAX);
    assertFits(campaign.google.descriptions, GOOGLE_DESCRIPTION_MAX);
    assert.ok(campaign.google.path1.chars <= GOOGLE_PATH_MAX);
    assert.ok(campaign.google.path2.chars <= GOOGLE_PATH_MAX);
    assertFits(campaign.meta.primaryTexts, META_PRIMARY_MAX);
    assertFits(campaign.meta.headlines, META_HEADLINE_MAX);
    assertFits(campaign.meta.descriptions, META_LINK_DESCRIPTION_MAX);
    assert.ok(campaign.keywords.some((word) => word.includes('ac repair') && word.includes('cullman')));
    assert.ok(campaign.negativeKeywords.includes('jobs'));
    assert.ok(campaign.abPlan.length >= 4);
    const markdown = campaignToMarkdown(campaign);
    assert.match(markdown, /Google search ads/);
    assert.match(markdown, /Facebook \/ Instagram ads/);
    assert.equal(markdown.includes('SAMPLE DATASET'), false);
  });

  it('does not invent discounts, reviews, or guarantees when the offer is blank', () => {
    const campaign = buildLocalAdCampaign(
      {
        businessName: 'Ridge Line Plumbing',
        city: 'Huntsville',
        service: 'drain cleaning',
        offer: '',
        audience: '',
      },
      false,
    );
    assert.equal('error' in campaign, false);
    if ('error' in campaign) return;
    const adCopy = [
      ...campaign.google.headlines.map((line) => line.text),
      ...campaign.google.descriptions.map((line) => line.text),
      ...campaign.meta.primaryTexts.map((line) => line.text),
      ...campaign.meta.headlines.map((line) => line.text),
      ...campaign.meta.descriptions.map((line) => line.text),
    ]
      .join('\n')
      .toLowerCase();
    for (const banned of ['% off', 'guarantee', 'testimonial', '5-star', 'five-star', 'licensed and insured', 'best in']) {
      assert.equal(adCopy.includes(banned), false, banned);
    }
    const blob = campaignToMarkdown(campaign).toLowerCase();
    assert.match(blob, /ridge line plumbing/);
    assert.match(blob, /huntsville/);
    assert.match(blob, /\(none typed\)/);
  });

  it('keeps a user-supplied offer and labels the sample dataset', () => {
    const withOffer = buildLocalAdCampaign({ ...SAMPLE_LOCAL_AD_INPUT, offer: 'Same-week AC repair visits' }, false);
    assert.equal('error' in withOffer, false);
    if ('error' in withOffer) return;
    assert.match(campaignToMarkdown(withOffer), /Same-week AC repair visits/);
    const sample = sampleLocalAdCampaign();
    assert.equal(sample.sample, true);
    assert.match(campaignToMarkdown(sample), /SAMPLE DATASET/);
  });

  it('rejects missing required facts and clips long lines on a word boundary', () => {
    assert.equal(parseLocalAdInput({ businessName: '', city: 'Cullman', service: 'AC repair' }).ok, false);
    assert.equal(fitChars('Same-week AC repair visits for Cullman homes', 30).length <= 30, true);
    const sample = sampleLocalAdCampaign();
    assert.equal(sample.google.descriptions.some((line) => line.text.includes('Homeowners with a warm upstairs')), true);
    const sameOffer = buildLocalAdCampaign({
      businessName: 'Porchlight Heating & Air',
      city: 'Cullman',
      service: 'AC repair',
      offer: 'ac repair in cullman',
      audience: '',
    });
    assert.equal('error' in sameOffer, false);
    if ('error' in sameOffer) return;
    assert.equal(sameOffer.abPlan.join('\n').includes('longer than 30 characters'), false);
    assert.equal(sample.google.headlines.some((line) => line.text === 'Homeowners with a warm'), false);
    assert.equal(sample.google.headlines.some((line) => line.text.includes('Porchlight Heating &') && !line.text.includes('Air')), false);
    const blank = buildLocalAdCampaign({
      businessName: 'Ridge Line Plumbing',
      city: 'Huntsville',
      service: 'drain cleaning',
      offer: '',
      audience: '',
    });
    assert.equal('error' in blank, false);
    if ('error' in blank) return;
    assert.equal(blank.google.descriptions.some((line) => /the next$/i.test(line.text)), false);
  });

  it('keeps at least three Google headlines and honest A/B quotes when facts are long', () => {
    const campaign = buildLocalAdCampaign({
      businessName: 'North Alabama Comfort Systems LLC',
      city: 'Fort Payne',
      service: 'emergency heat pump replacement',
      offer: 'Same-week emergency heat pump replacement visits',
      audience: 'Homeowners with a warm upstairs and high bills',
    });
    assert.equal('error' in campaign, false);
    if ('error' in campaign) return;
    assert.ok(campaign.google.headlines.length >= 3, String(campaign.google.headlines.length));
    assert.ok(campaign.google.descriptions.length >= 2);
    assertFits(campaign.google.headlines, GOOGLE_HEADLINE_MAX);
    assert.ok(campaign.google.headlines.some((line) => /heat pump|comfort systems|fort payne/i.test(line.text)));
    assert.equal(campaign.google.headlines.some((line) => line.text === 'Homeowners with a warm'), false);
    const plan = campaign.abPlan.join('\n');
    assert.equal(plan.includes('Same-week emergency heat pump replacement visits'), false);
    assert.match(plan, /full offer in the description|Shorten the offer yourself/);
    assert.equal(plan.includes('leads with the service and city: “Fort Payne”'), false);
    assert.equal(campaign.google.headlines.some((line) => /same-week emergency heat pump/i.test(line.text)), false);
    const quoted = [...plan.matchAll(/“([^”]+)”/g)].map((match) => match[1]);
    for (const line of quoted) {
      assert.ok(campaign.google.headlines.some((headline) => headline.text === line), line);
    }
    assert.notEqual(quoted[0], quoted[1]);
  });

  it('keeps accented display paths readable and matches negative keywords as whole words', () => {
    const accented = buildLocalAdCampaign({
      businessName: 'Café Plumbing',
      city: 'São Paulo',
      service: 'réparation',
      offer: '',
      audience: '',
    });
    assert.equal('error' in accented, false);
    if ('error' in accented) return;
    assert.equal(accented.google.path1.text, 'reparation');
    assert.equal(accented.google.path2.text, 'sao-paulo');
    const jobber = buildLocalAdCampaign({
      businessName: 'Jobber HVAC',
      city: 'Cullman',
      service: 'AC repair',
      offer: '',
      audience: '',
    });
    assert.equal('error' in jobber, false);
    if ('error' in jobber) return;
    assert.ok(jobber.negativeKeywords.includes('job'));
    assert.ok(jobber.negativeKeywords.includes('jobs'));
    const hiring = buildLocalAdCampaign({
      businessName: 'Ridge Line Plumbing',
      city: 'Huntsville',
      service: 'drain cleaning',
      offer: 'Now hiring helpers',
      audience: '',
    });
    assert.equal('error' in hiring, false);
    if ('error' in hiring) return;
    assert.equal(hiring.negativeKeywords.includes('hiring'), false);
    const limitedOffer = buildLocalAdCampaign({
      businessName: 'Ridge Line Plumbing',
      city: 'Huntsville',
      service: 'drain cleaning',
      offer: 'Free roof inspection for members',
      audience: '',
    });
    assert.equal('error' in limitedOffer, false);
    if ('error' in limitedOffer) return;
    const offerCopy = [
      ...limitedOffer.google.headlines.map((line) => line.text),
      ...limitedOffer.google.descriptions.map((line) => line.text),
      ...limitedOffer.abPlan,
    ].join('\n');
    assert.equal(offerCopy.includes('Free roof inspection') && !offerCopy.includes('for members'), false);
    const longCity = buildLocalAdCampaign({
      businessName: 'Ridge Line Plumbing',
      city: 'Truth or Consequences New Mexico Town',
      service: 'drain cleaning',
      offer: '',
      audience: '',
    });
    assert.equal('error' in longCity, false);
    if ('error' in longCity) return;
    assert.equal(longCity.abPlan[1]?.includes('leads with the city: “drain cleaning”'), false);
    assert.match(longCity.abPlan[1] ?? '', /city line is not a separate headline|leads with the city/);
    assert.notEqual(longCity.abPlan[0], longCity.abPlan[1]);
    const tooLongOffer = buildLocalAdCampaign({
      businessName: 'North Alabama Comfort Systems LLC',
      city: 'Fort Payne',
      service: 'emergency heat pump replacement',
      offer: 'Same-week emergency heat pump replacement visits for members only, with a written estimate after the diagnostic',
      audience: '',
    });
    assert.equal('error' in tooLongOffer, false);
    if ('error' in tooLongOffer) return;
    assert.match(tooLongOffer.abPlan[1] ?? '', /Shorten the offer yourself/);
    assert.equal(tooLongOffer.google.descriptions.some((line) => line.text.includes('members only')), false);
    const quotedLong = [...tooLongOffer.abPlan.join('\n').matchAll(/“([^”]+)”/g)].map((match) => match[1]);
    assert.notEqual(quotedLong[0], quotedLong[1]);
    for (const line of quotedLong) {
      assert.ok(tooLongOffer.google.headlines.some((headline) => headline.text === line), line);
    }
    const long = buildLocalAdCampaign({
      businessName: 'North Alabama Comfort Systems and Indoor Air Quality',
      city: 'Fort Payne',
      service: 'heat pump replacement',
      offer: '',
      audience: '',
    });
    assert.equal('error' in long, false);
    if ('error' in long) return;
    assertFits(long.google.headlines, GOOGLE_HEADLINE_MAX);
    assertFits(long.google.descriptions, GOOGLE_DESCRIPTION_MAX);
  });
});

describe('local ad campaign page copy and wiring', () => {
  it('keeps the title and description inside the snippet limits', () => {
    assert.equal(FPG_PAGE_SEO[LOCAL_AD_PATH].title, LOCAL_AD_PAGE_TITLE);
    assert.equal(FPG_PAGE_SEO[LOCAL_AD_PATH].description, LOCAL_AD_PAGE_DESCRIPTION);
    assert.ok(LOCAL_AD_PAGE_TITLE.length <= SEO_TITLE_MAX, LOCAL_AD_PAGE_TITLE);
    assert.ok(LOCAL_AD_PAGE_DESCRIPTION.length <= SEO_DESCRIPTION_MAX, String(LOCAL_AD_PAGE_DESCRIPTION.length));
    assert.ok(LOCAL_AD_FAQS.length >= 4);
  });

  it('links the tool from free tools, the footer, the sitemap, and llms.txt', () => {
    assert.ok(FPG_FREE_TOOLS.some((item) => item.href === LOCAL_AD_PATH));
    const footer = fpgFooterColumns().flatMap((column) => column.links.map((link) => link.href));
    assert.ok(footer.includes(LOCAL_AD_PATH));
    const paths = frontPorchGrowthSitemap('https://frontporchgrowth.com', new Date('2026-12-29T00:00:00.000Z')).map(
      (item) => new URL(item.url).pathname,
    );
    assert.ok(paths.includes(LOCAL_AD_PATH));
    assert.match(fpgLlmsSection(), new RegExp(LOCAL_AD_PATH));
    assert.match(llmsTxtForHost('frontporchgrowth.com'), new RegExp(LOCAL_AD_PATH));
  });

  it('keeps managed ads display-only, with no checkout, and points at the existing contact page', () => {
    const page = readFileSync(path.join(root, 'app/local-ad-campaign-builder/page.tsx'), 'utf8');
    assert.match(page, /We confirm the price with you before anything is billed/i);
    assert.match(page, /You will not be charged on this page/i);
    assert.match(page, new RegExp(LOCAL_AD_CONTACT_PATH));
    assert.equal(page.includes('buy.stripe.com'), false);
    assert.equal(page.includes('stripe.com'), false);
    assert.equal(LOCAL_AD_MANAGED_PRICE_LABEL, '$500/mo');
    const trades = readFileSync(path.join(root, 'app/trades/page.tsx'), 'utf8');
    const trade = readFileSync(path.join(root, 'app/trades/[slug]/page.tsx'), 'utf8');
    const agents = readFileSync(path.join(root, 'app/agents/page.tsx'), 'utf8');
    const jobAd = readFileSync(path.join(root, 'app/agents/[slug]/page.tsx'), 'utf8');
    const profile = readFileSync(path.join(root, 'app/google-profile/page.tsx'), 'utf8');
    for (const source of [trades, trade, agents, jobAd, profile]) {
      assert.match(source, /local-ad-campaign-builder/);
    }
  });
});
