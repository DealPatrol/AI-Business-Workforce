'use client';

import { useId, useState, type FormEvent } from 'react';
import { useSearchParams } from 'next/navigation';
import styles from './visibility.module.css';
import { SprintNextStep } from './SprintNextStep';
import { auditPrefillFromSearch } from '@/lib/fpg/audit-prefill';

const CONTACT = 'hello@frontporchgrowth.com';

/**
 * Free "Are you the answer?" audit request. Posts to the existing /api/fpg/gap-report
 * route (existing Resend key). If online delivery is not configured, it falls back to a prefilled email.
 * This does not run a live grader or any paid AI check.
 */
export function AnswerAuditForm({ source }: { source: string }) {
  const id = useId();
  const prefill = auditPrefillFromSearch(useSearchParams());
  const [state, setState] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');
  const [fallback, setFallback] = useState('');
  const prefilled = Boolean(prefill.business || prefill.website || prefill.town || prefill.trade);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const value = (name: string) => String(data.get(name) ?? '').trim();
    const body = {
      business: value('business'),
      contact: value('contact'),
      email: value('email'),
      phone: value('phone'),
      industry: value('trade'),
      serviceArea: value('towns'),
      interest: `Are you the answer? free audit (${prefill.source || source})`,
      notes: `Website: ${value('site') || 'not given'}`,
      website: value('company_site'),
    };
    const mailto = `mailto:${CONTACT}?subject=${encodeURIComponent(`Are you the answer? audit request (${source})`)}&body=${encodeURIComponent(
      `Business name: ${body.business}\nWebsite: ${value('site')}\nTowns: ${body.serviceArea}\nTrade: ${body.industry}\nName: ${body.contact}\nPhone: ${body.phone}\nEmail: ${body.email}\n`,
    )}`;
    setState('sending');
    try {
      const res = await fetch('/api/fpg/gap-report', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
      if (res.ok) {
        setState('sent');
        return;
      }
      setFallback(mailto);
      setState('error');
    } catch {
      setFallback(mailto);
      setState('error');
    }
  }

  if (state === 'sent') {
    return (
      <div className={styles.form} role="status">
        <p style={{ margin: 0, fontWeight: 700 }}>Got it. We&apos;ll email the one-page report to the address you gave.</p>
        <p className={styles.formNote}>The audit stays free either way. You get the scorecard and the three fixes whether or not you hire us.</p>
        <SprintNextStep />
      </div>
    );
  }

  return (
    <form className={styles.form} onSubmit={onSubmit}>
      {prefilled ? <p className={styles.formNote}>These fields came from the link you opened. Change anything that&apos;s off.</p> : null}
      <div className={styles.fieldRow}>
        <div className={styles.field}>
          <label htmlFor={`${id}-business`}>Shop name</label>
          <input id={`${id}-business`} name="business" required maxLength={120} autoComplete="organization" defaultValue={prefill.business} />
        </div>
        <div className={styles.field}>
          <label htmlFor={`${id}-site`}>Website (if you have one)</label>
          <input id={`${id}-site`} name="site" maxLength={300} inputMode="url" placeholder="yourbusiness.com" defaultValue={prefill.website} />
        </div>
      </div>
      <div className={styles.fieldRow}>
        <div className={styles.field}>
          <label htmlFor={`${id}-trade`}>Trade</label>
          <input id={`${id}-trade`} name="trade" maxLength={60} placeholder="HVAC, plumbing, electrical, septic…" defaultValue={prefill.trade} />
        </div>
        <div className={styles.field}>
          <label htmlFor={`${id}-towns`}>Towns you serve</label>
          <input id={`${id}-towns`} name="towns" required maxLength={160} placeholder="Cullman, Hanceville" defaultValue={prefill.town} />
        </div>
      </div>
      <div className={styles.fieldRow}>
        <div className={styles.field}>
          <label htmlFor={`${id}-contact`}>Your name</label>
          <input id={`${id}-contact`} name="contact" required maxLength={120} autoComplete="name" />
        </div>
        <div className={styles.field}>
          <label htmlFor={`${id}-email`}>Email for the report</label>
          <input id={`${id}-email`} name="email" type="email" required maxLength={254} autoComplete="email" />
        </div>
      </div>
      <div className={styles.field}>
        <label htmlFor={`${id}-phone`}>Phone (optional)</label>
        <input id={`${id}-phone`} name="phone" type="tel" maxLength={40} autoComplete="tel" />
      </div>
      <div className={styles.honeypot} aria-hidden="true">
        <label htmlFor={`${id}-company-site`}>Leave this empty</label>
        <input id={`${id}-company-site`} name="company_site" tabIndex={-1} autoComplete="off" />
      </div>
      <button type="submit" className={styles.primary} disabled={state === 'sending'}>
        {state === 'sending' ? 'Sending…' : 'Get your free “Are you the answer?” audit'}
      </button>
      {state === 'error' ? (
        <p className={styles.error} role="alert">
          The form could not send right now. <a href={fallback}>Email the same details to {CONTACT}</a> instead.
        </p>
      ) : null}
      <p className={styles.formNote}>Free, no card. We use these details only to prepare and send your report.</p>
    </form>
  );
}
