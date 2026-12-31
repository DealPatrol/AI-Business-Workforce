import type { Metadata } from 'next';
import { FPG_COMPETITORS } from '@/lib/fpg/competitors';
import { CITATION_PAGE_DESCRIPTION, CITATION_PAGE_TITLE, CITATION_PATH } from '@/lib/citations/offer';
import { FRONT_PORCH_GROWTH_ORIGIN, absoluteUrl } from '@/lib/site-url';

export type FpgPageSeo = { title: string; description: string };

/** Absolute titles and descriptions for the Quo-pattern pages added to frontporchgrowth.com. */
export const FPG_PAGE_SEO: Record<string, FpgPageSeo> = {
  '/pressure-washing': {
    title: 'Pressure Washing Leads: Street Scout + Aerial Leads',
    description:
      'Aerial imagery from different years, near-infrared masking and per-driveway stain scores for pressure washing leads. $89/mo Dec-Jan, then $209/mo.',
  },
  '/pressure-washing/white-label': {
    title: 'White-Label Aerial Lead Engine for Pressure Washing',
    description:
      'Resell Street Scout + Aerial Leads under your brand: multi-year aerial compare, stain scoring, parcel matching and postcard drafts.',
  },
  '/trades': {
    title: 'Marketing for Home-Service Trades | Front Porch Growth',
    description:
      'Postcards, Google profile setup, AI search visibility and review requests for landscapers, roofers, plumbers, cleaners and more trades.',
  },
  [CITATION_PATH]: {
    title: CITATION_PAGE_TITLE,
    description: CITATION_PAGE_DESCRIPTION,
  },
  '/radar': {
    title: 'Customer Voice & Competitor Radar | Front Porch Growth',
    description:
      'Paste public reviews for a free preview of praise and complaints. Unlock competitor gaps, 5 Google posts and 5 AI-search FAQs.',
  },
  '/ai-tools-for-local-businesses': {
    title: 'AI Tools for Local Businesses | Front Porch Growth',
    description:
      'A public directory of tools for local service shops: phones, reviews, booking, invoices, content, AI search, and CRM.',
  },
  '/free-tools': {
    title: 'Free Marketing Tools for Local Shops | Front Porch Growth',
    description:
      'Free SEO and AI visibility grader, postcard cost and break-even calculators, Lead Scout and writing agents for home-service shops.',
  },
  '/free-tools/ai-business-facts-generator': {
    title: 'AI Business Facts Generator (Free) | Front Porch Growth',
    description:
      'Type your business facts once and copy a business-in-brief paragraph, LocalBusiness JSON-LD and a starter llms.txt for AI search. Free, in your browser.',
  },
  '/free-tools/reddit-citation-planner': {
    title: 'Reddit Citation Planner for AI Search | Front Porch Growth',
    description:
      'Test the questions customers ask AI search tools, find the local Reddit threads they quote, and write a disclosed owner reply. Free, in your browser.',
  },
  '/free-tools/postcard-cost-calculator': {
    title: 'Postcard Mailing Cost Calculator | Front Porch Growth',
    description:
      'Enter a quantity and card size to see the exact YardMailer cost with postage included, next to the USPS EDDM postage line.',
  },
  '/free-tools/postcard-roi-calculator': {
    title: 'Postcard Break-Even Calculator | Front Porch Growth',
    description:
      'How many jobs does a postcard mailing need to win to pay for itself? Enter your card count, job value and margin.',
  },
  '/free-tools/top-3-calculator': {
    title: 'Top-3 SEO Ranking Gap Calculator | Front Porch Growth',
    description:
      'Compare your site with Top-3 competitors on 10 buyer keywords. Get remaining gaps and a 90-day weekly pace. Free.',
  },
  '/search-console-action-plan': {
    title: 'Search Console Action Plan | Front Porch Growth',
    description:
      'Upload your Search Console Queries and Pages CSV, or paste the rows. Get a monthly SEO and AI-search action plan. Free, in your browser.',
  },
  '/local-ad-campaign-builder': {
    title: 'Free Local Ad Campaign Builder | Front Porch Growth',
    description:
      'Type your business, city, service, offer, and audience. Copy Google search ads, Facebook ads, keywords, and an A/B plan. Free.',
  },
  '/local-creator-booking': {
    title: 'Local Creator Booking Tool | Front Porch Growth',
    description:
      'Score local Instagram, TikTok, and YouTube creators for a restaurant or trade. Copy collab drafts. Free, in your browser.',
  },
  '/google-business-profile-manager': {
    title: 'Free Google Business Profile Manager | Front Porch Growth',
    description:
      'Draft a month of Google posts, review replies, and a monthly report from facts you type. Free, in your browser. Nothing is posted.',
  },
  '/chrome-extension': {
    title: 'Are you the answer? extension | Front Porch Growth',
    description:
      'Free Chrome extension that checks a Google Maps listing or a business website for the public signals AI answer engines use.',
  },
  '/chrome-extension/privacy': {
    title: 'Extension privacy policy | Front Porch Growth',
    description:
      'What the free Are you the answer? Chrome extension reads on a page, what stays on your device, and how the audit link works.',
  },
  ...Object.fromEntries(FPG_COMPETITORS.map((c) => [`/compare/${c.slug}`, { title: c.title, description: c.description }])),
};

export function fpgMetadata(path: string, ogImage = '/og-default.png'): Metadata {
  const seo = FPG_PAGE_SEO[path];
  if (!seo) throw new Error(`Missing FPG SEO for ${path}`);
  return {
    title: { absolute: seo.title },
    description: seo.description,
    alternates: { canonical: absoluteUrl(FRONT_PORCH_GROWTH_ORIGIN, path) },
    openGraph: {
      title: seo.title,
      description: seo.description,
      url: absoluteUrl(FRONT_PORCH_GROWTH_ORIGIN, path),
      siteName: 'Front Porch Growth',
      type: 'website',
      images: [ogImage],
    },
    twitter: { card: 'summary_large_image', title: seo.title, description: seo.description, images: [ogImage] },
  };
}

export function breadcrumbNode(items: Array<{ name: string; path: string }>) {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: absoluteUrl(FRONT_PORCH_GROWTH_ORIGIN, item.path),
    })),
  };
}

/** Quo-pattern pages added to the Front Porch Growth sitemap, in order. */
export const FPG_EXTRA_INDEX_PATHS: string[] = [
  '/radar',
  '/trades',
  '/free-tools',
  '/free-tools/ai-business-facts-generator',
  '/free-tools/reddit-citation-planner',
  '/free-tools/postcard-cost-calculator',
  '/free-tools/postcard-roi-calculator',
  '/free-tools/top-3-calculator',
  '/search-console-action-plan',
  '/local-ad-campaign-builder',
  '/local-creator-booking',
  '/local-creator-booking/huntsville',
  '/local-creator-booking/birmingham',
  '/local-creator-booking/mobile',
  '/google-business-profile-manager',
  '/chrome-extension',
  '/chrome-extension/privacy',
  ...FPG_COMPETITORS.map((c) => `/compare/${c.slug}`),
];
