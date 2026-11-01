'use client';

import { FormEvent, useState } from 'react';

type Status = 'idle' | 'saving' | 'done' | 'error';

/** Posts to the existing /api/invoicing/waitlist endpoint with the same payload as before. */
export function WaitlistForm() {
  const [status, setStatus] = useState<Status>('idle');
  const [message, setMessage] = useState('');

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    setStatus('saving');
    setMessage('');
    try {
      const response = await fetch('/api/invoicing/waitlist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: String(data.get('email') || ''),
          name: String(data.get('name') || ''),
          businessName: String(data.get('businessName') || ''),
          companyWebsite: String(data.get('companyWebsite') || ''),
        }),
      });
      const body = (await response.json().catch(() => ({}))) as { error?: string; alreadyOnList?: boolean };
      if (!response.ok) {
        setStatus('error');
        setMessage(body.error || 'Sorry, that did not save. Please try again.');
        return;
      }
      setStatus('done');
      setMessage(body.alreadyOnList ? 'You are already on the list. Thank you!' : 'You are on the list. Thank you!');
      form.reset();
    } catch {
      setStatus('error');
      setMessage('Sorry, that did not save. Please try again.');
    }
  }

  return (
    <form className="waitlist" onSubmit={onSubmit}>
      <label>
        Email
        <input name="email" type="email" required autoComplete="email" placeholder="you@yourbusiness.com" />
      </label>
      <label>
        Your name (optional)
        <input name="name" autoComplete="name" />
      </label>
      <label>
        Business name (optional)
        <input name="businessName" autoComplete="organization" />
      </label>
      <label className="hp" aria-hidden="true">
        Website
        <input name="companyWebsite" tabIndex={-1} autoComplete="off" />
      </label>
      <button className="btn green" type="submit" disabled={status === 'saving'}>
        {status === 'saving' ? 'Saving…' : 'Join the invoicing list'}
      </button>
      {message ? (
        <p className={status === 'error' ? 'msg err' : 'msg'} role="status">
          {message}
        </p>
      ) : null}
    </form>
  );
}
