import Link from 'next/link';
import { ErBreadcrumbs, ErShell, erStyles as s } from '@/components/er/ErSite';
import { ApplicantScreeningDemo } from '@/components/er/ApplicantScreeningDemo';
import { ApplicantScreeningForm } from '@/components/er/ApplicantScreeningForm';
import { breadcrumbNode, executiveReceptionistOrganization, faqNode, jsonLdGraph } from '@/lib/ava/structured-data';
import {
  APPLICANT_FAQS,
  APPLICANT_SCREENING_PAGE_DESCRIPTION,
  APPLICANT_SCREENING_PAGE_TITLE,
  APPLICANT_SCREENING_PATH as PATH,
  APPLICANT_SCREENING_PRICE_LABEL,
  consentChecklist,
} from '@/lib/er/applicant-screening';
import { erMetadata } from '@/lib/er/page-meta';

const URL = `https://executivereceptionist.com${PATH}`;

export const metadata = erMetadata(PATH, APPLICANT_SCREENING_PAGE_TITLE, APPLICANT_SCREENING_PAGE_DESCRIPTION);

export default function ApplicantScreeningPage() {
  const jsonLd = jsonLdGraph([
    executiveReceptionistOrganization(),
    {
      '@type': 'WebApplication',
      '@id': `${URL}#app`,
      name: 'Applicant pre-screening demo',
      url: URL,
      applicationCategory: 'BusinessApplication',
      operatingSystem: 'Web',
      isAccessibleForFree: true,
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    },
    {
      '@type': 'Service',
      '@id': `${URL}#addon`,
      name: 'Applicant screening add-on',
      description: `Display price ${APPLICANT_SCREENING_PRICE_LABEL}. No checkout on this page.`,
      offers: {
        '@type': 'Offer',
        price: '49',
        priceCurrency: 'USD',
        description: 'Display price only. No checkout on this page.',
      },
    },
    breadcrumbNode([
      ['Home', '/'],
      ['Free tools', '/tools'],
      ['Applicant screening', PATH],
    ]),
    faqNode(APPLICANT_FAQS),
  ]);

  return (
    <ErShell jsonLd={jsonLd}>
      <section className={s.hero}>
        <div className={s.wrap}>
          <ErBreadcrumbs items={[['Home', '/'], ['Free tools', '/tools'], ['Applicant screening', PATH]]} />
          <p className={s.eyebrow}>Add-on demo · templates · $0 to try</p>
          <h1>Pre-screen trade applicants after hours, without sending a text from this page.</h1>
          <p className={s.lede}>
            Pick HVAC, plumbing, electrical, roofing, or a general role. Edit the job questions, copy an after-hours draft, and paste a
            reply to see a summary and interview questions. All of it stays in your browser.
          </p>
          <p className={s.fine}>
            Add-on display price: {APPLICANT_SCREENING_PRICE_LABEL}. No checkout. Existing Ava plan prices are unchanged. Related:{' '}
            <Link href="/tools">free tools</Link>, <Link href="/hvac">HVAC answering</Link>, <Link href="/pricing">pricing</Link>,{' '}
            <Link href="/receptionist/book-a-demo">book a demo</Link>.
          </p>
        </div>
      </section>

      <section className={s.section}>
        <div className={s.wrap}>
          <h2>Try the screening demo</h2>
          <ApplicantScreeningDemo />
        </div>
      </section>

      <section className={s.section}>
        <div className={s.wrap}>
          <h2>Consent and hiring rules</h2>
          <ul className={s.list}>
            {consentChecklist().map((rule) => (
              <li key={rule}>{rule}</li>
            ))}
          </ul>
        </div>
      </section>

      <section className={s.section} id="pricing">
        <div className={s.wrap}>
          <h2>Applicant screening add-on</h2>
          <p>
            {APPLICANT_SCREENING_PRICE_LABEL} display only. This page does not take payment. Ask us, and we confirm scope before any
            invoice. Core, Elite, and other published receptionist prices stay the same.
          </p>
          <p>
            <a href="#contact">Ask about the add-on</a>
          </p>
        </div>
      </section>

      <section className={s.section}>
        <div className={s.wrap}>
          <h2>Questions</h2>
          {APPLICANT_FAQS.map((faq) => (
            <details key={faq.q}>
              <summary>{faq.q}</summary>
              <p>{faq.a}</p>
            </details>
          ))}
        </div>
      </section>

      <section className={s.section} id="contact">
        <div className={s.wrap}>
          <h2>Ask about the add-on</h2>
          <p>Use the same contact form as the rest of Executive Receptionist. Nothing is billed here.</p>
          <ApplicantScreeningForm />
        </div>
      </section>
    </ErShell>
  );
}
