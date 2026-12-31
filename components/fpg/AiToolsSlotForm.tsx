'use client';

import { useId, useState, type FormEvent } from 'react';
import styles from '@/components/visibility/visibility.module.css';
import { AI_TOOLS_FEATURED_PRICE_LABEL, AI_TOOLS_SLOT_INTEREST, AI_TOOLS_SPONSOR_PRICE_LABEL } from '@/lib/fpg/ai-tools';

const CONTACT = 'hello@frontporchgrowth.com';

/** Featured and sponsor inquiries. Posts to the existing Gap Report mail path. No checkout. */
export function AiToolsSlotForm() {
  const id = useId();
  const [state, setState] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');
  const [fallback, setFallback] = useState('');

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const value = (name: string) => String(data.get(name) ?? '').trim();
    const slot = value('slot') || 'featured';
    const body = {
      business: value('business'),
      contact: value('contact'),
      email: value('email'),
      phone: value('phone'),
      industry: 'AI tools directory',
      serviceArea: '',
      interest: `${AI_TOOLS_SLOT_INTEREST} (${slot})`,
      notes: `Slot: ${slot}\nTool URL: ${value('url') || 'not given'}\nDisplay prices only: featured ${AI_TOOLS_FEATURED_PRICE_LABEL}, sponsor ${AI_TOOLS_SPONSOR_PRICE_LABEL}. No checkout on the page.`,
      website: value('company_site'),
    };
    const mailto = `mailto:${CONTACT}?subject=${encodeURIComponent('AI tools directory listing')}&body=${encodeURIComponent(
      `Business: ${body.business}\nSlot: ${slot}\nURL: ${value('url')}\nName: ${body.contact}\nEmail: ${body.email}\nPhone: ${body.phone}\n`,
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
        <p style={{ margin: 0, fontWeight: 700 }}>Got it. Cole will reply by email about the listing.</p>
        <p className={styles.formNote}>Nothing is billed from this form. The prices on this page are confirmed with you before anything is billed.</p>
      </div>
    );
  }

  return (
    <form className={styles.form} onSubmit={onSubmit}>
      <div className={styles.fieldRow}>
        <div className={styles.field}>
          <label htmlFor={`${id}-business`}>Business or tool name</label>
          <input id={`${id}-business`} name="business" required maxLength={120} autoComplete="organization" />
        </div>
        <div className={styles.field}>
          <label htmlFor={`${id}-url`}>Tool URL</label>
          <input id={`${id}-url`} name="url" maxLength={300} inputMode="url" placeholder="https://" />
        </div>
      </div>
      <div className={styles.field}>
        <label htmlFor={`${id}-slot`}>Listing</label>
        <select id={`${id}-slot`} name="slot" defaultValue="featured">
          <option value="featured">Featured listing ({AI_TOOLS_FEATURED_PRICE_LABEL})</option>
          <option value="sponsor">Sponsor slot ({AI_TOOLS_SPONSOR_PRICE_LABEL})</option>
        </select>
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
        <label htmlFor={`${id}-company-site`}>Leave this empty</label>
        <input id={`${id}-company-site`} name="company_site" tabIndex={-1} autoComplete="off" />
      </div>
      <button type="submit" className={styles.primary} disabled={state === 'sending'}>
        {state === 'sending' ? 'Sending…' : 'Ask about a featured or sponsor listing'}
      </button>
      {state === 'error' ? (
        <p className={styles.error} role="alert">
          The form could not send right now. <a href={fallback}>Email the same details to {CONTACT}</a> instead.
        </p>
      ) : null}
      <p className={styles.formNote}>You will not be charged on this page. We confirm the price with you before anything is billed.</p>
    </form>
  );
}
