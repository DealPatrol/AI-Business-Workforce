'use client';

import { useId, useState, type FormEvent } from 'react';
import styles from '@/components/visibility/visibility.module.css';
import { SAAS_BOOK_INTEREST } from '@/lib/saas/offer';

const CONTACT = 'hello@frontporchgrowth.com';

/**
 * Book a call / request the full report. Posts to the existing /api/fpg/gap-report
 * route with the saas-ai-visibility source tag. Mailto fallback if delivery is down.
 */
export function BookCallForm() {
  const id = useId();
  const [state, setState] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');
  const [fallback, setFallback] = useState('');

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const value = (name: string) => String(data.get(name) ?? '').trim();
    const body = {
      business: value('business'),
      contact: value('contact'),
      email: value('email'),
      phone: value('phone'),
      industry: 'Software / SaaS',
      serviceArea: '',
      interest: SAAS_BOOK_INTEREST,
      notes: `Website: ${value('site') || 'not given'}\nWhat they want: ${value('want') || 'not given'}`,
      website: value('company_site'),
    };
    const mailto = `mailto:${CONTACT}?subject=${encodeURIComponent('SaaS AI visibility — book a call')}&body=${encodeURIComponent(
      `Company: ${body.business}\nWebsite: ${value('site')}\nName: ${body.contact}\nEmail: ${body.email}\nPhone: ${body.phone}\nWhat they want: ${value('want')}\nSource: ${SAAS_BOOK_INTEREST}\n`,
    )}`;
    setState('sending');
    try {
      const res = await fetch('/api/fpg/gap-report', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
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
        <p style={{ margin: 0, fontWeight: 700 }}>Got it. Cole will reply by email to set a time or send the full report.</p>
        <p className={styles.formNote}>Nothing is billed from this form. The prices on this page are confirmed with you before anything is billed.</p>
      </div>
    );
  }

  return (
    <form className={styles.form} onSubmit={onSubmit}>
      <div className={styles.fieldRow}>
        <div className={styles.field}>
          <label htmlFor={`${id}-business`}>Company</label>
          <input id={`${id}-business`} name="business" required maxLength={120} autoComplete="organization" />
        </div>
        <div className={styles.field}>
          <label htmlFor={`${id}-site`}>Website</label>
          <input id={`${id}-site`} name="site" required maxLength={300} inputMode="url" placeholder="https://yourproduct.com" />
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
      <div className={styles.field}>
        <label htmlFor={`${id}-want`}>What do you want?</label>
        <input id={`${id}-want`} name="want" maxLength={200} placeholder="Report, monthly plan, or a question" />
      </div>
      <div className={styles.honeypot} aria-hidden="true">
        <label htmlFor={`${id}-company-site`}>Leave this empty</label>
        <input id={`${id}-company-site`} name="company_site" tabIndex={-1} autoComplete="off" />
      </div>
      <button type="submit" className={styles.primary} disabled={state === 'sending'}>
        {state === 'sending' ? 'Sending…' : 'Book a call / request the full report'}
      </button>
      {state === 'error' ? (
        <p className={styles.error} role="alert">
          The form could not send right now. <a href={fallback}>Email the same details to {CONTACT}</a> instead.
        </p>
      ) : null}
      <p className={styles.formNote}>You will not be charged on this page. We use these details only to reply about this offer.</p>
    </form>
  );
}
