'use client';

import { useMemo, useState } from 'react';
import styles from './fpg.module.css';
import {
  SAMPLE_LOCAL_AD_INPUT,
  buildLocalAdCampaign,
  campaignToMarkdown,
  campaignToPlainText,
  sampleLocalAdCampaign,
  type CountedLine,
  type LocalAdCampaign,
  type LocalAdInput,
} from '@/lib/fpg/local-ad-campaign';

const EMPTY: LocalAdInput = {
  businessName: '',
  city: '',
  service: '',
  offer: '',
  audience: '',
};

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

function LineList({ title, lines }: { title: string; lines: CountedLine[] }) {
  return (
    <div>
      <h3 className={styles.h2}>{title}</h3>
      <ul className={styles.list}>
        {lines.map((line) => (
          <li key={`${title}-${line.text}`}>
            {line.text}{' '}
            <span className={styles.fine}>
              ({line.chars}/{line.max})
            </span>
          </li>
        ))}
      </ul>
      <CopyButton text={lines.map((line) => line.text).join('\n')} label={`Copy ${title.toLowerCase()}`} />
    </div>
  );
}

function CampaignView({ campaign }: { campaign: LocalAdCampaign }) {
  const markdown = campaignToMarkdown(campaign);
  return (
    <div>
      {campaign.sample ? (
        <p className={styles.sample} role="note">
          <strong>SAMPLE DATASET.</strong> Porchlight Heating & Air is a made-up shop. These ads are not a real campaign and are not published anywhere.
        </p>
      ) : null}
      <p className={styles.fine}>Built in this browser from the facts below. Nothing was sent to Google, Meta, or an ad account.</p>
      <LineList title="Google headlines" lines={campaign.google.headlines} />
      <LineList title="Google descriptions" lines={campaign.google.descriptions} />
      <p className={styles.body}>
        Display paths: {campaign.google.path1.text} / {campaign.google.path2.text} ({campaign.google.path1.chars}/{campaign.google.path1.max} and{' '}
        {campaign.google.path2.chars}/{campaign.google.path2.max})
      </p>
      <LineList title="Facebook and Instagram primary text" lines={campaign.meta.primaryTexts} />
      <LineList title="Facebook and Instagram headlines" lines={campaign.meta.headlines} />
      <LineList title="Facebook and Instagram link descriptions" lines={campaign.meta.descriptions} />
      <h3 className={styles.h2}>Suggested keywords</h3>
      <p className={styles.body}>{campaign.keywords.join(', ')}</p>
      <CopyButton text={campaign.keywords.join('\n')} label="Copy keywords" />
      <h3 className={styles.h2}>Suggested negative keywords</h3>
      <p className={styles.body}>{campaign.negativeKeywords.join(', ')}</p>
      <CopyButton text={campaign.negativeKeywords.join('\n')} label="Copy negative keywords" />
      <h3 className={styles.h2}>Simple A/B testing plan</h3>
      <ol className={styles.list}>
        {campaign.abPlan.map((step) => (
          <li key={step}>{step}</li>
        ))}
      </ol>
      <div className={styles.actions}>
        <CopyButton text={markdown} label="Copy full campaign" />
        <button type="button" className={styles.primary} onClick={() => download('local-ad-campaign.md', markdown, 'text/markdown')}>
          Download Markdown
        </button>
        <button
          type="button"
          className={styles.secondary}
          onClick={() => download('local-ad-campaign.txt', campaignToPlainText(campaign), 'text/plain')}
        >
          Download text
        </button>
      </div>
    </div>
  );
}

export function LocalAdCampaignBuilder() {
  const sample = useMemo(() => sampleLocalAdCampaign(), []);
  const [form, setForm] = useState<LocalAdInput>(EMPTY);
  const [error, setError] = useState('');
  const [campaign, setCampaign] = useState<LocalAdCampaign>(sample);

  function update<K extends keyof LocalAdInput>(key: K, value: string) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  function buildFromForm() {
    const next = buildLocalAdCampaign(form, false);
    if ('error' in next) {
      setError(next.error);
      return;
    }
    setError('');
    setCampaign(next);
  }

  function loadSample() {
    setForm(SAMPLE_LOCAL_AD_INPUT);
    setError('');
    setCampaign(sample);
  }

  return (
    <div>
      <form
        className={styles.calc}
        onSubmit={(event) => {
          event.preventDefault();
          buildFromForm();
        }}
      >
        <label>
          Business name
          <input value={form.businessName} onChange={(event) => update('businessName', event.target.value)} placeholder="Your business name" autoComplete="organization" />
        </label>
        <label>
          City
          <input value={form.city} onChange={(event) => update('city', event.target.value)} placeholder="Your city" autoComplete="address-level2" />
        </label>
        <label>
          Service
          <input value={form.service} onChange={(event) => update('service', event.target.value)} placeholder="The service to advertise" />
        </label>
        <label>
          Offer (optional, only if you will honor it)
          <input value={form.offer} onChange={(event) => update('offer', event.target.value)} placeholder="Leave blank if you have none" />
        </label>
        <label>
          Audience (optional)
          <input value={form.audience} onChange={(event) => update('audience', event.target.value)} placeholder="Leave blank if you have none" />
        </label>
        {error ? (
          <p className={styles.fine} role="alert">
            {error}
          </p>
        ) : null}
        <div className={styles.actions}>
          <button type="submit" className={styles.primary}>
            Build campaign
          </button>
          <button type="button" className={styles.secondary} onClick={loadSample}>
            Load sample demo
          </button>
        </div>
        <p className={styles.fine}>No signup. Templates run in this browser. Leave offer blank if you do not have one. The ads will not invent a discount.</p>
      </form>
      <CampaignView campaign={campaign} />
    </div>
  );
}
