'use client';

import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import styles from '@/components/fpg/rank-grid.module.css';
import {
  escapeHtml,
  gridHeadline,
  rankBand,
  RANK_GRID_DEPTH,
  RANK_GRID_FREE_SIZE,
  RANK_GRID_SIZES,
  type RankGridResult,
} from '@/lib/fpg/rank-grid';

const BAND_COLOR = { top: '#1F8A4C', mid: '#D9A21B', low: '#E07A2E', none: '#B42318' } as const;

/** A printable report with only the agency's name on it (white label). Opens in a new tab; nothing is uploaded. */
function printableReport(result: RankGridResult, agency: string, client: string) {
  const size = result.input.size;
  const cells = result.cells
    .map((cell) => {
      const band = rankBand(cell.rank);
      const label = cell.rank === null ? `${RANK_GRID_DEPTH}+` : String(cell.rank);
      return `<div style="aspect-ratio:1;display:grid;place-items:center;border-radius:8px;background:${BAND_COLOR[band]};color:#fff;font:800 18px system-ui">${label}</div>`;
    })
    .join('');
  const s = result.summary;
  const title = `${client || result.target.name}: Google Maps rank grid`;
  return `<!doctype html><html><head><meta charset="utf-8"><title>${escapeHtml(title)}</title></head>
<body style="font:15px/1.5 system-ui,sans-serif;color:#1E2620;max-width:720px;margin:32px auto;padding:0 20px">
${agency ? `<p style="margin:0;font-weight:700;letter-spacing:.04em;text-transform:uppercase;font-size:12px">${escapeHtml(agency)}</p>` : ''}
<h1 style="margin:4px 0 6px;font-size:24px">${escapeHtml(title)}</h1>
<p style="margin:0 0 4px">${escapeHtml(result.target.name)}${result.target.address ? `, ${escapeHtml(result.target.address)}` : ''}</p>
<p style="margin:0 0 16px">Search: <b>${escapeHtml(result.input.keyword)}</b> · ${size} × ${size} grid, ${result.input.radiusMiles} miles out · checked ${escapeHtml(new Date(result.checkedAt).toLocaleString())}</p>
<p style="font-size:17px"><b>${escapeHtml(gridHeadline(s, result.input.keyword))}</b></p>
<div style="display:grid;grid-template-columns:repeat(${size},1fr);gap:6px;max-width:460px;margin:16px 0">${cells}</div>
<p>Average position ${s.averageRank} (missing counts as ${RANK_GRID_DEPTH + 1})${s.averageFoundRank !== null ? ` · ${s.averageFoundRank} where found` : ''}. The middle square is the business; the top row is north.</p>
<p style="color:#4E5E52;font-size:13px">Each square is a Google search for the phrase above, centered on that spot. Real results also depend on the searcher's phone and history, so read this as a trend from week to week.</p>
<script>window.onload=function(){window.print()}</script>
</body></html>`;
}

