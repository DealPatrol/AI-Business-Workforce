/**
 * Plain-markdown copies of Front Porch Growth pages for AI assistants, listed in llms.txt
 * (the Quo-style ".md mirror" pattern). Built from the same data the pages render.
 */
import { FPG_COMPARE_CHECKED_LABEL, FPG_COMPETITORS } from '@/lib/fpg/competitors';
import { fpgPriceRowsData } from '@/lib/fpg/prices';
import { ER_HOME, FPG_FREE_TOOLS, FPG_PUBLIC_PHONE, FPG_SERVICES, fpgIndustries } from '@/lib/fpg/site';
import { SAAS_FAQS, SAAS_FIXES_SHIPPED, SAAS_MONTHLY_PRICE_LABEL, SAAS_PATH, SAAS_REPORT_PRICE_LABEL } from '@/lib/saas/offer';
import {
  RETAINER_FAQS,
  RETAINER_GUARANTEE_BODY,
  RETAINER_INCLUDED,
  RETAINER_MINIMUM_LABEL,
  RETAINER_NAME,
  RETAINER_PATH,
  RETAINER_PRICE_LABEL,
  RETAINER_REDDIT_BODY,
} from '@/lib/fpg/retainer';
import {
  AI_TOOL_CATEGORIES,
  AI_TOOL_LISTINGS,
  AI_TOOLS_FEATURED_PRICE_LABEL,
  AI_TOOLS_H1,
  AI_TOOLS_PATH,
  AI_TOOLS_SPONSOR_PRICE_LABEL,
  listingsForCategory,
} from '@/lib/fpg/ai-tools';

const ORIGIN = 'https://frontporchgrowth.com';
const abs = (href: string) => (href.startsWith('http') ? href : `${ORIGIN}${href}`);

function home() {
  return `# Front Porch Growth

> Marketing services for home-service shops, run by Cole Collins in Hanceville, Alabama. Phone ${FPG_PUBLIC_PHONE}.

Canonical page: ${ORIGIN}/

## Services
${FPG_SERVICES.map((s) => `- [${s.label}](${abs(s.href)}): ${s.detail} Price: ${s.price}.`).join('\n')}

## Free tools
${FPG_FREE_TOOLS.map((t) => `- [${t.label}](${abs(t.href)}): ${t.detail}`).join('\n')}

## How it works
1. Start free: grade your site or request the free AI Competitor Gap Report.
2. Pick one service.
3. Approve the work before anything is mailed or published.
4. See what happened: QR estimate requests, review links and the AI search log.

## Not offered
- No ranking guarantees, no review gating, no mail sent without approval.
- The AI receptionist is a separate brand: [Executive Receptionist](${ER_HOME}).
`;
}

function pricing() {
  return `# Front Porch Growth pricing

Canonical page: ${ORIGIN}/pricing

| Service | What you get | Price | Billing |
| --- | --- | --- | --- |
${fpgPriceRowsData().map((r) => `| ${r.product} | ${r.what} | ${r.price} | ${r.billing} |`).join('\n')}

AI receptionist plans belong to the sister brand Executive Receptionist: ${ER_HOME}pricing
`;
}

function compareHub() {
  return `# Compare Front Porch Growth

Canonical page: ${ORIGIN}/compare
Competitor prices checked ${FPG_COMPARE_CHECKED_LABEL} from each company's own page.

${FPG_COMPETITORS.map((c) => `- [${c.h1}](${ORIGIN}/compare/${c.slug}) (markdown: ${ORIGIN}/fpg-md/${c.slug}.md): ${c.rows[0]?.us} vs ${c.rows[0]?.them}`).join('\n')}
`;
}

function vs(slug: string) {
  const c = FPG_COMPETITORS.find((x) => x.slug === slug);
  if (!c) return null;
  return `# ${c.h1}

Canonical page: ${ORIGIN}/compare/${c.slug}
Prices checked ${FPG_COMPARE_CHECKED_LABEL}. Sources: ${c.sources.map((s) => s.url).join(', ')}

${c.fit}

| | Front Porch Growth | ${c.name} |
| --- | --- | --- |
${c.rows.map((r) => `| ${r.label} | ${r.us} | ${r.them} |`).join('\n')}

## ${c.costHeading}
${c.costMath.map((l) => `- ${l}`).join('\n')}

## Pick ${c.name} if you want
${c.theyAreBetter.map((l) => `- ${l}`).join('\n')}

## Pick Front Porch Growth if you want
${c.weAreBetter.map((l) => `- ${l}`).join('\n')}

## FAQ
${c.faqs.map((f) => `**${f.q}** ${f.a}`).join('\n\n')}
`;
}

