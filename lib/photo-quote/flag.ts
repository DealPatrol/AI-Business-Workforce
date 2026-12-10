/** Photo quotes stay off unless PHOTO_QUOTE_ENABLED is exactly 1, true, or yes. */
export function photoQuoteEnabled(env: { PHOTO_QUOTE_ENABLED?: string } | NodeJS.ProcessEnv = process.env): boolean {
  const value = String(env.PHOTO_QUOTE_ENABLED ?? '').trim().toLowerCase();
  return value === '1' || value === 'true' || value === 'yes';
}
