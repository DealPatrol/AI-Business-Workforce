/**
 * Optional model pass for Radar. Runs only when OPENAI_API_KEY is set.
 * Any quote the model returns must already exist in the source corpus.
 */
import OpenAI from 'openai';
import {
  assertQuotesAreReal,
  quoteInCorpus,
  type RadarFaq,
  type RadarGap,
  type RadarPost,
  type RadarReport,
  type RadarTheme,
} from '@/lib/fpg/radar';

function asString(value: unknown, max: number) {
  return typeof value === 'string' ? value.replace(/\s+/g, ' ').trim().slice(0, max) : '';
}

function keepQuotes(quotes: unknown, corpus: string, fallback: RadarTheme['quotes']) {
  if (!Array.isArray(quotes)) return fallback;
  const kept = quotes
    .map((item) => {
      if (!item || typeof item !== 'object') return null;
      const row = item as Record<string, unknown>;
      const text = asString(row.text, 500);
      if (!text || !quoteInCorpus(text, corpus)) return null;
      return {
        text,
        source: asString(row.source, 160) || fallback[0]?.source || 'Source review text',
        about: row.about === 'competitor' ? 'competitor' as const : 'business' as const,
        placeName: asString(row.placeName, 120) || fallback[0]?.placeName || '',
      };
    })
    .filter((item): item is NonNullable<typeof item> => Boolean(item))
    .slice(0, 3);
  return kept.length ? kept : fallback;
}

export async function maybeRefineRadarReport(report: RadarReport, corpus: string): Promise<RadarReport> {
  const apiKey = process.env.OPENAI_API_KEY?.trim();
  if (!apiKey || !corpus.trim()) return report;
  try {
    const client = new OpenAI({ apiKey, timeout: 12_000, maxRetries: 0 });
    const response = await client.responses.create({
      model: process.env.OPENAI_AUDIT_MODEL || 'gpt-5-mini',
      input: [
        'You help a local business owner read customer reviews. Return JSON only.',
        'Rules:',
        '- Use only the source review text. Never invent a customer quote, name, rating, or event.',
        '- Every quote.text must be an exact substring of the source text.',
        '- If the source has no competitor complaints, say the gap is unknown. Do not guess missed calls.',
        '- Google posts and FAQ answers may quote source sentences. If you quote, copy exactly.',
        '- Do not promise rankings.',
        `Business: ${report.business}`,
        `Trade: ${report.trade}`,
        `Town: ${report.town}`,
        `Website: ${report.website || 'not given'}`,
        'SOURCE TEXT:',
        corpus.slice(0, 10_000),
        'Return keys: praise, complaints, competitorGaps, gbpPosts, geoFaqs.',
      ].join('\n'),
      text: { format: { type: 'json_object' } },
    });
    const parsed = JSON.parse(response.output_text || '{}') as Record<string, unknown>;
    const next: RadarReport = {
      ...report,
      source: { ...report.source, analysis: 'rules+model' },
      praise: refineThemes(parsed.praise, 'praise', corpus, report.praise),
      complaints: refineThemes(parsed.complaints, 'complaint', corpus, report.complaints),
      competitorGaps: refineGaps(parsed.competitorGaps, corpus, report.competitorGaps),
      gbpPosts: refinePosts(parsed.gbpPosts, corpus, report.gbpPosts),
      geoFaqs: refineFaqs(parsed.geoFaqs, corpus, report.geoFaqs),
    };
    next.findings = [
      next.praise[0]
        ? { title: `Praise: ${next.praise[0].theme}`, detail: report.findings[0]?.detail || '', quotes: next.praise[0].quotes }
        : report.findings[0],
      next.complaints[0]
        ? { title: `Complaint: ${next.complaints[0].theme}`, detail: report.findings[1]?.detail || '', quotes: next.complaints[0].quotes }
        : report.findings[1],
      next.competitorGaps[0]
        ? { title: `Competitor gap: ${next.competitorGaps[0].gap}`, detail: next.competitorGaps[0].evidence, quotes: next.competitorGaps[0].quotes }
        : report.findings[2],
    ].filter(Boolean) as RadarReport['findings'];
    while (next.findings.length < 3) next.findings.push(report.findings[next.findings.length]);
    assertQuotesAreReal(next, corpus);
    return next;
  } catch (error) {
    console.error('Radar model refine skipped', error);
    return report;
  }
}

function refineThemes(value: unknown, kind: 'praise' | 'complaint', corpus: string, fallback: RadarTheme[]) {
  if (!Array.isArray(value) || !value.length) return fallback;
  const themes = value
    .map((item) => {
      if (!item || typeof item !== 'object') return null;
      const row = item as Record<string, unknown>;
      const theme = asString(row.theme, 80);
      if (!theme) return null;
      return { kind, theme, quotes: keepQuotes(row.quotes, corpus, fallback[0]?.quotes ?? []) };
    })
    .filter((item): item is RadarTheme => Boolean(item))
    .slice(0, 5);
  return themes.length ? themes : fallback;
}

function refineGaps(value: unknown, corpus: string, fallback: RadarGap[]) {
  if (!Array.isArray(value) || !value.length) return fallback;
  const gaps = value
    .map((item) => {
      if (!item || typeof item !== 'object') return null;
      const row = item as Record<string, unknown>;
      const gap = asString(row.gap, 80);
      const evidence = asString(row.evidence, 280);
      if (!gap || !evidence) return null;
      return { gap, evidence, quotes: keepQuotes(row.quotes, corpus, []) };
    })
    .filter((item): item is RadarGap => Boolean(item))
    .slice(0, 6);
  return gaps.length ? gaps : fallback;
}

function refinePosts(value: unknown, corpus: string, fallback: RadarPost[]) {
  if (!Array.isArray(value) || value.length < 5) return fallback;
  const posts = value.slice(0, 5).map((item, index) => {
    if (!item || typeof item !== 'object') return fallback[index];
    const row = item as Record<string, unknown>;
    const title = asString(row.title, 80) || fallback[index].title;
    const body = asString(row.body, 700) || fallback[index].body;
    const quoted = [...body.matchAll(/[“"]([^”"]{12,})[”"]/g)].map((match) => match[1]);
    if (quoted.some((quote) => !quoteInCorpus(quote, corpus))) return fallback[index];
    return { title, body, basedOn: asString(row.basedOn, 160) || fallback[index].basedOn };
  });
  return posts.length === 5 ? posts : fallback;
}

function refineFaqs(value: unknown, corpus: string, fallback: RadarFaq[]) {
  if (!Array.isArray(value) || value.length < 5) return fallback;
  const faqs = value.slice(0, 5).map((item, index) => {
    if (!item || typeof item !== 'object') return fallback[index];
    const row = item as Record<string, unknown>;
    const q = asString(row.q, 140) || fallback[index].q;
    const a = asString(row.a, 700) || fallback[index].a;
    const quoted = [...a.matchAll(/[“"]([^”"]{12,})[”"]/g)].map((match) => match[1]);
    if (quoted.some((quote) => !quoteInCorpus(quote, corpus))) return fallback[index];
    return { q, a };
  });
  return faqs.length === 5 ? faqs : fallback;
}
