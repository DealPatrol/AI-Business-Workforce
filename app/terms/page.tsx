import type { Metadata } from 'next';
import Link from 'next/link';
import { SuiteShell } from '@/components/suite/SuiteShell';
import styles from '@/components/suite/suite.module.css';
import { urlsForRequest } from '@/lib/seo/host-metadata';
import { requestHost } from '@/lib/seo/request-host';
import { isExecutiveReceptionistHost } from '@/lib/site-url';
import { metadataTitle, pageSeo, renderedTitle } from '@/lib/seo/pages';

const seo = pageSeo('/terms');
const title = renderedTitle(seo);
const description = seo.description;

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const { canonical, openGraphUrl } = await urlsForRequest('/terms', '/terms');
  // On executivereceptionist.com the legal pages carry that brand instead of the Front Porch Growth suffix.
  const executiveHost = isExecutiveReceptionistHost(await requestHost());
  const siteName = executiveHost ? 'Executive Receptionist' : 'Front Porch Growth';
  const executiveTitle = 'Terms | Executive Receptionist';
  const pageTitle = executiveHost ? executiveTitle : title;
  return {
    title: executiveHost ? { absolute: executiveTitle } : metadataTitle(seo),
    description,
    alternates: { canonical },
    openGraph: { images: ['/og-default.png'],
      title: pageTitle,
      description,
      url: openGraphUrl,
      siteName,
      type: 'website',
    },
    twitter: { images: ['/og-default.png'],
      card: 'summary_large_image',
      title: pageTitle,
      description,
    },
  };
}

export default async function TermsPage() {
  const executive = isExecutiveReceptionistHost(await requestHost());
  return (
    <SuiteShell executive={executive}>
      <article className={styles.legal}>
        <h1>Terms</h1>
        <p>
          This site is operated by Cole Collins DBA Executive Receptionist. These terms cover the public site at this domain, including YardMailer postcards, Executive Receptionist, Lead Finder, and the invoicing waitlist.
        </p>
        <h2>Postcards</h2>
        <p>
          YardMailer postcards are a $127 one-time setup, charged once per customer, plus $3.54 per 4×6 card or $4.95 per 6×9 card. Postage, printing, and mailing are included. Orders start at 100 cards. AI designs the card, then it is printed and mailed directly to the homeowners. Checkout is a one-time Stripe payment. There is no monthly postcard plan.
        </p>
        <h2>Executive Receptionist</h2>
        <p>
          New Executive Receptionist subscriptions have no setup fee and are month to month. Core is $397 a month with 300 AI voice minutes, then $0.35 per minute. Core + Answer is $594 a month (Core plus the AI Answer Guarantee). Elite is $789 a month with 1,000 AI voice minutes, then $0.25 per minute, and includes the AI Answer Guarantee at no extra charge. The standalone AI Answer Guarantee is $297 a month, with no receptionist. Minutes past the included allowance on Core and Elite are charged at that plan’s per-minute rate and added to the next invoice. They are not charged as a Checkout line item. Every plan renews automatically each month until you cancel, and you can cancel anytime; cancellation stops future renewals. There is no free plan or free trial. New Core and Elite subscriptions have a 30-day money-back guarantee: if you are not satisfied within 30 days of signing up, email colecollins763@gmail.com and the first month&apos;s subscription is refunded. Extra minutes billed after the first month are not covered. Catch-5 also applies to Core, Core + Answer, and Elite: If Ava doesn&apos;t catch at least 5 missed calls in your first 30 days, your next month is free. Spam, vendors, and wrong numbers don&apos;t count, and spam is credited. Overflow ($25 a month, 60 minutes, then $1.00 per minute), Starter ($79 a month, 100 minutes, first month $1), Growth ($197 a month, 300 minutes), Pro ($397 a month, 1,200 minutes), and the original Elite ($789 a month, 2,000 minutes, no overage) are grandfathered. Subscribers already on those plans keep the allowance and overage terms they were sold: Overflow bills $1.00 per minute after 60 on the next invoice, and Starter, Growth, Pro, and the original Elite have no per-minute overage. Those prices are Executive Receptionist’s. They are not the postcard prices. A phone number is attached by a person after setup. The browser demo is not a live business line.
        </p>
        <h2>SMS missed-call callbacks</h2>
        <p>
          Caller callback texts are sent as Executive Receptionist on behalf of a participating client business. Full
          program terms, including who receives texts, frequency, STOP/HELP, and contact at (256) 595-3354, are on the{' '}
          <Link href="/sms">SMS terms</Link> page.
        </p>
        <h2>SMS lead alerts</h2>
        <p>
          <strong>Program name:</strong> Executive Receptionist lead alerts.
        </p>
        <p>
          <strong>What you&apos;ll get:</strong> Text messages sent to the mobile number you gave during setup, telling you about a
          new lead after Executive Receptionist answers a call for your business (caller name, callback number, and what
          they need). We do not send marketing texts. Messages may include a callback phone number.
        </p>
        <p>
          <strong>How to join:</strong> Check the SMS consent box on the Executive Receptionist setup form. Agreeing is not a
          condition of buying or using any service. If you don&apos;t agree, lead alerts come to you by email only.
        </p>
        <p>
          <strong>Frequency:</strong> Message frequency varies with how many calls we take for your business.
        </p>
        <p>
          <strong>Cost:</strong> Message and data rates may apply. Executive Receptionist does not charge a separate fee for these
          texts. Your mobile carrier may charge you for messages.
        </p>
        <p>
          <strong>Opt out:</strong> Reply STOP at any time to stop receiving texts. You will get one confirmation text, and you will
          not get more lead texts after that. Lead alerts will still go to your email. Reply START to turn texts back on.
        </p>
        <p>
          <strong>Help:</strong> Reply HELP for help, or contact us at{' '}
          <a href="mailto:colecollins763@gmail.com">colecollins763@gmail.com</a>.
        </p>
        <p>
          <strong>Carriers:</strong> Carriers and Executive Receptionist are not liable for delayed or undelivered messages.
          Message delivery is subject to effective transmission by your wireless carrier and is not guaranteed.
        </p>
        <p>
          <strong>Privacy:</strong> We do not share mobile numbers or text opt-in data with third parties or affiliates for
          marketing. See our <Link href="/privacy">Privacy Policy</Link>.
        </p>
        <p>
          <strong>Supported carriers:</strong> Major US carriers. Texts may not reach all numbers or carriers.
        </p>

        <h2>Lead Finder</h2>
        <p>
          Lead Finder is a signed-in workspace. Prospect email does not send unless COLD_EMAIL_ENABLED is turned on, and the shipping transport is a stub that does not deliver mail. Approved drafts, a physical mailing address, and a working unsubscribe link are required before a send can be attempted. Unsubscribe requests at /prospector/unsubscribe are public and do not need an account.
        </p>
        <h2>Invoicing</h2>
        <p>
          Invoicing is not for sale. The waitlist stores the email, and any name or business you add, in a private table. Joining the list does not start a subscription and does not send you email.
        </p>
        <h2>Contact</h2>
        <p>
          Questions: <a href="mailto:colecollins763@gmail.com">colecollins763@gmail.com</a>. Privacy details are on the <Link href="/privacy">privacy page</Link>.
        </p>
      </article>
    </SuiteShell>
  );
}
