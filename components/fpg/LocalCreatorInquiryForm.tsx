'use client';

import { useId, useState, type FormEvent } from 'react';
import styles from '@/components/visibility/visibility.module.css';
import { CREATOR_INTEREST } from '@/lib/fpg/local-creator-booking';

const CONTACT = 'hello@frontporchgrowth.com';

/** Ask about managed local creator collaborations. Posts to the existing gap-report route. No checkout. */
export function LocalCreatorInquiryForm() {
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
      industry: value('trade'),
      serviceArea: value('towns'),
      interest: CREATOR_INTEREST,
      notes: `Website: ${value('site') || 'not given'}\nWhat they want: ${value('want') || 'not given'}`,
      website: value('company_site'),
    };
    const mailto = `mailto:${CONTACT}?subject=${encodeURIComponent('Local creator collaborations')}&body=${encodeURIComponent(
      `Business: ${body.business}\nWebsite: ${value('site')}\nTrade: ${body.industry}\nTowns: ${body.serviceArea}\nName: ${body.contact}\nEmail: ${body.email}\nPhone: ${body.phone}\nWhat they want: ${value('want')}\nSource: ${CREATOR_INTEREST}\n`,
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
        <p style={{ margin: 0, fontWeight: 700 }}>Got it. Cole will reply by email about local creator collaborations.</p>
        <p className={styles.formNote}>Nothing is billed from this form. The $399/mo line on this page is confirmed on a call before any invoice.</p>
      </div>
    );
  }

  return (
    <form className={styles.form} onSubmit={onSubmit}>
      <div className={styles.fieldRow}>
        <div className={styles.field}>
          <label htmlFor={`${id}-business`}>Business name</label>
          <input id={`${id}-business`} name="business" required maxLength={120} autoComplete="organization" />
        </div>
        <div className={styles.field}>
          <label htmlFor={`${id}-site`}>Website (if you have one)</label>
          <input id={`${id}-site`} name="site" maxLength={300} inputMode="url" placeholder="yourbusiness.com" />
        </div>
      </div>
      <div className={styles.fieldRow}>
        <div className={styles.field}>
          <label htmlFor={`${id}-trade`}>Restaurant, trade, or industry</label>
          <input id={`${id}-trade`} name="trade" maxLength={60} placeholder="Restaurant, HVAC, plumbing…" />
        </div>
        <div className={styles.field}>
          <label htmlFor={`${id}-towns`}>Towns or market</label>
          <input id={`${id}-towns`} name="towns" maxLength={160} placeholder="Huntsville, Birmingham, Mobile" />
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
        <label htmlFor={`${id}-want`}>What do you want to ask?</label>
        <input id={`${id}-want`} name="want" maxLength={200} placeholder="Managed collaborations, or a question about the free tool" />
      </div>
      <div className={styles.honeypot} aria-hidden="true">
        <label htmlFor={`${id}-company-site`}>Leave this empty</label>
        <input id={`${id}-company-site`} name="company_site" tabIndex={-1} autoComplete="off" />
      </div>
      <button type="submit" className={styles.primary} disabled={state === 'sending'}>
        {state === 'sending' ? 'Sending…' : 'Ask about managed collaborations'}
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
