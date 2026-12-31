'use client';

import { useEffect, useState } from 'react';
import styles from '@/components/fpg/fpg.module.css';
import tool from '@/components/fpg/gbp-manager.module.css';
import {
  GBP_LISTING_CAP,
  GBP_MANAGER_STORAGE_KEY,
  GBP_RANK_CAP,
  LISTING_STATUSES,
  buildMonthlyReport,
  businessReady,
  emptyWorkspace,
  generateDrafts,
  parseBusiness,
  sampleWorkspace,
  sanitizeWorkspace,
  workspaceToMarkdown,
  type GbpDraft,
  type GbpListingRow,
  type GbpRankRow,
  type GbpWorkspace,
  type ListingStatus,
} from '@/lib/fpg/gbp-manager';

function download(filename: string, text: string, type: string) {
  const blob = new Blob([text], { type });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

function CopyButton({ text, label }: { text: string; label: string }) {
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      className={styles.secondary}
      onClick={() => {
        void navigator.clipboard?.writeText(text).then(() => {
          setDone(true);
          window.setTimeout(() => setDone(false), 1800);
        });
      }}
    >
      {done ? 'Copied' : label}
    </button>
  );
}

function loadWorkspace(): GbpWorkspace {
  try {
    const raw = window.localStorage.getItem(GBP_MANAGER_STORAGE_KEY);
    if (!raw) return sampleWorkspace();
    return sanitizeWorkspace(JSON.parse(raw));
  } catch {
    return sampleWorkspace();
  }
}

function newId(prefix: string) {
  return `${prefix}-${Date.now()}-${Math.random().toString(16).slice(2, 8)}`;
}

