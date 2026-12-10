import { randomBytes } from 'node:crypto';
import type { LineKind } from './types';
import type { PriceSource } from './price-book';

export type QuoteStatus = 'awaiting_photos' | 'draft' | 'approved' | 'declined';

export interface QuoteLine {
  id: string;
  kind: LineKind;
  description: string;
  quantity: number;
  unit: string;
  unitPrice: number;
  total: number;
  priceSource: PriceSource;
}

export interface PhotoQuote {
  id: string;
  uploadToken: string;
  ownerToken: string;
  caller: string;
  businessName: string;
  currency: string;
  depositPercent: number;
  status: QuoteStatus;
  notes: string;
  photoCount: number;
  title: string;
  scope: string;
  assumptions: string[];
  lines: QuoteLine[];
  taxRate: number;
  subtotal: number;
  tax: number;
  total: number;
  draftSource: 'anthropic' | 'demo' | null;
  depositUrl: string | null;
  depositAmount: number | null;
  depositMessage: string | null;
  declineReason: string | null;
  createdAt: string;
}

const byId = new Map<string, PhotoQuote>();
const byUpload = new Map<string, string>();
const byOwner = new Map<string, string>();

export function resetPhotoQuoteStore() {
  byId.clear();
  byUpload.clear();
  byOwner.clear();
}

export function newToken(bytes = 18): string {
  return randomBytes(bytes).toString('base64url');
}

export function saveQuote(quote: PhotoQuote) {
  byId.set(quote.id, quote);
  byUpload.set(quote.uploadToken, quote.id);
  byOwner.set(quote.ownerToken, quote.id);
}

export function cloneQuote(quote: PhotoQuote): PhotoQuote {
  return structuredClone(quote);
}

export function quoteById(id: string): PhotoQuote | null {
  const quote = byId.get(id);
  return quote ? cloneQuote(quote) : null;
}

export function quoteByUpload(token: string): PhotoQuote | null {
  const id = byUpload.get(token);
  return id ? quoteById(id) : null;
}

export function quoteByOwner(token: string): PhotoQuote | null {
  const id = byOwner.get(token);
  return id ? quoteById(id) : null;
}

/** Mutate the stored quote. Returns a clone, or null when the id is unknown. */
export function updateQuote(id: string, mutate: (quote: PhotoQuote) => void): PhotoQuote | null {
  const quote = byId.get(id);
  if (!quote) return null;
  mutate(quote);
  return cloneQuote(quote);
}
