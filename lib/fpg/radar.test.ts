import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  assertQuotesAreReal,
  buildRadarReport,
  classifySnippet,
  corpusFromSources,
  parseRadarInput,
  quoteInCorpus,
  radarTeaser,
  splitReviewSnippets,
} from '@/lib/fpg/radar';
import { buildRadarCheckoutParams, isRadarOffer, priceMatchesRadarOffer, radarPriceId } from '@/lib/fpg/radar-checkout';
import { openRadarReport, radarUnlockSecret, readRadarUnlock, sealRadarReport, signRadarUnlock } from '@/lib/fpg/radar-unlock';

const pasted = [
  'They showed up on time and the tech was friendly. I would recommend them.',
  'Nobody called me back after I left a voicemail. Still waiting on a quote.',
].join('\n\n');

const input = parseRadarInput({
  business: 'Porchlight Heating & Air',
  trade: 'HVAC',
  town: 'Cullman',
  website: 'porchlightair.com',
  competitors: 'Cullman Comfort, Northside Air',
  reviews: pasted,
});

describe('Customer Voice Radar', () => {
  it('splits pasted reviews and classifies praise vs complaints', () => {
    const snippets = splitReviewSnippets(pasted);
    assert.equal(snippets.length >= 2, true);
    assert.equal(classifySnippet(snippets[0]), 'praise');
    assert.equal(classifySnippet(snippets[1]), 'complaint');
    assert.equal(classifySnippet('The price was unfair and the tech was unkind.'), 'complaint');
    assert.equal(classifySnippet('They were not fair about the quote.'), 'complaint');
    assert.equal(classifySnippet('The tech was not very friendly.'), 'complaint');
    assert.equal(classifySnippet('The price was not really fair.'), 'complaint');
    assert.equal(classifySnippet('Friendly crew, but I would not recommend them.'), 'complaint');
  });

  it('builds a report whose quotes all exist in the pasted source', () => {
    const report = buildRadarReport(input, [], {
      liveLookup: 'off',
      liveLookupNote: 'Live lookup is off.',
    });
    const corpus = corpusFromSources(pasted, []);
    assertQuotesAreReal(report, corpus);
    assert.equal(report.gbpPosts.length, 5);
    assert.equal(report.geoFaqs.length, 5);
    assert.equal(report.findings.length, 3);
    assert.match(report.source.label, /pasted review/);
    assert.equal(quoteInCorpus('They showed up on time and the tech was friendly.', corpus), true);
    assert.equal(report.gbpPosts.some((post) => post.body.includes('They showed up on time')), true);
    const teaser = radarTeaser(report);
    assert.equal(teaser.findings.length, 3);
    assert.equal('gbpPosts' in teaser, false);
  });

  it('does not invent customer quotes when no review text is provided', () => {
    const empty = parseRadarInput({
      business: 'Porchlight Heating & Air',
      trade: 'HVAC',
      town: 'Cullman',
      competitors: 'Cullman Comfort',
    });
    const report = buildRadarReport(empty, [], {
      liveLookup: 'unavailable',
      liveLookupNote: 'Live lookup is off.',
    });
    assertQuotesAreReal(report, '');
    assert.match(report.source.label, /No customer review text/);
    assert.match(report.source.guidance, /Paste public Google review/);
    assert.equal(report.gbpPosts.every((post) => /No customer quote/.test(post.basedOn)), true);
    assert.equal(report.competitorGaps[0].quotes.length, 0);
    assert.match(report.competitorGaps[0].evidence, /does not guess/);
  });

  it('uses live review text only when it is actually returned', () => {
    const report = buildRadarReport(
      parseRadarInput({ business: 'Porchlight Heating & Air', trade: 'HVAC', town: 'Cullman' }),
      [
        {
          placeName: 'Porchlight Heating & Air',
          about: 'business',
          mapsUrl: null,
          reviews: [{ text: 'Honest pricing and they left the porch clean.', rating: 5, author: 'Jamie' }],
        },
      ],
      { liveLookup: 'done', liveLookupNote: 'Live lookup ran.' },
    );
    const corpus = corpusFromSources('', [
      {
        placeName: 'Porchlight Heating & Air',
        about: 'business',
        mapsUrl: null,
        reviews: [{ text: 'Honest pricing and they left the porch clean.', rating: 5, author: 'Jamie' }],
      },
    ]);
    assertQuotesAreReal(report, corpus);
    assert.match(report.source.label, /live Google review/);
    assert.equal(report.praise[0].quotes[0].source.includes('Jamie on Google'), true);
  });

  it('seals and unlocks a report without exposing it in the teaser payload', () => {
    const report = buildRadarReport(input, [], { liveLookup: 'off', liveLookupNote: 'off' });
    const blob = sealRadarReport(report, 'test-secret');
    const opened = openRadarReport(blob, 'test-secret');
    assert.equal(opened?.business, report.business);
    assert.equal(openRadarReport(blob, 'other-secret'), null);
    const token = signRadarUnlock({ kind: 'email', exp: Date.now() + 60_000 }, 'test-secret');
    assert.equal(readRadarUnlock(token, 'test-secret')?.kind, 'email');
    assert.equal(readRadarUnlock(token, 'nope'), null);
    assert.equal(radarUnlockSecret({ NODE_ENV: 'development' } as NodeJS.ProcessEnv).length > 8, true);
    assert.equal(radarUnlockSecret({ NODE_ENV: 'production' } as NodeJS.ProcessEnv), '');
  });

  it('keeps pasted competitor reviews out of the owner praise and complaint lists', () => {
    const mixed = parseRadarInput({
      business: 'Porchlight Heating & Air',
      trade: 'HVAC',
      town: 'Cullman',
      competitors: 'Cullman Comfort',
      reviews: 'They showed up on time and the tech was friendly. I would recommend them.',
      competitorReviews: 'Cullman Comfort never called me back and never sent a quote.',
    });
    const report = buildRadarReport(mixed, [], { liveLookup: 'off', liveLookupNote: 'off' });
    assert.equal(report.complaints.some((theme) => theme.quotes.some((quote) => quote.text.includes('never called'))), false);
    assert.equal(report.competitorGaps.some((gap) => gap.quotes.some((quote) => quote.about === 'competitor')), true);
    assert.equal(report.gbpPosts.some((post) => post.body.includes('never called me back')), false);
    const mention = parseRadarInput({
      business: 'Porchlight Heating & Air',
      trade: 'HVAC',
      town: 'Cullman',
      competitors: 'Best Air',
      reviews: 'They showed up on time and the tech was friendly. Better than Best Air.',
    });
    const mentioned = buildRadarReport(mention, [], { liveLookup: 'off', liveLookupNote: 'off' });
    assert.equal(mentioned.praise.some((theme) => theme.quotes.some((quote) => quote.about === 'business')), true);
  });

  it('quotes complaint language in Google posts when every owner review is a complaint', () => {
    const onlyComplaints = parseRadarInput({
      business: 'Porchlight Heating & Air',
      trade: 'HVAC',
      town: 'Cullman',
      reviews: 'Nobody called me back after I left a voicemail. Still waiting on a quote.',
    });
    const report = buildRadarReport(onlyComplaints, [], { liveLookup: 'off', liveLookupNote: 'off' });
    assert.equal(report.gbpPosts.every((post) => /No customer quote/.test(post.basedOn)), false);
    assert.equal(report.gbpPosts.some((post) => post.body.includes('Nobody called me back')), true);
    assert.equal(report.geoFaqs.some((faq) => /good choice/.test(faq.q) && faq.a.includes('Nobody called me back')), false);
  });

  it('does not fail report checks when the business name itself is quoted', () => {
    const quoted = parseRadarInput({
      business: 'The "Cullman Comfort Pros"',
      trade: 'HVAC',
      town: 'Cullman',
      reviews: 'They showed up on time and the tech was friendly. I would recommend them.',
    });
    const report = buildRadarReport(quoted, [], { liveLookup: 'off', liveLookupNote: 'off' });
    assert.doesNotThrow(() => assertQuotesAreReal(report, corpusFromSources(quoted.reviews, [])));
  });
});

