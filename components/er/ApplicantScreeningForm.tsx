'use client';

import { FormEvent, useState } from 'react';
import { APPLICANT_SCREENING_LEAD_SOURCE, APPLICANT_SCREENING_PRICE_LABEL } from '@/lib/er/applicant-screening';

const CONTACT_EMAIL = 'colecollins763@gmail.com';

function mailtoFallback(data: FormData) {
  const subject = encodeURIComponent(`Applicant screening add-on: ${String(data.get('business') || 'New shop')}`);
  const body = encodeURIComponent(
    [
      `Shop: ${data.get('business') || ''}`,
      `Name: ${data.get('contact') || ''}`,
      `Email: ${data.get('email') || ''}`,
      `Phone: ${data.get('phone') || ''}`,
      `Service area: ${data.get('serviceArea') || ''}`,
      `Interest: ${data.get('interest') || ''}`,
      '',
      String(data.get('notes') || ''),
    ].join('\n'),
  );
  return `mailto:${CONTACT_EMAIL}?subject=${subject}&body=${body}`;
}

/** Existing founding-request contact form. Display price only. No checkout. */
export function ApplicantScreeningForm() {
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent'>('idle');
  const [error, setError] = useState('');

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    setStatus('sending');
    setError('');
    try {
      const response = await fetch('/api/founding-request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...Object.fromEntries(data.entries()),
          industry: String(data.get('industry') || 'Trades'),
          interest: `Applicant screening add-on (${APPLICANT_SCREENING_PRICE_LABEL} display only, ${APPLICANT_SCREENING_LEAD_SOURCE})`,
        }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) {
        if (result.emailFallback) {
          window.location.href = mailtoFallback(data);
          setStatus('idle');
          return;
        }
        throw new Error(result.error || 'Could not send. Call 256-595-3354.');
      }
      setStatus('sent');
      form.reset();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not send. Call 256-595-3354.');
      setStatus('idle');
    }
  }

  if (status === 'sent') {
    return (
      <div>
        <h3>Got it, thank you.</h3>
        <p>Cole will call you back, usually the same day. Nothing was billed from this form.</p>
      </div>
    );
  }

  return (
    <form onSubmit={submit}>
      <label className="field">
        Shop name
        <input name="business" required maxLength={200} />
      </label>
      <label>
        Your name
        <input name="contact" required maxLength={200} />
      </label>
      <label>
        Email
        <input name="email" type="email" required maxLength={200} />
      </label>
      <label>
        Phone
        <input name="phone" type="tel" maxLength={50} />
      </label>
      <label>
        Trade
        <input name="industry" placeholder="HVAC, plumbing, electrical, roofing..." maxLength={200} />
      </label>
      <label>
        Service area
        <input name="serviceArea" placeholder="Cullman, Huntsville..." maxLength={200} />
      </label>
      <label>
        Anything I should know?
        <textarea name="notes" rows={3} maxLength={2000} />
      </label>
      <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" style={{ position: 'absolute', left: '-9999px' }} />
      {error ? <p>{error}</p> : null}
      <button type="submit" disabled={status === 'sending'}>
        {status === 'sending' ? 'Sending...' : 'Ask about the add-on'}
      </button>
      <p>No checkout on this page. {APPLICANT_SCREENING_PRICE_LABEL} is a display price.</p>
    </form>
  );
}
