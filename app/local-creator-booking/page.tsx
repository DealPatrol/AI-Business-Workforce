import Link from 'next/link';
import { LocalCreatorBooking } from '@/components/fpg/LocalCreatorBooking';
import { LocalCreatorInquiryForm } from '@/components/fpg/LocalCreatorInquiryForm';
import { FpgToolPage } from '@/components/fpg/ToolPage';
import styles from '@/components/fpg/fpg.module.css';
import {
  CREATOR_CITY_PAGES,
  CREATOR_FAQS,
  CREATOR_H1,
  CREATOR_MANAGED_PRICE_LABEL,
  CREATOR_PATH as PATH,
  creatorCityPath,
} from '@/lib/fpg/local-creator-booking';
import { FPG_PUBLIC_EMAIL, FPG_PUBLIC_PHONE, FPG_PUBLIC_PHONE_HREF } from '@/lib/fpg/site';
import { fpgMetadata } from '@/lib/fpg/seo';

export const metadata = fpgMetadata(PATH);

export default function Page() {
  return (
    <FpgToolPage
      path={PATH}
      name="Local creator booking"
      h1={CREATOR_H1}
      lede="Short answer: add local Instagram, TikTok, or YouTube creators you found yourself, or upload a CSV. The tool scores fit from city, niche, and engagement, then writes a collaboration draft you can copy. Nothing is sent, posted, or booked. A labeled sample uses fictional creators."
      how={[
        'Save the restaurant or trade, city, and niche. Add an offer only if you will honor it.',
        'Open Instagram, TikTok, or YouTube search yourself. This page does not scrape those platforms.',
        'Add creators or upload a CSV with handle, platform, city, niche, and any engagement numbers you can see.',
        'Copy a draft. Every draft reminds the creator to disclose a sponsored or gifted collaboration.',
        'Track status and post URLs in this browser. The sample list is fictional and labeled.',
      ]}
      faqs={CREATOR_FAQS}
      next={{ href: '#managed-creators', label: 'See the display-only managed option' }}
    >
      <p className={styles.fine}>
        Demand signal, not our result: TryNearby’s founder has reported more than $1M ARR with 225+ restaurants paying $399/mo for booked local food-creator visits. Those figures are company-reported. Front Porch Growth does not operate TryNearby and does not claim that network.
      </p>
      <LocalCreatorBooking />
      <section className={styles.section}>
        <span className={styles.kicker}>Alabama food-creator guides</span>
        <h2 className={styles.h2}>Search by city, then score the list here</h2>
        <ul className={styles.linkList}>
          {CREATOR_CITY_PAGES.map((page) => (
            <li key={page.slug}>
              <Link href={creatorCityPath(page.slug)}>{page.h1}</Link>
            </li>
          ))}
        </ul>
      </section>
      <section className={styles.section} id="managed-creators">
        <span className={styles.kicker}>Optional · display only</span>
        <h2 className={styles.h2}>Managed local creator collaborations</h2>
        <p className={styles.body}>
          If you want Front Porch Growth to help run local creator collaborations each month, the display price is {CREATOR_MANAGED_PRICE_LABEL}. This is a
          display-only price. There is no checkout on this page, and existing prices on this site are unchanged. Creator fees, meals, or gifts are
          separate and are not collected here.
        </p>
        <p className={styles.body}>
          Use the form below, call <a href={FPG_PUBLIC_PHONE_HREF}>{FPG_PUBLIC_PHONE}</a>, or email{' '}
          <a href={`mailto:${FPG_PUBLIC_EMAIL}`}>{FPG_PUBLIC_EMAIL}</a>. Related:{' '}
          <Link href="/local-ad-campaign-builder">local ad campaign builder</Link>, <Link href="/trades">industries</Link>, and{' '}
          <Link href="/reputation">review requests</Link>.
        </p>
        <LocalCreatorInquiryForm />
      </section>
    </FpgToolPage>
  );
}
