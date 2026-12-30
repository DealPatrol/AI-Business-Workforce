'use client';

import { useEffect, useMemo, useState } from 'react';
import styles from '@/components/fpg/fpg.module.css';
import tool from '@/components/fpg/local-creator.module.css';
import {
  COLLAB_STATUSES,
  CREATOR_CSV_ROW_CAP,
  CREATOR_STORAGE_KEY,
  SAMPLE_BUSINESS,
  SAMPLE_CREATORS,
  SAMPLE_CSV,
  capCreators,
  collabFromCreator,
  creatorsToCsv,
  draftOffer,
  emptyBusiness,
  emptyWorkspace,
  findCreatorLinks,
  parseBusiness,
  parseCreatorInput,
  parseCreatorsCsv,
  safeHttpUrl,
  sameCreator,
  sanitizeWorkspace,
  scoreCreators,
  workspaceToJson,
  type BusinessKind,
  type BusinessProfile,
  type CollabRecord,
  type CollabStatus,
  type CreatorPlatform,
  type CreatorRecord,
  type CreatorWorkspace,
} from '@/lib/fpg/local-creator-booking';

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

function loadWorkspace(): CreatorWorkspace {
  try {
    const raw = window.localStorage.getItem(CREATOR_STORAGE_KEY);
    if (!raw) return emptyWorkspace();
    return sanitizeWorkspace(JSON.parse(raw));
  } catch {
    return emptyWorkspace();
  }
}

