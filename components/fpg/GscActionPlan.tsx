'use client';

import { useMemo, useState } from 'react';
import styles from '@/components/fpg/fpg.module.css';
import { GscFixDrafts } from '@/components/fpg/GscFixDrafts';
import {
  SAMPLE_PAGES_CSV,
  SAMPLE_QUERIES_CSV,
  buildGscActionPlan,
  parseGscUploads,
  planToCsv,
  planToMarkdown,
  rowsFromCsv,
  samplePlan,
  type GscActionPlan as Plan,
} from '@/lib/fpg/gsc-action-plan';

function download(filename: string, text: string, type: string) {
  const blob = new Blob([text], { type });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

function PlanTables({ plan }: { plan: Plan }) {
  const blocks = [
    { title: 'Queries ranking 4–20 with high impressions', rows: plan.strikingDistance },
    { title: 'Pages with low click-through for their position', rows: plan.lowCtrPages },
    { title: 'Question-style queries to answer for AI search', rows: plan.aiQuestions },
    { title: 'Suggested content', rows: plan.suggestedContent },
  ];
  return (
    <div>
      {plan.sample ? (
        <p className={styles.sample} role="note">
          <strong>SAMPLE DATASET.</strong> These rows are made up so you can see the plan. They are not a real Search Console account.
        </p>
      ) : null}
      <p className={styles.fine}>
        Read {plan.queryCount} queries and {plan.pageCount} pages. Processing stayed in this browser.
      </p>
      {blocks.map((block) => (
        <section key={block.title} className={styles.section}>
          <h3 className={styles.h2}>{block.title}</h3>
          {block.rows.length === 0 ? (
            <p className={styles.body}>No rows matched this rule.</p>
          ) : (
            <ol className={styles.list}>
              {block.rows.map((row) => (
                <li key={`${row.kind}-${row.title}`}>
                  <strong>{row.title}.</strong> {row.detail}
                </li>
              ))}
            </ol>
          )}
        </section>
      ))}
      <div className={styles.actions}>
        <button type="button" className={styles.primary} onClick={() => download('search-console-action-plan.md', planToMarkdown(plan), 'text/markdown')}>
          Download Markdown plan
        </button>
        <button type="button" className={styles.secondary} onClick={() => download('search-console-action-plan.csv', planToCsv(plan), 'text/csv')}>
          Download CSV plan
        </button>
      </div>
      <GscFixDrafts plan={plan} />
    </div>
  );
}

export function GscActionPlan() {
  const [pasteQueries, setPasteQueries] = useState('');
  const [pastePages, setPastePages] = useState('');
  const [error, setError] = useState('');
  const [plan, setPlan] = useState<Plan | null>(null);
  const sample = useMemo(() => samplePlan(), []);

  async function onFiles(list: FileList | null) {
    if (!list?.length) return;
    setError('');
    try {
      const files = await Promise.all(
        [...list].map(async (file) => {
          if (file.name.toLowerCase().endsWith('.zip')) return { name: file.name, buffer: await file.arrayBuffer() };
          return { name: file.name, text: await file.text() };
        }),
      );
      const parsed = await parseGscUploads(files);
      if (parsed.queries.length === 0 && parsed.pages.length === 0) {
        setError(parsed.warnings[0] || 'Could not read Queries or Pages from those files.');
        return;
      }
      setPlan(buildGscActionPlan(parsed));
    } catch {
      setError('Could not read that file in the browser.');
    }
  }

  function onPaste() {
    setError('');
    const queries = pasteQueries.trim() ? rowsFromCsv(pasteQueries, 'query').rows : [];
    const pages = pastePages.trim() ? rowsFromCsv(pastePages, 'page').rows : [];
    if (queries.length === 0 && pages.length === 0) {
      setError('Paste a Queries CSV, a Pages CSV, or both. Include the header row.');
      return;
    }
    setPlan(buildGscActionPlan({ queries, pages }));
  }

  return (
    <div className={styles.calc} style={{ maxWidth: '100%' }}>
      <p className={styles.fine}>
        Files stay on this device. This public tool does not upload the export, does not store it, and never connects to the site owner’s Search Console account.
      </p>
      <label>
        Upload Queries CSV, Pages CSV, or the ZIP export
        <input type="file" accept=".csv,.zip,text/csv,application/zip" multiple onChange={(event) => void onFiles(event.target.files)} />
      </label>
      <label>
        Or paste Queries CSV
        <textarea value={pasteQueries} onChange={(event) => setPasteQueries(event.target.value)} rows={5} placeholder={SAMPLE_QUERIES_CSV} />
      </label>
      <label>
        Or paste Pages CSV
        <textarea value={pastePages} onChange={(event) => setPastePages(event.target.value)} rows={5} placeholder={SAMPLE_PAGES_CSV} />
      </label>
      <div className={styles.actions}>
        <button type="button" className={styles.primary} onClick={onPaste}>
          Build plan from pasted CSV
        </button>
        <button
          type="button"
          className={styles.secondary}
          onClick={() => {
            setError('');
            setPlan(sample);
          }}
        >
          Load SAMPLE DATASET
        </button>
      </div>
      {error ? (
        <p className={styles.fine} role="alert">
          {error}
        </p>
      ) : null}
      {plan ? <PlanTables plan={plan} /> : null}
    </div>
  );
}
