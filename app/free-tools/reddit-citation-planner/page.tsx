import Link from 'next/link';
import { RedditCitationPlanner } from '@/components/fpg/RedditCitationPlanner';
import { FpgToolPage } from '@/components/fpg/ToolPage';
import styles from '@/components/fpg/fpg.module.css';
import { GapReportForm } from '@/components/visibility/GapReportForm';
import { CITATION_SPRINT_PAYMENT_URL } from '@/lib/fpg/aeo-offer';
import { REDDIT_CITATION_PATH as PATH } from '@/lib/fpg/reddit-citations';
import { fpgMetadata } from '@/lib/fpg/seo';

export const metadata = fpgMetadata(PATH);

const FAQS = [
  { q: 'Why Reddit?', a: 'When someone asks ChatGPT, Perplexity or Google’s AI who to hire locally, the answers often cite Reddit threads, because they are real people comparing real companies. If your business is recommended in those threads, AI is more likely to name you.' },
  { q: 'Can I post about my own business?', a: 'Yes, as long as you say you own it and follow the subreddit’s rules. Hidden promotion and fake accounts break Reddit’s rules and FTC endorsement guidance, and get removed.' },
  { q: 'How long does it take to show up?', a: 'There is no promised timeline. Test the same questions each month and log how many name you.' },
];

export default function Page() {
  return (
    <FpgToolPage
      path={PATH}
      name="Reddit citation planner"
      h1="Get named when people ask AI who to call."
      lede="Short answer: AI assistants quote Reddit threads when people ask who to hire. Test the questions your customers ask, find the local threads AI is reading, and leave a helpful, disclosed answer as the owner."
      how={[
        '1. Type your trade, town and services.',
        '2. Open each question in ChatGPT, Perplexity and Google, and tick it when you are named. Log it monthly.',
        '3. Open the Reddit searches and find threads where locals ask for a recommendation.',
        '4. Reply from your own account with the disclosed answer, edited to fit the thread.',
      ]}
      faqs={FAQS}
      next={{ href: '/ai-search-visibility', label: 'See AI Search Visibility plans' }}
    >
      <RedditCitationPlanner />
      <section className={styles.section} id="gap-report">
        <span className={styles.kicker}>Want us to check?</span>
        <h2 className={styles.h2}>Free Gap Report: who AI names instead of you</h2>
        <p className={styles.body}>
          We ask the questions your customers ask, show who AI names, and list the fixes that matter most. Want it done now? The{' '}
          <a href={CITATION_SPRINT_PAYMENT_URL}>Citation Sprint</a> does the fixes for you.
        </p>
        <GapReportForm source="Reddit citation planner" />
        <p className={styles.fine}>
          Related: <Link href="/free-tools/ai-business-facts-generator">AI business facts generator</Link> ·{' '}
          <Link href="/who-does-ai-cite">who does AI cite</Link>.
        </p>
      </section>
    </FpgToolPage>
  );
}
