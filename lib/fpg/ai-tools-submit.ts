import { isAiToolCategoryId, AI_TOOLS_SUBMIT_INTEREST } from '@/lib/fpg/ai-tools';
import type { GapLeadInput } from '@/lib/fpg/gap-lead';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MAX = {
  name: 120,
  url: 300,
  description: 500,
  contact: 120,
  email: 254,
  notes: 500,
} as const;

export type AiToolSubmission = {
  name: string;
  url: string;
  category: string;
  description: string;
  contact: string;
  email: string;
  notes: string;
};

function clip(value: unknown, max: number) {
  return String(value ?? '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, max);
}

export function parseAiToolSubmission(body: Record<string, unknown>): { ok: true; value: AiToolSubmission } | { ok: false; error: string } {
  if (clip(body.website, 200) || clip(body.company_site, 200)) {
    return { ok: false, error: 'honeypot' };
  }

  const value: AiToolSubmission = {
    name: clip(body.name, MAX.name),
    url: clip(body.url, MAX.url),
    category: clip(body.category, 40),
    description: clip(body.description, MAX.description),
    contact: clip(body.contact, MAX.contact),
    email: clip(body.email, MAX.email).toLowerCase(),
    notes: clip(body.notes, MAX.notes),
  };

  if (!value.name || !value.url || !value.contact || !value.email) {
    return { ok: false, error: 'Tool name, URL, your name, and email are required.' };
  }
  if (!EMAIL.test(value.email)) {
    return { ok: false, error: 'Enter a valid email address.' };
  }
  if (!isAiToolCategoryId(value.category)) {
    return { ok: false, error: 'Pick a category from the list.' };
  }
  try {
    const parsed = new URL(value.url);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return { ok: false, error: 'Enter a full http or https URL.' };
    }
  } catch {
    return { ok: false, error: 'Enter a full http or https URL.' };
  }
  return { ok: true, value };
}

export function aiToolSubmissionLead(submission: AiToolSubmission): GapLeadInput {
  return {
    business: submission.name,
    contact: submission.contact,
    email: submission.email,
    phone: '',
    industry: submission.category,
    serviceArea: '',
    interest: AI_TOOLS_SUBMIT_INTEREST,
    notes: `URL: ${submission.url}\nDescription: ${submission.description || 'not given'}\nNotes: ${submission.notes || 'not given'}\nReview only. Do not publish until approved.`,
  };
}

export function aiToolSubmissionRow(submission: AiToolSubmission) {
  return {
    tool_name: submission.name,
    tool_url: submission.url,
    category: submission.category,
    description: submission.description,
    contact_name: submission.contact,
    email: submission.email,
    notes: submission.notes,
    status: 'pending_review' as const,
  };
}