export function GbpManager() {
  const [ready, setReady] = useState(false);
  const [workspace, setWorkspace] = useState<GbpWorkspace>(sampleWorkspace);
  const [error, setError] = useState('');

  useEffect(() => {
    setWorkspace(loadWorkspace());
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    window.localStorage.setItem(GBP_MANAGER_STORAGE_KEY, JSON.stringify(workspace));
  }, [ready, workspace]);

  function updateBusiness<K extends keyof GbpWorkspace['business']>(key: K, value: string) {
    setWorkspace((current) => ({
      ...current,
      sample: false,
      business: { ...current.business, [key]: value },
    }));
  }

  function updateDraft(kind: 'posts' | 'replies', id: string, patch: Partial<GbpDraft>) {
    setWorkspace((current) => ({
      ...current,
      sample: false,
      [kind]: current[kind].map((item) => (item.id === id ? { ...item, ...patch } : item)),
    }));
  }

  function buildDrafts() {
    const business = parseBusiness(workspace.business);
    if (!businessReady(business)) {
      setError('Enter the business name, trade, and city. Those three facts are required.');
      return;
    }
    setError('');
    setWorkspace((current) => generateDrafts({ ...current, business }));
  }

  function loadSample() {
    setError('');
    setWorkspace(sampleWorkspace());
  }

  function clearSaved() {
    setError('');
    setWorkspace(emptyWorkspace());
  }

  const report = buildMonthlyReport(workspace);
  const markdown = workspaceToMarkdown(workspace);
  const approvedText = [...workspace.posts, ...workspace.replies]
    .filter((item) => item.approved)
    .map((item) => `${item.label}\n${item.text}`)
    .join('\n\n');

  return (
    <div className={tool.layout}>
      {workspace.sample ? (
        <p className={styles.sample} role="note">
          <strong>SAMPLE DEMO.</strong> Porchlight Heating & Air is a made-up shop. Sample ranks and listings are not live Google
          results. Nothing here is posted.
        </p>
      ) : (
        <p className={styles.fine}>Drafts stay in this browser. Nothing is sent to Google, and no review reply is published.</p>
      )}

      <form
        className={`${tool.panel} ${tool.noPrint}`}
        onSubmit={(event) => {
          event.preventDefault();
          buildDrafts();
        }}
      >
        <h2 className={styles.h2}>Business details</h2>
        <div className={tool.grid2}>
          <label>
            Business name
            <input value={workspace.business.name} onChange={(event) => updateBusiness('name', event.target.value)} autoComplete="organization" />
          </label>
          <label>
            Trade
            <input value={workspace.business.trade} onChange={(event) => updateBusiness('trade', event.target.value)} placeholder="HVAC, plumbing, roofing…" />
          </label>
          <label>
            City
            <input value={workspace.business.city} onChange={(event) => updateBusiness('city', event.target.value)} autoComplete="address-level2" />
          </label>
          <label>
            Towns you serve
            <input value={workspace.business.towns} onChange={(event) => updateBusiness('towns', event.target.value)} placeholder="Cullman, Hanceville" />
          </label>
          <label>
            Services
            <input value={workspace.business.services} onChange={(event) => updateBusiness('services', event.target.value)} placeholder="AC repair, drain cleaning" />
          </label>
          <label>
            Phone
            <input value={workspace.business.phone} onChange={(event) => updateBusiness('phone', event.target.value)} autoComplete="tel" />
          </label>
          <label>
            Month
            <input value={workspace.business.month} onChange={(event) => updateBusiness('month', event.target.value)} placeholder="January 2027" />
          </label>
          <label>
            Offer (optional, only if you will honor it)
            <input value={workspace.business.offer} onChange={(event) => updateBusiness('offer', event.target.value)} placeholder="Leave blank if you have none" />
          </label>
        </div>
        <label>
          Customer reviews to answer (paste, one review per block)
          <textarea
            value={workspace.reviewsText}
            onChange={(event) => setWorkspace((current) => ({ ...current, sample: false, reviewsText: event.target.value }))}
            placeholder={'5 stars — Jordan M.\nShowed up the same afternoon.'}
          />
        </label>
        {error ? (
          <p className={styles.fine} role="alert">
            {error}
          </p>
        ) : null}
        <div className={styles.actions}>
          <button type="submit" className={styles.primary}>
            Draft this month
          </button>
          <button type="button" className={styles.secondary} onClick={loadSample}>
            Load sample demo
          </button>
          <button type="button" className={styles.secondary} onClick={clearSaved}>
            Clear saved drafts
          </button>
        </div>
        <p className={styles.fine}>No signup. Templates run in this browser, including when no AI provider is available. Leave the offer blank if you do not have one.</p>
      </form>

      <section className={tool.panel}>
        <h2 className={styles.h2}>Weekly Google post drafts</h2>
        {workspace.posts.length === 0 ? <p className={styles.body}>Enter the business details and draft this month, or load the sample demo.</p> : null}
        {workspace.posts.map((post) => (
          <article key={post.id} className={tool.draft}>
            <div className={tool.draftHead}>
              <strong>{post.label}</strong>
              <label className={tool.approve}>
                <input
                  type="checkbox"
                  checked={post.approved}
                  onChange={(event) => updateDraft('posts', post.id, { approved: event.target.checked })}
                />
                Approved
              </label>
            </div>
            <textarea value={post.text} onChange={(event) => updateDraft('posts', post.id, { text: event.target.value, approved: false })} />
            <div className={tool.rowActions}>
              <CopyButton text={post.text} label="Copy post" />
            </div>
          </article>
        ))}
      </section>

      <section className={tool.panel}>
        <h2 className={styles.h2}>Review reply drafts</h2>
        {workspace.replies.length === 0 ? <p className={styles.body}>Paste reviews above to draft replies. The tool does not publish them.</p> : null}
        {workspace.replies.map((reply) => (
          <article key={reply.id} className={tool.draft}>
            <div className={tool.draftHead}>
              <strong>{reply.label}</strong>
              <label className={tool.approve}>
                <input
                  type="checkbox"
                  checked={reply.approved}
                  onChange={(event) => updateDraft('replies', reply.id, { approved: event.target.checked })}
                />
                Approved
              </label>
            </div>
            <textarea value={reply.text} onChange={(event) => updateDraft('replies', reply.id, { text: event.target.value, approved: false })} />
            <div className={tool.rowActions}>
              <CopyButton text={reply.text} label="Copy reply" />
            </div>
          </article>
        ))}
      </section>

      <section className={`${tool.panel} ${tool.noPrint}`}>
        <h2 className={styles.h2}>Rankings and listings you checked</h2>
        <p className={styles.body}>Type only ranks and directory rows you looked up yourself. Blank rows stay blank in the report.</p>
        {workspace.rankings.map((row, index) => (
          <div key={row.id} className={tool.rankRow}>
            <input
              aria-label={`Ranking query ${index + 1}`}
              value={row.query}
              placeholder="Query"
              onChange={(event) =>
                setWorkspace((current) => ({
                  ...current,
                  sample: false,
                  rankings: current.rankings.map((item) => (item.id === row.id ? { ...item, query: event.target.value } : item)),
                }))
              }
            />
            <input
              aria-label={`Ranking town ${index + 1}`}
              value={row.town}
              placeholder="Town"
              onChange={(event) =>
                setWorkspace((current) => ({
                  ...current,
                  sample: false,
                  rankings: current.rankings.map((item) => (item.id === row.id ? { ...item, town: event.target.value } : item)),
                }))
              }
            />
            <input
              aria-label={`Ranking position ${index + 1}`}
              value={row.position}
              placeholder="Rank you saw"
              onChange={(event) =>
                setWorkspace((current) => ({
                  ...current,
                  sample: false,
                  rankings: current.rankings.map((item) => (item.id === row.id ? { ...item, position: event.target.value } : item)),
                }))
              }
            />
            <input
              aria-label={`Ranking notes ${index + 1}`}
              value={row.notes}
              placeholder="Notes"
              onChange={(event) =>
                setWorkspace((current) => ({
                  ...current,
                  sample: false,
                  rankings: current.rankings.map((item) => (item.id === row.id ? { ...item, notes: event.target.value } : item)),
                }))
              }
            />
          </div>
        ))}
        {workspace.listings.map((row, index) => (
          <div key={row.id} className={tool.listRow}>
            <input
              aria-label={`Directory ${index + 1}`}
              value={row.directory}
              placeholder="Directory"
              onChange={(event) =>
                setWorkspace((current) => ({
                  ...current,
                  sample: false,
                  listings: current.listings.map((item) => (item.id === row.id ? { ...item, directory: event.target.value } : item)),
                }))
              }
            />
            <select
              aria-label={`Listing status ${index + 1}`}
              value={row.status}
              onChange={(event) =>
                setWorkspace((current) => ({
                  ...current,
                  sample: false,
                  listings: current.listings.map((item) =>
                    item.id === row.id ? { ...item, status: event.target.value as ListingStatus } : item,
                  ),
                }))
              }
            >
              {LISTING_STATUSES.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
            <input
              aria-label={`Listing notes ${index + 1}`}
              value={row.notes}
              placeholder="Notes"
              onChange={(event) =>
                setWorkspace((current) => ({
                  ...current,
                  sample: false,
                  listings: current.listings.map((item) => (item.id === row.id ? { ...item, notes: event.target.value } : item)),
                }))
              }
            />
          </div>
        ))}
        <div className={tool.grid2}>
          <label>
            Calls this month (optional)
            <input
              value={workspace.metrics.calls}
              onChange={(event) => setWorkspace((current) => ({ ...current, sample: false, metrics: { ...current.metrics, calls: event.target.value } }))}
            />
          </label>
          <label>
            Direction requests (optional)
            <input
              value={workspace.metrics.directions}
              onChange={(event) =>
                setWorkspace((current) => ({ ...current, sample: false, metrics: { ...current.metrics, directions: event.target.value } }))
              }
            />
          </label>
          <label>
            Website clicks (optional)
            <input
              value={workspace.metrics.websiteClicks}
              onChange={(event) =>
                setWorkspace((current) => ({ ...current, sample: false, metrics: { ...current.metrics, websiteClicks: event.target.value } }))
              }
            />
          </label>
        </div>
        <div className={styles.actions}>
          <button
            type="button"
            className={styles.secondary}
            disabled={workspace.rankings.length >= GBP_RANK_CAP}
            onClick={() =>
              setWorkspace((current) => ({
                ...current,
                sample: false,
                rankings: [...current.rankings, { id: newId('rank'), query: '', town: current.business.city, position: '', notes: '' } satisfies GbpRankRow],
              }))
            }
          >
            Add ranking row
          </button>
          <button
            type="button"
            className={styles.secondary}
            disabled={workspace.listings.length >= GBP_LISTING_CAP}
            onClick={() =>
              setWorkspace((current) => ({
                ...current,
                sample: false,
                listings: [
                  ...current.listings,
                  { id: newId('listing'), directory: '', status: 'not-checked', notes: '' } satisfies GbpListingRow,
                ],
              }))
            }
          >
            Add listing row
          </button>
        </div>
      </section>

      <section className={tool.panel} id="monthly-report">
        <h2 className={styles.h2}>Monthly report</h2>
        <pre className={tool.report}>{report}</pre>
        <div className={`${styles.actions} ${tool.noPrint}`}>
          <CopyButton text={markdown} label="Copy all drafts" />
          <CopyButton text={approvedText || 'No drafts approved yet.'} label="Copy approved drafts" />
          <button type="button" className={styles.primary} onClick={() => download('google-business-profile-drafts.md', markdown, 'text/markdown')}>
            Download Markdown
          </button>
          <button type="button" className={styles.secondary} onClick={() => window.print()}>
            Print
          </button>
        </div>
      </section>
    </div>
  );
}
