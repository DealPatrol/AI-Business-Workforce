'use client';

import { FormEvent, useState } from 'react';
import styles from '../photo-quote.module.css';

type UploadFormProps = {
  token: string;
  businessName: string;
};

type Status = { state: 'idle' | 'submitting' | 'success' } | { state: 'error'; message: string };

async function readPhoto(file: File): Promise<{ mediaType: string; dataBase64: string }> {
  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Could not read that photo.'));
    reader.readAsDataURL(file);
  });
  const match = dataUrl.match(/^data:([^;]+);base64,(.+)$/);
  if (!match) throw new Error('Could not read that photo.');
  return { mediaType: match[1], dataBase64: match[2] };
}

export default function UploadForm({ token, businessName }: UploadFormProps) {
  const [status, setStatus] = useState<Status>({ state: 'idle' });

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus({ state: 'submitting' });
    const form = event.currentTarget;
    const data = new FormData(form);
    const notes = String(data.get('notes') || '');
    const files = (data.getAll('photos') as File[]).filter((file) => file.size > 0).slice(0, 4);
    try {
      const images = await Promise.all(files.map(readPhoto));
      const response = await fetch(`/api/q/photo/${encodeURIComponent(token)}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ notes, images }),
      });
      const result = await response.json() as { error?: string };
      if (!response.ok) {
        setStatus({ state: 'error', message: result.error || 'Try that photo again.' });
        return;
      }
      setStatus({ state: 'success' });
    } catch (error) {
      setStatus({ state: 'error', message: error instanceof Error ? error.message : 'Could not send the photos.' });
    }
  }

  if (status.state === 'success') {
    return (
      <div className={styles.success}>
        <span className={styles.eyebrow}>RECEIVED</span>
        <h2>Photos received.</h2>
        <p className={styles.lede}>{businessName} is drafting the estimate. You will get a link to pay the deposit after the owner approves it.</p>
      </div>
    );
  }

  return (
    <form className={styles.form} onSubmit={onSubmit}>
      <label className={styles.file}>
        Photos of the job
        <input name="photos" type="file" accept="image/jpeg,image/png,image/webp,image/gif" multiple />
      </label>
      <label>
        What needs doing?
        <textarea name="notes" maxLength={4000} placeholder="Example: replace about 80 feet of privacy fence and add a gate" />
      </label>
      {status.state === 'error' && <p className={styles.error} role="alert">{status.message}</p>}
      <button className={styles.primary} type="submit" disabled={status.state === 'submitting'}>
        {status.state === 'submitting' ? 'Sending…' : 'Send photos'}
      </button>
      <p className={styles.note}>Up to 4 photos. JPEG, PNG, WebP, or GIF. The owner reviews the estimate before any price is sent.</p>
    </form>
  );
}
