'use client';

import { useId, useState, type FormEvent } from 'react';
import styles from '@/components/visibility/visibility.module.css';

const CONTACT = 'hello@frontporchgrowth.com';

type Status = 'pass' | 'warn' | 'fail';

type Report = {
  score: number;
  grade: string;
  finalUrl: string;
  checkedAt: string;
  summary: string | null;
  truncated: boolean;
  method: string[];
  checks: Array<{ id: string; label: string; status: Status; found: string; fix: string }>;
  fixes: Array<{ id: string; label: string; fix: string }>;
};

const MARK: Record<Status, string> = { pass: '✓', warn: '!', fail: '×' };

export function SampleReport() {
  const id = useId();
  const [state, setState] = useState<'idle' | 'sending' | 'done' | 'error'>('idle');
  const [error, setError] = useState('');
  const [leadCaptured, setLeadCaptured] = useState(false);
  const [report, setReport] = useState<Report | null>(null);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    setState('sending');
    setError('');
    setReport(null);
    try {
      const res = await fetch('/api/saas/sample-report', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          url: String(data.get('url') ?? ''),
          email: String(data.get('email') ?? ''),
          company_site: String(data.get('company_site') ?? ''),
        }),
      });
      const body = (await res.json().catch(() => ({}))) as { error?: string; report?: Report | null; leadCaptured?: boolean };
      if (!res.ok) {
        setError(body.error || 'We could not read that site.');
        setState('error');
        return;
      }
      if (!body.report) {
        setState('idle');
        return;
      }
      setReport(body.report);
      setLeadCaptured(Boolean(body.leadCaptured));
      setState('done');
    } catch {
      setError('We could not reach the checker. Try again in a moment.');
      setState('error');
    }
  }

  return (
    <div className={styles.graderWrap}>
      <form className={styles.form} onSubmit={onSubmit}>
        <div className={styles.field}>
          <label htmlFor={`${id}-url`}>SaaS website</label>
          <input id={`${id}-url`} name="url" required maxLength={300} inputMode="url" placeholder="https://yourproduct.com" autoComplete="url" />
        </div>
        <div className={styles.field}>
          <label htmlFor={`${id}-email`}>Email</label>
          <input id={`${id}-email`} name="email" type="email" required maxLength={254} autoComplete="email" placeholder="you@company.com" />
        </div>
        <div className={styles.honeypot} aria-hidden="true">
          <label htmlFor={`${id}-company`}>Leave this empty</label>
          <input id={`${id}-company`} name="company_site" tabIndex={-1} autoComplete="off" />
        </div>
        <button className={styles.primary} type="submit" disabled={state === 'sending'}>
          {state === 'sending' ? 'Reading the site…' : 'Run the free sample'}
        </button>
        <p className={styles.formNote}>
          We fetch the public homepage, /robots.txt, /sitemap.xml, and /llms.txt. The score is on-site signals only. It does not query ChatGPT,
          Perplexity, Claude, or Google. Your email is sent to Cole with the same request form the rest of the site uses ({CONTACT}).
        </p>
      </form>
      {state === 'error' ? (
        <p className={styles.error} role="alert">
          {error}
        </p>
      ) : null}
      {state === 'sending' ? <p className={styles.loading}>Reading the homepage and the three root files. This usually takes a few seconds.</p> : null}
      {report ? <ReportView report={report} leadCaptured={leadCaptured} /> : null}
    </div>
  );
}

function ReportView({ report, leadCaptured }: { report: Report; leadCaptured: boolean }) {
  let host = report.finalUrl;
  try {
    host = new URL(report.finalUrl).hostname.replace(/^www\./, '');
  } catch {
    host = report.finalUrl;
  }
  return (
    <article className={styles.report} aria-live="polite">
      <div className={styles.reportHead}>
        <div className={styles.scoreRing} style={{ ['--score' as string]: report.score }}>
          <b>{report.score}</b>
          <small>/100</small>
        </div>
        <div>
          <span className={styles.eyebrow}>ON-SITE SAMPLE</span>
          <h3>
            {report.grade}: {host}
          </h3>
          <p>{report.finalUrl}</p>
        </div>
      </div>
      <p className={styles.method}>{report.method.join(' ')}</p>
      {report.summary ? (
        <div className={styles.aiBox}>
          <h4>Short read of these checks</h4>
          <p>{report.summary}</p>
          <p>Written from the checks above. This paragraph did not ask an assistant whether the product is cited.</p>
        </div>
      ) : null}
      <div className={styles.fixes}>
        <h4>Fix these first</h4>
        {report.fixes.length ? (
          <ol>
            {report.fixes.map((fix) => (
              <li key={fix.id}>
                <b>{fix.label}</b>
                <span>{fix.fix}</span>
              </li>
            ))}
          </ol>
        ) : (
          <p className={styles.good}>Nothing in this on-site list failed. That is not a citation in ChatGPT.</p>
        )}
      </div>
      <div className={styles.groups}>
        <div className={styles.group}>
          <h5>Every check</h5>
          <ul>
            {report.checks.map((item) => (
              <li key={item.id}>
                <span className={`${styles.mark} ${styles[`mark_${item.status}`]}`} aria-hidden="true">
                  {MARK[item.status]}
                </span>
                <div>
                  <b>{item.label}</b>
                  <span>{item.found}</span>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <p className={styles.delivery}>
        {leadCaptured
          ? 'Cole has this email and score. The report stays on this page; we do not send a separate copy.'
          : 'The report is on this page. The notification email did not send. Use Book a call below so we still have your request.'}{' '}
        {report.truncated ? 'The homepage hit the size limit, so links past that point were not scored.' : ''}
      </p>
    </article>
  );
}
