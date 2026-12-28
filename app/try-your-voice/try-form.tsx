'use client';

import { FormEvent, useState } from 'react';
import Link from 'next/link';
import { VoiceSampleCapture } from '@/components/ava/VoiceSampleCapture';
import { VOICE_CLONE_CONSENT_TEXT } from '@/lib/ava/voice-clone-copy';
import { AVA_OFFER } from '@/lib/ava/pricing';
import styles from './try.module.css';

function audioUrl(preview: { mime?: string; audioBase64?: string } | undefined) {
  if (!preview?.audioBase64) return '';
  return `data:${preview.mime || 'audio/mpeg'};base64,${preview.audioBase64}`;
}

export function TryYourVoiceForm() {
  const [sample, setSample] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [note, setNote] = useState('');
  const [preview, setPreview] = useState('');

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    setNote('');
    if (!sample) {
      setError('Record a sample or upload an audio file.');
      return;
    }
    const form = event.currentTarget;
    const body = new FormData(form);
    body.set('audio', sample);
    setBusy(true);
    try {
      const response = await fetch('/api/try-your-voice', { method: 'POST', body });
      const data = (await response.json().catch(() => ({}))) as {
        error?: string;
        note?: string;
        preview?: { mime?: string; audioBase64?: string };
      };
      if (!response.ok) throw new Error(data.error || 'Could not create the preview.');
      setPreview(audioUrl(data.preview));
      setNote(data.note || 'Preview ready.');
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : 'Could not create the preview.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className={styles.form} onSubmit={(event) => void submit(event)}>
      <label>
        Your name
        <input name="name" required autoComplete="name" maxLength={80} />
      </label>
      <label>
        Business name
        <input name="businessName" required autoComplete="organization" maxLength={120} />
      </label>
      <label>
        Email
        <input name="email" type="email" required autoComplete="email" inputMode="email" maxLength={200} />
      </label>

      <VoiceSampleCapture disabled={busy} onSample={setSample} />

      <label className={styles.consent}>
        <input type="checkbox" name="consent" value="true" required />
        <span>{VOICE_CLONE_CONSENT_TEXT}</span>
      </label>

      <label className={styles.honeypot} aria-hidden="true">
        Company website
        <input name="companyWebsite" tabIndex={-1} autoComplete="off" />
      </label>

      <button type="submit" disabled={busy}>
        {busy ? 'Cloning your voice…' : 'Hear the receptionist in my voice'}
      </button>

      {error ? (
        <p className={styles.error} role="alert">
          {error}
        </p>
      ) : null}
      {note ? (
        <p className={styles.ok} role="status">
          {note}
        </p>
      ) : null}
      {preview ? (
        <audio className={styles.player} controls autoPlay src={preview}>
          Your browser cannot play this preview.
        </audio>
      ) : null}

      {preview ? (
        <div className={styles.cta}>
          <p>Like how that sounds? Put this receptionist on your phone line.</p>
          <Link className={styles.primary} href="/pricing#plans">
            See plans and set it up
          </Link>
          <a className={styles.secondary} href={AVA_OFFER.contactPhoneHref}>
            Call {AVA_OFFER.contactPhoneDisplay}
          </a>
        </div>
      ) : (
        <p className={styles.help}>
          After you hear the preview, you can start a plan and we will put a receptionist on your line. Questions? Call{' '}
          <a href={AVA_OFFER.contactPhoneHref}>{AVA_OFFER.contactPhoneDisplay}</a>.
        </p>
      )}
    </form>
  );
}
