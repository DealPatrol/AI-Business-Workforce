'use client';

import { useId, useState, type FormEvent } from 'react';
import { useSearchParams } from 'next/navigation';
import styles from '@/components/visibility/visibility.module.css';
import type { CitationReport, CitationRow } from '@/lib/citations/report';
import { auditPrefillFromSearch } from '@/lib/fpg/audit-prefill';

const CONTACT = 'hello@frontporchgrowth.com';

const STATUS_LABEL = { yes: 'Yes', no: 'No', unknown: 'Unknown' } as const;

export function CitationChecker() {
  const id = useId();
  const prefill = auditPrefillFromSearch(useSearchParams());
  const [state, setState] = useState<'idle' | 'sending' | 'done' | 'error'>('idle');
  const [error, setError] = useState('');
  const [report, setReport] = useState<CitationReport | null>(null);
  const [leadCaptured, setLeadCaptured] = useState(false);
  const [mailto, setMailto] = useState('');

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const payload = {
      business: String(data.get('business') ?? ''),
      website: String(data.get('website') ?? ''),
      trade: String(data.get('trade') ?? ''),
      town: String(data.get('town') ?? ''),
      contact: String(data.get('contact') ?? ''),
      email: String(data.get('email') ?? ''),
      phone: String(data.get('phone') ?? ''),
      company_site: String(data.get('company_site') ?? ''),
    };
    const fallback = `mailto:${CONTACT}?subject=${encodeURIComponent(`Citation prospecting (${payload.business})`)}&body=${encodeURIComponent(
      `Business: ${payload.business}\nWebsite: ${payload.website}\nTrade: ${payload.trade}\nTown: ${payload.town}\nName: ${payload.contact}\nEmail: ${payload.email}\nPhone: ${payload.phone}\nSource: citation-prospecting\n`,
    )}`;
    setState('sending');
    setError('');
    setReport(null);
    setMailto(fallback);
    try {
      const res = await fetch('/api/citations/prospect', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const body = (await res.json().catch(() => ({}))) as {
        error?: string;
        report?: CitationReport | null;
        leadCaptured?: boolean;
        emailFallback?: string | null;
      };
      if (!res.ok) {
        setError(body.error || 'We could not finish that check.');
        setState('error');
        return;
      }
      if (!body.report) {
        setState('idle');
        return;
      }
      setReport(body.report);
      setLeadCaptured(Boolean(body.leadCaptured));
      if (!body.leadCaptured && body.emailFallback) {
        setMailto(fallback);
      }
      setState('done');
    } catch {
      setError('We could not reach the checker. Try again in a moment.');
      setState('error');
    }
  }

  return (
    <div className={styles.graderWrap}>
      <form className={styles.form} onSubmit={onSubmit}>
        <div className={styles.fieldRow}>
          <div className={styles.field}>
            <label htmlFor={`${id}-business`}>Business name</label>
            <input id={`${id}-business`} name="business" required maxLength={120} autoComplete="organization" defaultValue={prefill.business} />
          </div>
          <div className={styles.field}>
            <label htmlFor={`${id}-website`}>Website (if you have one)</label>
            <input id={`${id}-website`} name="website" maxLength={300} inputMode="url" placeholder="yourbusiness.com" defaultValue={prefill.website} />
          </div>
        </div>
        <div className={styles.fieldRow}>
          <div className={styles.field}>
            <label htmlFor={`${id}-trade`}>Trade</label>
            <input id={`${id}-trade`} name="trade" required maxLength={60} placeholder="HVAC" defaultValue={prefill.trade} />
          </div>
          <div className={styles.field}>
            <label htmlFor={`${id}-town`}>Town</label>
            <input id={`${id}-town`} name="town" required maxLength={80} placeholder="Cullman, AL" defaultValue={prefill.town} />
          </div>
        </div>
        <div className={styles.fieldRow}>
          <div className={styles.field}>
            <label htmlFor={`${id}-contact`}>Your name</label>
            <input id={`${id}-contact`} name="contact" required maxLength={120} autoComplete="name" />
          </div>
          <div className={styles.field}>
            <label htmlFor={`${id}-email`}>Email</label>
            <input id={`${id}-email`} name="email" type="email" required maxLength={254} autoComplete="email" />
          </div>
        </div>
        <div className={styles.field}>
          <label htmlFor={`${id}-phone`}>Phone (optional)</label>
          <input id={`${id}-phone`} name="phone" type="tel" maxLength={40} autoComplete="tel" />
        </div>
        <div className={styles.honeypot} aria-hidden="true">
          <label htmlFor={`${id}-company`}>Leave this empty</label>
          <input id={`${id}-company`} name="company_site" tabIndex={-1} autoComplete="off" />
        </div>
        <button className={styles.primary} type="submit" disabled={state === 'sending'}>
          {state === 'sending' ? 'Checking public pages…' : 'Build the citation list'}
        </button>
        <p className={styles.formNote}>
          We read your site when you give one, BBB’s public search, and a chamber homepage when we already know that town’s real address.
          Other rows are suggestions. Nothing is emailed to those sites. Your name and email go to Cole with the same request mail the rest of
          the site uses ({CONTACT}).
        </p>
      </form>
      {state === 'error' ? (
        <p className={styles.error} role="alert">
          {error} <a href={mailto}>Email the same details to {CONTACT}</a> if the form cannot send.
        </p>
      ) : null}
      {state === 'sending' ? <p className={styles.loading}>Reading the public pages we can fetch. This usually takes a few seconds.</p> : null}
      {report ? <ReportView report={report} leadCaptured={leadCaptured} mailto={mailto} /> : null}
    </div>
  );
}

