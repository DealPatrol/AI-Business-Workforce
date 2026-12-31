import { FPG_COMPARE_CHECKED_LABEL, FPG_COMPETITORS } from '@/lib/fpg/competitors';
import { FPG_FREE_TOOLS } from '@/lib/fpg/site';
import { FPG_AEO_PAGES } from '@/lib/fpg/aeo-pages';

const ORIGIN = 'https://frontporchgrowth.com';

/** Extra Front Porch Growth section for llms.txt on frontporchgrowth.com: hubs, vs pages, tools, markdown copies. */
export function fpgLlmsSection() {
  const tools = FPG_FREE_TOOLS.map((t) => `- [${t.label}](${ORIGIN}${t.href}): ${t.detail}`).join('\n');
  const vs = FPG_COMPETITORS.map((c) => `- [${c.h1}](${ORIGIN}/compare/${c.slug}) · markdown: ${ORIGIN}/fpg-md/${c.slug}.md`).join('\n');
  const aeo = FPG_AEO_PAGES.map((p) => `- [${p.h1}](${ORIGIN}/ai-search-visibility/${p.slug}): ${p.description}`).join('\n');
  return `## Front Porch Growth pages
- Pricing (all services): ${ORIGIN}/pricing · markdown: ${ORIGIN}/fpg-md/pricing.md
- Industries hub: ${ORIGIN}/trades · markdown: ${ORIGIN}/fpg-md/trades.md
- Compare hub: ${ORIGIN}/compare · markdown: ${ORIGIN}/fpg-md/compare.md (competitor prices checked ${FPG_COMPARE_CHECKED_LABEL})
- Free tools hub: ${ORIGIN}/free-tools · markdown: ${ORIGIN}/fpg-md/free-tools.md
- Home page copy: ${ORIGIN}/fpg-md/home.md

### Free tools
${tools}

### AI search visibility (AEO) guides
- Hub with plans and guarantee: ${ORIGIN}/ai-search-visibility
${aeo}

### AI search visibility for software and SaaS
- [AI Search Visibility for Software & SaaS](${ORIGIN}/ai-search-for-saas): contact us before paying. $1,000 one-time AI Visibility Report, or $2,000/mo AI Search Engineering (SEO and AEO fixes ship as GitHub pull requests: schema, llms.txt, comparison and alternatives pages, FAQ content, internal links, metadata, sitemap). Free sample report checks on-site signals and does not query ChatGPT. Markdown: ${ORIGIN}/fpg-md/ai-search-for-saas.md

### Search Console action plan
- [Search Console action plan](${ORIGIN}/search-console-action-plan): free. Upload or paste your own Queries and Pages CSV, or the ZIP export. Processing stays in the browser and never connects to the site owner's Search Console. Output: queries ranking 4-20 with high impressions, pages with low CTR for their position, question-style queries for AI search, and suggested content. Download Markdown or CSV. Sample dataset is labeled. Optional monthly done-for-you is available by asking through the contact form. Link: ${ORIGIN}/ai-visibility-retainer. Markdown: ${ORIGIN}/fpg-md/search-console-action-plan.md

### Local ad campaign builder
- [Local ad campaign builder](${ORIGIN}/local-ad-campaign-builder): free. Type business name, city, service, offer, and audience. Copy Google search ads within character limits, Facebook and Instagram ads, keywords, negative keywords, and an A/B plan. Uses only facts you type. Sample demo is labeled. Does not publish ads or connect to ad accounts. Managed monthly ads $500/mo. Contact us before paying. Ask on ${ORIGIN}/about. Markdown: ${ORIGIN}/fpg-md/local-ad-campaign-builder.md

### Local creator booking
- [Local creator booking](${ORIGIN}/local-creator-booking): free. Add or upload a CSV of local Instagram, TikTok, or YouTube creators, score fit from city, niche, and engagement, and copy collaboration drafts that remind creators to disclose sponsored posts. Browser storage only. Does not scrape those platforms, send messages, or book anyone. Sample dataset is fictional and labeled. Managed collaborations $399/mo. Contact us before paying. Inquiry uses the existing contact form. Markdown: ${ORIGIN}/fpg-md/local-creator-booking.md

### Google Business Profile manager
- [Google Business Profile manager](${ORIGIN}/google-business-profile-manager): free. Type business details with no signup. Get a month of weekly Google post drafts, draft replies to reviews you paste in, and a monthly report that uses only ranking and directory rows you enter. Edit, approve, copy, download, or print. Browser storage only. Does not connect to Google, post, publish replies, or send email or texts. Sample demo is labeled and uses a made-up shop. Managed starter $99/mo. You approve each item. Contact us before paying. Inquiry uses the existing contact form. Existing Profile Care prices are unchanged. Markdown: ${ORIGIN}/fpg-md/google-business-profile-manager.md
- City guides: [Huntsville](${ORIGIN}/local-creator-booking/huntsville), [Birmingham](${ORIGIN}/local-creator-booking/birmingham), [Mobile](${ORIGIN}/local-creator-booking/mobile). Search advice only; no real creator roster.

### AI visibility retainer
- [AI Visibility Retainer](${ORIGIN}/ai-visibility-retainer): contact us before paying. $2,000/mo fixed monthly package with a 3-month minimum to be confirmed before any invoice. Each month: 50 questions on ChatGPT and Google AI answers, a report on who gets cited, citation and directory fixes, and a monthly progress comparison. Ask about the month-one guarantee; terms are subject to agreement. Reddit mentions tier: research and drafted replies; nothing is posted without approval. Markdown: ${ORIGIN}/fpg-md/ai-visibility-retainer.md

### AI tools for local service businesses
- [AI tools for local service businesses](${ORIGIN}/ai-tools-for-local-businesses): public directory grouped by receptionist, reviews, booking, invoicing, social, AI search, and CRM. Free to browse. Submit a tool for review; submissions are never auto-published. Featured listing $4.99 and sponsor slot $10/week require contacting us before paying. Markdown: ${ORIGIN}/fpg-md/ai-tools-for-local-businesses.md

### Comparisons
${vs}
- AI receptionist comparisons are on Executive Receptionist, not this site.
`;
}
