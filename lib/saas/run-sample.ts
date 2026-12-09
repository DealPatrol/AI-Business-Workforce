/**
 * Fetches a public SaaS homepage and the three root files, then scores on-site signals.
 * An optional one-paragraph summary is added only when OPENAI_API_KEY is already set.
 * The score itself never depends on that key, and this module never asks an assistant
 * whether the product is cited.
 */
import OpenAI from 'openai';
import { graderFetch, type GraderFetchResult } from '@/lib/grader/fetch';
import { PublicFetchError } from '@/lib/prospector/errors';
import { acceptSaasSummary, assertSaasUrl, scoreSaasSite, type FetchedText, type SaasScore } from '@/lib/saas/score';

export type SaasSampleReport = SaasScore & {
  requestedUrl: string;
  finalUrl: string;
  checkedAt: string;
  summary: string | null;
  truncated: boolean;
};

function toFile(result: GraderFetchResult | null): FetchedText {
  if (!result) return null;
  return { status: result.status, body: result.body, contentType: result.contentType };
}

async function optionalFetch(url: string, accept: string) {
  try {
    return await graderFetch(url, { timeoutMs: 5_000, maxBytes: 200_000, accept });
  } catch {
    return null;
  }
}

async function maybeSummarize(score: SaasScore, finalUrl: string): Promise<string | null> {
  const apiKey = process.env.OPENAI_API_KEY?.trim();
  if (!apiKey) return null;
  const lines = score.checks.map((check) => `${check.status.toUpperCase()} ${check.label}: ${check.found}`).join('\n');
  const instructions = [
    'Write one short paragraph, under 80 words, summarizing these on-site website checks for the site owner.',
    'Use only the check results below. Do not claim the product is or is not cited by ChatGPT, Perplexity, Claude, Google, or any other assistant.',
    'Do not invent traffic, rankings, customers, or results. Do not add a pitch.',
    `Site: ${finalUrl}`,
    `Score: ${score.score}/100 (${score.grade}).`,
    lines,
  ].join('\n');
  try {
    const client = new OpenAI({ apiKey, timeout: 8_000, maxRetries: 0 });
    const response = await client.responses.create({
      model: process.env.OPENAI_AUDIT_MODEL || 'gpt-5-mini',
      input: instructions,
    });
    return acceptSaasSummary(response.output_text || '');
  } catch (error) {
    console.error('saas sample summary skipped', error instanceof Error ? error.message : error);
    return null;
  }
}

export async function runSaasSample(rawUrl: string): Promise<SaasSampleReport> {
  const requested = assertSaasUrl(rawUrl);
  const page = await graderFetch(requested.toString(), { timeoutMs: 8_000, maxBytes: 1_000_000 });
  if (page.status >= 400) {
    throw new PublicFetchError(`That website answered with HTTP ${page.status}, so the homepage could not be read.`);
  }
  if (page.contentType && !/html|xml|text\/plain/i.test(page.contentType)) {
    throw new PublicFetchError('That address did not return a web page.');
  }

  const final = new URL(page.finalUrl);
  const origin = final.origin;
  const [robots, sitemap, llms] = await Promise.all([
    optionalFetch(`${origin}/robots.txt`, 'text/plain,*/*;q=0.5'),
    optionalFetch(`${origin}/sitemap.xml`, 'application/xml,text/xml,text/plain,*/*;q=0.5'),
    optionalFetch(`${origin}/llms.txt`, 'text/plain,*/*;q=0.5'),
  ]);

  const scored = scoreSaasSite({
    finalUrl: page.finalUrl,
    homepageHtml: page.body,
    truncated: page.truncated,
    robots: toFile(robots),
    sitemap: toFile(sitemap),
    llms: toFile(llms),
  });
  const summary = await maybeSummarize(scored, page.finalUrl);
  return {
    ...scored,
    requestedUrl: requested.toString(),
    finalUrl: page.finalUrl,
    checkedAt: new Date().toISOString(),
    summary,
    truncated: page.truncated,
  };
}
