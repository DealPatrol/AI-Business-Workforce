import Link from 'next/link';
import { SuiteShell } from '@/components/suite/SuiteShell';
import { Crumbs, JsonLd } from '@/components/fpg/Blocks';
import styles from '@/components/fpg/fpg.module.css';
import { breadcrumbNode, fpgMetadata } from '@/lib/fpg/seo';
import { FPG_PUBLIC_EMAIL } from '@/lib/fpg/site';
import { jsonLdGraph } from '@/lib/ava/structured-data';
import { FRONT_PORCH_GROWTH_ORIGIN, absoluteUrl } from '@/lib/site-url';

const PATH = '/chrome-extension/privacy';
export const metadata = fpgMetadata(PATH);

export default function ChromeExtensionPrivacyPage() {
  const crumbs = [
    { name: 'Home', path: '/' },
    { name: 'Chrome extension', path: '/chrome-extension' },
    { name: 'Privacy', path: PATH },
  ];
  const data = jsonLdGraph([
    {
      '@type': 'WebPage',
      name: 'Chrome extension privacy',
      url: absoluteUrl(FRONT_PORCH_GROWTH_ORIGIN, PATH),
      description: 'Privacy policy for the free Are you the answer? Chrome extension.',
      isPartOf: { '@type': 'WebSite', name: 'Front Porch Growth', url: absoluteUrl(FRONT_PORCH_GROWTH_ORIGIN, '/') },
    },
    breadcrumbNode(crumbs),
  ]);

  return (
    <SuiteShell>
      <JsonLd data={data} />
      <div className={styles.wrap}>
        <Crumbs items={crumbs} />
        <article className={styles.hero}>
          <span className={styles.eyebrow}>Privacy</span>
          <h1>Privacy policy for the Are you the answer? Chrome extension</h1>
          <p className={styles.lede}>
            Front Porch Growth, run by Cole Collins in Hanceville, Alabama, makes this free Chrome extension. Email{' '}
            <a href={`mailto:${FPG_PUBLIC_EMAIL}`}>{FPG_PUBLIC_EMAIL}</a>.
          </p>

          <h2 className={styles.h2}>What the check does</h2>
          <p className={styles.body}>The check runs on your device.</p>
          <p className={styles.body}>
            When you click the icon, the extension reads the tab you are viewing. It looks for a business name, town, website, trade, structured data, a Google listing, reviews, FAQ content, and whether the name, address, and phone agree. That read stays in the popup. It does not ask ChatGPT, Perplexity, Google, or Gemini. We do not receive the page, the score, or the phone number on the listing.
          </p>
          <p className={styles.body}>
            The extension has no account, no ads, and no analytics. It does not run in the background, and it does not crawl Google.
          </p>

          <h2 className={styles.h2}>Permissions</h2>
          <p className={styles.body}>Permissions are activeTab and scripting.</p>
          <p className={styles.body}>
            activeTab lets the extension see the address of the tab you are on, only after you click the icon. scripting runs the check on that same tab. There are no host permissions, so it cannot read other tabs, or sites you have not opened it on.
          </p>

          <h2 className={styles.h2}>The audit link</h2>
          <p className={styles.body}>
            If you click Get the free audit, your browser opens <Link href="/are-you-the-answer">the audit form</Link> with the business name, website, and town in the address, when the page showed them, plus the trade when we could tell it. The phone number on the page is not added to that link.
          </p>
          <p className={styles.body}>
            We receive those details only if you send the form on that page. The form also asks for your name, email, and an optional phone number so we can email the one-page report. We use that to prepare the report. We do not sell this information.
          </p>

          <h2 className={styles.h2}>Chrome Web Store</h2>
          <p className={styles.body}>
            If you install from the Chrome Web Store, Google’s own privacy policy covers the store account. That is Google, not Front Porch Growth.
          </p>

          <h2 className={styles.h2}>Changes</h2>
          <p className={styles.body}>
            If this policy changes, the new version will be posted on this page. The copy inside the extension says the same thing.
          </p>
        </article>
      </div>
    </SuiteShell>
  );
}
