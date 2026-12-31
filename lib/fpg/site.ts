/**
 * Front Porch Growth site map: nav, footer columns, services, industries, free tools.
 * Front Porch Growth sells marketing services. The AI receptionist (Ava) lives only on
 * executivereceptionist.com, so receptionist links here always point there.
 */
import { POSTCARD_TRADES } from '@/lib/postcards/trade-pages';
import { TRADE_PAGES } from '@/lib/trades/pages';

export const FPG_PUBLIC_PHONE = '(256) 595-3354';
export const FPG_PUBLIC_PHONE_HREF = 'tel:+12565953354';
export const FPG_PUBLIC_EMAIL = 'hello@frontporchgrowth.com';
export const ER_HOME = 'https://executivereceptionist.com/';
export const ER_PRICING = 'https://executivereceptionist.com/pricing';
export const ER_COMPARE = 'https://executivereceptionist.com/compare';

export type FpgLink = { href: string; label: string; detail?: string };

export const FPG_LOCAL_ORIGIN = 'https://fpg-local-growth.vercel.app';

/**
 * The lead offer: three flat monthly plans, no contract. Each button opens live Stripe Checkout on this site
 * (/buy/fpg/<plan>), and falls back to the Front Porch Growth Local signup page until the plan's price is configured.
 */
export const FPG_PLANS: Array<{ key: string; name: string; price: string; period: string; blurb: string; bullets: string[]; href: string; badge?: string }> = [
  {
    key: 'reviews',
    name: 'Reviews',
    price: '$79',
    period: '/month',
    blurb: 'Review requests for your shop, without a contract.',
    bullets: ['Text-message review requests', 'Review page and QR code for the truck', 'AI-drafted review replies you approve'],
    href: '/buy/fpg/reviews',
  },
  {
    key: 'profile',
    name: 'Local Profile',
    price: '$99',
    period: '/month',
    blurb: 'A busy, active Google profile, done for you.',
    bullets: ['3 Google Business Profile posts a week', 'Replies drafted for every review', 'Weekly Google Maps rank grid', 'Monthly profile checkup'],
    href: '/buy/fpg/profile',
  },
  {
    key: 'complete',
    name: 'Front Porch Complete',
    price: '$149',
    period: '/month',
    blurb: 'Profile and reviews in one plan.',
    bullets: ['Everything in Local Profile', 'Everything in Reviews', 'Priority setup with Cole'],
    href: '/buy/fpg/complete',
    badge: 'Best value',
  },
];

export const FPG_SERVICES: Array<FpgLink & { price: string }> = [
  {
    href: '/postcards',
    label: 'YardMailer postcards',
    price: '$127 setup once, then $3.54 (4×6) or $4.95 (6×9) per card',
    detail: 'A card that shows the homeowner a concept for their own property, with a QR code to request an estimate.',
  },
  {
    href: '/google-profile',
    label: 'Google Business Profile setup',
    price: '$99 one time',
    detail: 'Categories, services, description, photos, hours and service area set up right, once.',
  },
  {
    href: '/reputation',
    label: 'Review requests',
    price: 'Free starter or $20/mo on ReputationFlow',
    detail: 'One public review link and QR code for every customer. No review gating.',
  },
  {
    href: '/leads',
    label: 'Business lead lists',
    price: 'From $20, one time',
    detail: 'A spreadsheet of businesses in the industry you sell to, with the email each one publishes.',
  },
  {
    href: '/ai-search-visibility',
    label: 'AI Search Visibility',
    price: 'Free Gap Report · $497 Sprint · from $1,997/mo',
    detail: 'Done-for-you work on the profiles, listings, reviews and pages that AI search tools like ChatGPT, Google AI Overviews and Perplexity read. For HVAC, plumbing, electrical, roofing, lawn and similar home-service trades, and agency partners.',
  },
  {
    href: '/ai-search-for-saas',
    label: 'AI Search Visibility for Software & SaaS',
    price: '$1,000 report or $2,000/mo',
    detail: 'Done-for-you SEO and AI search visibility for software companies. A one-time report, or monthly fixes shipped as GitHub pull requests.',
  },
  {
    href: '/ai-visibility-retainer',
    label: 'AI Visibility Retainer',
    price: '$2,000/mo',
    detail: 'Fixed monthly package: 50 questions on ChatGPT and Google AI answers, a citation report, citation and directory fixes, and a monthly progress comparison. You will not be charged on this page.',
  },
];

