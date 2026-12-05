/**
 * Gadsden / Etowah County offer ladder for /gadsden.
 * Prices and guarantee wording are the locked Front Porch Growth / Executive
 * Receptionist offers from /workspace/revenue-empire/offers/ai-answer-guarantee/spec.md
 * (Nov 29, 2026). The older "Get Found" $297 / $497 / $997 plans with setup fees
 * were retired on this page Dec 2, 2026.
 *
 * The page is not wired to checkout; Cole invoices after the call.
 *
 * Copy rules: Ava answers 24/7, takes the caller's details, flags emergencies and emails a
 * summary. No texting, live transfer, calendar sync, appointment booking or in-person setup
 * claims, and no booked-jobs, revenue, or map-ranking promises.
 */
export type GetFoundTierKey = 'core' | 'coreAnswer' | 'elite' | 'answer';

export type GetFoundTier = {
  key: GetFoundTierKey;
  name: string;
  monthlyCents: number;
  monthlyLabel: string;
  setupLabel: string;
  minutesLabel: string;
  badge: string;
  featured: boolean;
  blurb: string;
  features: string[];
  guarantees: string[];
};

export const CATCH_FIVE =
  "If Ava doesn't catch at least 5 missed calls in your first 30 days, your next month is free. Spam, vendors, and wrong numbers don't count, and spam is credited.";

export const AI_ANSWER_GUARANTEE =
  "If your shop isn't named in the answer for at least 3 of 10 tracked local queries within 60 days, your next month is free. A query counts when at least two of these four — ChatGPT, Perplexity, Google AI Overviews, and Gemini — name your business in the answer. We lock the 10 queries with you at kickoff and score them on the same day each month. Paid ads and wrong-business matches don't count.";

export const GET_FOUND_TIERS: GetFoundTier[] = [
  {
    key: 'core',
    name: 'Executive Receptionist Core',
    monthlyCents: 39700,
    monthlyLabel: '$397',
    setupLabel: 'No setup fee',
    minutesLabel: 'Ava answers your calls',
    badge: '',
    featured: false,
    blurb: 'Ava answers missed calls. Catch-5 applies to Ava.',
    features: [
      'Ava answers your line 24/7 when you can’t: after hours, or when you’re busy or on a job',
      'Takes the caller’s name, number, address and the problem',
      'Flags emergencies and emails you a summary after every call',
      'You keep your number and forward it to Ava',
      'No setup fee, month to month',
    ],
    guarantees: ['Catch-5 applies to Ava'],
  },
  {
    key: 'coreAnswer',
    name: 'Core + Answer',
    monthlyCents: 59400,
    monthlyLabel: '$594',
    setupLabel: 'No setup fee',
    minutesLabel: 'Ava plus AI Answer Guarantee',
    badge: 'Core + Answer',
    featured: true,
    blurb: 'Add AI Answer Guarantee to Core for $197 a month, $594 total.',
    features: [
      'Everything in Core',
      'The monthly AI-answer work on 10 locked local queries',
      'ChatGPT, Perplexity, Google AI Overviews, and Gemini',
      'No setup fee, month to month',
    ],
    guarantees: ['Catch-5 still applies to Ava', 'The AI Answer Guarantee still applies to the 10 queries'],
  },
  {
    key: 'elite',
    name: 'Executive Receptionist Elite',
    monthlyCents: 78900,
    monthlyLabel: '$789',
    setupLabel: 'No setup fee',
    minutesLabel: 'Ava plus AI Answer Guarantee, included',
    badge: '',
    featured: false,
    blurb: 'Elite is $789 a month and includes AI Answer Guarantee. No extra charge.',
    features: [
      'Ava answers your line 24/7',
      'AI Answer Guarantee included at no extra charge',
      'The monthly AI-answer work on 10 locked local queries',
      'No setup fee, month to month',
    ],
    guarantees: ['Catch-5 applies to Ava', 'The AI Answer Guarantee applies to the 10 queries'],
  },
  {
    key: 'answer',
    name: 'AI Answer Guarantee',
    monthlyCents: 29700,
    monthlyLabel: '$297',
    setupLabel: 'No setup fee',
    minutesLabel: 'No receptionist',
    badge: '',
    featured: false,
    blurb: 'The monthly AI-answer work and the guarantee below. No receptionist.',
    features: [
      'Monthly work to get your shop named in AI answers for 10 locked local queries',
      'Scored on ChatGPT, Perplexity, Google AI Overviews, and Gemini',
      'No receptionist and no Catch-5',
      '$297 a month, no setup fee, month to month',
    ],
    guarantees: ['The AI Answer Guarantee applies to the 10 queries'],
  },
];

export const GET_FOUND_AREA = [
  'Gadsden',
  'Rainbow City',
  'Southside',
  'Attalla',
  'Glencoe',
  'Hokes Bluff',
  'Boaz',
  'Albertville',
] as const;

export const GET_FOUND_TRADES = ['HVAC', 'Plumbing', 'Electrical', 'Roofing', 'Septic', 'Other trade'] as const;

/** Locked guarantee wording from offers/ai-answer-guarantee/spec.md (Nov 29, 2026). */
export const GET_FOUND_GUARANTEES = {
  catchFive: CATCH_FIVE,
  aiAnswer: AI_ANSWER_GUARANTEE,
} as const;
