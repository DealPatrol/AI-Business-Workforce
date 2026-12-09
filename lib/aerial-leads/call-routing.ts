/**
 * Missed-call routing for aerial postcards (CONFIG ONLY).
 *
 * Goal: a call to the number on a card that nobody picks up lands with Executive Receptionist.
 * This module only READS a config value. It buys, ports, forwards or changes no phone number.
 * Wiring the number to Executive Receptionist is a manual, approved step in docs/POSTCARD_QR_LANDING.md.
 *
 *   AERIAL_CARD_RECEPTIONIST_NUMBER   E.164 number printed on cards (unset = cards keep the crew's own phone)
 */

export type CardCallRouting =
  | { configured: false; destination: 'executive_receptionist'; reason: string }
  | { configured: true; destination: 'executive_receptionist'; cardNumber: string; display: string };

const E164 = /^\+[1-9]\d{7,14}$/;

/** "+12565550100" -> "(256) 555-0100" for US numbers; other numbers are shown as typed. */
export function displayPhone(e164: string): string {
  const m = /^\+1(\d{3})(\d{3})(\d{4})$/.exec(e164);
  return m ? `(${m[1]}) ${m[2]}-${m[3]}` : e164;
}

export function cardCallRouting(env: Record<string, string | undefined> = process.env): CardCallRouting {
  const raw = env.AERIAL_CARD_RECEPTIONIST_NUMBER?.trim() ?? '';
  if (!raw) {
    return { configured: false, destination: 'executive_receptionist', reason: 'AERIAL_CARD_RECEPTIONIST_NUMBER is not set; cards print the crew phone.' };
  }
  if (!E164.test(raw)) {
    return { configured: false, destination: 'executive_receptionist', reason: 'AERIAL_CARD_RECEPTIONIST_NUMBER must be E.164, like +12565550100.' };
  }
  return { configured: true, destination: 'executive_receptionist', cardNumber: raw, display: displayPhone(raw) };
}

/** The phone to print on a card and use for the page's Call link. */
export function phoneForCard(crewPhone: string, env: Record<string, string | undefined> = process.env): string {
  const routing = cardCallRouting(env);
  return routing.configured ? routing.display : crewPhone;
}

/** tel: href for a display number. */
export function telHref(phone: string): string {
  const digits = phone.replace(/[^\d+]/g, '');
  return `tel:${digits}`;
}
