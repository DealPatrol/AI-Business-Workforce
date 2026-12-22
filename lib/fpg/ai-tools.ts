/**
 * Public directory of tools for local service businesses.
 * Seeded listings only. Public submissions are stored or emailed for review and never auto-published.
 * Do not invent third-party prices; use "see site" unless the price is already published on this site.
 */

export const AI_TOOLS_PATH = '/ai-tools-for-local-businesses';
export const AI_TOOLS_PAGE_TITLE = 'AI Tools for Local Businesses | Front Porch Growth';
export const AI_TOOLS_PAGE_DESCRIPTION =
  'A public directory of tools for local service shops: phones, reviews, booking, invoices, content, AI search, and CRM.';
export const AI_TOOLS_H1 = 'AI tools for local service businesses';
export const AI_TOOLS_SUBMIT_INTEREST = 'AI tools directory submission';
export const AI_TOOLS_SLOT_INTEREST = 'AI tools directory featured or sponsor listing';

export const AI_TOOLS_FEATURED_PRICE_LABEL = '$4.99';
export const AI_TOOLS_SPONSOR_PRICE_LABEL = '$10/week';

export type AiToolCategoryId =
  | 'receptionist'
  | 'reviews'
  | 'booking'
  | 'invoicing'
  | 'social'
  | 'ai-search'
  | 'crm';

export type AiToolCategory = {
  id: AiToolCategoryId;
  name: string;
  blurb: string;
};

export type AiToolListing = {
  slug: string;
  name: string;
  category: AiToolCategoryId;
  description: string;
  href: string;
  pricing: string;
  featured?: boolean;
  own?: boolean;
};

export const AI_TOOL_CATEGORIES: AiToolCategory[] = [
  {
    id: 'receptionist',
    name: 'Receptionist and phone answering',
    blurb: 'Tools that answer calls, take messages, or route missed calls for a local shop.',
  },
  {
    id: 'reviews',
    name: 'Reviews and reputation',
    blurb: 'Listings and tools that collect, show, or help reply to customer reviews.',
  },
  {
    id: 'booking',
    name: 'Booking and scheduling',
    blurb: 'Calendars and field-service schedulers customers or the shop can use to book work.',
  },
  {
    id: 'invoicing',
    name: 'Invoicing and payments',
    blurb: 'Tools that send estimates or invoices and collect payment.',
  },
  {
    id: 'social',
    name: 'Social and content',
    blurb: 'Pages and apps for a public link, posts, or simple marketing content.',
  },
  {
    id: 'ai-search',
    name: 'AI search visibility',
    blurb: 'Checks and services for how a shop shows up in Google and AI answers.',
  },
  {
    id: 'crm',
    name: 'CRM',
    blurb: 'Job, customer, and pipeline tools used by home-service and local shops.',
  },
];

