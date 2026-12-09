/** Validation for the crew-service signup form. Pure. */

import { isCrewTierKey, type CrewTierKey } from './pricing';

export type CrewSignupInput = {
  businessName: string;
  contactName: string;
  email: string;
  phone: string;
  town: string;
  tier: CrewTierKey;
  notes: string;
};

function text(v: unknown, max: number): string {
  return typeof v === 'string' ? v.replace(/\s+/g, ' ').trim().slice(0, max) : '';
}

export function parseCrewSignup(body: unknown): CrewSignupInput {
  const v = (body && typeof body === 'object' ? body : {}) as Record<string, unknown>;
  const businessName = text(v.businessName, 80);
  const contactName = text(v.contactName, 80);
  const email = text(v.email, 120).toLowerCase();
  const phone = text(v.phone, 30);
  const town = text(v.town, 80);
  const notes = text(v.notes, 500);
  if (!businessName) throw new Error('Add your business name.');
  if (!contactName) throw new Error('Add your name.');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) throw new Error('Add a valid email.');
  if (!/^[+()\d\s.-]{7,30}$/.test(phone)) throw new Error('Add a phone number we can reach.');
  if (!town) throw new Error('Tell us which town to mail.');
  if (!isCrewTierKey(v.tier)) throw new Error('Pick a plan.');
  return { businessName, contactName, email, phone, town, tier: v.tier, notes };
}
