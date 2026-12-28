import Link from 'next/link';
import { Suspense } from 'react';
import { Top3Calculator } from '@/components/fpg/Top3Calculator';
import { FpgToolPage } from '@/components/fpg/ToolPage';
import styles from '@/components/fpg/fpg.module.css';
import { GapReportForm } from '@/components/visibility/GapReportForm';
import { fpgMetadata } from '@/lib/fpg/seo';
import { TOP3_CALCULATOR_PATH as PATH, TOP3_FAQS, TOP3_SOURCES } from '@/lib/fpg/top3-calculator';

export const metadata = fpgMetadata(PATH);

export default function Page() {
  return (
    <FpgToolPage
      path={PATH}
      name="Top-3 SEO ranking gap calculator"
      h1="How far is this site from Google’s Top 3?"
      lede="Short answer: there is no universal post count. Enter your counts and the Top-3 competitor medians for 10 buyer keywords. You get the remaining gap and a 13-week production pace you can reuse for any client."
      how={[
        'Pick a target rank. #3 uses a 1.00× buffer, #2 uses 1.15×, and #1 uses 1.30× on competitor-relative counts.',
        'Referring-domain target = ceil(Top-3 median × buffer). Core pages target 10. Supporting blogs target ceil(max(competitor blogs, 30) × buffer).',
        'Each core page needs 6 on-page placements and 1 video. Social posts = 3 × (new pages + posts + videos) + 39 brand posts over 13 weeks, labeled indirect.',
        'Local shops also see Google review targets, 40 core citations, 1 Google Business Profile post a week, and a Core Web Vitals checklist.',
        'Replace every preset median with the real Top-3 numbers from live Google results before you treat the plan as a client roadmap.',
      ]}
      faqs={TOP3_FAQS}
      next={{ href: '/ai-visibility', label: 'Grade the site free' }}
    >
      <Suspense fallback={<p className={styles.fine}>Loading the calculator…</p>}>
        <Top3Calculator />
      </Suspense>

      <section className={styles.section} id="workflow">
        <span className={styles.kicker}>15-minute free-tools workflow</span>
        <h2 className={styles.h2}>Gather real Top-3 medians for any 10 buyer keywords</h2>
        <ol className={styles.list}>
          <li>Write the 10 highest-intent buyer keywords, such as “HVAC repair Cullman” or “best invoicing software for plumbers.” Skip vanity terms.</li>
          <li>Search each keyword in Google. Open the current Top-3 organic results, ignoring ads and map-pack listings unless you are scoring the local pack separately.</li>
          <li>In Google Search Console, note which of those queries you already get impressions for, and which landing page Google shows.</li>
          <li>
            Paste each Top-3 URL into the free{' '}
            <a href="https://ahrefs.com/backlink-checker" rel="noreferrer">
              Ahrefs Backlink Checker
            </a>{' '}
            and record referring domains. Use the median of those Top-3 counts, not the average of page one.
          </li>
          <li>Open each competitor sitemap, usually at /sitemap.xml. Count dedicated service or product pages and supporting posts that match the 10 keywords.</li>
          <li>For a local shop, open each Top-3 Google Business Profile and record review counts. Then replace the calculator defaults and copy the 90-day plan.</li>
        </ol>
      </section>

      <section className={styles.section} id="sources">
        <span className={styles.kicker}>Sourced benchmarks and methodology</span>
        <h2 className={styles.h2}>Published studies, then configurable planning multipliers</h2>
        <p className={styles.body}>
          Study numbers below are published benchmarks. The 1.15× / 1.30× rank buffers, the floor of 30 supporting posts, 6
          on-page placements, 10 videos, 40 citations, and the social formula are planning rules you can edit by changing
          the competitor medians. They are not Google ranking quotas.
        </p>
        <ul className={styles.list}>
          {TOP3_SOURCES.map((source) => (
            <li key={source.url}>
              <a href={source.url} rel="noreferrer">
                {source.label}
              </a>
              {source.kind === 'study' ? ' (published study)' : source.kind === 'google' ? ' (Google documentation)' : ' (free tool)'}: {source.note}
            </li>
          ))}
        </ul>
      </section>

      <section className={styles.section} id="gap-report">
        <span className={styles.kicker}>Want us to check?</span>
        <h2 className={styles.h2}>Free Gap Report: who Google and AI name instead of you</h2>
        <p className={styles.body}>
          We ask the questions your customers ask, show who gets named, and list the fixes that matter most. Call{' '}
          <a href="tel:+12565953354">(256) 595-3354</a> or send the form.
        </p>
        <GapReportForm source="Top-3 SEO ranking gap calculator" />
        <p className={styles.fine}>
          Related: <Link href="/ai-visibility">SEO and AI visibility grader</Link> · <Link href="/are-you-the-answer">Are you the answer? free audit</Link>.
        </p>
      </section>
    </FpgToolPage>
  );
}
