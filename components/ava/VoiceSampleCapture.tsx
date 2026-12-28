'use client';

import { useEffect, useRef, useState } from 'react';
import { VOICE_SAMPLE_SCRIPT } from '@/lib/ava/voice-clone-copy';
import styles from './voice-sample-capture.module.css';

type Props = {
  disabled?: boolean;
  onSample: (file: File | null) => void;
};

function pickMime() {
  if (typeof MediaRecorder === 'undefined') return '';
  for (const type of ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg']) {
    if (MediaRecorder.isTypeSupported(type)) return type;
  }
  return '';
}

function extFor(mime: string) {
  if (mime.includes('mp4')) return 'm4a';
  if (mime.includes('ogg')) return 'ogg';
  if (mime.includes('wav')) return 'wav';
  return 'webm';
}

/** Browser recorder plus file upload for a 30–60s voice clone sample. */
export function VoiceSampleCapture({ disabled, onSample }: Props) {
  const [recording, setRecording] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [error, setError] = useState('');
  const [fileName, setFileName] = useState('');
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const streamRef = useRef<MediaStream | null>(null);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => stopTracks();
  }, []);

  function stopTracks() {
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    if (timerRef.current) window.clearInterval(timerRef.current);
    timerRef.current = null;
  }

  async function start() {
    setError('');
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      setError('This browser cannot record. Upload an mp3, wav, m4a, or webm file instead.');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      const mime = pickMime();
      const recorder = mime ? new MediaRecorder(stream, { mimeType: mime }) : new MediaRecorder(stream);
      chunksRef.current = [];
      recorder.ondataavailable = (event) => {
        if (event.data.size) chunksRef.current.push(event.data);
      };
      recorder.onstop = () => {
        stopTracks();
        const type = recorder.mimeType || mime || 'audio/webm';
        const blob = new Blob(chunksRef.current, { type });
        const file = new File([blob], `voice-sample.${extFor(type)}`, { type });
        setFileName(file.name);
        onSample(file);
        setRecording(false);
      };
      recorderRef.current = recorder;
      recorder.start();
      setRecording(true);
      setSeconds(0);
      timerRef.current = window.setInterval(() => {
        setSeconds((value) => {
          if (value + 1 >= 60) {
            recorder.stop();
            return 60;
          }
          return value + 1;
        });
      }, 1000);
    } catch {
      stopTracks();
      setError('Microphone access was blocked. Allow the mic, or upload an audio file.');
    }
  }

  function stop() {
    if (recorderRef.current && recorderRef.current.state !== 'inactive') recorderRef.current.stop();
    else {
      stopTracks();
      setRecording(false);
    }
  }

  function onFile(list: FileList | null) {
    const file = list?.[0] ?? null;
    setError('');
    setFileName(file?.name || '');
    onSample(file);
  }

  return (
    <div className={styles.wrap}>
      <p>
        <b>Suggested script</b> (about 30–60 seconds, quiet room, phone close):
      </p>
      <blockquote className={styles.script}>{VOICE_SAMPLE_SCRIPT}</blockquote>
      <div className={styles.row}>
        {recording ? (
          <button type="button" onClick={stop} disabled={disabled}>
            Stop recording ({seconds}s)
          </button>
        ) : (
          <button type="button" onClick={() => void start()} disabled={disabled}>
            Record in the browser
          </button>
        )}
        <label className={styles.upload}>
          Or upload mp3, wav, m4a, or webm
          <input
            type="file"
            accept=".mp3,.wav,.m4a,.webm,audio/mpeg,audio/wav,audio/mp4,audio/webm,audio/x-m4a"
            disabled={disabled || recording}
            onChange={(event) => onFile(event.target.files)}
          />
        </label>
      </div>
      {fileName ? <p>Sample ready: {fileName}</p> : <p>No sample yet.</p>}
      {error ? (
        <p className={styles.error} role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}
