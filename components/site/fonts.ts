import localFont from 'next/font/local';

/** Self-hosted (latin subset, variable) so builds never depend on fetching Google Fonts. */
export const display = localFont({
  src: './fonts/Fraunces-latin.woff2',
  weight: '600 800',
  variable: '--fpg-display',
  display: 'swap',
});

export const body = localFont({
  src: './fonts/Figtree-latin.woff2',
  weight: '400 800',
  variable: '--fpg-body',
  display: 'swap',
});

export const fontClassName = `${display.variable} ${body.variable}`;
