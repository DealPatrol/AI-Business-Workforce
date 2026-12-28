'use client';

import { useEffect, useMemo, useState } from 'react';
import { VoiceSampleCapture } from '@/components/ava/VoiceSampleCapture';
import { VOICE_CLONE_CONSENT_TEXT } from '@/lib/ava/voice-clone-copy';
import styles from './desk.module.css';

type Props = {
  businessName: string;
  editable: boolean;
  voiceId: string | null;
  voiceName: string | null;
};

function audioUrl(preview: { mime?: string; audioBase64?: string } | undefined) {
  if (!preview?.audioBase64) return '';
  return `data:${preview.mime || 'audio/mpeg'};base64,${preview.audioBase64}`;
}

/** Record or upload a sample, preview the clone, apply it, replace it, or restore Jen. */
export function VoiceCloneSettings(props: Props) {
  const [sample, setSample] = useState<File | null>(null);
  const [consent, setConsent] = useState(false);
  const [voiceId, setVoiceId] = useState(props.voiceId);
  const [voiceName, setVoiceName] = useState(props.voiceName);
  const [pendingDelete, setPendingDelete] = useState(false);
  const [preview, setPreview] = useState('');
  const [busy, setBusy] = useState('');
  const [status, setStatus] = useState<{ kind: 'ok' | 'error'; text: string } | null>(null);

  const current = voiceId ? voiceName || 'Your cloned voice' : 'Jen (default)';
  const canClone = Boolean(sample && consent && !busy);
  const canRestore = Boolean(voiceId || pendingDelete);

  useEffect(() => {
    let cancelled = false;
    void fetch('/api/desk/voice')
      .then((response) => response.json().catch(() => ({})))
      .then((data: { pendingDelete?: boolean }) => {
        if (!cancelled && data.pendingDelete) setPendingDelete(true);
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, []);

  const previewEl = useMemo(() => {
    if (!preview) return null;
    return (
      <audio className={styles.voicePreview} controls src={preview}>
        Your browser cannot play this preview.
      </audio>
    );
  }, [preview]);

  async function clone() {
    if (!sample) return;
    setBusy('clone');
    setStatus(null);
    try {
      const body = new FormData();
      body.set('audio', sample);
      body.set('consent', consent ? 'true' : 'false');
      body.set('voiceName', `${props.businessName || 'My'} voice`);
      const response = await fetch('/api/desk/voice', { method: 'POST', body });
      const data = (await response.json().catch(() => ({}))) as {
        error?: string;
        voiceId?: string;
        voiceName?: string;
        note?: string;
        preview?: { mime?: string; audioBase64?: string };
      };
      if (!response.ok) throw new Error(data.error || 'Could not clone that sample.');
      setVoiceId(data.voiceId || null);
      setVoiceName(data.voiceName || null);
      setPreview(audioUrl(data.preview));
      setStatus({ kind: 'ok', text: data.note || 'Preview ready.' });
    } catch (error) {
      setStatus({ kind: 'error', text: error instanceof Error ? error.message : 'Could not clone that sample.' });
    } finally {
      setBusy('');
    }
  }

  async function apply() {
    setBusy('apply');
    setStatus(null);
    try {
      const response = await fetch('/api/desk/voice', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'apply' }),
      });
      const data = (await response.json().catch(() => ({}))) as { error?: string; note?: string };
      if (!response.ok) throw new Error(data.error || 'Could not apply that voice.');
      setStatus({ kind: 'ok', text: data.note || 'Voice applied.' });
    } catch (error) {
      setStatus({ kind: 'error', text: error instanceof Error ? error.message : 'Could not apply that voice.' });
    } finally {
      setBusy('');
    }
  }

  async function replay() {
    setBusy('preview');
    setStatus(null);
    try {
      const response = await fetch('/api/desk/voice', { method: 'PATCH' });
      const data = (await response.json().catch(() => ({}))) as {
        error?: string;
        preview?: { mime?: string; audioBase64?: string };
      };
      if (!response.ok) throw new Error(data.error || 'Could not play the preview.');
      setPreview(audioUrl(data.preview));
    } catch (error) {
      setStatus({ kind: 'error', text: error instanceof Error ? error.message : 'Could not play the preview.' });
    } finally {
      setBusy('');
    }
  }

  async function restore() {
    setBusy('restore');
    setStatus(null);
    try {
      const response = await fetch('/api/desk/voice', { method: 'DELETE' });
      const data = (await response.json().catch(() => ({}))) as {
        error?: string;
        note?: string;
        pendingDelete?: boolean;
      };
      if (!response.ok) {
        if (data.pendingDelete) {
          setVoiceId(null);
          setVoiceName(null);
          setPendingDelete(true);
        }
        throw new Error(data.error || 'Could not restore Jen.');
      }
      setVoiceId(null);
      setVoiceName(null);
      setPendingDelete(false);
      setPreview('');
      setSample(null);
      setConsent(false);
      setStatus({ kind: 'ok', text: data.note || 'Restored Jen.' });
    } catch (error) {
      setStatus({ kind: 'error', text: error instanceof Error ? error.message : 'Could not restore Jen.' });
    } finally {
      setBusy('');
    }
  }

  return (
    <div className={styles.voiceClone} id="voice">
      <h3 className={styles.subhead}>Your voice</h3>
      <p className={styles.help}>
        Current receptionist voice: <b>{current}</b>. Record a short sample or upload a file, preview a greeting, then
        apply it. You can replace the clone or restore Jen at any time.
      </p>
      {!props.editable ? (
        <p className={styles.help}>
          Your Desk is still on the shared demo receptionist, so a clone can be saved and previewed here. It is applied
          only after your own Ava goes live. Shared demo agents are never changed.
        </p>
      ) : null}

      <VoiceSampleCapture disabled={Boolean(busy)} onSample={setSample} />

      <label className={styles.voiceConsent}>
        <input type="checkbox" checked={consent} onChange={(event) => setConsent(event.target.checked)} />
        <span>{VOICE_CLONE_CONSENT_TEXT}</span>
      </label>

      <div className={styles.voiceActions}>
        <button type="button" disabled={!canClone} onClick={() => void clone()}>
          {busy === 'clone' ? 'Cloning…' : voiceId ? 'Replace with this sample' : 'Clone, preview, and apply'}
        </button>
        {voiceId ? (
          <>
            <button type="button" disabled={Boolean(busy)} onClick={() => void replay()}>
              {busy === 'preview' ? 'Loading…' : 'Play preview again'}
            </button>
            <button type="button" disabled={Boolean(busy) || !props.editable} onClick={() => void apply()}>
              {busy === 'apply' ? 'Applying…' : 'Use this voice on my receptionist'}
            </button>
          </>
        ) : null}
        {canRestore ? (
          <button type="button" className={styles.voiceRestore} disabled={Boolean(busy)} onClick={() => void restore()}>
            {busy === 'restore' ? 'Restoring…' : 'Restore Jen and delete my clone'}
          </button>
        ) : null}
      </div>
      {previewEl}
      {status ? (
        <p className={status.kind === 'ok' ? styles.saveOk : styles.actionError} role="status">
          {status.text}
        </p>
      ) : null}
    </div>
  );
}
