/**
 * Editable homepage content that Cole fills in.
 * Nothing here is invented: leave a value null until you have a real one.
 */

/** A real customer quote. While this is null, preview deployments show a clearly marked placeholder box and production shows nothing. */
export const CUSTOMER_QUOTE: { quote: string; name: string; business: string } | null = null;

export const CONTACT_EMAIL = 'hello@frontporchgrowth.com';

export const TRADES = [
  { slug: 'plumbers', name: 'Plumbers', icon: 'droplets', moment: 'The “water won’t stop” call', postcardSlug: null },
  { slug: 'hvac', name: 'HVAC', icon: 'thermometer', moment: 'The no-heat, no-cool call', postcardSlug: null },
  { slug: 'roofers', name: 'Roofers', icon: 'house', moment: 'The storm-leak call', postcardSlug: 'roofing' },
  { slug: 'lawn-care', name: 'Lawn care', icon: 'leaf', moment: 'The “can you start this week?” call', postcardSlug: 'lawn-care' },
  { slug: 'cleaners', name: 'Cleaners', icon: 'sparkles', moment: 'The “can you come Friday?” call', postcardSlug: null },
] as const;

export type TradeIconKey = (typeof TRADES)[number]['icon'];