function ReportView({ report, leadCaptured, mailto }: { report: CitationReport; leadCaptured: boolean; mailto: string }) {
  const yes = report.rows.filter((row) => row.status === 'yes').length;
  const no = report.rows.filter((row) => row.status === 'no').length;
  const unknown = report.rows.filter((row) => row.status === 'unknown').length;
  return (
    <article className={styles.report} aria-live="polite">
      <span className={styles.eyebrow}>CITATION LIST</span>
      <h3>
        Who does AI cite for {report.trade} in {report.town}?
      </h3>
      <p>
        {yes} confirmed, {no} not found on a page we read, {unknown} unknown. Checked means we read a public page on this run. Suggested means we
        did not.
      </p>
      <p className={styles.method}>{report.disclaimer}</p>
      <ul className={styles.demoList}>
        {report.method.slice(1).map((line) => (
          <li key={line}>{line}</li>
        ))}
      </ul>
      <div className={styles.scorecardWrap}>
        <table className={styles.citationTable}>
          <caption className={styles.sampleIntro}>Sources for {report.business}</caption>
          <thead>
            <tr>
              <th scope="col">Source</th>
              <th scope="col">Listed</th>
              <th scope="col">How we know</th>
              <th scope="col">Link</th>
            </tr>
          </thead>
          <tbody>
            {report.rows.map((row) => (
              <Row key={row.id} row={row} />
            ))}
          </tbody>
        </table>
      </div>
      <p className={styles.delivery}>
        {leadCaptured
          ? 'Cole has this request. The list stays on this page.'
          : <>The list is on this page. The notification email did not send. <a href={mailto}>Email the same details to {CONTACT}</a>.</>}
      </p>
    </article>
  );
}

function Row({ row }: { row: CitationRow }) {
  const [copied, setCopied] = useState(false);
  const draftId = `draft-${row.id}`;
  async function copyDraft() {
    if (!row.draft) return;
    try {
      await navigator.clipboard.writeText(row.draft);
      setCopied(true);
    } catch {
      const node = document.getElementById(draftId) as HTMLTextAreaElement | null;
      node?.focus();
      node?.select();
      setCopied(false);
    }
  }
  return (
    <tr>
      <th scope="row">
        {row.name}
        <div className={styles.formNote}>{row.kind}</div>
      </th>
      <td>{STATUS_LABEL[row.status]}</td>
      <td>
        <span className={`${styles.pill} ${row.evidence === 'checked' ? styles.pill_checked : styles.pill_suggested}`}>{row.evidence}</span>
        <div>{row.note}</div>
        {row.draft ? (
          <div className={`${styles.field} ${styles.draftField}`}>
            <label htmlFor={draftId}>Draft for {row.name}. Copy it yourself. It is not sent.</label>
            <textarea id={draftId} readOnly value={row.draft} />
            <button className={styles.secondary} type="button" onClick={copyDraft}>
              {copied ? 'Copied' : 'Copy draft'}
            </button>
          </div>
        ) : (
          <p className={styles.good}>No outreach draft. This source already showed the business.</p>
        )}
      </td>
      <td>
        <a href={row.sourceUrl} rel="noreferrer">
          Source
        </a>
        {row.contactUrl ? (
          <>
            <br />
            <a href={row.contactUrl} rel="noreferrer">
              Contact page
            </a>
          </>
        ) : null}
      </td>
    </tr>
  );
}
