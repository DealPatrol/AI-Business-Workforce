/**
 * Display-only AI visibility retainer. The price is not a Stripe product
 * and this module must not grow a checkout URL.
 */

export const RETAINER_PATH = '/ai-visibility-retainer';
export const RETAINER_LEAD_SOURCE = 'ai-visibility-retainer';

export const RETAINER_NAME = 'AI Visibility Retainer';
export const RETAINER_PRICE_LABEL = '$2,000/mo';
export const RETAINER_PRICE = 2000;
export const RETAINER_MINIMUM_LABEL = '3-month minimum';

export const RETAINER_PAGE_TITLE = 'AI Visibility Retainer | Front Porch Growth';
export const RETAINER_PAGE_DESCRIPTION =
  'Monthly retainer: 50-question ChatGPT and Google AI test, citation report, directory fixes, and progress comparison. $2,000/mo. Contact us to get started.';

export const RETAINER_INTEREST = `Ask about the AI visibility retainer (${RETAINER_LEAD_SOURCE})`;

export const RETAINER_INCLUDED = [
  {
    title: 'Visibility test across 50 questions',
    body: 'Each month we ask 50 buyer questions on ChatGPT and Google AI answers and record whether you are named.',
  },
  {
    title: 'Report on who gets cited',
    body: 'The report lists the businesses and pages those answers cite, so you can see who is named instead of you.',
  },
  {
    title: 'Citation and directory fixes',
    body: 'We fix citation and directory listings that the answers rely on. Nothing goes live without your approval.',
  },
  {
    title: 'Monthly progress comparison',
    body: 'The same 50 questions run again the next month, next to the prior month, so you can see what changed.',
  },
] as const;

export const RETAINER_GUARANTEE_HEADING = 'Ask us about the month-one guarantee';
export const RETAINER_GUARANTEE_BODY =
  'Ask us about the month-one guarantee. Any month-one terms are subject to agreement. This page is not a binding promise. Terms apply only after the owner approves them in writing.';

export const RETAINER_REDDIT_HEADING = 'Reddit mentions tier';
export const RETAINER_REDDIT_BODY =
  'The Reddit mentions tier is research into relevant Reddit threads and drafted replies that you approve. Nothing is posted without approval. We do not post from this page, and we do not post on your behalf unless you approve the draft.';

export const RETAINER_FAQS: Array<{ q: string; a: string }> = [
  {
    q: 'What does the monthly retainer include?',
    a: 'Each month: a visibility test across 50 questions on ChatGPT and Google AI answers, a report on who gets cited, citation and directory fixes, and a monthly progress comparison. The $2,000/mo figure is confirmed with you before anything is billed. You will not be charged on this page.',
  },
  {
    q: 'Is the 3-month minimum charged here?',
    a: 'No. The 3-month minimum is to be confirmed before any invoice. Nothing is billed from this page. Scope and term are confirmed on a call before any invoice.',
  },
  {
    q: 'How is this different from AI Search Visibility plans and the SaaS offer?',
    a: 'Local AI Search Visibility plans stay at the published prices on /ai-search-visibility, starting with Found at $1,997/mo. Software companies still use /ai-search-for-saas: a $1,000 report or $2,000/mo AI Search Engineering shipped as GitHub pull requests. This retainer is a separate fixed monthly package. Those existing prices are unchanged.',
  },
  {
    q: 'Does the free Who does AI cite? checker do this work?',
    a: 'No. /who-does-ai-cite is a free public-page list. It does not query ChatGPT, Perplexity, or Google AI. The retainer is the paid monthly test of 50 questions on ChatGPT and Google AI answers, plus the citation report and fixes.',
  },
  {
    q: 'Is the month-one guarantee a promise on this page?',
    a: 'No. Ask us about the month-one guarantee. Any month-one terms are subject to agreement and are not binding until the owner approves them in writing.',
  },
  {
    q: 'Will you post on Reddit for me?',
    a: 'No. The Reddit mentions tier researches relevant threads and drafts replies for you to approve. Nothing is posted without approval.',
  },
  {
    q: 'Do you promise ChatGPT or Google AI will name my business?',
    a: 'No. Nobody controls those answers. The retainer covers the monthly test, the citation report, the approved fixes, and the progress comparison. It does not promise a citation, a ranking, leads, or revenue.',
  },
];