function industries() {
  return `# Industries

Canonical page: ${ORIGIN}/trades

${fpgIndustries().map((i) => `- [${i.label}](${abs(i.href)})`).join('\n')}
- [Roofers: AI search visibility](${ORIGIN}/ai-search-visibility)
`;
}

function saas() {
  return `# AI Search Visibility for Software & SaaS

Canonical page: ${ORIGIN}${SAAS_PATH}

Buyers ask ChatGPT, Perplexity, Claude, and Google AI Overviews which tool to use. Most SaaS sites are not cited because the on-site files and pages those systems can quote are missing.

Prices below are confirmed with you before anything is billed. You will not be charged on this page.

- AI Visibility Report: ${SAAS_REPORT_PRICE_LABEL} one time. A written review and a prioritized fix list.
- AI Search Engineering: ${SAAS_MONTHLY_PRICE_LABEL}. SEO and AEO fixes ship as GitHub pull requests you review. Daily cadence while the plan is active.

## What the monthly plan ships
${SAAS_FIXES_SHIPPED.map((item) => `- ${item}`).join('\n')}

## Free sample
Enter a SaaS URL and an email on ${ORIGIN}${SAAS_PATH}#sample. The checker reads the homepage, /robots.txt, /sitemap.xml, and /llms.txt. It scores on-site signals only. It does not query ChatGPT.

## FAQ
${SAAS_FAQS.map((faq) => `**${faq.q}** ${faq.a}`).join('\n\n')}

Local shops: ${ORIGIN}/ai-search-visibility and ${ORIGIN}/are-you-the-answer. Those prices are unchanged.
`;
}

function retainer() {
  return `# ${RETAINER_NAME}

Canonical page: ${ORIGIN}${RETAINER_PATH}

One fixed monthly retainer for AI visibility work. Price: ${RETAINER_PRICE_LABEL}. ${RETAINER_MINIMUM_LABEL}, to be confirmed before any invoice. You will not be charged on this page.

This offer does not change local AI Search Visibility prices on ${ORIGIN}/ai-search-visibility (plans from $1,997/mo) or the SaaS offer on ${ORIGIN}${SAAS_PATH} ($1,000 report or $2,000/mo AI Search Engineering). The free checker at ${ORIGIN}/who-does-ai-cite does not query ChatGPT, Perplexity, or Google AI.

## Included each month
${RETAINER_INCLUDED.map((item) => `- ${item.title}: ${item.body}`).join('\n')}

## Month-one guarantee
${RETAINER_GUARANTEE_BODY}

## Reddit mentions tier
${RETAINER_REDDIT_BODY}

## FAQ
${RETAINER_FAQS.map((faq) => `**${faq.q}** ${faq.a}`).join('\n\n')}
`;
}

function gscPlan() {
  return `# Search Console action plan

Canonical page: ${ORIGIN}/search-console-action-plan

Free public tool. Upload your own Google Search Console Performance export (Queries and Pages CSV, or the ZIP) or paste CSV. Processing stays in the visitor's browser. The file is not uploaded or stored. This public tool never connects to the site owner's Search Console account.

## What the plan includes
- Queries ranking 4-20 with high impressions
- Pages with low click-through rate for their position
- Question-style queries to answer for AI search
- Suggested content
- Downloadable Markdown and CSV
- A clearly labeled SAMPLE DATASET

Ask about optional monthly done-for-you work through the contact form. Related monthly package: ${ORIGIN}/ai-visibility-retainer. You will not be charged on this page.
`;
}

function localCreatorBooking() {
  return `# Local creator booking

Canonical page: ${ORIGIN}/local-creator-booking

Free public tool. A restaurant or local trade can add Instagram, TikTok, or YouTube creators, or upload a CSV. The page scores fit from city, niche, and engagement numbers the visitor types, then writes a collaboration draft to copy. Processing and the collaboration dashboard stay in the visitor's browser.

The tool does not scrape Instagram, TikTok, or YouTube, does not use a paid API, and does not send messages, posts, or bookings. It does not claim a creator network. A labeled SAMPLE DATASET uses fictional creators.

Every draft reminds the creator to disclose a sponsored or gifted collaboration.

City guides (search advice only, no real creator roster):
- ${ORIGIN}/local-creator-booking/huntsville
- ${ORIGIN}/local-creator-booking/birmingham
- ${ORIGIN}/local-creator-booking/mobile

Optional managed local creator collaborations: $399/mo. We confirm the price with you before anything is billed. You will not be charged on this page. Inquiry uses the existing contact form. Existing prices on this site are unchanged.
`;
}

