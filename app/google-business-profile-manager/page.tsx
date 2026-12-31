import Link from 'next/link';
import { GbpManager } from '@/components/fpg/GbpManager';
import { GbpManagerInquiryForm } from '@/components/fpg/GbpManagerInquiryForm';
import { FpgToolPage } from '@/components/fpg/ToolPage';
import styles from '@/components/fpg/fpg.module.css';
import {
  GBP_MANAGER_FAQS,
  GBP_MANAGER_H1,
  GBP_MANAGER_PRICE_LABEL,
  GBP_MANAGER_PATH as PATH,
} from '@/lib/fpg/gbp-manager';
import { FPG_PUBLIC_EMAIL, FPG_PUBLIC_PHONE, FPG_PUBLIC_PHONE_HREF } from '@/lib/fpg/site';
import { fpgMetadata } from '@/lib/fpg/seo';

export const metadata = fpgMetadata(PATH);

export default function Page() {
  return (
    <FpgToolPage
      path={PATH}
      name="Google Business Profile manager"
      h1={GBP_MANAGER_H1}
      lede="Short answer: type your business details with no signup. You get a month of weekly Google Business Profile post drafts, draft replies to reviews you paste in, and a monthly report that uses only ranking and directory rows you enter. Edit, approve, copy, download, or print. Nothing is posted."
      how={[
        'Enter the business name, trade, and city. Add towns, services, phone, and an offer only if those facts are true.',
        'Paste customer reviews if you want reply drafts. The tool does not publish a reply.',
        'Type any ranking or directory listing rows you checked yourself. The report does not invent a rank or a citation.',
        'Edit each draft, mark the ones you approve, then copy, download, or print. Paste into Google yourself if you choose.',
        'A labeled sample demo is on the page with no signup. It uses a made-up shop and made-up sample ranks.',
      ]}
      faqs={GBP_MANAGER_FAQS}
      next={{ href: '#managed-gbp', label: 'See the managed starter' }}
    >
      <p className={styles.fine}>
        Demand signal, not our result: Local SEO Bot charges $99/mo and has reported $8,000 MRR from 62 subscribers. Those figures
        are the demand evidence for a $99 starter. Front Porch Growth does not operate Local SEO Bot.
      </p>
      <GbpManager />
      <section className={styles.section} id="managed-gbp">
        <span className={styles.kicker}>Optional</span>
        <h2 className={styles.h2}>Managed Google Business Profile starter</h2>
        <p className={styles.body}>
          If you want Front Porch Growth to draft weekly posts, review replies, and a monthly report for an Alabama trade, the
          starter is {GBP_MANAGER_PRICE_LABEL}. You approve each item. We confirm the price with you before anything is billed. You will not be charged on this page. This page does not connect to your Google account.
        </p>
        <p className={styles.body}>
          Existing Google profile setup stays $99 one time, and Profile Care stays $99/mo or $179/mo on{' '}
          <Link href="/google-profile/management">Google profile management</Link>. Use the form below, call{' '}
          <a href={FPG_PUBLIC_PHONE_HREF}>{FPG_PUBLIC_PHONE}</a>, or email <a href={`mailto:${FPG_PUBLIC_EMAIL}`}>{FPG_PUBLIC_EMAIL}</a>.
          Related: <Link href="/google-profile">Google Business Profile setup</Link>, <Link href="/reputation">review requests</Link>,{' '}
          <Link href="/agents/review-reply">review reply writer</Link>, <Link href="/trades">industries</Link>, and{' '}
          <Link href="/ai-search-visibility/huntsville-al">Huntsville AI search</Link>.
        </p>
        <GbpManagerInquiryForm />
      </section>
    </FpgToolPage>
  );
}
