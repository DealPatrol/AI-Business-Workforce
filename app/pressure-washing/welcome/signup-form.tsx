'use client';

import { FormEvent, useState } from 'react';
import styles from '../pw.module.css';

export default function SignupForm({ sessionId, email }: { sessionId: string; email: string }) {
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(''); setMessage(''); setBusy(true);
    try {
      const res = await fetch('/api/pw-scout/signup', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ sessionId }) });
      const data = (await res.json().catch(() => ({}))) as { error?: string; message?: string };
      if (data.message) setMessage(data.message);
      if (data.error) setError(data.error);
    } catch {
      setError('Something went wrong. Try again.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className={styles.form} onSubmit={onSubmit}>
      <label>Your account email (from checkout)<input name="email" type="email" value={email} readOnly /></label>
      {error && <p className={styles.error} role="alert">{error}</p>}
      {message && <p className={styles.ok} role="status">{message}</p>}
      <button className={styles.primary} type="submit" disabled={busy}>{busy ? 'Sending…' : message ? 'Send the link again' : 'Create my account →'}</button>
      <p className={styles.small}>We email you a secure sign-in link to confirm the address. It opens Start finding leads, where you can also set a password.</p>
    </form>
  );
}