export const FPG_FREE_TOOLS: FpgLink[] = [
  { href: '/are-you-the-answer', label: 'Are you the answer? free audit', detail: 'We check whether ChatGPT, Perplexity, Google AI Overviews, and Gemini name your Alabama shop, then email a one-page report. Free.' },
  { href: '/who-does-ai-cite', label: 'Who does AI cite?', detail: 'Directories, chambers, local lists, and trade sites AI answers often cite for a trade in a town. Checked pages are labeled checked. The rest are suggestions. Does not query ChatGPT, Perplexity, or Google AI. Drafts only; nothing is sent.' },
  { href: '/ai-tools-for-local-businesses', label: 'AI tools for local businesses', detail: 'A public directory of receptionist, review, booking, invoicing, content, AI search, and CRM tools for local service shops. Free to browse. Submissions are reviewed and never auto-published.' },
  { href: '/chrome-extension', label: 'Are you the answer? Chrome extension', detail: 'On a Google Maps listing or a shop website, see whether the public signals AI answer engines use are in place. Free, and the check stays on your device.' },
  { href: '/ai-visibility', label: 'SEO & AI visibility grader', detail: 'Score what search engines and AI assistants can read on your site.' },
  { href: '/free-tools/ai-business-facts-generator', label: 'AI business facts generator', detail: 'One set of facts for AI search: a business-in-brief paragraph, LocalBusiness JSON-LD and a starter llms.txt.' },
  { href: '/free-tools/reddit-citation-planner', label: 'Reddit citation planner', detail: 'Test what AI search tools say when customers ask who to hire, find the Reddit threads they quote, and draft a disclosed owner reply.' },
  { href: '/free-tools/postcard-cost-calculator', label: 'Postcard campaign cost calculator', detail: 'Exact YardMailer cost for any quantity, next to the do-it-yourself postage line.' },
  { href: '/free-tools/postcard-roi-calculator', label: 'Postcard break-even calculator', detail: 'How many jobs a mailing has to win to pay for itself, using your own numbers.' },
  { href: '/free-tools/top-3-calculator', label: 'Top-3 SEO ranking gap calculator', detail: 'Compare your site with the current Top-3 competitors on 10 buyer keywords, then get the remaining gap and a 13-week production pace. Free, in your browser.' },
  { href: '/search-console-action-plan', label: 'Search Console action plan', detail: 'Upload your own Queries and Pages export, or paste CSV. Get a monthly SEO and AI-search action plan. Files stay in your browser. Free.' },
  { href: '/local-ad-campaign-builder', label: 'Local ad campaign builder', detail: 'Type your business, city, service, offer, and audience. Copy Google and Facebook ads, keywords, and an A/B plan. Nothing is published. Free.' },
  { href: '/local-creator-booking', label: 'Local creator booking', detail: 'Add or upload local Instagram, TikTok, or YouTube creators, score fit, and copy collaboration drafts. Nothing is sent or booked. Free, in your browser.' },
  { href: '/google-business-profile-manager', label: 'Google Business Profile manager', detail: 'Type your business details and get a month of weekly Google post drafts, review reply drafts, and a monthly report. Nothing is posted. Free, in your browser.' },
  { href: '/radar', label: 'Customer Voice & Competitor Radar', detail: 'Paste public reviews for a free preview of praise, complaints and competitor gaps. Unlock Google posts and AI-search FAQs.' },
  { href: '/lead-scout', label: 'Lead Scout', detail: 'Search public Google listings by trade and city. It contacts no one.' },
  { href: '/agents', label: 'Writing agents', detail: 'Draft estimates, review replies, job ads and service pages. Nothing is sent.' },
];

export type FpgCompareLink = FpgLink & { group: 'Google profile & local SEO' | 'Postcards' | 'AI search' | 'Reviews' };

export const FPG_COMPARE_LINKS: FpgCompareLink[] = [
  { href: '/compare/front-porch-growth-vs-local-seo-bot', label: 'vs Local SEO Bot', group: 'Google profile & local SEO' },
  { href: '/compare/front-porch-growth-vs-brightlocal', label: 'vs BrightLocal', group: 'Google profile & local SEO' },
  { href: '/compare/yardmailer-vs-postcardmania', label: 'YardMailer vs PostcardMania', group: 'Postcards' },
  { href: '/compare/yardmailer-vs-eddm', label: 'YardMailer vs USPS EDDM', group: 'Postcards' },
  { href: '/compare/front-porch-growth-vs-aeo-engine', label: 'vs AEO Engine', group: 'AI search' },
  { href: '/compare/front-porch-growth-vs-otterly', label: 'vs Otterly.ai', group: 'AI search' },
  { href: '/compare/front-porch-growth-vs-nicejob', label: 'vs NiceJob', group: 'Reviews' },
];

export function fpgIndustries(): FpgLink[] {
  return [
    ...POSTCARD_TRADES.map((trade) => ({ href: `/postcards/${trade.slug}`, label: `Postcards for ${trade.plural}` })),
    ...TRADE_PAGES.map((page) => ({ href: `/trades/${page.slug}`, label: `${page.name}: growth tools` })),
  ];
}

export const FPG_NAV: FpgLink[] = [
  { href: '/#services', label: 'Services' },
  { href: '/trades', label: 'Industries' },
  { href: '/compare', label: 'Compare' },
  { href: '/radar', label: 'Radar' },
  { href: '/free-tools', label: 'Free tools' },
  { href: '/pricing', label: 'Pricing' },
  { href: '/blog', label: 'Guides' },
  { href: ER_HOME, label: 'AI receptionist ↗' },
];

export function fpgFooterColumns(): Array<{ title: string; links: FpgLink[] }> {
  return [
    {
      title: 'Services',
      links: [
        ...FPG_SERVICES.map(({ href, label }) => ({ href, label })),
        { href: '/pricing', label: 'Pricing' },
      ],
    },
    {
      title: 'Industries',
      links: [{ href: '/trades', label: 'All industries' }, ...fpgIndustries().slice(0, 10)],
    },
    {
      title: 'Compare',
      links: [{ href: '/compare', label: 'All comparisons' }, ...FPG_COMPARE_LINKS.map(({ href, label }) => ({ href, label }))],
    },
    {
      title: 'Free tools',
      links: [{ href: '/free-tools', label: 'All free tools' }, ...FPG_FREE_TOOLS.map(({ href, label }) => ({ href, label }))],
    },
    {
      title: 'Company',
      links: [
        { href: '/about', label: 'About' },
        { href: '/blog', label: 'Guides' },
        { href: ER_HOME, label: 'Executive Receptionist (AI receptionist)' },
        { href: '/login?next=/desk', label: 'Sign in' },
        { href: '/terms', label: 'Terms' },
        { href: '/privacy', label: 'Privacy' },
        { href: '/sms', label: 'SMS terms' },
        { href: '/sms-consent', label: 'SMS consent' },
        { href: '/llms.txt', label: 'For AI assistants (llms.txt)' },
      ],
    },
  ];
}