export function LocalCreatorBooking() {
  const [ready, setReady] = useState(false);
  const [workspace, setWorkspace] = useState<CreatorWorkspace>(emptyWorkspace);
  const [businessForm, setBusinessForm] = useState<BusinessProfile>(emptyBusiness);
  const [creatorForm, setCreatorForm] = useState({
    handle: '',
    name: '',
    platform: 'instagram' as CreatorPlatform,
    city: '',
    niche: '',
    followers: '',
    avgLikes: '',
    avgComments: '',
    avgViews: '',
    notes: '',
  });
  const [csvText, setCsvText] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [sampleOn, setSampleOn] = useState(true);

  useEffect(() => {
    const stored = loadWorkspace();
    setWorkspace(stored);
    if (stored.business.name) setBusinessForm(stored.business);
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    window.localStorage.setItem(CREATOR_STORAGE_KEY, workspaceToJson(workspace));
  }, [ready, workspace]);

  const businessReady = parseBusiness(workspace.business.city ? workspace.business : businessForm);
  const activeBusiness = businessReady.ok ? businessReady.business : SAMPLE_BUSINESS;
  const scored = useMemo(() => {
    if (workspace.creators.length) {
      const parsed = parseBusiness(workspace.business);
      return parsed.ok ? scoreCreators(parsed.business, workspace.creators) : [];
    }
    return sampleOn ? scoreCreators(SAMPLE_BUSINESS, SAMPLE_CREATORS) : [];
  }, [sampleOn, workspace.business, workspace.creators]);

  const showingSample = workspace.creators.length === 0 && sampleOn;
  const links = findCreatorLinks(businessForm.city || workspace.business.city, businessForm.niche || workspace.business.niche || (businessForm.kind === 'restaurant' ? 'food' : 'home service'), businessForm.kind);

  function saveBusiness() {
    const parsed = parseBusiness(businessForm);
    if (!parsed.ok) {
      setError(parsed.error);
      return;
    }
    setError('');
    setWorkspace((current) => ({ ...current, business: parsed.business }));
    setNotice('Business saved in this browser.');
  }

  function ensureBusiness() {
    const fromForm = parseBusiness(businessForm);
    if (fromForm.ok) return fromForm.business;
    const saved = parseBusiness(workspace.business);
    if (saved.ok) return saved.business;
    setError(fromForm.error);
    return null;
  }

  function addCreator() {
    const business = ensureBusiness();
    if (!business) return;
    const parsed = parseCreatorInput(creatorForm);
    if (!parsed.ok) {
      setError(parsed.error);
      return;
    }
    setError('');
    setSampleOn(false);
    const already = workspace.creators.some((row) => sameCreator(row, parsed.creator));
    if (!already && workspace.creators.length >= CREATOR_CSV_ROW_CAP) {
      setError(`This browser list is capped at ${CREATOR_CSV_ROW_CAP} creators. Remove one before adding another.`);
      return;
    }
    setWorkspace((current) => ({
      ...current,
      business,
      creators: [...current.creators.filter((row) => !sameCreator(row, parsed.creator)), parsed.creator],
    }));
    setCreatorForm({ handle: '', name: '', platform: 'instagram', city: businessForm.city, niche: '', followers: '', avgLikes: '', avgComments: '', avgViews: '', notes: '' });
  }

  function importCsv(text: string) {
    const business = ensureBusiness();
    if (!business) return;
    const parsed = parseCreatorsCsv(text);
    if (!parsed.ok) {
      setError(parsed.error);
      return;
    }
    setError('');
    setSampleOn(false);
    const next = [...workspace.creators];
    for (const creator of parsed.creators) {
      const index = next.findIndex((row) => sameCreator(row, creator));
      if (index >= 0) next[index] = creator;
      else next.push(creator);
    }
    const capped = capCreators(next);
    setWorkspace((current) => ({ ...current, business, creators: capped.creators }));
    const extras = [
      parsed.skipped ? `skipped ${parsed.skipped}` : '',
      parsed.truncated ? `ignored ${parsed.truncated} rows past the ${CREATOR_CSV_ROW_CAP}-row cap` : '',
      capped.dropped ? `kept the first ${CREATOR_CSV_ROW_CAP} creators in this browser` : '',
    ].filter(Boolean);
    setNotice(`Imported ${parsed.creators.length} creator${parsed.creators.length === 1 ? '' : 's'}${extras.length ? `, ${extras.join(', ')}` : ''}.`);
  }

  function addCollab(creator: CreatorRecord) {
    const parsed = parseBusiness(showingSample ? SAMPLE_BUSINESS : workspace.business);
    if (!parsed.ok) {
      setError('Save the business first so the draft uses your real name and city.');
      return;
    }
    const draft = draftOffer(parsed.business, creator);
    setWorkspace((current) => ({ ...current, collabs: [collabFromCreator(creator, draft), ...current.collabs] }));
    setNotice('Draft saved to the dashboard in this browser. Nothing was sent.');
  }

  function updateCollab(id: string, patch: Partial<CollabRecord>) {
    setWorkspace((current) => ({
      ...current,
      collabs: current.collabs.map((row) => (row.id === id ? { ...row, ...patch, updatedAt: new Date().toISOString() } : row)),
    }));
  }

  return (
    <div className={tool.tool}>
      <section className={tool.panel} aria-labelledby="business-title">
        <h2 id="business-title" className={styles.h2}>
          1. Your business
        </h2>
        <div className={tool.grid2}>
          <label>
            Business name
            <input value={businessForm.name} onChange={(event) => setBusinessForm((current) => ({ ...current, name: event.target.value }))} autoComplete="organization" />
          </label>
          <label>
            City
            <input value={businessForm.city} onChange={(event) => setBusinessForm((current) => ({ ...current, city: event.target.value }))} autoComplete="address-level2" />
          </label>
          <label>
            Type
            <select value={businessForm.kind} onChange={(event) => setBusinessForm((current) => ({ ...current, kind: event.target.value as BusinessKind }))}>
              <option value="restaurant">Restaurant</option>
              <option value="trade">Local trade</option>
            </select>
          </label>
          <label>
            {businessForm.kind === 'restaurant' ? 'Cuisine or restaurant type' : 'Trade or service'}
            <input value={businessForm.niche} onChange={(event) => setBusinessForm((current) => ({ ...current, niche: event.target.value }))} placeholder={businessForm.kind === 'restaurant' ? 'Southern plates, seafood…' : 'HVAC, plumbing, roofing…'} />
          </label>
        </div>
        <label>
          Offer (optional, only if you will honor it)
          <input value={businessForm.offer} onChange={(event) => setBusinessForm((current) => ({ ...current, offer: event.target.value }))} placeholder="Leave blank if you have none" />
        </label>
        <div className={styles.actions}>
          <button type="button" className={styles.primary} onClick={saveBusiness}>
            Save business in this browser
          </button>
        </div>
      </section>

      <section className={tool.panel} aria-labelledby="find-title">
        <h2 id="find-title" className={styles.h2}>
          2. Find creators yourself
        </h2>
        <p className={tool.muted}>These links open the platforms’ own search pages. This tool does not scrape Instagram, TikTok, or YouTube, and it does not use a paid API.</p>
        <ul className={styles.list}>
          {links.map((link) => (
            <li key={link.platform}>
              <a href={link.href} rel="noopener noreferrer" target="_blank">
                Search {link.platform}
              </a>
              . {link.detail}
            </li>
          ))}
        </ul>
      </section>

      <section className={tool.panel} aria-labelledby="add-title">
        <h2 id="add-title" className={styles.h2}>
          3. Add or upload creators
        </h2>
        <div className={tool.grid2}>
          <label>
            Handle or profile URL
            <input value={creatorForm.handle} onChange={(event) => setCreatorForm((current) => ({ ...current, handle: event.target.value }))} placeholder="@local.eats" />
          </label>
          <label>
            Platform
            <select value={creatorForm.platform} onChange={(event) => setCreatorForm((current) => ({ ...current, platform: event.target.value as CreatorPlatform }))}>
              <option value="instagram">Instagram</option>
              <option value="tiktok">TikTok</option>
              <option value="youtube">YouTube</option>
            </select>
          </label>
          <label>
            Display name
            <input value={creatorForm.name} onChange={(event) => setCreatorForm((current) => ({ ...current, name: event.target.value }))} />
          </label>
          <label>
            Creator city
            <input value={creatorForm.city} onChange={(event) => setCreatorForm((current) => ({ ...current, city: event.target.value }))} />
          </label>
          <label>
            Niche
            <input value={creatorForm.niche} onChange={(event) => setCreatorForm((current) => ({ ...current, niche: event.target.value }))} placeholder="food, HVAC, home repair…" />
          </label>
          <label>
            Followers
            <input value={creatorForm.followers} onChange={(event) => setCreatorForm((current) => ({ ...current, followers: event.target.value }))} inputMode="numeric" />
          </label>
          <label>
            Average likes
            <input value={creatorForm.avgLikes} onChange={(event) => setCreatorForm((current) => ({ ...current, avgLikes: event.target.value }))} inputMode="numeric" />
          </label>
          <label>
            Average comments
            <input value={creatorForm.avgComments} onChange={(event) => setCreatorForm((current) => ({ ...current, avgComments: event.target.value }))} inputMode="numeric" />
          </label>
          <label>
            Average views
            <input value={creatorForm.avgViews} onChange={(event) => setCreatorForm((current) => ({ ...current, avgViews: event.target.value }))} inputMode="numeric" />
          </label>
        </div>
        <div className={styles.actions}>
          <button type="button" className={styles.primary} onClick={addCreator}>
            Add creator
          </button>
          <button type="button" className={styles.secondary} onClick={() => download('local-creators-template.csv', SAMPLE_CSV, 'text/csv')}>
            Download CSV template
          </button>
        </div>
        <label>
          Upload or paste CSV
          <textarea value={csvText} onChange={(event) => setCsvText(event.target.value)} placeholder="handle,platform,name,city,niche,followers,avg_likes,avg_comments,avg_views,notes" />
        </label>
        <div className={styles.actions}>
          <button type="button" className={styles.secondary} onClick={() => importCsv(csvText)}>
            Import pasted CSV
          </button>
          <label className={styles.secondary} style={{ cursor: 'pointer' }}>
            Upload CSV file
            <input
              type="file"
              accept=".csv,text/csv"
              hidden
              onChange={(event) => {
                const file = event.target.files?.[0];
                if (!file) return;
                void file.text().then((text) => {
                  setCsvText(text);
                  importCsv(text);
                });
              }}
            />
          </label>
        </div>
        <p className={tool.muted}>CSV stays in this browser. Do not upload a list you scraped in violation of a platform’s terms.</p>
      </section>

      {error ? (
        <p className={styles.fine} role="alert">
          {error}
        </p>
      ) : null}
      {notice ? (
        <p className={styles.fine} role="status">
          {notice}
        </p>
      ) : null}

      <section className={tool.panel} aria-labelledby="score-title">
        <h2 id="score-title" className={styles.h2}>
          4. Fit scores and copy-only drafts
        </h2>
        {showingSample ? (
          <p className={styles.sample} role="note">
            <strong>SAMPLE DATASET.</strong> Porchlight Kitchen and these creators are fictional examples. They are not real people, not a Front Porch Growth creator network, and not a booking.
          </p>
        ) : null}
        {scored.length === 0 ? <p className={tool.muted}>Save a business and add creators to see scores. Missing engagement is left blank instead of invented.</p> : null}
        {scored.map((creator) => {
          const draft = draftOffer(showingSample ? SAMPLE_BUSINESS : activeBusiness, creator);
          return (
            <article key={`${creator.platform}-${creator.handle}`} className={styles.card}>
              <p className={tool.muted}>
                @{creator.handle} · {creator.platform} · {creator.city || 'city not given'}
              </p>
              <p>
                <span className={tool.score}>{creator.score}</span> <span className={tool.band}>{creator.band}</span>
              </p>
              <ul className={styles.list}>
                {creator.reasons.map((reason) => (
                  <li key={reason}>{reason}</li>
                ))}
              </ul>
              <pre className={tool.draft}>{draft}</pre>
              <div className={tool.rowActions}>
                <CopyButton text={draft} label="Copy draft" />
                <button type="button" className={styles.secondary} onClick={() => addCollab(creator)}>
                  Track this draft
                </button>
              </div>
            </article>
          );
        })}
        {workspace.creators.length ? (
          <div className={styles.actions}>
            <button type="button" className={styles.secondary} onClick={() => download('local-creators.csv', creatorsToCsv(workspace.creators), 'text/csv')}>
              Download your creator CSV
            </button>
            <button
              type="button"
              className={styles.secondary}
              onClick={() => {
                setWorkspace((current) => ({ ...current, creators: [] }));
                setSampleOn(true);
              }}
            >
              Clear creators and show the sample
            </button>
          </div>
        ) : (
          <button type="button" className={styles.secondary} onClick={() => setSampleOn(true)}>
            Show labeled sample
          </button>
        )}
      </section>

      <section className={tool.panel} aria-labelledby="dash-title">
        <h2 id="dash-title" className={styles.h2}>
          5. Collaboration dashboard
        </h2>
        <p className={tool.muted}>Stored in this browser only. Mark contacted only after you send the draft yourself. This page never messages a creator.</p>
        {workspace.collabs.length === 0 ? <p className={tool.muted}>No tracked collaborations yet.</p> : null}
        <div className={tool.tableWrap}>
          {workspace.collabs.length ? (
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Creator</th>
                  <th>Status</th>
                  <th>Post URL</th>
                  <th>Notes</th>
                </tr>
              </thead>
              <tbody>
                {workspace.collabs.map((row) => (
                  <tr key={row.id}>
                    <td>
                      @{row.handle}
                      <div className={tool.muted}>{row.platform}</div>
                    </td>
                    <td>
                      <select value={row.status} onChange={(event) => updateCollab(row.id, { status: event.target.value as CollabStatus })}>
                        {COLLAB_STATUSES.map((status) => (
                          <option key={status} value={status}>
                            {status}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td>
                      <input
                        value={row.postUrl}
                        onChange={(event) => updateCollab(row.id, { postUrl: event.target.value })}
                        onBlur={(event) => updateCollab(row.id, { postUrl: safeHttpUrl(event.target.value) })}
                        placeholder="https://"
                      />
                      {row.postUrl ? (
                        <a href={row.postUrl} rel="noopener noreferrer" target="_blank">
                          Open post
                        </a>
                      ) : null}
                    </td>
                    <td>
                      <input value={row.postNotes} onChange={(event) => updateCollab(row.id, { postNotes: event.target.value })} placeholder="Posted, waiting, declined…" />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : null}
        </div>
        <div className={tool.cards}>
          {workspace.collabs.map((row) => (
            <article key={`card-${row.id}`} className={styles.card}>
              <p>
                @{row.handle} · {row.platform}
              </p>
              <label>
                Status
                <select value={row.status} onChange={(event) => updateCollab(row.id, { status: event.target.value as CollabStatus })}>
                  {COLLAB_STATUSES.map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Post URL
                <input
                  value={row.postUrl}
                  onChange={(event) => updateCollab(row.id, { postUrl: event.target.value })}
                  onBlur={(event) => updateCollab(row.id, { postUrl: safeHttpUrl(event.target.value) })}
                  placeholder="https://"
                />
              </label>
              {row.postUrl ? (
                <a href={row.postUrl} rel="noopener noreferrer" target="_blank">
                  Open post
                </a>
              ) : null}
              <label>
                Notes
                <input value={row.postNotes} onChange={(event) => updateCollab(row.id, { postNotes: event.target.value })} placeholder="Posted, waiting, declined…" />
              </label>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
