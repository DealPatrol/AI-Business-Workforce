/**
 * Call log export for Desk: every answered call as a CSV row an owner can open in Excel or Google Sheets.
 * Modeled on Bulbula's "results export as CSV" (github.com/FuturixAI-and-Quantum-Works/Bulbula, Apache-2.0);
 * written for this app, no Bulbula code is copied. Pure: no network, no database.
 */
import type { DeskCall } from './data';

export const EXPORT_RANGES = [7, 30, 90, 365] as const;
export type ExportRange = (typeof EXPORT_RANGES)[number];

export function exportRange(raw: unknown): ExportRange {
  const n = Number(raw);
  return (EXPORT_RANGES as readonly number[]).includes(n) ? (n as ExportRange) : 30;
}

export const CSV_HEADERS = [
  'Date',
  'Time',
  'Caller',
  'Phone',
  'Job type',
  'Address',
  'Urgency',
  'Outcome',
  'Minutes',
  'Summary',
] as const;

/**
 * One CSV field. Quotes when needed, and neutralizes text that a spreadsheet would run as a formula
 * (a caller can say anything, and summaries repeat it).
 */
export function csvField(value: unknown): string {
  let text = value === null || value === undefined ? '' : String(value);
  text = text.replace(/\r\n?/g, '\n');
  if (/^[=+\-@\t\r]/.test(text)) text = `'${text}`;
  return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

export function csvLine(fields: unknown[]): string {
  return fields.map(csvField).join(',');
}

function localParts(iso: string, timeZone: string) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return { day: '', time: '' };
  const day = new Intl.DateTimeFormat('en-CA', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit' }).format(date);
  const time = new Intl.DateTimeFormat('en-US', { timeZone, hour: 'numeric', minute: '2-digit' }).format(date);
  return { day, time };
}

export type ExportCall = Pick<
  DeskCall,
  'conversation_id' | 'caller_name' | 'caller_phone' | 'service_job_type' | 'property_address' | 'intent_urgency' | 'summary' | 'call_duration_secs' | 'created_at'
>;

/** Builds the whole file. `outcomes` maps conversation ids to "Booked", "Won", "Callback" and so on. */
export function callsToCsv(calls: ExportCall[], outcomes: Map<string, string>, timeZone = 'America/Chicago'): string {
  const rows = [csvLine([...CSV_HEADERS])];
  for (const call of calls) {
    const { day, time } = localParts(call.created_at, timeZone);
    const minutes = typeof call.call_duration_secs === 'number' ? (Math.round((call.call_duration_secs / 60) * 10) / 10).toFixed(1) : '';
    const outcome = (call.conversation_id && outcomes.get(call.conversation_id)) || 'Answered';
    rows.push(
      csvLine([
        day,
        time,
        call.caller_name,
        call.caller_phone,
        call.service_job_type,
        call.property_address,
        call.intent_urgency,
        outcome,
        minutes,
        call.summary,
      ]),
    );
  }
  // Byte order mark so Excel reads accents and emoji in summaries correctly.
  return `\uFEFF${rows.join('\r\n')}\r\n`;
}

/** Outcome per conversation: an appointment beats a callback, a Won lead beats both. */
export function outcomesFor(
  bookings: Array<{ conversation_id: string | null; status: string | null; kind?: string | null; is_demo?: boolean | null }>,
  leads: Array<{ conversation_id: string | null; status: string | null }>,
): Map<string, string> {
  const out = new Map<string, string>();
  for (const b of bookings) {
    if (!b.conversation_id || b.status !== 'booked' || b.is_demo) continue;
    const label = (b.kind ?? 'visit') === 'callback' ? 'Callback scheduled' : 'Appointment booked';
    if (out.get(b.conversation_id) !== 'Appointment booked') out.set(b.conversation_id, label);
  }
  for (const l of leads) if (l.conversation_id && l.status === 'Booked') out.set(l.conversation_id, 'Won');
  return out;
}
