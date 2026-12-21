/**
 * Customer Voice & Competitor Radar.
 * Quotes come only from pasted text or live Google Places reviews.
 * Nothing here invents a customer sentence.
 */

export const RADAR_PATH = '/radar';
export const RADAR_REPORT_CENTS = 2900;
export const RADAR_REFRESH_CENTS = 2900;

export type RadarQuote = {
  text: string;
  source: string;
  about: 'business' | 'competitor';
  placeName: string;
};

export type RadarTheme = {
  kind: 'praise' | 'complaint';
  theme: string;
  quotes: RadarQuote[];
};

export type RadarFinding = {
  title: string;
  detail: string;
  quotes: RadarQuote[];
};

export type RadarGap = {
  gap: string;
  evidence: string;
  quotes: RadarQuote[];
};

export type RadarPost = {
  title: string;
  body: string;
  basedOn: string;
};

export type RadarFaq = {
  q: string;
  a: string;
};

export type RadarSource = {
  label: string;
  liveLookup: 'off' | 'unavailable' | 'done' | 'error' | 'partial';
  liveLookupNote: string;
  pastedReviewCount: number;
  liveReviewCount: number;
  guidance: string;
  analysis: 'rules' | 'rules+model';
};

export type RadarInput = {
  business: string;
  trade: string;
  town: string;
  website: string;
  competitors: string;
  reviews: string;
  competitorReviews: string;
};

export type RadarReport = {
  business: string;
  trade: string;
  town: string;
  website: string;
  generatedAt: string;
  source: RadarSource;
  findings: RadarFinding[];
  praise: RadarTheme[];
  complaints: RadarTheme[];
  competitorGaps: RadarGap[];
  gbpPosts: RadarPost[];
  geoFaqs: RadarFaq[];
};

export type LiveReviewBatch = {
  placeName: string;
  about: 'business' | 'competitor';
  mapsUrl: string | null;
  reviews: Array<{ text: string; rating: number | null; author: string | null }>;
};

const PRAISE_HINTS = [
  'great', 'excellent', 'amazing', 'awesome', 'fantastic', 'wonderful', 'love', 'loved',
  'recommend', 'professional', 'friendly', 'on time', 'on-time', 'punctual', 'quick',
  'fast', 'honest', 'fair', 'clean', 'thank', 'thanks', 'best', 'helpful', 'kind',
  'showed up', 'arrived on', 'quality', 'impressed', 'happy', 'pleased', 'courteous',
];

const COMPLAINT_HINTS = [
  'never called', 'nobody called', 'no call', 'did not call', "didn't call", 'no-show', 'no show',
  'never showed', 'did not show', "didn't show", 'late', 'slow', 'waiting', 'waited',
  'never came', 'rude', 'unprofessional', 'overcharged', 'too expensive', 'scam',
  'poor', 'terrible', 'horrible', 'worst', 'disappointed', 'never returned',
  'no quote', 'never sent', 'ghosted', 'ignored', 'missed', 'cancel', 'cancelled',
  'canceled', 'damage', 'leak', 'still broken', 'not fixed',
  'unfair', 'unkind', 'not fair', 'not kind', 'not friendly', 'not honest',
  'not very friendly', 'not really friendly', 'not very fair', 'not really fair',
  'not very kind', 'not really kind', 'not very honest', 'not really honest',
];

const GAP_PATTERNS: Array<{ gap: string; needles: string[] }> = [
  { gap: 'Missed or unreturned calls', needles: ['never called', 'no call', 'did not call', "didn't call", 'never returned', 'voicemail', 'no answer', 'unanswered'] },
  { gap: 'Slow or missing quotes', needles: ['no quote', 'never sent a quote', 'waiting on a quote', 'slow quote', 'estimate never', 'never got a quote'] },
  { gap: 'No-shows or missed appointments', needles: ['no-show', 'no show', 'never showed', 'did not show', "didn't show", 'never came', 'stood up'] },
  { gap: 'Slow arrival or long waits', needles: ['late', 'hours late', 'waited', 'waiting all day', 'slow'] },
  { gap: 'Price surprises', needles: ['overcharged', 'too expensive', 'hidden fee', 'more than quoted'] },
  { gap: 'Work left unfinished', needles: ['still broken', 'not fixed', 'came back', 'leak', 'unfinished'] },
];

