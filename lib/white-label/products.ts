/**
 * Products an agency can white-label for their clients.
 * Keys are stored on white_label_companies.enabled_products.
 */
export type WhiteLabelProduct = {
  key: string;
  name: string;
  what: string;
  /** Path under /brand/[slug]/… for the branded portal card. */
  href: string;
  /** Public site path this product maps to (for DNS / link domain docs). */
  sourcePath: string;
  group: 'desk' | 'marketing' | 'receptionist' | 'leads';
};

export const WHITE_LABEL_PRODUCTS: readonly WhiteLabelProduct[] = [
  {
    key: 'desk',
    name: 'Owner desk',
    what: 'Signed-in home for leads, calls, bookings, and settings under your brand.',
    href: '/desk',
    sourcePath: '/desk',
    group: 'desk',
  },
  {
    key: 'lead-finder',
    name: 'Lead Finder',
    what: 'Buyer lists and outreach drafts. Nothing sends until approved.',
    href: '/dashboard/prospector',
    sourcePath: '/dashboard/prospector',
    group: 'leads',
  },
  {
    key: 'lead-scout',
    name: 'Lead Scout',
    what: 'Public Places search by trade and city.',
    href: '/lead-scout',
    sourcePath: '/lead-scout',
    group: 'leads',
  },
  {
    key: 'leads-crm',
    name: 'Leads & CRM',
    what: 'Caller and form leads with contact / won / not-a-fit statuses.',
    href: '/dashboard/leads',
    sourcePath: '/dashboard/leads',
    group: 'leads',
  },
  {
    key: 'postcards',
    name: 'YardMailer postcards',
    what: 'Approve design, streets, and cost before anything mails.',
    href: '/postcards',
    sourcePath: '/postcards',
    group: 'marketing',
  },
  {
    key: 'aerial-leads',
    name: 'Aerial postcard leads',
    what: 'Driveway stain leads with before/after postcard drafts.',
    href: '/dashboard/aerial-leads',
    sourcePath: '/dashboard/aerial-leads',
    group: 'marketing',
  },
  {
    key: 'qr-inbox',
    name: 'Postcard QR inbox',
    what: 'Estimate requests from scanned cards.',
    href: '/dashboard/campaigns',
    sourcePath: '/dashboard/campaigns',
    group: 'marketing',
  },
  {
    key: 'bookings',
    name: 'Online booking',
    what: 'Services, hours, and deposit booking pages.',
    href: '/dashboard/bookings',
    sourcePath: '/dashboard/bookings',
    group: 'desk',
  },
  {
    key: 'reviews',
    name: 'Review requests',
    what: 'Review link and QR for finished jobs.',
    href: '/reputation',
    sourcePath: '/reputation',
    group: 'marketing',
  },
  {
    key: 'google-profile',
    name: 'Google Business Profile',
    what: 'One-time profile setup / cleanup offer page.',
    href: '/google-profile',
    sourcePath: '/google-profile',
    group: 'marketing',
  },
  {
    key: 'ai-visibility',
    name: 'AI Search Visibility',
    what: 'Gap report and AI visibility plans.',
    href: '/ai-search-visibility',
    sourcePath: '/ai-search-visibility',
    group: 'marketing',
  },
  {
    key: 'receptionist',
    name: 'AI receptionist',
    what: 'Executive Receptionist landing and signup under your brand name.',
    href: '/receptionist',
    sourcePath: '/receptionist',
    group: 'receptionist',
  },
  {
    key: 'missed-call',
    name: 'Missed-call text-back',
    what: 'Text-back waitlist / offer page.',
    href: '/missed-call',
    sourcePath: '/missed-call',
    group: 'receptionist',
  },
  {
    key: 'visual-canvasser',
    name: 'AI inspiration photos',
    what: 'Before/after concept photos for homeowners.',
    href: '/visual-canvasser',
    sourcePath: '/visual-canvasser',
    group: 'marketing',
  },
  {
    key: 'agents',
    name: 'Writing agents',
    what: 'Draft estimates, follow-ups, and reminders to copy.',
    href: '/agents',
    sourcePath: '/agents',
    group: 'desk',
  },
] as const;

const PRODUCT_BY_KEY = new Map(WHITE_LABEL_PRODUCTS.map((product) => [product.key, product]));

export function whiteLabelProduct(key: string) {
  return PRODUCT_BY_KEY.get(key) ?? null;
}

export function whiteLabelProductKeys() {
  return WHITE_LABEL_PRODUCTS.map((product) => product.key);
}

export function isWhiteLabelProductKey(key: string) {
  return PRODUCT_BY_KEY.has(key);
}
