'use client';
import { useState, type FormEvent } from 'react';
import { US_STATES } from '@/lib/aerial-leads/enrollment';

export default function EnrollmentForm() {
  const [status, setStatus] = useState('');
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy || done) return;
    const address = Object.fromEntries(new FormData(event.currentTarget));
    setBusy(true);
    setStatus('');
    try {
      const response = await fetch('/api/aerial-leads/enrollment', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...address, country: 'US' }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Could not save the address.');
      setDone(true);
      setStatus('Address saved. Enrollment is pending; no scan or charge was started.');
    } catch (error) {
      setStatus(error instanceof Error ? error.message : 'Could not save the address.');
    } finally { setBusy(false); }
  }
  return <form onSubmit={submit}>
    <fieldset disabled={busy || done}>
      <legend>United States service location</legend>
      <p><label>Street address <input name="street" maxLength={120} autoComplete="address-line1" required /></label></p>
      <p><label>City <input name="city" maxLength={80} autoComplete="address-level2" required /></label></p>
      <p><label>State or DC <select name="state" autoComplete="address-level1" defaultValue="" required><option value="" disabled>Select one</option>{US_STATES.map((state) => <option key={state}>{state}</option>)}</select></label></p>
      <p><label>ZIP code <input name="zip" maxLength={10} autoComplete="postal-code" inputMode="numeric" required /></label></p>
      <button type="submit">{busy ? 'Saving…' : 'Save service address'}</button>
    </fieldset>
    {status && <p role="status">{status}</p>}
  </form>;
}