export function cleanRadarText(value: unknown, max: number) {
  return String(value ?? '')
    .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, ' ')
    .replace(/[<>]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, max);
}

export function cleanRadarMultiline(value: unknown, max: number) {
  return String(value ?? '')
    .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, ' ')
    .replace(/[<>]/g, ' ')
    .replace(/\r\n/g, '\n')
    .trim()
    .slice(0, max);
}

export function parseRadarInput(body: Record<string, unknown>): RadarInput {
  return {
    business: cleanRadarText(body.business, 120),
    trade: cleanRadarText(body.trade, 60),
    town: cleanRadarText(body.town, 80),
    website: cleanRadarText(body.website, 300),
    competitors: cleanRadarMultiline(body.competitors, 400),
    reviews: cleanRadarMultiline(body.reviews, 12_000),
    competitorReviews: cleanRadarMultiline(body.competitorReviews, 12_000),
  };
}

export function radarInputError(input: RadarInput) {
  if (input.business.length < 2) return 'Enter the business name.';
  if (input.trade.length < 2) return 'Enter the trade or service.';
  if (input.town.length < 2) return 'Enter the town or service area.';
  return null;
}

export function competitorNames(value: string) {
  return value
    .split(/[\n,;]+/)
    .map((name) => name.trim())
    .filter((name) => name.length >= 2)
    .slice(0, 5);
}

