import Link from 'next/link';
import { LocalAdCampaignBuilder } from '@/components/fpg/LocalAdCampaignBuilder';
import { FpgToolPage } from '@/components/fpg/ToolPage';
import styles from '@/components/fpg/fpg.module.css';
import {
  LOCAL_AD_FAQS,
  LOCAL_AD_H1,
  LOCAL_AD_MANAGED_PRICE_LABEL,
  LOCAL_AD_PATH as PATH,
} from '@/lib/fpg/local-ad-campaign';
import { FPG_PUBLIC_EMAIL, FPG_PUBLIC_PHONE, FPG_PUBLIC_PHONE_HREF } from '@/lib/fpg/site';
import { fpgMetadata } from '@/lib/fpg/seo';

export const metadata = fpgMetadata(PATH);

export default function Page() {
  return (
    <FpgToolPage
      path={PATH}
      name="Local ad campaign builder"
      h1={LOCAL_AD_H1}
      lede="Short answer: type your business name, city, service, offer, and audience. You get Google search ads that stay inside the character limits, Facebook and Instagram ads, suggested keywords and negative keywords, and a simple A/B plan. Copy or download the draft. Nothing is published."
      how={[
        'Enter the business name, city, and service. Add an offer or audience only if those facts are true.',
        'The builder writes Google headlines (30 characters), descriptions (90), and display paths (15), plus Facebook and Instagram lines.',
        'Copy or download the campaign. Paste it into Google Ads or Meta Ads Manager yourself if you choose to run ads.',
        'Use the A/B plan to test two versions. This page does not read results from an ad account.',
        'A labeled sample campaign is on the page with no signup. It uses a made-up shop.',
      ]}
      faqs={LOCAL_AD_FAQS}
      next={{ href: '/about', label: 'Ask about managed monthly ads' }}
    >
      <LocalAdCampaignBuilder />
      <section className={styles.section} id="managed-ads">
        <span className={styles.kicker}>Optional</span>
        <h2 className={styles.h2}>Managed monthly ads</h2>
        <p className={styles.body}>
          If you want Front Porch Growth to write and manage local ads each month, the price is {LOCAL_AD_MANAGED_PRICE_LABEL}. We confirm the price with you before anything is billed. You will not be charged on this page. Ad spend paid to Google or Meta is
          separate and is not collected here.
        </p>
        <p className={styles.body}>
          Ask on the existing <Link href="/about">About</Link> page, call{' '}
          <a href={FPG_PUBLIC_PHONE_HREF}>{FPG_PUBLIC_PHONE}</a>, or email <a href={`mailto:${FPG_PUBLIC_EMAIL}`}>{FPG_PUBLIC_EMAIL}</a>. Related:{' '}
          <Link href="/agents/job-ad">job and ad writer</Link>, <Link href="/google-profile">Google Business Profile setup</Link>,{' '}
          <Link href="/local-creator-booking">local creator booking</Link>,{' '}
          <Link href="/google-business-profile-manager">Google Business Profile manager</Link>, and <Link href="/trades">industries</Link>.
        </p>
      </section>
    </FpgToolPage>
  );
}
