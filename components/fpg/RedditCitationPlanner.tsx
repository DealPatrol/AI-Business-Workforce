'use client';

import { useMemo, useState, useSyncExternalStore } from 'react';
import styles from './fpg.module.css';
import { AI_ENGINES, citationPrompts, disclosedAnswer, redditSearches, type CitationInput } from '@/lib/fpg/reddit-citations';

const KEY = 'fpg-citation-log';
type Row = { date: string; named: number; total: number };
const listeners = new Set<() => void>();
function subscribe(cb: () => void) {
  listeners.add(cb);
  window.addEventListener('storage', cb);
  return () => {
    listeners.delete(cb);
    window.removeEventListener('storage', cb);
  };
}
function readRaw() {
  try {
    return window.localStorage.getItem(KEY) ?? '[]';
  } catch {
    return '[]';
  }
}
function saveRows(rows: Row[]) {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(rows));
  } catch {
    /* storage off */
  }
  listeners.forEach((cb) => cb());
}

function localDate() {
  const d = new Date();
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
}

const box = { border: '1px solid #D6DDD7', borderRadius: 10, padding: 10, fontSize: 16 } as const;
const pre = { whiteSpace: 'pre-wrap', overflowX: 'auto', background: '#F6F5F0', padding: 12, borderRadius: 10 } as const;

export function RedditCitationPlanner() {
  const [business, setBusiness] = useState('');
  const [trade, setTrade] = useState('HVAC');
  const [city, setCity] = useState('Cullman');
  const [state, setState] = useState('AL');
  const [services, setServices] = useState('AC repair, furnace tune-up, duct cleaning');
  const [phone, setPhone] = useState('');
  const [question, setQuestion] = useState('Anyone know a good HVAC guy in Cullman who actually shows up?');
  const [checked, setChecked] = useState<Record<string, boolean>>({});
  const raw = useSyncExternalStore(subscribe, readRaw, () => '[]');
  const rows = useMemo<Row[]>(() => {
    try {
      return JSON.parse(raw);
    } catch {
      return [];
    }
  }, [raw]);

  const input: CitationInput = {
    business: business.trim(),
    trade: trade.trim() || 'home service',
    city: city.trim() || 'your town',
    state: state.trim(),
    services: services.split(',').map((s) => s.trim()).filter(Boolean),
    phone: phone.trim(),
  };
  const prompts = citationPrompts(input);
  const searches = redditSearches(input);
  const answer = disclosedAnswer(input, question.trim());
  const named = prompts.filter((p) => checked[p]).length;

  const fields: Array<[string, string, (v: string) => void, string]> = [
    ['Business name', business, setBusiness, 'Porchlight Heating & Air'],
    ['Trade', trade, setTrade, 'HVAC'],
    ['City', city, setCity, 'Cullman'],
    ['State', state, setState, 'AL'],
    ['Services (comma separated)', services, setServices, 'AC repair, furnace tune-up'],
    ['Phone (optional)', phone, setPhone, '(256) 555-0100'],
  ];

  return (
    <div className={styles.calc} style={{ maxWidth: 860 }}>
      {fields.map(([label, value, set, ph]) => (
        <label key={label}>
          {label}
          <input placeholder={ph} value={value} onChange={(e) => set(e.target.value)} />
        </label>
      ))}

      <h3>1. Ask AI what your customers ask</h3>
      <p className={styles.fine}>Open each question, then tick it if your business is named.</p>
      <ol>
        {prompts.map((p, i) => (
          <li key={p} style={{ margin: '10px 0' }}>
            <label style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              <input type="checkbox" checked={!!checked[p]} onChange={(e) => setChecked({ ...checked, [p]: e.target.checked })} style={{ width: 'auto' }} />
              <span>{p}</span>
            </label>
            <span className={styles.fine}>
              {AI_ENGINES.map((engine, j) => (
                <span key={engine.name}>
                  {j ? ' · ' : ''}
                  <a href={engine.url(p)} target="_blank" rel="noopener noreferrer">{engine.name} ↗</a>
                </span>
              ))}
            </span>
          </li>
        ))}
      </ol>
      <div className={styles.result} aria-live="polite">
        Named in {named} of {prompts.length} answers.{' '}
        <button type="button" className={styles.secondary} onClick={() => saveRows([{ date: localDate(), named, total: prompts.length }, ...rows].slice(0, 24))}>
          Log this month
        </button>
      </div>
      {rows.length ? (
        <p className={styles.fine}>History: {rows.map((r) => r.date + ' ' + r.named + '/' + r.total).join(' · ')}</p>
      ) : null}

      <h3>2. Find the Reddit threads AI is quoting</h3>
      <p className={styles.fine}>AI assistants lean heavily on Reddit for &ldquo;who should I hire&rdquo; questions. Find the threads in your town where people are asking.</p>
      <ul>
        {searches.map((s) => (
          <li key={s.url}><a href={s.url} target="_blank" rel="noopener noreferrer">{s.label} ↗</a></li>
        ))}
      </ul>

      <h3>3. Answer as yourself, with disclosure</h3>
      <label>
        The question in the thread
        <textarea rows={2} value={question} onChange={(e) => setQuestion(e.target.value)} style={box} />
      </label>
      <pre className={styles.formula} style={pre}>{answer}</pre>
      <button type="button" className={styles.secondary} onClick={() => navigator.clipboard?.writeText(answer)}>Copy reply</button>
      <p className={styles.fine}>
        Post from your own account, say you own the business, and follow each subreddit&apos;s rules. Fake accounts and hidden self-promotion get removed and can get your business banned.
        Runs in your browser. Nothing you type is sent.
      </p>
    </div>
  );
}
