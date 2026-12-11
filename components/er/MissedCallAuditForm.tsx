'use client';

import { FormEvent, useState } from 'react';
import { AVA_DEMO_LINE } from '@/lib/ava/demo-line';
import {
  MISSED_CALL_AUDIT_SOURCE,
  MISSED_CALL_AUDIT_TRADES,
  validateMissedCallAudit,
  type MissedCallAuditInput,
} from '@/lib/er/missed-call-audit';
import styles from './missed-call-audit.module.css';

const CONTACT_EMAIL = 'colecollins763@gmail.com';
const CALL_LINE = 'Could not send. Call (256) 595-3354.';

type FieldErrors = Partial<Record<keyof MissedCallAuditInput, string>>;

function mailto(data: FormData) {
  const subject = encodeURIComponent(`Missed-call audit request: ${String(data.get('business') || 'New shop')}`);
  const body = encodeURIComponent(
    ['name', 'business', 'phone', 'email', 'trade', 'callsMissedPerWeek'].map((key) => `${key}: ${String(data.get(key) || '')}`).join('\n'),
  );
  return `mailto:${CONTACT_EMAIL}?subject=${subject}&body=${body}`;
}

export function MissedCallAuditForm({ page, headingLevel = 2 }: { page: string; headingLevel?: 2 | 3 }) {
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent'>('idle');
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const Heading = headingLevel === 2 ? 'h2' : 'h3';

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    setError('');

    const checked = validateMissedCallAudit(Object.fromEntries(data.entries()));
    if (!checked.ok) {
      setFieldErrors(checked.errors);
      setError('Check the highlighted fields and try again.');
      return;
    }
    setFieldErrors({});
    setStatus('sending');
    try {
      const response = await fetch('/api/ava/demo-request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...Object.fromEntries(data.entries()), source: MISSED_CALL_AUDIT_SOURCE, page }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) {
        if (result.emailFallback) {
          window.location.href = mailto(data);
          setStatus('idle');
          return;
        }
        if (result.fieldErrors) setFieldErrors(result.fieldErrors);
        throw new Error(result.error || CALL_LINE);
      }
      setStatus('sent');
      form.reset();
    } catch (err) {
      setError(err instanceof Error ? err.message : CALL_LINE);
      setStatus('idle');
    }
  }

  if (status === 'sent') {
    return (
      <div className={styles.done} role="status" id="missed-call-audit-done">
        <Heading>Got it, thank you.</Heading>
        <p>Cole has your details and will follow up with your missed-call audit.</p>
        <p>
          Want to hear Ava while you wait? Call the demo line at <a href={AVA_DEMO_LINE.href}>{AVA_DEMO_LINE.display}</a>.
        </p>
      </div>
    );
  }

  const invalid = (name: keyof MissedCallAuditInput) => (fieldErrors[name] ? true : undefined);
  const errorFor = (name: keyof MissedCallAuditInput) =>
    fieldErrors[name] ? (
      <span className={styles.fieldError} id={`mca-${name}-error`}>
        {fieldErrors[name]}
      </span>
    ) : null;

  return (
    <form className={styles.card} onSubmit={submit} noValidate aria-labelledby="missed-call-audit-heading">
      <Heading id="missed-call-audit-heading">Get your missed-call audit</Heading>
      <p className={styles.intro}>
        Tell us about your shop. Cole looks at how your calls are handled today and follows up with a short audit of where
        calls are likely slipping away. No payment info is collected here.
      </p>
      <div className={styles.fields}>
        <label className={styles.field}>
          Your name
          <input name="name" autoComplete="name" maxLength={200} required aria-invalid={invalid('name')} aria-describedby={fieldErrors.name ? 'mca-name-error' : undefined} />
          {errorFor('name')}
        </label>
        <label className={styles.field}>
          Business name
          <input name="business" autoComplete="organization" maxLength={200} required aria-invalid={invalid('business')} aria-describedby={fieldErrors.business ? 'mca-business-error' : undefined} />
          {errorFor('business')}
        </label>
        <label className={styles.field}>
          Phone
          <input name="phone" type="tel" autoComplete="tel" inputMode="tel" maxLength={50} required aria-invalid={invalid('phone')} aria-describedby={fieldErrors.phone ? 'mca-phone-error' : undefined} />
          {errorFor('phone')}
        </label>
        <label className={styles.field}>
          Email
          <input name="email" type="email" autoComplete="email" maxLength={200} required aria-invalid={invalid('email')} aria-describedby={fieldErrors.email ? 'mca-email-error' : undefined} />
          {errorFor('email')}
        </label>
        <label className={styles.field}>
          Trade
          <select name="trade" defaultValue="" required aria-invalid={invalid('trade')} aria-describedby={fieldErrors.trade ? 'mca-trade-error' : undefined}>
            <option value="" disabled>
              Choose your trade
            </option>
            {MISSED_CALL_AUDIT_TRADES.map((trade) => (
              <option key={trade} value={trade}>
                {trade}
              </option>
            ))}
          </select>
          {errorFor('trade')}
        </label>
        <label className={styles.field}>
          <span>
            Calls missed per week <span className={styles.hint}>(optional)</span>
          </span>
          <input name="callsMissedPerWeek" type="number" inputMode="numeric" min={0} max={1000} step={1} placeholder="Your best guess" aria-invalid={invalid('callsMissedPerWeek')} aria-describedby={fieldErrors.callsMissedPerWeek ? 'mca-callsMissedPerWeek-error' : undefined} />
          {errorFor('callsMissedPerWeek')}
        </label>
      </div>
      <label className={styles.honeypot} aria-hidden="true">
        Website
        <input name="website" tabIndex={-1} autoComplete="off" />
      </label>
      {error ? (
        <p className={styles.error} role="alert">
          {error}
        </p>
      ) : null}
      <button className={styles.submit} type="submit" disabled={status === 'sending'}>
        {status === 'sending' ? 'Sending…' : 'Get my missed-call audit'}
      </button>
      <p className={styles.demoLine}>
        Want to hear Ava first? Call the demo line at <a href={AVA_DEMO_LINE.href}>{AVA_DEMO_LINE.display}</a>. She answers as{' '}
        {AVA_DEMO_LINE.answersAs}.
      </p>
      <p className={styles.fine}>We use your details only to follow up on this audit.</p>
    </form>
  );
}
