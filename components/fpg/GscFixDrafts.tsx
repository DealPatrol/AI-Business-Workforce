'use client';

import { useMemo, useState } from 'react';
import styles from '@/components/fpg/fpg.module.css';
import type { GscActionPlan } from '@/lib/fpg/gsc-action-plan';
import {
  FIX_DESCRIPTION_MAX,
  FIX_TITLE_MAX,
  MEASURE_AFTER_DAYS,
  buildRollingDraft,
  draftText,
  releaseLog,
  releaseLogCsv,
  rollingDraftMarkdown,
  unfinishedMarkers,
  type FixDraft,
} from '@/lib/fpg/seo-fix-drafts';

function download(filename: string, text: string, type: string) {
  const blob = new Blob([text], { type });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

const GROUPS: Array<{ kind: FixDraft['kind']; title: string }> = [
  { kind: 'title-meta', title: 'New titles and meta descriptions' },
  { kind: 'answer-section', title: 'Answer-first sections for near-page-one queries' },
  { kind: 'faq', title: 'FAQ answers for question searches' },
];

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      className={styles.secondary}
      onClick={() => {
        void navigator.clipboard?.writeText(text).then(() => {
          setCopied(true);
          setTimeout(() => setCopied(false), 1500);
        });
      }}
    >
      {copied ? 'Copied' : 'Copy'}
    </button>
  );
}

function DraftCard({ draft }: { draft: FixDraft }) {
  const text = draftText(draft);
  const open = unfinishedMarkers(text).length;
  return (
    <li style={{ marginBottom: 18 }}>
      <strong>{draft.target}</strong>. {draft.why}
      {draft.kind === 'title-meta' ? (
        <p className={styles.fine}>
          Title {draft.title?.length ?? 0}/{FIX_TITLE_MAX} characters · Description {draft.description?.length ?? 0}/{FIX_DESCRIPTION_MAX}
        </p>
      ) : null}
      <pre style={{ whiteSpace: 'pre-wrap', background: '#F7F5EF', border: '1px solid #E6E2D6', borderRadius: 12, padding: 12, fontSize: 14, margin: '8px 0' }}>
        {text}
      </pre>
      <div className={styles.actions} style={{ margin: '6px 0' }}>
        <CopyButton text={text} />
        {open ? <span className={styles.fine}>Fill {open} [EDIT] marker{open === 1 ? '' : 's'} before you publish.</span> : null}
      </div>
    </li>
  );
}

export function GscFixDrafts({ plan }: { plan: GscActionPlan }) {
  const [businessName, setBusinessName] = useState('');
  const [town, setTown] = useState('');
  const [cta, setCta] = useState('');
  const draft = useMemo(() => buildRollingDraft(plan, { businessName, town, cta }), [plan, businessName, town, cta]);
  const total = draft.drafts.length;

  return (
    <section className={styles.section} aria-labelledby="fix-drafts-title">
      <h3 id="fix-drafts-title" className={styles.h2}>
        Draft the fixes
      </h3>
      <p className={styles.body}>
        One rolling draft for this month: new titles for pages people skip, answer-first sections for queries close to page one, and FAQ answers
        for question searches. Fill the [EDIT] markers with the truth, publish the batch once, then measure each change {MEASURE_AFTER_DAYS} days later
        with the release log.
      </p>
      <div className={styles.calc} style={{ maxWidth: 640 }}>
        <label>
          Business name
          <input value={businessName} onChange={(event) => setBusinessName(event.target.value)} placeholder="Sample Heating & Air" maxLength={60} />
        </label>
        <label>
          Main town
          <input value={town} onChange={(event) => setTown(event.target.value)} placeholder="Cullman" maxLength={40} />
        </label>
        <label>
          Next step for searchers
          <input value={cta} onChange={(event) => setCta(event.target.value)} placeholder="Call for a free quote" maxLength={40} />
        </label>
      </div>
      {total === 0 ? (
        <p className={styles.body}>No fixes to draft from this export yet. Try a longer date range so more queries pass the thresholds.</p>
      ) : (
        <>
          {GROUPS.map((group) => {
            const rows = draft.drafts.filter((d) => d.kind === group.kind);
            if (!rows.length) return null;
            return (
              <div key={group.kind}>
                <h4 style={{ fontSize: 20, margin: '24px 0 10px' }}>{group.title}</h4>
                <ol className={styles.list}>
                  {rows.map((d) => (
                    <DraftCard key={d.id} draft={d} />
                  ))}
                </ol>
              </div>
            );
          })}
          {draft.faqJsonLd ? (
            <div>
              <h4 style={{ fontSize: 20, margin: '24px 0 10px' }}>FAQPage structured data</h4>
              <p className={styles.fine}>Paste this on the page that holds the FAQ answers, after you replace the [EDIT] markers.</p>
              <pre style={{ whiteSpace: 'pre-wrap', background: '#F7F5EF', border: '1px solid #E6E2D6', borderRadius: 12, padding: 12, fontSize: 13 }}>
                {`<script type="application/ld+json">\n${draft.faqJsonLd}\n</script>`}
              </pre>
              <CopyButton text={`<script type="application/ld+json">\n${draft.faqJsonLd}\n</script>`} />
            </div>
          ) : null}
          <div className={styles.actions}>
            <button type="button" className={styles.primary} onClick={() => download('seo-fix-draft.md', rollingDraftMarkdown(draft), 'text/markdown')}>
              Download the fix draft
            </button>
            <button type="button" className={styles.secondary} onClick={() => download('seo-release-log.csv', releaseLogCsv(releaseLog(draft)), 'text/csv')}>
              Download release log
            </button>
          </div>
          <p className={styles.fine}>
            Rather not do this yourself? Use the form below and Front Porch Growth can fill, publish, and measure these for you each month.
          </p>
        </>
      )}
    </section>
  );
}
