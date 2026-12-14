'use client';

import Link from 'next/link';
import { FormEvent, useState } from 'react';
import styles from '../pw.module.css';

export type SavedArea = { city: string; county: string; state: string; zips: string; route: string; live?: boolean };

function mapsUrl(a: SavedArea) {
  const q = [a.route, a.city, a.state, a.zips.split(/[\s,]+/)[0]].filter(Boolean).join(', ');
  return 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(q);
}

export default function StartForm({ saved }: { saved: SavedArea | null }) {
  const [area, setArea] = useState<SavedArea | null>(saved);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(''); setBusy(true);
    const form = Object.fromEntries(new FormData(event.currentTarget).entries());
    try {
      const res = await fetch('/api/pw-scout/area', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(form) });
      const data = (await res.json().catch(() => ({}))) as { area?: SavedArea; live?: boolean; error?: string };
      if (!res.ok || !data.area) { setError(data.error || 'Could not save. Try again.'); return; }
      setArea({ ...data.area, live: data.live });
    } catch {
      setError('Could not save. Try again.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <form className={styles.form} onSubmit={onSubmit}>
        <label>City<input name="city" defaultValue={area?.city || ''} placeholder="Cullman" required maxLength={60} /></label>
        <label>County<input name="county" defaultValue={area?.county || ''} placeholder="Cullman County" maxLength={60} /></label>
        <label>State (2 letters)<input name="state" defaultValue={area?.state || ''} placeholder="AL" required maxLength={2} /></label>
        <label>ZIP codes you serve<input name="zips" defaultValue={area?.zips || ''} placeholder="35055, 35057" maxLength={80} /></label>
        <label>First route or neighborhood<input name="route" defaultValue={area?.route || ''} placeholder="County Road 222 subdivision" maxLength={120} /></label>
        {error && <p className={styles.error} role="alert">{error}</p>}
        <button className={styles.primary} type="submit" disabled={busy}>{busy ? 'Saving…' : area ? 'Update my area' : 'Save and start finding leads →'}</button>
      </form>
      {area && (
        <div style={{ marginTop: 22 }} data-testid="next-steps">
          <p className={styles.ok}>Saved: {[area.city, area.county, area.state].filter(Boolean).join(', ')}.</p>
          <div className={styles.ctaRow}>
            <a className={styles.primary} href={mapsUrl(area)} target="_blank" rel="noopener noreferrer">Open Street Scout satellite view ↗</a>
            {area.live ? (
              <Link className={styles.ghost} href="/dashboard/aerial-leads">Run Aerial Leads scan →</Link>
            ) : (
              <Link className={styles.ghost} href="/dashboard/aerial-leads">Open Aerial Leads →</Link>
            )}
          </div>
          <p className={styles.small} style={{ marginTop: 12 }}>
            {area.live
              ? 'Your county has imagery and parcel data connected. Run your first scan now.'
              : 'Your county is not connected to Aerial Leads yet. Email hello@frontporchgrowth.com with your county and we will tell you what can be connected. Street Scout works now.'}
          </p>
        </div>
      )}
    </>
  );
}