describe('Radar Stripe checkout', () => {
  it('builds $29 one-time and monthly sessions from env price ids or inline price_data', () => {
    assert.equal(isRadarOffer('report'), true);
    assert.equal(radarPriceId('report', { STRIPE_RADAR_REPORT_PRICE_ID: 'price_radar' } as unknown as NodeJS.ProcessEnv), 'price_radar');
    const withPrice = buildRadarCheckoutParams({ origin: 'https://frontporchgrowth.com', offer: 'report', priceId: 'price_radar' });
    assert.equal(withPrice.get('mode'), 'payment');
    assert.equal(withPrice.get('line_items[0][price]'), 'price_radar');
    assert.equal(withPrice.get('metadata[product]'), 'radar');
    const fallback = buildRadarCheckoutParams({ origin: 'https://frontporchgrowth.com', offer: 'refresh' });
    assert.equal(fallback.get('mode'), 'subscription');
    assert.equal(fallback.get('line_items[0][price_data][unit_amount]'), '2900');
    assert.equal(fallback.get('line_items[0][price_data][recurring][interval]'), 'month');
    assert.match(fallback.get('success_url') || '', /radar_paid=refresh/);
  });

  it('accepts only an active $29 USD price of the right type', () => {
    assert.equal(priceMatchesRadarOffer('report', { active: true, currency: 'usd', type: 'one_time', unit_amount: 2900 }), true);
    assert.equal(priceMatchesRadarOffer('refresh', { active: true, currency: 'usd', type: 'recurring', unit_amount: 2900, recurring: { interval: 'month' } }), true);
    assert.equal(priceMatchesRadarOffer('report', { active: true, currency: 'usd', type: 'recurring', unit_amount: 2900 }), false);
  });
});
