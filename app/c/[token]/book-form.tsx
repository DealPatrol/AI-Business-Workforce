'use client';

import { FormEvent, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import styles from './landing.module.css';

type Status = { state: 'idle' } | { state: 'sending' } | { state: 'done' } | { state: 'error'; message: string };

export default function BookForm({ token, businessName, alreadyRequested }: { token: string; businessName: string; alreadyRequested: boolean }) {
  const [open, setOpen] = useState(false);
  const [status, setStatus] = useState<Status>(alreadyRequested ? { state: 'done' } : { state: 'idle' });

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus({ state: 'sending' });
    const values = Object.fromEntries(new FormData(event.currentTarget));
    try {
      const res = await fetch(`/api/c/${encodeURIComponent(token)}/book`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(values),
      });
      const json = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setStatus({ state: 'error', message: json.error ?? 'Please try again.' });
        return;
      }
      setStatus({ state: 'done' });
    } catch {
      setStatus({ state: 'error', message: 'Could not send your request. Please call us.' });
    }
  }

  if (status.state === 'done') {
    return (
      <div className={styles.done} role="status">
        <CheckCircle2 aria-hidden />
        <h2>Request received</h2>
        <p>{businessName} has your request and will reach out to confirm a time and the final price.</p>
      </div>
    );
  }

  if (!open) {
    return (
      <button type="button" className={styles.book} onClick={() => setOpen(true)}>
        Book this wash
      </button>
    );
  }

  return (
    <form className={styles.form} onSubmit={submit}>
      <label>
        Your name
        <input name="name" required maxLength={80} autoComplete="name" />
      </label>
      <label>
        Best phone number
        <input name="phone" required type="tel" maxLength={30} autoComplete="tel" />
      </label>
      <label>
        Days or times that work
        <input name="window" maxLength={120} placeholder="Weekday mornings, Saturdays…" />
      </label>
      <label>
        Anything we should know (optional)
        <textarea name="notes" maxLength={500} rows={3} />
      </label>
      <button type="submit" className={styles.book} disabled={status.state === 'sending'}>
        {status.state === 'sending' ? 'Sending…' : 'Send booking request'}
      </button>
      {status.state === 'error' && <p role="alert" className={styles.error}>{status.message}</p>}
    </form>
  );
}
