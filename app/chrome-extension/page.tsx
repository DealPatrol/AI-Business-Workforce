import Link from 'next/link';
import { SuiteShell } from '@/components/suite/SuiteShell';
import { ClosingCards, Crumbs, FaqList, JsonLd } from '@/components/fpg/Blocks';
import styles from '@/components/fpg/fpg.module.css';
import { breadcrumbNode, fpgMetadata } from '@/lib/fpg/seo';
import { FPG_PUBLIC_EMAIL } from '@/lib/fpg/site';
import { jsonLdGraph } from '@/lib/ava/structured-data';
import { FRONT_PORCH_GROWTH_ORIGIN, absoluteUrl } from '@/lib/site-url';

const PATH = '/chrome-extension';
const PRIVACY_PATH = '/chrome-extension/privacy';

/**
 * Paste the Chrome Web Store listing URL here after Google approves it.
 * Leave this empty until then. The page shows install instructions either way.
 */
const STORE_URL: string = '';

export const metadata = fpgMetadata(PATH);

const CHECKS = [
  { title: 'Structured data', body: 'A LocalBusiness (or a trade type such as HVACBusiness or Plumber) that names the shop, with a phone number and address when the page has them.' },
  { title: 'Google listing', body: 'You are on the Google Maps listing, or the website links to one.' },
  { title: 'Reviews', body: 'A review count on the listing, or a review count in the page’s structured data.' },
  { title: 'FAQ content', body: 'An FAQ section or FAQ schema. On a Maps listing, a Q&A block counts. The questions page usually lives on the website.' },
  { title: 'Name, address, phone', body: 'The name, a phone number, and a town or street address, and they agree when the page states them twice.' },
];

const STEPS = [
  { n: '1', title: 'Open the listing or the website', body: 'A Google Maps business panel, or the shop’s own site. A Google search results page is not enough.' },
  { n: '2', title: 'Click the icon', body: 'The popup reads that tab and shows the five signals. Nothing is sent to us.' },
  { n: '3', title: 'Open the free audit', body: 'The button goes to the Are you the answer? form with the business name, website, and town filled in when the page showed them.' },
];

const FAQS = [
  {
    q: 'Does the extension ask ChatGPT?',
    a: 'No. It does not ask ChatGPT, Perplexity, Google, or Gemini. It reads the page you have open. A “likely” result means those public signals are in place. It is not a promise that an AI tool will name the shop. The free audit is the live check.',
  },
  {
    q: 'Is it free?',
    a: 'Yes. The extension is free, and the audit request is free. You do not need an account or a card to run the check.',
  },
  {
    q: 'What leaves my browser?',
    a: 'The check does not. If you click Get the free audit, your browser opens our site with the business name, website, and town in the link, when the page showed them. We receive that only if you send the form.',
  },
  {
    q: 'Which pages does it work on?',
    a: 'A Google Maps business listing, or the business’s own website. It cannot read Chrome’s own pages, such as the new tab page.',
  },
];

export default function ChromeExtensionPage() {
  const crumbs = [
    { name: 'Home', path: '/' },
    { name: 'Free tools', path: '/free-tools' },
    { name: 'Chrome extension', path: PATH },
  ];
  const storeReady = STORE_URL.startsWith('https://');
  const data = jsonLdGraph([
    {
      '@type': 'SoftwareApplication',
      name: 'Are you the answer?',
      applicationCategory: 'BrowserApplication',
      operatingSystem: 'Chrome',
      url: absoluteUrl(FRONT_PORCH_GROWTH_ORIGIN, PATH),
      description: 'Free Chrome extension that checks a Google Maps listing or a business website for the public signals AI answer engines use.',
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
      publisher: { '@type': 'Organization', name: 'Front Porch Growth', url: absoluteUrl(FRONT_PORCH_GROWTH_ORIGIN, '/') },
    },
    breadcrumbNode(crumbs),
  ]);

  return (
    <SuiteShell>
      <JsonLd data={data} />
      <div className={styles.wrap}>
        <Crumbs items={crumbs} />
        <section className={styles.hero}>
          <span className={styles.eyebrow}>Free Chrome extension</span>
          <h1>Are you the answer?</h1>
          <p className={styles.lede}>
            Open a Google Maps listing or a business website, click the icon, and see whether the public signals AI answer engines use are on that page. The check stays on your device. It does not ask ChatGPT.
          </p>
          <div className={styles.actions}>
            <a className={styles.primary} href="#install">
              {storeReady ? 'Install the free extension' : 'How to install'}
            </a>
            <Link className={styles.secondary} href={PRIVACY_PATH}>
              Privacy policy
            </Link>
          </div>
          <p className={styles.fine}>
            A strong result means the signals are in place. It is not a promise the shop will be named. The{' '}
            <Link href="/are-you-the-answer">free audit</Link> is the live check.
          </p>
          <figure className={styles.sample}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/chrome-extension-popup.png"
              alt="Sample Are you the answer? popup for a fictional Cullman HVAC shop on Google Maps. Not a live AI result."
              width={380}
              height={600}
              style={{ width: 'min(380px, 100%)', height: 'auto', display: 'block' }}
            />
            <figcaption className={styles.fine}>Sample popup for a fictional shop. Not a live result.</figcaption>
          </figure>
        </section>

        <section className={styles.section}>
          <span className={styles.kicker}>What it reads</span>
          <h2 className={styles.h2}>Five signals, on the page you already have open.</h2>
          <ul className={styles.grid3}>
            {CHECKS.map((item) => (
              <li key={item.title} className={styles.card}>
                <h3>{item.title}</h3>
                <p>{item.body}</p>
              </li>
            ))}
          </ul>
        </section>

        <section className={styles.section}>
          <span className={styles.kicker}>How it works</span>
          <h2 className={styles.h2}>Click the icon. Then open the audit if you want a person to run it.</h2>
          <ol className={styles.grid3}>
            {STEPS.map((step) => (
              <li key={step.n} className={styles.card}>
                <span className={styles.num}>{step.n}</span>
                <h3>{step.title}</h3>
                <p>{step.body}</p>
              </li>
            ))}
          </ol>
          <p className={styles.body}>
            The audit link can include the business name, website, and town. The phone number on the listing is used only for the on-screen check and is not added to the link.
          </p>
        </section>

        <section className={styles.section} id="install">
          <span className={styles.kicker}>Install</span>
          <h2 className={styles.h2}>Free. No broad site access.</h2>
          <p className={styles.body}>
            The extension uses two permissions, activeTab and scripting. It can read a tab only after you click the icon, and only that tab. It does not run in the background, and it does not crawl Google.
          </p>
          {storeReady ? (
            <div className={styles.actions}>
              <a className={styles.primary} href={STORE_URL}>
                Add to Chrome
              </a>
            </div>
          ) : (
            <p className={styles.body}>
              The Chrome Web Store listing is not public yet. When it is, the install button will be on this page. The extension stays free.
            </p>
          )}
          <p className={styles.fine}>
            Privacy policy:{' '}
            <Link href={PRIVACY_PATH}>frontporchgrowth.com/chrome-extension/privacy</Link>. Questions:{' '}
            <a href={`mailto:${FPG_PUBLIC_EMAIL}`}>{FPG_PUBLIC_EMAIL}</a>.
          </p>
        </section>

        <section className={styles.section}>
          <span className={styles.kicker}>Questions</span>
          <h2 className={styles.h2}>Straight answers</h2>
          <FaqList faqs={FAQS} />
        </section>

        <ClosingCards />
      </div>
    </SuiteShell>
  );
}
