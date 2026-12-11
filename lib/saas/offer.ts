/**
 * Display-only SaaS / software AI search offer. These prices are not Stripe products
 * and this module must not grow a checkout URL.
 */
export const SAAS_PATH = '/ai-search-for-saas';
export const SAAS_LEAD_SOURCE = 'saas-ai-visibility';

export const SAAS_REPORT_NAME = 'AI Visibility Report';
export const SAAS_REPORT_PRICE_LABEL = '$1,000';
export const SAAS_REPORT_PRICE = 1000;

export const SAAS_MONTHLY_NAME = 'AI Search Engineering';
export const SAAS_MONTHLY_PRICE_LABEL = '$2,000/mo';
export const SAAS_MONTHLY_PRICE = 2000;

export const SAAS_SERVICE_LABEL = 'AI Search Visibility for Software & SaaS';
export const SAAS_SERVICE_PRICE_LABEL = '$1,000 report or $2,000/mo';
export const SAAS_SERVICE_DETAIL =
  'Done-for-you SEO and AI search visibility for software companies. A one-time report, or monthly fixes shipped as GitHub pull requests.';

export const SAAS_PAGE_TITLE = 'AI Search Visibility for SaaS | Front Porch Growth';
export const SAAS_PAGE_DESCRIPTION =
  'Buyers ask ChatGPT, Perplexity, Claude, and Google which SaaS to use. A $1,000 visibility report, or $2,000/mo fixes shipped as GitHub pull requests.';

export const SAAS_SAMPLE_INTEREST = `Free on-site sample report (${SAAS_LEAD_SOURCE})`;
export const SAAS_BOOK_INTEREST = `Book a call / request the full report (${SAAS_LEAD_SOURCE})`;

export const SAAS_FIXES_SHIPPED = [
  'Schema (Organization, SoftwareApplication, Product, FAQ)',
  'llms.txt',
  'Comparison and alternatives pages',
  'FAQ content',
  'Internal links',
  'Metadata',
  'Sitemap',
] as const;

export const SAAS_FAQS: Array<{ q: string; a: string }> = [
  {
    q: 'What is the difference between the free sample and the $1,000 report?',
    a: 'The free sample scores public on-site signals from your homepage, robots.txt, sitemap.xml, and llms.txt. It does not ask ChatGPT, Perplexity, Claude, or Google whether they cite you. The $1,000 AI Visibility Report is a written review we prepare after you book a call. Both prices on this page are display prices. Nothing is charged here.',
  },
  {
    q: 'What does the monthly plan actually ship?',
    a: 'AI Search Engineering is $2,000 a month, display price. While the plan is active, SEO and AEO fixes ship as pull requests to your GitHub repository, on a daily cadence. The work covers schema, llms.txt, comparison and alternatives pages, FAQ content, internal links, metadata, and the sitemap. You review and merge each pull request. We do not push straight to your default branch.',
  },
  {
    q: 'Will this get our product cited in ChatGPT?',
    a: 'No. Nobody can promise that an assistant will name your product. These fixes make the pages and files those systems can read easier to find and quote. The free sample does not query any assistant, and the paid work does not include a citation guarantee.',
  },
  {
    q: 'Who is this for?',
    a: 'Software and SaaS companies with a public marketing site. The monthly plan also needs a GitHub repository we can open pull requests against. Local shops (HVAC, plumbing, and similar trades) should use the AI Search Visibility plans and the free Are you the answer? audit instead.',
  },
  {
    q: 'Is $1,000 or $2,000 charged on this page?',
    a: 'No. Those are display prices so you can see the offer before a call. There is no checkout and no Stripe product for this offer. Book a call or request the full report and we confirm scope before any invoice.',
  },
  {
    q: 'Do you have case studies for this offer?',
    a: 'Not on this page. We do not publish client names, quotes, or citation counts we cannot show. The free sample shows only what it read on your site.',
  },
];