export function splitReviewSnippets(text: string) {
  const blocks = text
    .split(/\n{2,}|\n(?=[-*•])/)
    .map((part) => part.replace(/^[-*•]\s*/, '').trim())
    .filter((part) => part.length >= 12);
  const source = blocks.length > 1 ? blocks : text.split(/(?<=[.!?])\s+(?=[A-Z“"])/);
  return source
    .map((part) => part.replace(/^[-*•]\s*/, '').trim())
    .filter((part) => part.length >= 12)
    .slice(0, 40);
}

function escapeRegExp(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function hintPattern(hint: string) {
  const escaped = escapeRegExp(hint).replace(/\\ /g, '\\s+');
  return new RegExp(`(?:^|[^a-z0-9])${escaped}(?:$|[^a-z0-9])`, 'i');
}

function hintIsNegated(text: string, hint: string) {
  const escaped = escapeRegExp(hint).replace(/\\ /g, '\\s+');
  return new RegExp(`\\b(?:not|never|no|n't)\\s+(?:very\\s+|really\\s+)?${escaped}\\b`, 'i').test(text);
}

function includesHint(text: string, hints: string[]) {
  return hints.some((hint) => hintPattern(hint).test(text) && !hintIsNegated(text, hint));
}

export function classifySnippet(text: string): 'praise' | 'complaint' | 'neutral' {
  const negatedPraise = PRAISE_HINTS.some((hint) => hintIsNegated(text, hint));
  const complaint = includesHint(text, COMPLAINT_HINTS) || negatedPraise;
  const praise = includesHint(text, PRAISE_HINTS);
  if (complaint && !praise) return 'complaint';
  if (praise && !complaint) return 'praise';
  if (complaint && praise) {
    const complaintHits =
      COMPLAINT_HINTS.filter((hint) => hintPattern(hint).test(text) && !hintIsNegated(text, hint)).length +
      PRAISE_HINTS.filter((hint) => hintIsNegated(text, hint)).length;
    const praiseHits = PRAISE_HINTS.filter((hint) => hintPattern(hint).test(text) && !hintIsNegated(text, hint)).length;
    return complaintHits >= praiseHits ? 'complaint' : 'praise';
  }
  return 'neutral';
}

function themeLabel(kind: 'praise' | 'complaint', text: string) {
  const lower = text.toLowerCase();
  if (kind === 'praise') {
    if (/(on time|on-time|punctual|showed up|arrived)/.test(lower)) return 'Showed up when they said';
    if (/\b(friendly|kind|courteous|professional)\b/.test(lower) && !/\b(unkind|not kind|not friendly)\b/.test(lower)) return 'Friendly, professional crew';
    if (/\b(honest|fair)\b/.test(lower) && !/\b(unfair|not fair|not honest)\b/.test(lower)) return 'Clear, fair pricing';
    if (/\b(price|quote)\b/.test(lower)) return 'Clear, fair pricing';
    if (/(quick|fast|same day)/.test(lower)) return 'Fast response';
    if (/(clean|tidy)/.test(lower)) return 'Left the job clean';
    return 'Customers recommend the work';
  }
  if (/(never called|nobody called|no call|didn't call|did not call|never returned|voicemail)/.test(lower)) return 'Calls not returned';
  if (/(no-show|no show|never showed|didn't show|did not show|never came)/.test(lower)) return 'Missed appointments';
  if (/(quote|estimate)/.test(lower)) return 'Slow or missing quotes';
  if (/(late|wait)/.test(lower)) return 'Long waits';
  if (/(price|overcharg|expensive)/.test(lower)) return 'Price complaints';
  return 'Service complaints';
}

function groupThemes(kind: 'praise' | 'complaint', quotes: RadarQuote[]): RadarTheme[] {
  const buckets = new Map<string, RadarQuote[]>();
  for (const quote of quotes) {
    const label = themeLabel(kind, quote.text);
    const list = buckets.get(label) ?? [];
    if (list.length < 3) list.push(quote);
    buckets.set(label, list);
  }
  return [...buckets.entries()].map(([theme, grouped]) => ({ kind, theme, quotes: grouped }));
}

export function quoteInCorpus(quote: string, corpus: string) {
  const needle = quote.replace(/\s+/g, ' ').trim();
  if (needle.length < 8) return false;
  return corpus.replace(/\s+/g, ' ').includes(needle);
}

export function corpusFromSources(pasted: string, live: LiveReviewBatch[], competitorReviews = '') {
  const liveText = live.flatMap((batch) => batch.reviews.map((review) => review.text)).join('\n');
  return `${pasted}\n${competitorReviews}\n${liveText}`;
}

function quotesFromPaste(reviews: string, business: string, named: string[], about: 'business' | 'competitor'): RadarQuote[] {
  return splitReviewSnippets(reviews).map((text) => {
    const competitorHit = about === 'competitor';
    const placeName = competitorHit
      ? named.find((name) => text.toLowerCase().includes(name.toLowerCase())) || named[0] || 'Competitor'
      : business;
    return {
      text,
      source: competitorHit ? `Pasted public competitor review for ${placeName}` : 'Pasted public review or customer note',
      about: competitorHit ? 'competitor' as const : 'business' as const,
      placeName,
    };
  });
}

function quotesFromLive(batches: LiveReviewBatch[]): RadarQuote[] {
  const quotes: RadarQuote[] = [];
  for (const batch of batches) {
    for (const review of batch.reviews) {
      const text = review.text.replace(/\s+/g, ' ').trim();
      if (text.length < 12) continue;
      const who = review.author ? `${review.author} on Google` : 'Google review';
      const stars = review.rating != null ? `, ${review.rating} stars` : '';
      quotes.push({
        text,
        source: `${who} for ${batch.placeName}${stars}`,
        about: batch.about,
        placeName: batch.placeName,
      });
    }
  }
  return quotes;
}

function competitorGapsFromQuotes(quotes: RadarQuote[], named: string[]): RadarGap[] {
  const competitorQuotes = quotes.filter((quote) => quote.about === 'competitor');
  const gaps: RadarGap[] = [];
  for (const pattern of GAP_PATTERNS) {
    const hits = competitorQuotes.filter((quote) => includesHint(quote.text, pattern.needles)).slice(0, 3);
    if (hits.length) {
      gaps.push({
        gap: pattern.gap,
        evidence: `Found in public competitor review text (${hits.map((hit) => hit.placeName).filter((name, i, all) => all.indexOf(name) === i).join(', ')}).`,
        quotes: hits,
      });
    }
  }
  if (!gaps.length && named.length && !competitorQuotes.length) {
    gaps.push({
      gap: 'Competitor review text is still missing',
      evidence: `You named ${named.join(', ')}. No competitor review snippets were pasted, and live lookup did not return competitor review text. Paste public competitor reviews to surface missed calls, slow quotes, or no-shows. This report does not guess those gaps.`,
      quotes: [],
    });
  }
  if (!gaps.length && competitorQuotes.length) {
    gaps.push({
      gap: 'Competitor reviews did not name a clear service failure',
      evidence: 'Competitor review text was read, but it did not mention missed calls, slow quotes, no-shows, or similar failures in the phrases this report looks for.',
      quotes: competitorQuotes.slice(0, 2),
    });
  }
  if (!gaps.length) {
    gaps.push({
      gap: 'No competitor names or competitor reviews yet',
      evidence: 'Add competitor names and paste their public reviews, or turn on live Google review lookup, to compare where nearby shops lose customers.',
      quotes: [],
    });
  }
  return gaps.slice(0, 6);
}

function pickQuote(quotes: RadarQuote[], index: number) {
  return quotes[index % quotes.length] ?? null;
}

function gbpPosts(input: RadarInput, quotes: RadarQuote[], sourceHasQuotes: boolean, tone: 'praise' | 'complaint'): RadarPost[] {
  const { business, trade, town } = input;
  if (!sourceHasQuotes || !quotes.length) {
    return [1, 2, 3, 4, 5].map((n) => ({
      title: `${trade} in ${town}: post ${n}`,
      body: `${business} serves ${town} for ${trade}. This draft uses only the business details you typed. Paste real customer reviews to rewrite it in customer language. No customer quote is included because none was provided.`,
      basedOn: 'Business name, trade, and town only. No customer quote.',
    }));
  }
  if (tone === 'complaint') {
    return [1, 2, 3, 4, 5].map((n, index) => {
      const quote = pickQuote(quotes, index)!;
      return {
        title: `${business} is listening in ${town} (${n})`,
        body: `A customer note said: “${quote.text}” ${business} is using that ${trade} feedback in ${town} to tighten follow-up. This draft quotes the source text and does not invent a new review.`,
        basedOn: quote.source,
      };
    });
  }
  const templates = [
    (quote: RadarQuote) => ({
      title: `What ${town} customers say about ${business}`,
      body: `A customer wrote: “${quote.text}” If you need ${trade} in ${town}, ${business} is ready to help. Call or request a visit and we will confirm the time.`,
    }),
    (quote: RadarQuote) => ({
      title: `${trade} visit in ${town}`,
      body: `${business} keeps hearing this from local customers: “${quote.text}” That is the standard we work to on every ${trade} job in ${town}.`,
    }),
    (quote: RadarQuote) => ({
      title: `A real note from a ${town} customer`,
      body: `“${quote.text}” Thank you for trusting ${business} with ${trade} work in ${town}. If a neighbor needs the same help, send them our way.`,
    }),
    (quote: RadarQuote) => ({
      title: `Why people call ${business}`,
      body: `One review put it this way: “${quote.text}” ${business} handles ${trade} in ${town}. Ask for a time that works for you.`,
    }),
    (quote: RadarQuote) => ({
      title: `${town} ${trade}, in a customer's words`,
      body: `Customers tell us: “${quote.text}” If that is the kind of ${trade} service you want in ${town}, contact ${business}.`,
    }),
  ];
  return templates.map((build, index) => {
    const quote = pickQuote(quotes, index)!;
    const post = build(quote);
    return { ...post, basedOn: quote.source };
  });
}

function geoFaqs(input: RadarInput, praise: RadarQuote[], complaints: RadarQuote[], sourceHasQuotes: boolean): RadarFaq[] {
  const { business, trade, town, website } = input;
  const site = website ? ` Website: ${website}.` : '';
  const praiseLine = praise[0] ? ` One customer wrote: “${praise[0].text}”` : '';
  const secondPraise = praise[1] ? ` Another customer wrote: “${praise[1].text}”` : praiseLine;
  const complaintLine = complaints[0]
    ? ` When a customer raised a problem, the note said: “${complaints[0].text}” ${business} uses that kind of feedback to tighten follow-up.`
    : '';
  const quoteNote = sourceHasQuotes
    ? ''
    : ' No customer review text was provided for this report, so this answer uses only the business details you typed.';

  return [
    {
      q: `Who does ${trade} in ${town}?`,
      a: `${business} provides ${trade} in ${town}.${site}${praiseLine}${quoteNote}`,
    },
    {
      q: `Is ${business} a good choice for ${trade} near ${town}?`,
      a: `${business} is a ${trade} business serving ${town}.${secondPraise}${quoteNote} Ask for current availability and a written quote before work starts.`,
    },
    {
      q: `What do customers say about ${business}?`,
      a: sourceHasQuotes
        ? `Customers of ${business} in ${town} have written about the ${trade} work in public reviews.${praiseLine}${complaintLine}`
        : `This report does not yet have customer review text for ${business}. Paste public Google reviews to fill this answer with real customer language.`,
    },
    {
      q: `How do I request ${trade} from ${business} in ${town}?`,
      a: `Contact ${business} for ${trade} in ${town}.${site} Confirm the arrival window and the price in writing. This page does not invent hours, licenses, or prices that were not provided.`,
    },
    {
      q: `What should I ask before hiring a ${trade} company in ${town}?`,
      a: `Ask ${business} (or any ${town} ${trade} shop) who will do the work, when they will arrive, what the quote includes, and how they handle a callback.${complaintLine || ' Use recent public reviews, not ads, to check those points.'}`,
    },
  ];
}

export function findingsFrom(praise: RadarTheme[], complaints: RadarTheme[], gaps: RadarGap[], source: RadarSource): RadarFinding[] {
  const findings: RadarFinding[] = [];
  if (praise[0]) {
    findings.push({
      title: `Praise: ${praise[0].theme}`,
      detail: 'Customers used this language. The quotes below are copied from the source text, not rewritten as new reviews.',
      quotes: praise[0].quotes,
    });
  }
  if (complaints[0]) {
    findings.push({
      title: `Complaint: ${complaints[0].theme}`,
      detail: 'This is a repeated problem in the source text. Fixing it is usually cheaper than buying more ads.',
      quotes: complaints[0].quotes,
    });
  }
  if (gaps[0]) {
    findings.push({
      title: `Competitor gap: ${gaps[0].gap}`,
      detail: gaps[0].evidence,
      quotes: gaps[0].quotes,
    });
  }
  if (praise[1] && findings.length < 3) {
    findings.push({
      title: `Praise: ${praise[1].theme}`,
      detail: 'A second theme from the same source text.',
      quotes: praise[1].quotes,
    });
  }
  const fillers = [
    { title: 'No customer quotes yet', detail: source.guidance },
    { title: 'Paste your public reviews', detail: 'Add Google review snippets from your own customers so praise and complaint themes can quote real language.' },
    { title: 'Paste competitor reviews too', detail: 'Competitor gaps such as missed calls, slow quotes, or no-shows only appear when competitor review text is in the source.' },
  ];
  for (const filler of fillers) {
    if (findings.length >= 3) break;
    if (findings.some((finding) => finding.title === filler.title)) continue;
    findings.push({ ...filler, quotes: [] });
  }
  return findings.slice(0, 3);
}

export function buildRadarSource(input: {
  pastedReviewCount: number;
  liveReviewCount: number;
  liveLookup: RadarSource['liveLookup'];
  liveLookupNote: string;
  analysis: RadarSource['analysis'];
}): RadarSource {
  const parts: string[] = [];
  if (input.pastedReviewCount) parts.push(`${input.pastedReviewCount} pasted review snippet${input.pastedReviewCount === 1 ? '' : 's'}`);
  if (input.liveReviewCount) parts.push(`${input.liveReviewCount} live Google review${input.liveReviewCount === 1 ? '' : 's'}`);
  const label = parts.length
    ? `Analysis source: ${parts.join(' and ')}.`
    : 'Analysis source: business name, trade, and town only. No customer review text was available.';
  const guidance =
    input.pastedReviewCount || input.liveReviewCount
      ? 'Quotes below are copied from that source text. This report does not invent customer sentences.'
      : 'Paste public Google review snippets (yours and competitors) into the form. Live Google review lookup runs only when GOOGLE_MAPS_API_KEY is set and RADAR_LIVE_REVIEWS=on. Until then, this report will not pretend it read live reviews.';
  return {
    label,
    liveLookup: input.liveLookup,
    liveLookupNote: input.liveLookupNote,
    pastedReviewCount: input.pastedReviewCount,
    liveReviewCount: input.liveReviewCount,
    guidance,
    analysis: input.analysis,
  };
}

export function buildRadarReport(input: RadarInput, live: LiveReviewBatch[], liveMeta: {
  liveLookup: RadarSource['liveLookup'];
  liveLookupNote: string;
  analysis?: RadarSource['analysis'];
}): RadarReport {
  const named = competitorNames(input.competitors);
  const pasted = quotesFromPaste(input.reviews, input.business, named, 'business');
  const pastedCompetitors = quotesFromPaste(input.competitorReviews, input.business, named, 'competitor');
  const liveQuotes = quotesFromLive(live);
  const allQuotes = [...pasted, ...pastedCompetitors, ...liveQuotes];
  const own = allQuotes.filter((quote) => quote.about === 'business');
  const praiseQuotes = own.filter((quote) => classifySnippet(quote.text) !== 'complaint');
  const complaintQuotes = own.filter((quote) => classifySnippet(quote.text) === 'complaint');
  const praise = groupThemes('praise', praiseQuotes.filter((quote) => classifySnippet(quote.text) === 'praise' || classifySnippet(quote.text) === 'neutral'));
  const complaints = groupThemes('complaint', complaintQuotes);
  const competitorGaps = competitorGapsFromQuotes(allQuotes, named);
  const sourceHasQuotes = own.length > 0;
  const source = buildRadarSource({
    pastedReviewCount: pasted.length + pastedCompetitors.length,
    liveReviewCount: liveQuotes.length,
    liveLookup: liveMeta.liveLookup,
    liveLookupNote: liveMeta.liveLookupNote,
    analysis: liveMeta.analysis ?? 'rules',
  });
  const praiseForCopy = praiseQuotes.filter((quote) => classifySnippet(quote.text) === 'praise');
  const copyQuotes = praiseForCopy.length ? praiseForCopy : complaintQuotes.length ? complaintQuotes : praiseQuotes;
  const copyTone = praiseForCopy.length || (!complaintQuotes.length && praiseQuotes.length) ? 'praise' : complaintQuotes.length ? 'complaint' : 'praise';
  return {
    business: input.business,
    trade: input.trade,
    town: input.town,
    website: input.website,
    generatedAt: new Date().toISOString(),
    source,
    findings: findingsFrom(praise, complaints, competitorGaps, source),
    praise,
    complaints,
    competitorGaps,
    gbpPosts: gbpPosts(input, copyQuotes, sourceHasQuotes, copyTone),
    geoFaqs: geoFaqs(input, praiseForCopy, complaintQuotes, sourceHasQuotes),
  };
}

export function radarTeaser(report: RadarReport) {
  return {
    business: report.business,
    trade: report.trade,
    town: report.town,
    website: report.website,
    generatedAt: report.generatedAt,
    source: report.source,
    findings: report.findings.slice(0, 3),
  };
}

export function assertQuotesAreReal(report: RadarReport, corpus: string) {
  const quotes = [
    ...report.findings.flatMap((finding) => finding.quotes),
    ...report.praise.flatMap((theme) => theme.quotes),
    ...report.complaints.flatMap((theme) => theme.quotes),
    ...report.competitorGaps.flatMap((gap) => gap.quotes),
  ];
  for (const quote of quotes) {
    if (!quoteInCorpus(quote.text, corpus)) {
      throw new Error(`Report quote is not in the source text: ${quote.text.slice(0, 80)}`);
    }
  }
  const quotedCopy = [
    ...report.gbpPosts.map((post) => post.body),
    ...report.geoFaqs.map((faq) => faq.a),
  ];
  const allowed = `${corpus}\n${report.business}\n${report.trade}\n${report.town}\n${report.website}`;
  for (const text of quotedCopy) {
    const spans = [...text.matchAll(/[“"]([^”"]{12,})[”"]/g)].map((match) => match[1]);
    for (const span of spans) {
      if (!quoteInCorpus(span, allowed)) {
        throw new Error(`Report copy quoted text that is not in the source: ${span.slice(0, 80)}`);
      }
    }
  }
}
