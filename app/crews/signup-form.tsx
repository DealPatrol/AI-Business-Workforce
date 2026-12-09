'use client';

import { FormEvent, useState } from 'react';
import { CREW_TIERS, dollars, tierEconomics } from '@/lib/crew-service/pricing';
import styles from './crews.module.css';

type Status = { state: 'idle' } | { state: 'sending' } | { state: 'done'; test: boolean } | { state: 'error'; message: string };

export default function SignupForm({ testMode }: { testMode: boolean }) {
  const [status, setStatus] = useState<Status>({ state: 'idle' });

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus({ state: 'sending' });
    const values = Object.fromEntries(new FormData(event.currentTarget));
    try {
      const res = await fetch('/api/crews/signup', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(values),
      });
      const json = (await res.json().catch(() => ({}))) as { error?: string; checkoutUrl?: string };
      if (!res.ok) {
        setStatus({ state: 'error', message: json.error ?? 'Please try again.' });
        return;
      }
      if (json.checkoutUrl) {
        window.location.assign(json.checkoutUrl);
        return;
      }
      setStatus({ state: 'done', test: false });
    } catch {
      setStatus({ state: 'error', message: 'Could not send your request. Please try again.' });
    }
  }

  if (status.state === 'done') {
    return (
      <div className={styles.done} role="status">
        <h3>Got it.</h3>
        <p>We&rsquo;ll reach out to confirm your town and first batch. You won&rsquo;t be charged and nothing is mailed until you approve it.</p>
      </div>
    );
  }

  return (
    <form className={styles.form} onSubmit={submit}>
      <label>Business name<input name="businessName" required maxLength={80} autoComplete="organization" /></label>
      <label>Your name<input name="contactName" required maxLength={80} autoComplete="name" /></label>
      <label>Email<input name="email" type="email" required maxLength={120} autoComplete="email" /></label>
      <label>Phone<input name="phone" type="tel" required maxLength={30} autoComplete="tel" /></label>
      <label>Town to mail<input name="town" required maxLength={80} placeholder="Cullman, AL" /></label>
      <label>
        Plan
        <select name="tier" defaultValue="crew" required>
          {CREW_TIERS.map((t) => (
            <option key={t.key} value={t.key}>
              {t.name}: {t.cardsPerMonth} cards, {dollars(tierEconomics(t).priceCents)}/month
            </option>
          ))}
        </select>
      </label>
      <label>Anything else? (optional)<textarea name="notes" rows={3} maxLength={500} /></label>
      <button type="submit" disabled={status.state === 'sending'}>
        {status.state === 'sending' ? 'Sending…' : testMode ? 'Continue to test checkout' : 'Reserve my town'}
      </button>
      {status.state === 'error' && <p role="alert" className={styles.error}>{status.message}</p>}
    </form>
  );
}
