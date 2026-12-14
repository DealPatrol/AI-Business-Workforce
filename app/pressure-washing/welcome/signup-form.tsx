'use client';

import { FormEvent, useState } from 'react';
import styles from '../pw.module.css';

export default function SignupForm({ sessionId, email }: { sessionId: string; email: string }) {
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [login, setLogin] = useState('');
  const [busy, setBusy] = useState(false);

  async function send(payload: Record<string, string>) {
    setError(''); setMessage(''); setLogin(''); setBusy(true);
    try {
      const res = await fetch('/api/pw-scout/signup', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ sessionId, ...payload }) });
      const data = (await res.json().catch(() => ({}))) as { next?: string; error?: string; message?: string; login?: string };
      if (data.next) { window.location.assign(data.next); return; }
      if (data.message) setMessage(data.message);
      if (data.error) setError(data.error);
      if (data.login) setLogin(data.login);
    } catch {
      setError('Something went wrong. Try again.');
    } finally {
      setBusy(false);
    }
  }

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const password = String(form.get('password') || '');
    if (password !== String(form.get('confirm') || '')) { setError('The passwords do not match.'); return; }
    void send({ mode: 'password', password });
  }

  return (
    <form className={styles.form} onSubmit={onSubmit}>
      <label>Email<input name="email" type="email" value={email} readOnly /></label>
      <label>Password<input name="password" type="password" autoComplete="new-password" minLength={8} maxLength={72} required /></label>
      <label>Confirm password<input name="confirm" type="password" autoComplete="new-password" minLength={8} maxLength={72} required /></label>
      {error && <p className={styles.error} role="alert">{error} {login && <a href={login}>Sign in →</a>}</p>}
      {message && <p className={styles.ok} role="status">{message}</p>}
      <button className={styles.primary} type="submit" disabled={busy}>{busy ? 'Creating…' : 'Create account and start finding leads →'}</button>
      <button className={styles.linkBtn} type="button" disabled={busy} onClick={() => void send({ mode: 'link' })}>Email me a sign-in link instead</button>
    </form>
  );
}
