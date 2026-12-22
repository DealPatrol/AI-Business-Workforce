'use client';

import { useId, useState, type FormEvent } from 'react';
import styles from '@/components/visibility/visibility.module.css';
import { AI_TOOL_CATEGORIES } from '@/lib/fpg/ai-tools';

const CONTACT = 'hello@frontporchgrowth.com';

/** Free submit form. The API stores the row for review and/or emails Cole. Nothing is published from this form. */
export function AiToolsSubmitForm() {
  const id = useId();
  const [state, setState] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');
  const [fallback, setFallback] = useState('');
  const [error, setError] = useState('');

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const value = (name: string) => String(data.get(name) ?? '').trim();
    const body = {
      name: value('name'),
      url: value('url'),
      category: value('category'),
      description: value('description'),
      contact: value('contact'),
      email: value('email'),
      notes: value('notes'),
      company_site: value('company_site'),
    };
    const mailto = `mailto:${CONTACT}?subject=${encodeURIComponent('AI tools directory submission')}&body=${encodeURIComponent(
      `Tool: ${body.name}\nURL: ${body.url}\nCategory: ${body.category}\nDescription: ${body.description}\nName: ${body.contact}\nEmail: ${body.email}\nNotes: ${body.notes}\n`,
    )}`;
    setState('sending');
    setError('');
    try {
      const res = await fetch('/api/fpg/ai-tools-submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const payload = (await res.json().catch(() => ({}))) as { error?: string };
      if (res.ok) {
        setState('sent');
        return;
      }
      setError(payload.error || 'The form could not send right now.');
      setFallback(mailto);
      setState('error');
    } catch {
      setError('The form could not send right now.');
      setFallback(mailto);
      setState('error');
    }
  }

  if (state === 'sent') {
    return (
      <div className={styles.form} role="status">
        <p style={{ margin: 0, fontWeight: 700 }}>Got it. The listing is held for review and is not on the public page yet.</p>
        <p className={styles.formNote}>Submitting a tool is free. We do not auto-publish submissions.</p>
      </div>
    );
  }

  return (
    <form className={styles.form} onSubmit={onSubmit}>
      <div className={styles.fieldRow}>
        <div className={styles.field}>
          <label htmlFor={`${id}-name`}>Tool name</label>
          <input id={`${id}-name`} name="name" required maxLength={120} />
        </div>
        <div className={styles.field}>
          <label htmlFor={`${id}-url`}>Tool URL</label>
          <input id={`${id}-url`} name="url" required maxLength={300} inputMode="url" placeholder="https://" />
        </div>
      </div>
      <div className={styles.field}>
        <label htmlFor={`${id}-category`}>Category</label>
        <select id={`${id}-category`} name="category" required defaultValue="">
          <option value="" disabled>
            Pick a category
          </option>
          {AI_TOOL_CATEGORIES.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </select>
      </div>
      <div className={styles.field}>
        <label htmlFor={`${id}-description`}>Short description</label>
        <textarea id={`${id}-description`} name="description" maxLength={500} rows={3} />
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
        <label htmlFor={`${id}-notes`}>Notes (optional)</label>
        <input id={`${id}-notes`} name="notes" maxLength={500} />
      </div>
      <div className={styles.honeypot} aria-hidden="true">
        <label htmlFor={`${id}-company-site`}>Leave this empty</label>
        <input id={`${id}-company-site`} name="company_site" tabIndex={-1} autoComplete="off" />
      </div>
      <button type="submit" className={styles.primary} disabled={state === 'sending'}>
        {state === 'sending' ? 'Sending…' : 'Submit a tool for review'}
      </button>
      {state === 'error' ? (
        <p className={styles.error} role="alert">
          {error} <a href={fallback}>Email the same details to {CONTACT}</a> instead.
        </p>
      ) : null}
      <p className={styles.formNote}>Free. We review every submission. Nothing is published from this form.</p>
    </form>
  );
}
