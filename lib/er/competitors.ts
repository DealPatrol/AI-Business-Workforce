/**
 * Ava vs other receptionists. Every competitor price below was read from that company's own
 * pricing page on PRICES_CHECKED (late evening, Central time). Re-check before changing copy.
 * Only Executive Receptionist features that work in production are claimed for Ava.
 */
export const PRICES_CHECKED = '2026-11-22';
export const PRICES_CHECKED_LABEL = 'November 22, 2026';

/** Dialzara and Upfirst prices were read from their own pricing pages on this date (morning, Central time). */
export const PRICES_CHECKED_DEC12 = '2026-12-12';
export const PRICES_CHECKED_DEC12_LABEL = 'December 12, 2026';

export type CompetitorPlan = { name: string; price: string; includes: string };

export type Competitor = {
  slug: string;
  name: string;
  kind: 'AI receptionist' | 'Live receptionists' | 'Phone system with an AI agent';
  oneLine: string;
  metaTitle: string;
  description: string;
  plans: CompetitorPlan[];
  billing: string;
  overage: string;
  trial: string;
  example: string;
  theyWin: string[];
  avaWins: string[];
  sourceUrl: string;
  sourceLabel: string;
  faqs: { q: string; a: string }[];
  /** Set when this competitor was read on a different day from PRICES_CHECKED. */
  checkedLabel?: string;
};

export const AVA_FACTS = {
  plans: [
    { name: 'Text-Back', price: '$97/month, waitlist', includes: 'No AI voice. Not for sale until carrier verification' },
    { name: 'Core', price: '$397/month + no setup fee', includes: '300 AI minutes, then $0.35/min' },
    { name: 'Elite', price: '$789/month + no setup fee', includes: '1,000 AI minutes, then $0.25/min' },
  ],
  billing: 'Monthly plan, no setup fee, month to month.',
  overage: 'Core bills $0.35/min after 300. Elite bills $0.25/min after 1,000. Extra minutes are added to the next invoice.',
  trial: 'No free trial. Call the demo line any time.',
  rows: [
    ['Answers 24/7', 'Yes, on the calls you forward'],
    ['Says it is AI', 'Yes, in the greeting'],
    ['Spanish', 'Switches when the caller does'],
    ['Call summary', 'Emailed after every call, plus your Desk call log'],
    ['Booking', 'Not included. She emails you the lead and you schedule the job'],
    ['Setup', 'Done remotely by phone and email. No setup fee.'],
  ] as [string, string][],
};

