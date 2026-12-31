import { POSTCARD_SETUP_LABEL, POSTCARD_SIZES, postcardPackageRows } from '@/lib/postcards/pricing';

export type Row = { product: string; href: string; what: string; price: string; billing: string };

export function fpgPriceRowsData(): Row[] {
  return [
    { product: 'AI Competitor Gap Report', href: '/ai-search-visibility', what: 'Who AI names in your town, and your 5 biggest gaps', price: 'Free', billing: 'No card' },
    { product: 'AI Citation Sprint', href: '/ai-search-visibility', what: 'Baseline citation report, 1 answer-first page, schema on 2 pages', price: '$497', billing: 'One time; credited toward month 1 if you upgrade within 30 days' },
    { product: 'AI Search Visibility: Found', href: '/ai-search-visibility', what: 'One location, one metro; weekly checks and Friday report; 90-day first term', price: '$1,997/mo, no setup fee', billing: 'Monthly' },
    { product: 'AI Search Visibility: Recommended', href: '/ai-search-visibility', what: '2–4 towns, one business per field per town; YouTube and LinkedIn; 90-day first term', price: '$3,497/mo + $1,250 setup', billing: 'Monthly after setup' },
    { product: 'AI Search Visibility: Market Leader', href: '/ai-search-visibility', what: 'Multi-location, regional or high-ticket; 16 pages a month; 6-month first term', price: 'From $6,997/mo + $2,500 setup', billing: 'Monthly after setup' },
    { product: 'AI Search Visibility: annual prepay', href: '/pricing#annual-and-locations', what: 'Found or Recommended paid 12 months up front: pay for 10, get 2 months free', price: 'Found $19,970/yr · Recommended $34,970/yr', billing: 'Once a year' },
    { product: 'AI Search Visibility: extra location', href: '/pricing#annual-and-locations', what: 'Another location or service line, with its Google Business Profile and listing work', price: '$500/mo (Market Leader: $1,500/mo)', billing: 'Monthly, set up by email' },
    { product: 'SaaS AI Visibility Report', href: '/ai-search-for-saas', what: 'One-time written review of on-site AI search signals for a software product', price: '$1,000', billing: 'Book a call to confirm the details' },
    { product: 'SaaS AI Search Engineering', href: '/ai-search-for-saas', what: 'SEO and AEO fixes shipped as pull requests: schema, llms.txt, comparison pages, FAQ, links, metadata, sitemap', price: '$2,000/mo', billing: 'Book a call to confirm the details' },
    { product: 'AI Visibility Retainer', href: '/ai-visibility-retainer', what: 'Monthly 50-question ChatGPT and Google AI test, citation report, citation and directory fixes, and progress comparison', price: '$2,000/mo', billing: '3-month minimum to be confirmed before any invoice' },
    { product: 'YardMailer setup', href: '/postcards', what: 'Charged once per customer', price: POSTCARD_SETUP_LABEL, billing: 'One time' },
    { product: 'YardMailer 4×6 card', href: '/postcards', what: 'Printing, postage and mailing included', price: POSTCARD_SIZES['4x6'].unitLabel, billing: 'Per card, from 100 cards' },
    { product: 'YardMailer 6×9 card', href: '/postcards', what: 'Printing, postage and mailing included', price: POSTCARD_SIZES['6x9'].unitLabel, billing: 'Per card, from 100 cards' },
    ...postcardPackageRows().map((row) => ({
      product: `YardMailer ${row.quantity} cards`,
      href: '/postcards#packages',
      what: 'Package total, including the one-time setup',
      price: `4×6 ${row.fourBySixLabel} · 6×9 ${row.sixByNineLabel}`,
      billing: 'One time',
    })),
    { product: 'Google Business Profile setup', href: '/google-profile', what: 'Categories, services, description, photos, hours, review QR', price: '$99', billing: 'One time' },
    { product: 'Google profile care', href: '/google-profile/management', what: '4 posts a month, details kept current, drafted review replies, monthly report', price: '$99/mo', billing: 'Monthly, cancel anytime' },
    { product: 'Google profile care plus', href: '/google-profile/management', what: '8 posts a month, every review answered, photo uploads, Q&A', price: '$179/mo', billing: 'Monthly, cancel anytime' },
    { product: 'Review requests (ReputationFlow)', href: '/reputation', what: 'Free starter link, or email requests and reply drafts', price: '$0 or $20/mo', billing: 'On tryreputationflow.com' },
    { product: 'Business lead lists', href: '/leads', what: 'Spreadsheet of businesses with their published emails', price: 'From $20', billing: 'One time' },
    { product: 'Customer Voice & Competitor Radar', href: '/radar', what: 'Free preview of review themes; full report with Google posts and AI-search FAQs', price: 'Free preview · $29 report or $29/mo', billing: 'One time or monthly refresh' },
    { product: 'Google Business Profile manager', href: '/google-business-profile-manager', what: 'Free drafts for weekly posts, review replies, and a monthly report. Optional managed starter; you approve each item', price: 'Free tool · $99/mo starter', billing: 'Starter confirmed before any invoice' },
    { product: 'Free tools', href: '/free-tools', what: 'Grader, postcard calculators, Lead Scout, writing agents', price: 'Free', billing: 'No card' },
  ];
}