export function RankGridApp() {
  const [form, setForm] = useState({ business: '', town: '', keyword: '', size: String(RANK_GRID_FREE_SIZE), radiusMiles: '3' });
  const [agency, setAgency] = useState({ key: '', name: '', client: '' });
  const [result, setResult] = useState<RankGridResult | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      const response = await fetch('/api/fpg/rank-grid', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...(agency.key ? { 'x-fpg-grid-key': agency.key } : {}) },
        body: JSON.stringify({ ...form, size: Number(form.size), radiusMiles: Number(form.radiusMiles) }),
      });
      const body = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(typeof body.error === 'string' ? body.error : 'The check did not finish.');
      setResult(body as RankGridResult);
    } catch (submitError) {
      setResult(null);
      setError(submitError instanceof Error ? submitError.message : 'The check did not finish.');
    } finally {
      setBusy(false);
    }
  }

  function openReport() {
    if (!result) return;
    const win = window.open('', '_blank');
    if (!win) {
      setError('Your browser blocked the report tab. Allow pop-ups for this site and try again.');
      return;
    }
    win.document.write(printableReport(result, agency.name.trim(), agency.client.trim()));
    win.document.close();
  }

  const size = result?.input.size ?? RANK_GRID_FREE_SIZE;
  const middle = (size - 1) / 2;

  return (
    <>
      <form className={styles.form} onSubmit={submit}>
        <div className={styles.row}>
          <label>
            Business name on Google
            <input required value={form.business} onChange={(e) => setForm({ ...form, business: e.target.value })} placeholder="Collins Lawncare & Services" />
          </label>
          <label>
            Town or address
            <input required value={form.town} onChange={(e) => setForm({ ...form, town: e.target.value })} placeholder="Hanceville, AL" />
          </label>
          <label>
            What customers search
            <input required value={form.keyword} onChange={(e) => setForm({ ...form, keyword: e.target.value })} placeholder="lawn care" />
          </label>
        </div>
        <div className={styles.row}>
          <label>
            Grid
            <select value={form.size} onChange={(e) => setForm({ ...form, size: e.target.value })}>
              {RANK_GRID_SIZES.map((n) => (
                <option key={n} value={n}>
                  {n} × {n}
                  {n === RANK_GRID_FREE_SIZE ? ' (free)' : ' (Local Profile plan)'}
                </option>
              ))}
            </select>
          </label>
          <label>
            Miles from the business to the edge
            <input inputMode="decimal" value={form.radiusMiles} onChange={(e) => setForm({ ...form, radiusMiles: e.target.value })} />
          </label>
        </div>
        <details className={styles.agency}>
          <summary>Agency report options</summary>
          <div className={styles.row} style={{ marginTop: 10 }}>
            <label>
              Report key (for 5 × 5 and 7 × 7)
              <input type="password" autoComplete="off" value={agency.key} onChange={(e) => setAgency({ ...agency, key: e.target.value })} />
            </label>
            <label>
              Your agency name on the report
              <input value={agency.name} onChange={(e) => setAgency({ ...agency, name: e.target.value })} />
            </label>
            <label>
              Client name on the report
              <input value={agency.client} onChange={(e) => setAgency({ ...agency, client: e.target.value })} />
            </label>
          </div>
        </details>
        <button className={styles.submit} type="submit" disabled={busy}>
          {busy ? 'Checking Google…' : 'Check my Maps rank'}
        </button>
        <p className={styles.note}>The free check is a 3 × 3 grid, a few times an hour. Nothing is saved.</p>
      </form>

      {error && <p className={styles.error}>{error}</p>}

      {result && (
        <section className={styles.result} aria-live="polite">
          <h2>{gridHeadline(result.summary, result.input.keyword)}</h2>
          <p className={styles.note}>
            {result.target.name}
            {result.target.address ? `, ${result.target.address}` : ''} · {size} × {size} grid, {result.input.radiusMiles} miles out.
            The outlined square is the business; the top row is north.
          </p>
          <div className={styles.grid} style={{ gridTemplateColumns: `repeat(${size}, 1fr)` }}>
            {result.cells.map((cell) => (
              <div
                key={`${cell.row}-${cell.col}`}
                className={`${styles.cell} ${styles[rankBand(cell.rank)]} ${cell.row === middle && cell.col === middle ? styles.center : ''}`}
                title={`${cell.lat}, ${cell.lng}`}
              >
                {cell.rank === null ? `${RANK_GRID_DEPTH}+` : cell.rank}
              </div>
            ))}
          </div>
          <div className={styles.legend}>
            <span className={styles.top}>Top 3 (the map pack)</span>
            <span className={styles.mid}>4 to 10</span>
            <span className={styles.low}>11 to 20</span>
            <span className={styles.none}>Not in the top 20</span>
          </div>
          <div className={styles.stats}>
            <div>
              <b>{result.summary.top3} / {result.summary.points}</b>Points in the top 3
            </div>
            <div>
              <b>{result.summary.averageRank}</b>Average position
            </div>
          </div>
          <div className={styles.actions}>
            <button type="button" className={styles.ghost} onClick={openReport}>
              Print or save as PDF
            </button>
            <Link className={styles.ghost} href="/pricing">
              Get a weekly grid with Local Profile, $99/mo
            </Link>
          </div>
        </section>
      )}
    </>
  );
}