function gbpManager() {
  return `# Google Business Profile manager

Canonical page: ${ORIGIN}/google-business-profile-manager

Free public tool. Type a business name, trade, city, towns, services, phone, and an optional offer. The page drafts a month of weekly Google Business Profile posts, draft replies to customer reviews you paste in, and a monthly report. Processing and saved drafts stay in the visitor's browser. No signup.

The tool uses only facts the visitor types. The monthly report uses ranking rows and directory listing rows the visitor enters. It does not invent rankings, citations, or results. It does not connect to a Google account, post, publish review replies, or send email or texts.

A labeled SAMPLE DEMO uses a made-up shop. Sample ranks are made up and labeled.

Optional managed Google Business Profile starter: $99/mo. The business owner approves each item. We confirm the price with you before anything is billed. You will not be charged on this page. Inquiry uses the existing contact form. Existing Google profile setup ($99 one time) and Profile Care ($99/mo or $179/mo) prices are unchanged.
`;
}

function localAdCampaign() {
  return `# Local ad campaign builder

Canonical page: ${ORIGIN}/local-ad-campaign-builder

Free public tool. Type a business name, city, service, optional offer, and optional audience. The page builds Google search ads that stay inside headline, description, and path character limits, Facebook and Instagram ads, suggested keywords and negative keywords, and a simple A/B testing plan. Copy or download the draft. Templates run in the browser. No signup.

The builder uses only claims and offers the visitor types. It does not invent testimonials, discounts, or guarantees. It does not publish ads, post, send email or texts, or connect to an ad account.

A labeled SAMPLE DATASET uses a made-up shop so visitors can see the format with no signup.

Optional managed monthly ads: $500/mo. We confirm the price with you before anything is billed. You will not be charged on this page. Ask on ${ORIGIN}/about. Existing prices on this site are unchanged. Ad spend paid to Google or Meta is separate.
`;
}

function aiTools() {
  const sections = AI_TOOL_CATEGORIES.map((category) => {
    const items = listingsForCategory(category.id)
      .map((listing) => `- [${listing.name}](${abs(listing.href)}): ${listing.description} Pricing: ${listing.pricing}.`)
      .join('\n');
    return `## ${category.name}\n${items}`;
  }).join('\n\n');
  return `# ${AI_TOOLS_H1}

Canonical page: ${ORIGIN}${AI_TOOLS_PATH}

Public directory of tools for local service businesses. Free to browse. Submit a tool for review; submissions are never auto-published.

Featured listing ${AI_TOOLS_FEATURED_PRICE_LABEL} and sponsor slot ${AI_TOOLS_SPONSOR_PRICE_LABEL} are confirmed with you before anything is billed. You will not be charged on this page.

Related: ${ORIGIN}/ai-search-visibility, ${ORIGIN}/who-does-ai-cite, ${ORIGIN}/ai-search-for-saas.

${sections}

${AI_TOOL_LISTINGS.length} seeded listings.
`;
}

function tools() {
  return `# Free tools

Canonical page: ${ORIGIN}/free-tools

${FPG_FREE_TOOLS.map((t) => `- [${t.label}](${abs(t.href)}): ${t.detail}`).join('\n')}

Postcard cost formula: $127 setup (first order only) + cards x $3.54 (4x6) or $4.95 (6x9), postage included. USPS EDDM Retail postage reference: $0.260 per piece.
Break-even formula: jobs = ceil(mailing cost / (job value x gross margin)). No response rate is assumed.
`;
}

export const FPG_MARKDOWN_PAGES: Record<string, () => string | null> = {
  home,
  pricing,
  compare: compareHub,
  trades: industries,
  'free-tools': tools,
  'ai-search-for-saas': saas,
  'ai-visibility-retainer': retainer,
  'search-console-action-plan': gscPlan,
  'local-ad-campaign-builder': localAdCampaign,
  'local-creator-booking': localCreatorBooking,
  'google-business-profile-manager': gbpManager,
  'ai-tools-for-local-businesses': aiTools,
  ...Object.fromEntries(FPG_COMPETITORS.map((c) => [c.slug, () => vs(c.slug)])),
};

export function fpgMarkdown(name: string) {
  const build = FPG_MARKDOWN_PAGES[name];
  return build ? build() : null;
}