export const AI_TOOL_LISTINGS: AiToolListing[] = [
  {
    slug: 'executive-receptionist',
    name: 'Executive Receptionist',
    category: 'receptionist',
    description:
      'AI receptionist named Ava for HVAC, plumbing, and other small businesses. Answers forwarded calls and emails the lead. Sister brand of Front Porch Growth.',
    href: 'https://executivereceptionist.com/',
    pricing: 'see site',
    own: true,
  },
  {
    slug: 'smith-ai',
    name: 'Smith.ai',
    category: 'receptionist',
    description: 'Receptionist service that offers live agents and AI answering for inbound business calls.',
    href: 'https://smith.ai/',
    pricing: 'see site',
  },
  {
    slug: 'ruby',
    name: 'Ruby',
    category: 'receptionist',
    description: 'Virtual receptionist service that answers calls for small businesses.',
    href: 'https://www.ruby.com/',
    pricing: 'see site',
  },
  {
    slug: 'google-business-profile',
    name: 'Google Business Profile',
    category: 'reviews',
    description:
      'Google’s listing for a local business on Search and Maps, including hours, photos, and customer reviews.',
    href: 'https://www.google.com/business/',
    pricing: 'see site',
  },
  {
    slug: 'reputationflow',
    name: 'ReputationFlow',
    category: 'reviews',
    description: 'Review-request links and QR codes for local businesses. Sister site of Front Porch Growth.',
    href: 'https://tryreputationflow.com/',
    pricing: 'see site',
    own: true,
  },
  {
    slug: 'nicejob',
    name: 'NiceJob',
    category: 'reviews',
    description: 'Review-request software used by local service businesses after a completed job.',
    href: 'https://nicejob.com/',
    pricing: 'see site',
  },
  {
    slug: 'front-porch-reviews',
    name: 'Front Porch Growth review requests',
    category: 'reviews',
    description: 'Review-request setup from Front Porch Growth, with a public review link and QR code. No review gating.',
    href: '/reputation',
    pricing: 'Free starter or $20/mo on ReputationFlow',
    own: true,
  },
  {
    slug: 'calendly',
    name: 'Calendly',
    category: 'booking',
    description: 'Scheduling pages that let a customer pick an open time without emailing back and forth.',
    href: 'https://calendly.com/',
    pricing: 'see site',
  },
  {
    slug: 'square-appointments',
    name: 'Square Appointments',
    category: 'booking',
    description: 'Square’s booking calendar for appointments, used with Square’s other seller tools.',
    href: 'https://squareup.com/us/en/appointments',
    pricing: 'see site',
  },
  {
    slug: 'google-calendar',
    name: 'Google Calendar',
    category: 'booking',
    description: 'Google’s calendar for appointments, job windows, and shared crew schedules.',
    href: 'https://calendar.google.com/',
    pricing: 'see site',
  },
  {
    slug: 'square',
    name: 'Square',
    category: 'invoicing',
    description: 'Payments, invoices, and point-of-sale tools for small businesses.',
    href: 'https://squareup.com/',
    pricing: 'see site',
  },
  {
    slug: 'invoice-jot',
    name: 'Invoice Jot',
    category: 'invoicing',
    description:
      'Invoicing for HVAC, plumbing, electrical, handyman, and landscaping work. Estimates and invoices are drafted for the owner to review before sending.',
    href: 'https://invoicejot.com/',
    pricing: 'see site',
  },
  {
    slug: 'quickbooks',
    name: 'QuickBooks',
    category: 'invoicing',
    description: 'Accounting software that includes invoicing and payment collection for small businesses.',
    href: 'https://quickbooks.intuit.com/',
    pricing: 'see site',
  },
  {
    slug: 'allinonebio',
    name: 'AllInOneBio',
    category: 'social',
    description: 'A link-in-bio page for a public profile. Sister site of Front Porch Growth.',
    href: 'https://allinonebio.com/',
    pricing: 'see site',
    own: true,
  },
  {
    slug: 'canva',
    name: 'Canva',
    category: 'social',
    description: 'Design tool for social posts, flyers, and other marketing graphics.',
    href: 'https://www.canva.com/',
    pricing: 'see site',
  },
  {
    slug: 'buffer',
    name: 'Buffer',
    category: 'social',
    description: 'Social media scheduling for posts across common networks.',
    href: 'https://buffer.com/',
    pricing: 'see site',
  },
  {
    slug: 'front-porch-ai-search',
    name: 'Front Porch Growth AI Search Visibility',
    category: 'ai-search',
    description:
      'Done-for-you work on the profiles, listings, reviews, and pages that AI search tools read for local home-service shops.',
    href: '/ai-search-visibility',
    pricing: 'Free Gap Report · $497 Sprint · from $1,997/mo',
    featured: true,
    own: true,
  },
  {
    slug: 'front-porch-grader',
    name: 'Front Porch Growth SEO and AI visibility grader',
    category: 'ai-search',
    description: 'Free grader that scores what search engines and AI assistants can read on a site.',
    href: '/ai-visibility',
    pricing: 'Free',
    own: true,
  },
  {
    slug: 'who-does-ai-cite',
    name: 'Who does AI cite?',
    category: 'ai-search',
    description:
      'Free Front Porch Growth checker that lists directories, chambers, and local lists. It reads public pages and does not query ChatGPT.',
    href: '/who-does-ai-cite',
    pricing: 'Free',
    own: true,
  },
  {
    slug: 'jobber',
    name: 'Jobber',
    category: 'crm',
    description: 'Field-service software for quotes, scheduling, invoicing, and customer records.',
    href: 'https://www.getjobber.com/',
    pricing: 'see site',
  },
  {
    slug: 'housecall-pro',
    name: 'Housecall Pro',
    category: 'crm',
    description: 'Field-service software for home-service shops, covering jobs, scheduling, and customer records.',
    href: 'https://www.housecallpro.com/',
    pricing: 'see site',
  },
  {
    slug: 'hubspot-crm',
    name: 'HubSpot CRM',
    category: 'crm',
    description: 'Customer records, deals, and follow-up tools for a small business.',
    href: 'https://www.hubspot.com/products/crm',
    pricing: 'see site',
  },
];

const categoryIds = new Set(AI_TOOL_CATEGORIES.map((category) => category.id));
const listingSlugs = new Set<string>();
for (const listing of AI_TOOL_LISTINGS) {
  if (!categoryIds.has(listing.category)) throw new Error(`Unknown category for ${listing.slug}`);
  if (listingSlugs.has(listing.slug)) throw new Error(`Duplicate listing slug ${listing.slug}`);
  listingSlugs.add(listing.slug);
}
for (const category of AI_TOOL_CATEGORIES) {
  if (!AI_TOOL_LISTINGS.some((listing) => listing.category === category.id)) {
    throw new Error(`Category ${category.id} has no listings`);
  }
}

export function listingsForCategory(category: AiToolCategoryId) {
  return AI_TOOL_LISTINGS.filter((listing) => listing.category === category);
}

export function featuredAiToolListings() {
  return AI_TOOL_LISTINGS.filter((listing) => listing.featured);
}

export function isAiToolCategoryId(value: string): value is AiToolCategoryId {
  return categoryIds.has(value as AiToolCategoryId);
}