export const COMPETITORS: Competitor[] = [
  {
    slug: 'ava-vs-smith-ai',
    name: 'Smith.ai',
    kind: 'AI receptionist',
    oneLine: 'Smith.ai sells an AI receptionist billed per call and a separate staffed receptionist service.',
    metaTitle: 'Ava vs Smith.ai: AI Receptionist Price Comparison',
    description: `Ava vs Smith.ai, with prices from Smith.ai's own pricing pages checked ${PRICES_CHECKED_LABEL}. Per-call AI and staffed plans vs Ava's flat monthly minutes.`,
    plans: [
      { name: 'AI Receptionist Free', price: '$0/month', includes: '25 calls a month' },
      { name: 'AI Receptionist Pro', price: '$150/month', includes: '75 calls ($2.00 a call); larger steps at $270 (150 calls), $500 (300), $800 (500)' },
      { name: 'Virtual receptionists (people)', price: '$300 / $810 / $2,100 a month', includes: '30 / 90 / 300 calls; $11.50 / $10.50 / $8.50 per extra call' },
    ],
    billing: 'Per call. The AI plans list an extra-call rate from $3.00 down to $2.10.',
    overage: 'Extra AI calls are $3.00 each on the $150 plan, per Smith.ai’s feature table.',
    trial: 'Free AI tier with 25 calls a month. Staffed plans list a 30-day money-back guarantee.',
    example:
      'Example: 100 calls a month, about three minutes each, is about 300 minutes. Smith.ai AI Pro is $150 for 75 calls plus 25 extra at $3.00, about $225. Ava Core is $397 for 300 AI minutes, then $0.35/min, with no setup fee.',
    theyWin: [
      'A free tier you can test on real calls.',
      'Staffed receptionists and AI-to-human transfer if you want a person on the line.',
      'Published CRM integrations.',
    ],
    avaWins: [
      'Billed by included minutes, then a published per-minute rate on the next invoice.',
      'A trade-specific demo you can call right now at (256) 952-4935.',
      'Setup is done for you from your website and a few notes.',
    ],
    sourceUrl: 'https://smith.ai/pricing/ai-receptionist',
    sourceLabel: 'smith.ai/pricing/ai-receptionist and smith.ai/pricing/receptionists',
    faqs: [
      {
        q: 'Is Ava cheaper than Smith.ai?',
        a: 'Often Smith.ai is cheaper on the monthly bill. At about 100 three-minute calls, Smith.ai’s AI plan works out near $225 and Ava Core is $397 with no setup fee. Smith.ai’s free tier is cheaper if you get fewer than 25 calls a month.',
      },
      {
        q: 'Does Ava transfer calls to a live person like Smith.ai?',
        a: 'Ava is not a staffed service. She takes the details and emails you a summary so you can call back.',
      },
    ],
  },
  {
    slug: 'ava-vs-ruby',
    name: 'Ruby',
    kind: 'Live receptionists',
    oneLine: 'Ruby is a staffed virtual receptionist service billed by the minute.',
    metaTitle: 'Ava vs Ruby Receptionist: Price and Features',
    description: `Ava vs Ruby, with Ruby’s plan prices from ruby.com checked ${PRICES_CHECKED_LABEL}. Live receptionist minutes vs a flat-priced AI receptionist.`,
    plans: [
      { name: '50 minutes', price: '$250/month', includes: 'Live receptionists' },
      { name: '100 minutes', price: '$395/month', includes: 'Live receptionists' },
      { name: '200 minutes', price: '$720/month', includes: 'Live receptionists' },
      { name: '500 minutes', price: '$1,725/month', includes: 'Live receptionists' },
    ],
    billing: 'Per receptionist minute, by plan.',
    overage: 'Ruby’s plans page did not show an overage rate in its text when checked.',
    trial: 'Ruby’s plans page asks you to talk to sales to build a plan.',
    example:
      'Example: 300 minutes a month. Ruby’s 200-minute plan is $720 and the 500-minute plan is $1,725. Ava Core is $397 for 300 AI minutes, then $0.35/min, with no setup fee.',
    theyWin: ['A real person answers every call.', 'Live website chat plans.', 'Long track record as a staffed service.'],
    avaWins: [
      'A lower monthly price than Ruby’s staffed minutes: Ava Core is $397 for 300 minutes, about $1.32 a minute included, then $0.35/min.',
      'Extra minutes are a published rate on the next invoice, not a surprise.',
      'Nights, weekends and holidays at the same flat monthly price.',
    ],
    sourceUrl: 'https://www.ruby.com/plans-and-pricing/',
    sourceLabel: 'ruby.com/plans-and-pricing',
    faqs: [
      {
        q: 'Why is Ruby more expensive than Ava?',
        a: 'Ruby is staffed by people, so it bills by the minute of a person’s time. Ava is software on a flat monthly plan.',
      },
      {
        q: 'Should I pick a person or an AI?',
        a: 'If every caller must reach a human, a staffed service fits. If you mainly need every call answered and the details written down, an AI receptionist costs less.',
      },
    ],
  },
  {
    slug: 'ava-vs-goodcall',
    name: 'Goodcall',
    kind: 'AI receptionist',
    oneLine: 'Goodcall bills its AI phone agent per unique caller each month, not per minute.',
    metaTitle: 'Ava vs Goodcall: AI Answering Service Comparison',
    description: `Ava vs Goodcall, with Goodcall’s prices from its own pricing page checked ${PRICES_CHECKED_LABEL}. Per-customer billing vs Ava’s flat monthly minutes.`,
    plans: [
      { name: 'Starter', price: '$79/month', includes: '100 unique customers, then 79¢ each' },
      { name: 'Growth', price: '$129/month', includes: '500 unique customers, then 26¢ each' },
      { name: 'Scale', price: '$299/month', includes: '2,000 unique customers, then 15¢ each' },
    ],
    billing: 'Per unique caller per month. Minutes are not metered.',
    overage: 'Extra customers bill at the plan rate (79¢, 26¢ or 15¢).',
    trial: 'Goodcall says you can start free with a demo agent.',
    example:
      'Example: 100 calls a month from about 80 different people. Goodcall Starter is $79. Ava Core is $397 for 300 AI minutes, then $0.35/min, with no setup fee.',
    theyWin: ['Unmetered minutes, so long calls cost nothing extra.', 'Lower price at higher call volume.', 'Self-serve agent editing.'],
    avaWins: [
      'Setup done for you, with a greeting and intake questions written for your trade.',
      'A callable demo shop at (256) 952-4935 before you pay.',
      'There is no setup fee.',
    ],
    sourceUrl: 'https://www.goodcall.com/pricing',
    sourceLabel: 'goodcall.com/pricing',
    faqs: [
      {
        q: 'Is Goodcall cheaper than Ava?',
        a: 'Often, yes, at high volume. Goodcall’s Growth plan is $129 for 500 unique customers. Ava’s advantage is done-for-you setup for trade shops, not the lowest price.',
      },
    ],
  },
  {
    slug: 'ava-vs-rosie',
    name: 'Rosie',
    kind: 'AI receptionist',
    oneLine: 'Rosie is a self-serve AI answering service with minute-based monthly plans.',
    metaTitle: 'Ava vs Rosie AI: Answering Service Comparison',
    description: `Ava vs Rosie, with Rosie’s monthly prices from heyrosie.com checked ${PRICES_CHECKED_LABEL}. What each plan includes and who each one fits.`,
    plans: [
      { name: 'Professional', price: '$49/month', includes: '250 minutes' },
      { name: 'Scale', price: '$149/month', includes: '1,000 minutes' },
      { name: 'Growth', price: '$299/month', includes: '2,000 minutes' },
    ],
    billing: 'Monthly plan by minutes. Annual billing gives two months free.',
    overage: 'Rosie’s pricing page lists the question but its answer was not readable in the page text when checked.',
    trial: '7-day free trial.',
    example:
      'Example: 300 minutes a month. Rosie Scale is $149 for 1,000 minutes. Ava Core is $397 for 300 AI minutes, then $0.35/min, with no setup fee.',
    theyWin: ['Lower price per minute.', 'Mobile apps.', 'Transfers and in-call texting on higher plans.'],
    avaWins: [
      'Setup written for you by Cole from your website and notes, not a do-it-yourself build.',
      'Trade-specific intake questions for HVAC, plumbing, roofing and more.',
      'There is no setup fee.',
    ],
    sourceUrl: 'https://heyrosie.com/pricing',
    sourceLabel: 'heyrosie.com/pricing',
    faqs: [
      {
        q: 'Is Rosie cheaper than Ava?',
        a: 'Yes, per minute. Rosie Professional is $49 for 250 minutes. Ava costs more because setup is done for you and the script is written for your trade.',
      },
    ],
  },
  {
    slug: 'ava-vs-my-ai-front-desk',
    name: 'My AI Front Desk',
    kind: 'AI receptionist',
    oneLine: 'My AI Front Desk (Frontdesk) bundles AI call answering with chat, CRM and automations.',
    metaTitle: 'Ava vs My AI Front Desk: Price Comparison',
    description: `Ava vs My AI Front Desk, with Frontdesk’s prices from its own pricing page checked ${PRICES_CHECKED_LABEL}. Minutes, overage credits, and who each fits.`,
    plans: [
      { name: 'Business-in-a-Box', price: '$99/month ($79/month billed annually)', includes: '200 voice minutes plus chat, CRM and automations' },
      { name: 'Partner / Enterprise', price: 'Custom', includes: 'Volume pricing' },
    ],
    billing: 'Monthly or annual plan with included voice minutes.',
    overage: 'Overage credits: 1,000 included, then $10 per 1,000 credits on auto-reload.',
    trial: '7-day free trial.',
    example:
      'Example: 300 minutes a month. Frontdesk is $99 for 200 minutes, with the rest drawn from overage credits. Ava Core is $397 for 300 AI minutes, then $0.35/min, with no setup fee.',
    theyWin: ['More tools in one plan, such as web chat and a CRM.', 'Lower entry price.', 'Annual discount.'],
    avaWins: ['No overage credits to track; one flat monthly price.', 'Setup done for you.', 'Built around trade calls, with a callable demo shop.'],
    sourceUrl: 'https://www.myaifrontdesk.com/pricing',
    sourceLabel: 'myaifrontdesk.com/pricing',
    faqs: [
      {
        q: 'Which is simpler to budget?',
        a: 'Ava Core is $397 for 300 minutes, then $0.35/min on the next invoice. Frontdesk includes 200 minutes and then draws on overage credits.',
      },
    ],
  },
  {
    slug: 'ava-vs-quo-sona',
    name: 'Quo Sona',
    kind: 'Phone system with an AI agent',
    oneLine: 'Quo (formerly OpenPhone) is a business phone system; its AI agent, Sona, is billed in credits.',
    metaTitle: 'Ava vs Quo Sona (OpenPhone AI): Price Comparison',
    description: `Ava vs Quo’s Sona AI agent, with prices from quo.com/pricing checked ${PRICES_CHECKED_LABEL}. Per-user phone plans plus AI credits vs Ava’s flat plans.`,
    plans: [
      { name: 'Quo phone plans', price: '$19 / $33 / $47 per user a month', includes: '$15 / $23 / $35 billed yearly' },
      { name: 'Sona credits', price: '$0 / $25 / $49 / $99 / $199 a month', includes: '10 / 40 / 100 / 250 / 600 AI calls' },
    ],
    billing: 'Per user for the phone system, plus monthly AI credit tiers.',
    overage: 'Extra AI calls from $1.00 down to $0.45 each. Calls under 15 seconds use no credits.',
    trial: '7-day free trial. Every plan includes 10 AI calls.',
    example:
      'Example: one user and 100 AI-answered calls. Quo Starter at $19 plus the $49 credit tier is about $68 a month. Ava Core is $397 for 300 AI minutes, then $0.35/min, with no setup fee.',
    theyWin: ['A full business phone system with texting and shared numbers.', 'Lower price if you also need a new phone system.', 'Many integrations.'],
    avaWins: [
      'Keep your current number and carrier; you just forward calls to Ava.',
      'One flat bill, no credits to track.',
      'Setup and trade scripts done for you.',
    ],
    sourceUrl: 'https://www.quo.com/pricing',
    sourceLabel: 'quo.com/pricing',
    faqs: [
      {
        q: 'Do I need to switch phone systems to use Ava?',
        a: 'No. You keep your number and forward the calls you want Ava to take, all of them or only the missed ones.',
      },
    ],
  },
  {
    slug: 'ava-vs-dialzara',
    name: 'Dialzara',
    kind: 'AI receptionist',
    oneLine: 'Dialzara is a self-serve AI receptionist with monthly plans that include talk minutes, plus a managed Done for You service.',
    metaTitle: 'Ava vs Dialzara: AI Receptionist Price Comparison',
    description: 'Ava vs Dialzara, with Dialzara prices from dialzara.com/pricing checked December 12, 2026. Included minutes, per-minute overage, and who each one fits.',
    plans: [
      { name: 'Business Lite', price: '$29/month', includes: '60 minutes, then $0.48/min' },
      { name: 'Business Pro', price: '$99/month', includes: '220 minutes, then $0.45/min' },
      { name: 'Business Plus', price: '$199/month', includes: '500 minutes, then $0.40/min' },
      { name: 'Business Elite', price: '$349/month', includes: '1,000 minutes, then $0.35/min; initial prompt setup included' },
      { name: 'Done for You', price: 'From $1,500/month', includes: 'Managed service, quoted' },
    ],
    billing: 'Monthly plan by included talk minutes. No contract, cancel any time.',
    overage: 'Extra minutes bill at $0.48, $0.45, $0.40 or $0.35 per minute, depending on the plan.',
    trial: '7-day free trial.',
    example:
      'Example: 100 calls a month, about three minutes each, is about 300 minutes. Dialzara Business Plus is $199 for 500 minutes. Ava Core is $397 for 300 AI minutes, then $0.35/min, with no setup fee.',
    theyWin: [
      'Lower price per minute on every plan.',
      'A free trial, and a prompt you can edit yourself.',
      'Warm transfers to your team on Pro and above.',
    ],
    avaWins: [
      'Setup written for you from your website and notes, without moving to a $1,500/month managed tier.',
      'Trade intake questions for HVAC, plumbing, roofing and more.',
      'A callable demo shop at (256) 952-4935 before you pay.',
    ],
    sourceUrl: 'https://dialzara.com/pricing',
    sourceLabel: 'dialzara.com/pricing',
    checkedLabel: PRICES_CHECKED_DEC12_LABEL,
    faqs: [
      {
        q: 'Is Dialzara cheaper than Ava?',
        a: 'Yes, per minute. Dialzara Business Pro is $99 for 220 minutes. Ava Core costs more ($397 for 300 minutes) because setup and the trade script are done for you.',
      },
      {
        q: 'Which one does the setup for me?',
        a: 'Ava setup is done for you on every plan, with no setup fee. Dialzara plans are self-editable; its Elite plan includes initial prompt setup and its Done for You service starts at $1,500 a month.',
      },
    ],
  },
  {
    slug: 'ava-vs-upfirst',
    name: 'Upfirst',
    kind: 'AI receptionist',
    oneLine: 'Upfirst is an AI answering service billed by calls per month, with texting, scheduling and transfers listed on every plan.',
    metaTitle: 'Ava vs Upfirst: AI Answering Service Price Comparison',
    description: 'Ava vs Upfirst, with Upfirst prices from upfirst.ai/pricing checked December 12, 2026. Per-call plans vs Ava’s flat monthly minutes.',
    plans: [
      { name: 'Starter', price: '$24.95/month ($20 billed annually)', includes: '30 calls, then $1.50 per extra call' },
      { name: 'Premium', price: '$59.95/month ($48 billed annually)', includes: '90 calls, then $1 per extra call' },
      { name: 'Pro', price: '$159.95/month ($128 billed annually)', includes: '300 calls, then 75¢ per extra call' },
      { name: 'Scale', price: '$299/month ($240 billed annually)', includes: '600 calls, then 70¢ per extra call' },
    ],
    billing: 'Per call each month. Upfirst says spam calls do not count toward call volume.',
    overage: 'Extra calls bill at $1.50, $1, 75¢ or 70¢ each, depending on the plan.',
    trial: '14-day free trial; Upfirst says no card is required.',
    example:
      'Example: 100 calls a month. Upfirst Premium is $59.95 for 90 calls plus 10 extra at $1, about $69.95. Ava Core is $397 for 300 AI minutes, then $0.35/min, with no setup fee.',
    theyWin: [
      'Much lower price at most call volumes.',
      'Two-way texting and calendar booking listed on every plan.',
      'A 14-day free trial.',
    ],
    avaWins: [
      'Setup done for you on every plan; Upfirst lists white-glove onboarding only on Scale and Enterprise.',
      'Trade-specific intake questions and a callable demo shop at (256) 952-4935.',
      'Billed by minutes, so a caller who rings back twice is not counted as extra calls.',
    ],
    sourceUrl: 'https://upfirst.ai/pricing',
    sourceLabel: 'upfirst.ai/pricing',
    checkedLabel: PRICES_CHECKED_DEC12_LABEL,
    faqs: [
      {
        q: 'Is Upfirst cheaper than Ava?',
        a: 'Yes. Upfirst Premium is $59.95 a month for 90 calls. Ava Core is $397 for 300 AI minutes. Ava is for shops that want setup and trade scripts done for them.',
      },
      {
        q: 'Does Ava book appointments like Upfirst?',
        a: 'No. Ava emails you the lead and call summary and you schedule the job. Upfirst lists calendar booking on every plan.',
      },
    ],
  },
];

/** The day this competitor’s prices were read. */
export function checkedLabelFor(c: Competitor): string {
  return c.checkedLabel ?? PRICES_CHECKED_LABEL;
}

export function getCompetitor(slug: string) {
  return COMPETITORS.find((c) => c.slug === slug);
}
