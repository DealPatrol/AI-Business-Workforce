'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { usePathname, useSearchParams } from 'next/navigation';
import fpg from './fpg.module.css';
import styles from './top3-calculator.module.css';
import {
  CORE_WEB_VITALS_CHECKLIST,
  ON_PAGE_PLACEMENTS,
  PRESETS,
  RANK_OPTIONS,
  applyPreset,
  computeTop3,
  defaultInput,
  inputFromSearchParams,
  normalizeInput,
  planMarkdown,
  resetCounts,
  searchParamsFromInput,
  type BusinessPreset,
  type TargetRank,
  type Top3Input,
} from '@/lib/fpg/top3-calculator';

function CopyButton({ text, label }: { text: string; label: string }) {
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      className={fpg.secondary}
      aria-live="polite"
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

function Bar({ current, target }: { current: number; target: number }) {
  const max = Math.max(current, target, 1);
  return (
    <div className={styles.bars} aria-hidden="true">
      <div className={`${styles.track} ${current <= 0 ? styles.trackEmpty : ''}`}>
        <div className={styles.fillNow} style={{ width: `${Math.min(100, (current / max) * 100)}%` }} />
      </div>
      <div className={styles.track}>
        <div className={styles.fillTarget} style={{ width: `${Math.min(100, (target / max) * 100)}%` }} />
      </div>
    </div>
  );
}

function NumberField({
  label,
  value,
  onChange,
  min = 0,
  max,
}: {
  label: string;
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
}) {
  return (
    <label className={styles.field}>
      {label}
      <input
        type="number"
        min={min}
        max={max}
        inputMode="numeric"
        value={value}
        onChange={(e) => {
          const next = Number(e.target.value);
          if (!Number.isFinite(next)) {
            onChange(min);
            return;
          }
          const rounded = Math.round(next);
          onChange(Math.min(max ?? Number.MAX_SAFE_INTEGER, Math.max(min, rounded)));
        }}
      />
    </label>
  );
}

function headerOffsetPx() {
  const nav = document.querySelector('nav[aria-label="Primary"]');
  const height = nav instanceof HTMLElement ? Math.ceil(nav.getBoundingClientRect().height) : 88;
  return height + 16;
}

function syncHeaderOffset() {
  document.body.style.setProperty('--top3-header-offset', `${headerOffsetPx()}px`);
}

function writeCalculatorUrl(pathname: string, nextInput: Top3Input) {
  const query = searchParamsFromInput(nextInput).toString();
  const hash = window.location.hash;
  window.history.replaceState(window.history.state, '', `${pathname}${query ? `?${query}` : ''}${hash}`);
  return query;
}

export function Top3Calculator() {
  const params = useSearchParams();
  const pathname = usePathname();
  const [input, setInput] = useState<Top3Input>(() => inputFromSearchParams(params));
  const selfWrites = useRef(new Set<string>());
  const lastSeenParams = useRef(params.toString());
  const fromPopState = useRef(false);
  const result = useMemo(() => computeTop3(input), [input]);
  const plan = useMemo(() => planMarkdown(input, result), [input, result]);
  const shareUrl = useMemo(() => {
    const query = searchParamsFromInput(input).toString();
    if (typeof window === 'undefined') return `${pathname}?${query}`;
    return `${window.location.origin}${pathname}?${query}`;
  }, [input, pathname]);

  useEffect(() => {
    document.body.classList.add('top3-print');
    syncHeaderOffset();
    const id = window.location.hash.replace(/^#/, '');
    if (id) {
      window.requestAnimationFrame(() => {
        syncHeaderOffset();
        document.getElementById(id)?.scrollIntoView();
      });
    }
    const onResize = () => syncHeaderOffset();
    const onPop = () => {
      fromPopState.current = true;
      selfWrites.current.clear();
      setInput(inputFromSearchParams(new URLSearchParams(window.location.search)));
    };
    window.addEventListener('resize', onResize);
    window.addEventListener('popstate', onPop);
    return () => {
      document.body.classList.remove('top3-print');
      document.body.style.removeProperty('--top3-header-offset');
      window.removeEventListener('resize', onResize);
      window.removeEventListener('popstate', onPop);
    };
  }, []);

  useEffect(() => {
    const raw = params.toString();
    if (raw === lastSeenParams.current) return;
    lastSeenParams.current = raw;
    const incoming = inputFromSearchParams(params);
    const incomingQuery = searchParamsFromInput(incoming).toString();
    const currentQuery = searchParamsFromInput(input).toString();
    if (fromPopState.current) {
      fromPopState.current = false;
      if (incomingQuery !== currentQuery) setInput(incoming);
      return;
    }
    if (incomingQuery === currentQuery) return;
    if (selfWrites.current.has(incomingQuery)) {
      writeCalculatorUrl(pathname, input);
      return;
    }
    selfWrites.current.clear();
    setInput(incoming);
  }, [params, input, pathname]);

  useEffect(() => {
    selfWrites.current.add(writeCalculatorUrl(pathname, input));
  }, [input, pathname]);

  const set = <K extends keyof Top3Input>(key: K, value: Top3Input[K]) =>
    setInput((prev) => normalizeInput({ ...prev, [key]: value }));
  const local = PRESETS[input.preset].showLocalLevers;
  const clientLine = [input.name, input.place].filter(Boolean).join(' · ') || 'Untitled calculation';

  return (
    <div className={styles.layout}>
      <div className={styles.banner}>
        <strong>Honest methodology</strong>
        <p>
          Google has no fixed universal post count. Rankings are relative to the current Top-3 competitors across your 10
          highest-intent buyer keywords. Social media posts are an indirect lever: they can drive brand search and link
          earning. They are not a direct Google ranking signal. Rank buffers (#3 = 1.00×, #2 = 1.15×, #1 = 1.30×) are
          planning multipliers, not a published Google formula.
        </p>
      </div>

      <section className={`${styles.panel} ${styles.noPrint}`} aria-labelledby="top3-inputs">
        <span className={styles.kicker} id="top3-inputs">
          Inputs
        </span>
        <div className={styles.grid2}>
          <label className={styles.field}>
            Business / client name (optional)
            <input value={input.name} onChange={(e) => set('name', e.target.value)} placeholder="Porchlight Heating & Air" />
          </label>
          <label className={styles.field}>
            Service / city (optional)
            <input value={input.place} onChange={(e) => set('place', e.target.value)} placeholder="HVAC in Cullman, AL" />
          </label>
        </div>

        <div>
          <div className={styles.field} style={{ marginBottom: 8 }}>
            Target rank
          </div>
          <div className={styles.ranks} role="group" aria-label="Target rank">
            {RANK_OPTIONS.map((option) => (
              <button
                key={option.rank}
                type="button"
                className={`${styles.rankBtn} ${input.rank === option.rank ? styles.rankOn : ''}`}
                aria-pressed={input.rank === option.rank}
                onClick={() => set('rank', option.rank as TargetRank)}
              >
                {option.label}
                <small>{option.bufferLabel}</small>
              </button>
            ))}
          </div>
        </div>

        <label className={styles.field}>
          Business type
          <select
            value={input.preset}
            onChange={(e) => setInput((prev) => applyPreset(prev, e.target.value as BusinessPreset))}
          >
            {Object.values(PRESETS).map((preset) => (
              <option key={preset.id} value={preset.id}>
                {preset.label}
              </option>
            ))}
          </select>
        </label>
        <p className={styles.note}>{PRESETS[input.preset].rdNote}</p>

        <div className={styles.grid2}>
          <NumberField label="Your referring domains" value={input.currentRD} onChange={(v) => set('currentRD', v)} max={1_000_000} />
          <NumberField
            label="Your core buyer-keyword pages (0–10)"
            value={input.currentCorePages}
            onChange={(v) => set('currentCorePages', v)}
            max={10}
          />
          <NumberField label="Your supporting blog posts" value={input.currentBlogs} onChange={(v) => set('currentBlogs', v)} max={10_000} />
          <NumberField label="Your videos" value={input.currentVideos} onChange={(v) => set('currentVideos', v)} max={10_000} />
          {local ? <NumberField label="Your Google reviews" value={input.currentReviews} onChange={(v) => set('currentReviews', v)} max={100_000} /> : null}
        </div>

        <p className={styles.note}>
          Replace these Top-3 competitor medians with the real numbers from your 10 buyer keywords. Preset defaults are
          published starting points, not your market.
        </p>
        <div className={styles.grid2}>
          <NumberField
            label="Top-3 median referring domains"
            value={input.competitorRD}
            onChange={(v) => set('competitorRD', v)}
            max={1_000_000}
          />
          <NumberField
            label="Top-3 median supporting blog posts"
            value={input.competitorBlogs}
            onChange={(v) => set('competitorBlogs', v)}
            max={10_000}
          />
          {local ? (
            <NumberField
              label="Top-3 median Google reviews"
              value={input.competitorReviews}
              onChange={(v) => set('competitorReviews', v)}
              max={100_000}
            />
          ) : null}
        </div>
      </section>

      <section className={styles.panel} aria-live="polite">
        <span className={styles.kicker}>Results</span>
        <h2 className={fpg.h2} style={{ marginBottom: 0 }}>
          {clientLine}
        </h2>
        <p className={styles.note}>
          Target #{input.rank} with a {result.buffer.toFixed(2)}× buffer. {PRESETS[input.preset].label}.
        </p>
        <div className={styles.cards}>
          {result.metrics.map((item) => (
            <div className={styles.card} key={item.key}>
              <span>
                {item.label} · {item.lever === 'indirect' ? 'indirect' : item.lever === 'local' ? 'local' : 'direct'}
              </span>
              <strong>{item.gap}</strong>
              <span>
                still needed · now {item.current} / target {item.target}
              </span>
            </div>
          ))}
          <div className={styles.card}>
            <span>On-page placements · direct</span>
            <strong>{result.onPageRemaining}</strong>
            <span>still needed on new pages · {result.onPageTarget} total</span>
          </div>
          <div className={styles.card}>
            <span>Social posts · indirect lever</span>
            <strong>{result.socialPosts}</strong>
            <span>over 13 weeks</span>
          </div>
          {result.local ? (
            <>
              <div className={styles.card}>
                <span>Local citations · local</span>
                <strong>{result.citationsTarget}</strong>
                <span>core directory listings</span>
              </div>
              <div className={styles.card}>
                <span>GBP posts · local</span>
                <strong>{result.gbpPosts}</strong>
                <span>1 per week for 13 weeks</span>
              </div>
            </>
          ) : null}
        </div>

        <div className={styles.legend}>
          <span>
            <i className={styles.swatch} style={{ background: '#8CAE93' }} />
            Current
          </span>
          <span>
            <i className={styles.swatch} style={{ background: '#1E2620' }} />
            Target
          </span>
        </div>
        <div className={styles.metrics}>
          {result.metrics.map((item) => (
            <div className={styles.metric} key={`bar-${item.key}`}>
              <div className={styles.metricHead}>
                <b>{item.label}</b>
                <span>
                  {item.current} current · {item.target} target · gap {item.gap}
                </span>
              </div>
              <Bar current={item.current} target={item.target} />
              {item.note ? <p className={styles.note}>{item.note}</p> : null}
            </div>
          ))}
        </div>

        <div>
          <h3>On-page keyword placements</h3>
          <p className={styles.note}>
            Put the buyer keyword in these 6 places on each core page (60 total). Use it once in each spot. Do not stuff
            the keyword into every sentence.
          </p>
          <ul className={styles.checklist}>
            {ON_PAGE_PLACEMENTS.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>

        {result.local ? (
          <div>
            <h3>Technical baseline</h3>
            <ul className={styles.checklist}>
              {CORE_WEB_VITALS_CHECKLIST.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        ) : null}

        <div className={`${styles.actions} ${styles.noPrint}`}>
          <CopyButton text={plan} label="Copy 90-day plan" />
          <CopyButton text={shareUrl} label="Copy shareable link" />
          <button type="button" className={fpg.primary} onClick={() => window.print()}>
            Print / Save PDF
          </button>
          <button type="button" className={fpg.secondary} onClick={() => setInput(resetCounts(input))}>
            Reset counts
          </button>
        </div>
      </section>

      <section className={styles.panel}>
        <span className={styles.kicker}>90-day weekly production schedule</span>
        <p className={styles.note}>Remaining gaps spread across 13 weeks. Social posts stay labeled as an indirect lever.</p>
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Week</th>
                <th>Core pages</th>
                <th>Blogs</th>
                <th>Videos</th>
                <th>Referring domains</th>
                <th>On-page</th>
                {result.local ? <th>Reviews</th> : null}
                {result.local ? <th>Citations</th> : null}
                {result.local ? <th>GBP posts</th> : null}
                <th>Social (indirect)</th>
              </tr>
            </thead>
            <tbody>
              {result.weeks.map((week) => (
                <tr key={week.week}>
                  <td>Week {week.week}</td>
                  <td>{week.corePages}</td>
                  <td>{week.blogs}</td>
                  <td>{week.videos}</td>
                  <td>{week.referringDomains}</td>
                  <td>{week.onPagePlacements}</td>
                  {result.local ? <td>{week.reviews}</td> : null}
                  {result.local ? <td>{week.citations}</td> : null}
                  {result.local ? <td>{week.gbpPosts}</td> : null}
                  <td>{week.socialPosts}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
