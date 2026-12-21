import { createCipheriv, createDecipheriv, createHmac, randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';
import type { RadarReport } from '@/lib/fpg/radar';

const COOKIE = 'radar_unlock';

export function radarUnlockSecret(env: NodeJS.ProcessEnv = process.env) {
  return (
    env.RADAR_UNLOCK_SECRET?.trim() ||
    env.SUPABASE_SECRET_KEY?.trim() ||
    env.STRIPE_SECRET_KEY?.trim() ||
    (env.NODE_ENV === 'production' ? '' : 'fpg-radar-unlock-dev-only')
  );
}

function keyFromSecret(secret: string) {
  return scryptSync(secret, 'fpg-radar-unlock', 32);
}

export function sealRadarReport(report: RadarReport, secret = radarUnlockSecret()) {
  if (!secret) throw new Error('Radar unlock secret is not configured.');
  const iv = randomBytes(12);
  const cipher = createCipheriv('aes-256-gcm', keyFromSecret(secret), iv);
  const encrypted = Buffer.concat([cipher.update(JSON.stringify(report), 'utf8'), cipher.final()]);
  const tag = cipher.getAuthTag();
  return Buffer.concat([iv, tag, encrypted]).toString('base64url');
}

export function openRadarReport(blob: string, secret = radarUnlockSecret()): RadarReport | null {
  if (!secret || !blob) return null;
  try {
    const buf = Buffer.from(blob, 'base64url');
    if (buf.length < 29) return null;
    const iv = buf.subarray(0, 12);
    const tag = buf.subarray(12, 28);
    const encrypted = buf.subarray(28);
    const decipher = createDecipheriv('aes-256-gcm', keyFromSecret(secret), iv);
    decipher.setAuthTag(tag);
    const json = Buffer.concat([decipher.update(encrypted), decipher.final()]).toString('utf8');
    return JSON.parse(json) as RadarReport;
  } catch {
    return null;
  }
}

export function signRadarUnlock(payload: { kind: 'email' | 'paid'; offer?: string; email?: string; exp: number }, secret = radarUnlockSecret()) {
  if (!secret) return '';
  const body = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const sig = createHmac('sha256', secret).update(body).digest('base64url');
  return `${body}.${sig}`;
}

export function readRadarUnlock(token: string, secret = radarUnlockSecret()) {
  if (!secret || !token.includes('.')) return null;
  const [body, sig] = token.split('.');
  const expected = createHmac('sha256', secret).update(body).digest('base64url');
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  try {
    const payload = JSON.parse(Buffer.from(body, 'base64url').toString('utf8')) as { kind?: string; offer?: string; email?: string; exp?: number };
    if ((payload.kind !== 'email' && payload.kind !== 'paid') || typeof payload.exp !== 'number') return null;
    if (payload.exp < Date.now()) return null;
    return payload as { kind: 'email' | 'paid'; offer?: string; email?: string; exp: number };
  } catch {
    return null;
  }
}

export function radarUnlockCookieName() {
  return COOKIE;
}

export function radarUnlockExpiry(kind: 'email' | 'paid', offer?: string) {
  const days = kind === 'paid' && offer === 'refresh' ? 35 : 7;
  return Date.now() + days * 24 * 60 * 60_000;
}
