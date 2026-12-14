'use client';

import { FormEvent, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import styles from '../pw.module.css';

/** Optional: set a password after the emailed link confirmed the address. */
export default function SetPassword() {
  const [state, setState] = useState<{ ok?: string; error?: string }>({});
  const [busy, setBusy] = useState(false);
  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const password = String(form.get('password') || '');
    if (password.length < 8 || password.length > 72) { setState({ error: 'Use 8 to 72 characters.' }); return; }
    if (password !== String(form.get('confirm') || '')) { setState({ error: 'The passwords do not match.' }); return; }
    setBusy(true);
    const { error } = await createClient().auth.updateUser({ password });
    setBusy(false);
    setState(error ? { error: 'Could not save the password. Try again.' } : { ok: 'Password saved. You can sign in with email and password from now on.' });
  }
  return (
    <details style={{ marginTop: 18 }}>
      <summary style={{ fontWeight: 700, cursor: 'pointer' }}>Set a password (optional)</summary>
      <form className={styles.form} onSubmit={onSubmit} style={{ marginTop: 12 }}>
        <label>New password<input name="password" type="password" autoComplete="new-password" minLength={8} maxLength={72} required /></label>
        <label>Confirm password<input name="confirm" type="password" autoComplete="new-password" minLength={8} maxLength={72} required /></label>
        {state.error && <p className={styles.error} role="alert">{state.error}</p>}
        {state.ok && <p className={styles.ok} role="status">{state.ok}</p>}
        <button className={styles.ghost} type="submit" disabled={busy}>{busy ? 'Saving…' : 'Save password'}</button>
      </form>
    </details>
  );
}
