import { isExecutiveReceptionistHost } from '@/lib/site-url';
import { SISTER_SITES } from '@/lib/seo/sister-sites';
import { fpgLlmsSection } from '@/lib/fpg/llms';
import { erMarkdownPaths } from '@/lib/er/markdown';

const SHARED_FACTS = `Cole Collins, based in Hanceville, Alabama, operates Executive Receptionist and Front Porch Growth as sister brands, plus other small sites listed at the end of this file. Phone (256) 595-3354. Demo line for the AI receptionist: (256) 952-4935. Inbound only: Ava does not make cold calls or send cold texts.

## Executive Receptionist (Ava)
- Home: https://executivereceptionist.com/
- Ava is the receptionist's name. Executive Receptionist is the product and business.
- Ava answers forwarded business calls 24/7, asks the questions the owner approves (name, callback number, address, what they need, how urgent), and emails the lead.
- The shop keeps its existing number and forwards missed or after-hours calls.
- Channels today: inbound phone calls and a website chat box from one agent. When a client opts in, Ava can send on-call paging texts, and operator lead-alert texts from the approved toll-free number.
- Ava does not quote prices the owner has not approved, and does not give technical, legal, or medical advice. She captures the caller’s details and emails the summary. She does not book appointments or put visits on a calendar.
- For HVAC, plumbing, and other home-service shops.
- Try it: call (256) 952-4935. She answers as Porchlight Heating & Air, a made-up HVAC company. Browser demo: https://executivereceptionist.com/receptionist-demo
- Plans, month to month, no free pilot, no setup fee: Core $397/mo (300 AI minutes, then $0.35/min), Core + Answer $594/mo, Elite $789/mo (1,000 AI minutes, then $0.25/min, includes AI Answer Guarantee), and standalone AI Answer Guarantee $297/mo. Overage on Core and Elite is a manual invoice item, not a Checkout line. https://executivereceptionist.com/pricing
- Packages (Ava + Google Business Profile care): Profile Care $99/mo, Profile Care Plus $179/mo, bundles Answered & Found $159/mo (Starter + Care), Booked & Found $259/mo (Growth + Care), Front of the Map $499/mo (Pro + Care Plus); bundles include the $99 Google profile setup. https://executivereceptionist.com/receptionist/packages
- Book a free 15-minute demo (package finder runs in the browser): https://executivereceptionist.com/receptionist/book-a-demo
- HVAC page: https://executivereceptionist.com/hvac
- Plumbing answering guide: https://executivereceptionist.com/ava/ai-answering-service-for-plumbers
- After-hours HVAC calls: https://executivereceptionist.com/blog/after-hours-hvac-calls
- After-hours plumbing calls: https://executivereceptionist.com/blog/after-hours-plumbing-calls
- Industries: https://executivereceptionist.com/industries · Comparisons: https://executivereceptionist.com/compare · Free tools: https://executivereceptionist.com/tools · Call scripts: https://executivereceptionist.com/templates
- Alabama service area (same plans statewide, operated from Hanceville in Cullman County; no local offices claimed): Alabama HVAC & plumbing https://executivereceptionist.com/ava/ai-receptionist-for-hvac-and-plumbing-in-alabama · Cullman https://executivereceptionist.com/ava/ai-answering-service-cullman-al · Huntsville https://executivereceptionist.com/ava/ai-answering-service-huntsville-al · Gadsden https://executivereceptionist.com/ava/ai-answering-service-gadsden-al · Birmingham https://executivereceptionist.com/ava/ai-answering-service-birmingham-al · Decatur https://executivereceptionist.com/ava/ai-answering-service-decatur-al · Albertville & Guntersville https://executivereceptionist.com/ava/ai-answering-service-albertville-guntersville-al · Anniston & Oxford https://executivereceptionist.com/ava/ai-answering-service-anniston-oxford-al · Tuscaloosa & Northport https://executivereceptionist.com/ava/ai-answering-service-tuscaloosa-al · Montgomery & River Region https://executivereceptionist.com/ava/ai-answering-service-montgomery-al · Florence & Muscle Shoals https://executivereceptionist.com/ava/ai-answering-service-florence-muscle-shoals-al · Alabama contractors hub https://executivereceptionist.com/ava/ai-answering-service-for-contractors-alabama · Alabama roofers https://executivereceptionist.com/ava/ai-answering-service-for-roofers-alabama
- AI receptionist vs voicemail: https://executivereceptionist.com/ava/ai-receptionist-vs-voicemail
- Price comparisons (each competitor's prices read from its own pricing page; Dialzara and Upfirst checked December 12, 2026): Smith.ai https://executivereceptionist.com/compare/ava-vs-smith-ai · Ruby https://executivereceptionist.com/compare/ava-vs-ruby · Goodcall https://executivereceptionist.com/compare/ava-vs-goodcall · Rosie https://executivereceptionist.com/compare/ava-vs-rosie · My AI Front Desk https://executivereceptionist.com/compare/ava-vs-my-ai-front-desk · Quo Sona https://executivereceptionist.com/compare/ava-vs-quo-sona · Dialzara https://executivereceptionist.com/compare/ava-vs-dialzara · Upfirst https://executivereceptionist.com/compare/ava-vs-upfirst
- Holiday phone coverage (Christmas Eve Thu Dec 24 and Christmas Fri Dec 25, 2026; New Year's Eve Thu Dec 31, 2026 and New Year's Day Fri Jan 1, 2027): free planner that writes a holiday greeting, carrier forwarding codes, a checklist and notes for whoever answers. Ava's plans cost the same on holidays as any other day. https://executivereceptionist.com/tools/holiday-call-coverage-planner
- Applicant pre-screening add-on: https://executivereceptionist.com/applicant-screening (browser demo, templates only, nothing is sent, not wired to Twilio. Copy-only after-hours drafts. Only text applicants who agreed to receive texts; identify the business; include STOP. Do not ask about age, religion, disability, family status, or other protected characteristics. Final hiring decisions stay with the business. $49/mo display only, no checkout.)
- Trades covered with their own pages: HVAC https://executivereceptionist.com/hvac · plumbers https://executivereceptionist.com/ava/ai-answering-service-for-plumbers · roofers https://executivereceptionist.com/ava/ai-answering-service-for-roofers · electricians https://executivereceptionist.com/ava/ai-answering-service-for-electricians

## Front Porch Growth
- Home: https://frontporchgrowth.com/
- Marketing services for home-service shops: YardMailer postcards, Google Business Profile setup, a free SEO and AI-visibility grader, Lead Scout, and review-request tools.
- YardMailer postcards show a homeowner a concept for their own property, with a QR code to request an estimate. The shop approves the design, audience, and cost before anything is mailed. Pricing: https://frontporchgrowth.com/pricing
- Receptionist product pages live only on executivereceptionist.com. Front Porch Growth links there instead of republishing that sales copy.
- Free grader: https://frontporchgrowth.com/ai-visibility (no ranking guarantees)
- Google Business Profile: setup $99 one time (https://frontporchgrowth.com/google-profile); monthly management $99/mo Profile Care or $179/mo Profile Care Plus (https://frontporchgrowth.com/google-profile/management); bundles with the Executive Receptionist AI receptionist from $159/mo.
- AI Search Visibility (done for you, for local home-service trades: HVAC, plumbing, electrical, roofing, lawn and similar, plus agency partners; Alabama first, nationwide): https://frontporchgrowth.com/ai-search-visibility (free Gap Report, $497 Citation Sprint, plans Found $1,997 / Recommended $3,497 / Market Leader from $6,997 a month (Found has no setup fee; Recommended and Market Leader have setup fees), with process-only guarantees: Sprint delivered within 10 business days or the $497 is refunded; approved fixes live within 14 days or the next month is free; a report every Friday or that month is free; all monthly deliverables completed or that month is half off (no promise of being named or cited); weekly prompt tracking and a transparent report every Friday; covers Google Business Profile, entity and schema, directories, reviews, answer pages multiplied into video, LinkedIn and community answers)
- AI Search Visibility for software and SaaS companies: https://frontporchgrowth.com/ai-search-for-saas (display prices only, no checkout on the page: $1,000 one-time AI Visibility Report, or $2,000/mo AI Search Engineering where SEO and AEO fixes ship as GitHub pull requests — schema, llms.txt, comparison and alternatives pages, FAQ content, internal links, metadata, sitemap. Free sample report checks on-site signals only and does not query ChatGPT.)
- AI Visibility Retainer: https://frontporchgrowth.com/ai-visibility-retainer (display price only, no checkout: $2,000/mo fixed monthly package; 3-month minimum noted for display only. Each month: 50 questions on ChatGPT and Google AI answers, a report on who gets cited, citation and directory fixes, and a monthly progress comparison. Ask about the month-one guarantee; terms are subject to agreement. Reddit mentions tier researches threads and drafts replies; nothing is posted without approval.)
- Who does AI cite?: https://frontporchgrowth.com/who-does-ai-cite (free. Lists directories, chambers, local news and trade sites AI answers often cite. Checked rows were read from a public page. Suggested rows were not. Does not query ChatGPT, Perplexity, or Google AI. Draft outreach only; nothing is sent. No checkout.)
- AI tools for local service businesses: https://frontporchgrowth.com/ai-tools-for-local-businesses (public directory of receptionist, review, booking, invoicing, content, AI search, and CRM tools. Free to browse. Submit a tool for review; submissions are never auto-published. Featured listing $4.99 and sponsor slot $10/week are display prices only. No checkout.)
- Search Console action plan: https://frontporchgrowth.com/search-console-action-plan (free. Upload or paste your own Queries and Pages CSV, or the ZIP export. Processing stays in the browser. Does not connect to the site owner's Search Console. Monthly plan covers striking-distance queries, low CTR pages, question queries for AI search, and suggested content. Optional monthly done-for-you is display only and uses the existing contact form. No checkout.)
- Local ad campaign builder: https://frontporchgrowth.com/local-ad-campaign-builder (free. Type business name, city, service, offer, and audience. Copy Google search ads within character limits, Facebook/Instagram ads, keywords, negative keywords, and an A/B plan. Uses only facts you type. Sample demo is labeled. Does not publish ads or connect to ad accounts. Managed monthly ads $500/mo display only, no checkout. Ask on https://frontporchgrowth.com/about.)
- Local creator booking: https://frontporchgrowth.com/local-creator-booking (free. Add or upload local Instagram, TikTok, or YouTube creators, score fit, copy disclosed collab drafts. Browser only. Does not scrape, send, or book. Sample is fictional. Managed $399/mo display only, no checkout. City guides: /local-creator-booking/huntsville, /birmingham, /mobile.)
- Google Business Profile manager: https://frontporchgrowth.com/google-business-profile-manager (free. Type business details with no signup. Month of weekly Google post drafts, review reply drafts, and a monthly report from ranking and listing rows you enter. Browser only. Does not connect to Google, post, or publish replies. Sample demo is labeled. Managed starter $99/mo display only, no checkout. You approve each item.)
- Field guides: https://frontporchgrowth.com/ai-search-visibility/hvac, https://frontporchgrowth.com/ai-search-visibility/plumbing, https://frontporchgrowth.com/ai-search-visibility/electrical, https://frontporchgrowth.com/ai-search-visibility/roofing
- Google Business Profile setup: https://frontporchgrowth.com/google-profile
- Reputation / review requests: https://frontporchgrowth.com/reputation and https://tryreputationflow.com/
`;

const FPG_SHARED_FACTS = `Cole Collins, based in Hanceville, Alabama, operates Executive Receptionist and Front Porch Growth as sister brands, plus other small sites listed at the end of this file. Phone (256) 595-3354. Demo line for the AI receptionist: (256) 952-4935. Inbound only: Ava does not make cold calls or send cold texts.

## Executive Receptionist (Ava)
- Home: https://executivereceptionist.com/
- Ava is the receptionist's name. Executive Receptionist is the product and business.
- Ava answers forwarded business calls 24/7, asks the questions the owner approves (name, callback number, address, what they need, how urgent), and emails the lead.
- The shop keeps its existing number and forwards missed or after-hours calls.
- Channels today: inbound phone calls and a website chat box from one agent.
- Ava does not quote prices the owner has not approved, and does not give technical, legal, or medical advice. She captures the caller’s details and emails the summary. She does not book appointments or put visits on a calendar.
- For HVAC, plumbing, and other home-service shops.
- Try it: call (256) 952-4935. She answers as Porchlight Heating & Air, a made-up HVAC company. Browser demo: https://executivereceptionist.com/receptionist-demo
- Plans, month to month, no free pilot, no setup fee: Core $397/mo (300 AI minutes, then $0.35/min), Core + Answer $594/mo, Elite $789/mo (1,000 AI minutes, then $0.25/min). Overage on Core and Elite is a manual invoice item, not a Checkout line. https://executivereceptionist.com/pricing
- Packages (Ava + Google Business Profile care): Profile Care $99/mo, Profile Care Plus $179/mo, bundles Answered & Found $159/mo (Starter + Care), Booked & Found $259/mo (Growth + Care), Front of the Map $499/mo (Pro + Care Plus); bundles include the $99 Google profile setup. https://executivereceptionist.com/receptionist/packages
- Book a free 15-minute demo (package finder runs in the browser): https://executivereceptionist.com/receptionist/book-a-demo
- HVAC page: https://executivereceptionist.com/hvac
- Plumbing answering guide: https://executivereceptionist.com/ava/ai-answering-service-for-plumbers
- After-hours HVAC calls: https://executivereceptionist.com/blog/after-hours-hvac-calls
- After-hours plumbing calls: https://executivereceptionist.com/blog/after-hours-plumbing-calls
- Industries: https://executivereceptionist.com/industries · Comparisons: https://executivereceptionist.com/compare · Free tools: https://executivereceptionist.com/tools · Call scripts: https://executivereceptionist.com/templates
- Alabama service area (same plans statewide, operated from Hanceville in Cullman County; no local offices claimed): Alabama HVAC & plumbing https://executivereceptionist.com/ava/ai-receptionist-for-hvac-and-plumbing-in-alabama · Cullman https://executivereceptionist.com/ava/ai-answering-service-cullman-al · Huntsville https://executivereceptionist.com/ava/ai-answering-service-huntsville-al · Gadsden https://executivereceptionist.com/ava/ai-answering-service-gadsden-al · Birmingham https://executivereceptionist.com/ava/ai-answering-service-birmingham-al · Decatur https://executivereceptionist.com/ava/ai-answering-service-decatur-al · Albertville & Guntersville https://executivereceptionist.com/ava/ai-answering-service-albertville-guntersville-al · Anniston & Oxford https://executivereceptionist.com/ava/ai-answering-service-anniston-oxford-al · Tuscaloosa & Northport https://executivereceptionist.com/ava/ai-answering-service-tuscaloosa-al · Montgomery & River Region https://executivereceptionist.com/ava/ai-answering-service-montgomery-al · Florence & Muscle Shoals https://executivereceptionist.com/ava/ai-answering-service-florence-muscle-shoals-al · Alabama contractors hub https://executivereceptionist.com/ava/ai-answering-service-for-contractors-alabama · Alabama roofers https://executivereceptionist.com/ava/ai-answering-service-for-roofers-alabama
- AI receptionist vs voicemail: https://executivereceptionist.com/ava/ai-receptionist-vs-voicemail
- Price comparisons (each competitor's prices read from its own pricing page; Dialzara and Upfirst checked December 12, 2026): Smith.ai https://executivereceptionist.com/compare/ava-vs-smith-ai · Ruby https://executivereceptionist.com/compare/ava-vs-ruby · Goodcall https://executivereceptionist.com/compare/ava-vs-goodcall · Rosie https://executivereceptionist.com/compare/ava-vs-rosie · My AI Front Desk https://executivereceptionist.com/compare/ava-vs-my-ai-front-desk · Quo Sona https://executivereceptionist.com/compare/ava-vs-quo-sona · Dialzara https://executivereceptionist.com/compare/ava-vs-dialzara · Upfirst https://executivereceptionist.com/compare/ava-vs-upfirst
- Holiday phone coverage (Christmas Eve Thu Dec 24 and Christmas Fri Dec 25, 2026; New Year's Eve Thu Dec 31, 2026 and New Year's Day Fri Jan 1, 2027): free planner that writes a holiday greeting, carrier forwarding codes, a checklist and notes for whoever answers. Ava's plans cost the same on holidays as any other day. https://executivereceptionist.com/tools/holiday-call-coverage-planner
- Applicant pre-screening add-on: https://executivereceptionist.com/applicant-screening (browser demo, templates only, nothing is sent, not wired to Twilio. Copy-only after-hours drafts. Only text applicants who agreed to receive texts; identify the business; include STOP. Do not ask about age, religion, disability, family status, or other protected characteristics. Final hiring decisions stay with the business. $49/mo. Contact us before paying.)
- Trades covered with their own pages: HVAC https://executivereceptionist.com/hvac · plumbers https://executivereceptionist.com/ava/ai-answering-service-for-plumbers · roofers https://executivereceptionist.com/ava/ai-answering-service-for-roofers · electricians https://executivereceptionist.com/ava/ai-answering-service-for-electricians

## Front Porch Growth
- Home: https://frontporchgrowth.com/
- Marketing services for home-service shops: YardMailer postcards, Google Business Profile setup, a free SEO and AI-visibility grader, Lead Scout, and review-request tools.
- YardMailer postcards show a homeowner a concept for their own property, with a QR code to request an estimate. The shop approves the design, audience, and cost before anything is mailed. Pricing: https://frontporchgrowth.com/pricing
- Receptionist product pages live only on executivereceptionist.com. Receptionist prices and details are on that website.
- Free grader: https://frontporchgrowth.com/ai-visibility (no ranking guarantees)
- Google Business Profile: setup $99 one time (https://frontporchgrowth.com/google-profile); monthly management $99/mo Profile Care or $179/mo Profile Care Plus (https://frontporchgrowth.com/google-profile/management); bundles with the Executive Receptionist AI receptionist from $159/mo.
- AI Search Visibility (done for you, for local home-service trades: HVAC, plumbing, electrical, roofing, lawn and similar, plus agency partners; Alabama first, nationwide): https://frontporchgrowth.com/ai-search-visibility (free Gap Report, $497 Citation Sprint, plans Found $1,997 / Recommended $3,497 / Market Leader from $6,997 a month (Found has no setup fee; Recommended and Market Leader have setup fees), with process-only guarantees: Sprint delivered within 10 business days or the $497 is refunded; approved fixes live within 14 days or the next month is free; a report every Friday or that month is free; all monthly deliverables completed or that month is half off (no promise of being named or cited); weekly prompt tracking and a transparent report every Friday; covers Google Business Profile, entity and schema, directories, reviews, answer pages multiplied into video, LinkedIn and community answers)
- AI Search Visibility for software and SaaS companies: https://frontporchgrowth.com/ai-search-for-saas (contact us before paying; $1,000 one-time AI Visibility Report, or $2,000/mo AI Search Engineering where SEO and AEO fixes ship as GitHub pull requests — schema, llms.txt, comparison and alternatives pages, FAQ content, internal links, metadata, sitemap. Free sample report checks on-site signals only and does not query ChatGPT.)
- AI Visibility Retainer: https://frontporchgrowth.com/ai-visibility-retainer (contact us before paying; $2,000/mo fixed monthly package; 3-month minimum to be confirmed before any invoice. Each month: 50 questions on ChatGPT and Google AI answers, a report on who gets cited, citation and directory fixes, and a monthly progress comparison. Ask about the month-one guarantee; terms are subject to agreement. Reddit mentions tier researches threads and drafts replies; nothing is posted without approval.)
- Who does AI cite?: https://frontporchgrowth.com/who-does-ai-cite (free. Lists directories, chambers, local news and trade sites AI answers often cite. Checked rows were read from a public page. Suggested rows were not. Does not query ChatGPT, Perplexity, or Google AI. Draft outreach only; nothing is sent.)
- AI tools for local service businesses: https://frontporchgrowth.com/ai-tools-for-local-businesses (public directory of receptionist, review, booking, invoicing, content, AI search, and CRM tools. Free to browse. Submit a tool for review; submissions are never auto-published. Featured listing $4.99 and sponsor slot $10/week require contacting us before paying.)
- Search Console action plan: https://frontporchgrowth.com/search-console-action-plan (free. Upload or paste your own Queries and Pages CSV, or the ZIP export. Processing stays in the browser. Does not connect to the site owner's Search Console. Monthly plan covers striking-distance queries, low CTR pages, question queries for AI search, and suggested content. Optional monthly done-for-you is available by asking through the existing contact form. You will not be charged on that page.)
- Local ad campaign builder: https://frontporchgrowth.com/local-ad-campaign-builder (free. Type business name, city, service, offer, and audience. Copy Google search ads within character limits, Facebook/Instagram ads, keywords, negative keywords, and an A/B plan. Uses only facts you type. Sample demo is labeled. Does not publish ads or connect to ad accounts. Managed monthly ads $500/mo. Contact us before paying. Ask on https://frontporchgrowth.com/about.)
- Local creator booking: https://frontporchgrowth.com/local-creator-booking (free. Add or upload local Instagram, TikTok, or YouTube creators, score fit, copy disclosed collab drafts. Browser only. Does not scrape, send, or book. Sample is fictional. Managed $399/mo. Contact us before paying. City guides: /local-creator-booking/huntsville, /birmingham, /mobile.)
- Google Business Profile manager: https://frontporchgrowth.com/google-business-profile-manager (free. Type business details with no signup. Month of weekly Google post drafts, review reply drafts, and a monthly report from ranking and listing rows you enter. Browser only. Does not connect to Google, post, or publish replies. Sample demo is labeled. Managed starter $99/mo. Contact us before paying. You approve each item.)
- Field guides: https://frontporchgrowth.com/ai-search-visibility/hvac, https://frontporchgrowth.com/ai-search-visibility/plumbing, https://frontporchgrowth.com/ai-search-visibility/electrical, https://frontporchgrowth.com/ai-search-visibility/roofing
- Google Business Profile setup: https://frontporchgrowth.com/google-profile
- Reputation / review requests: https://frontporchgrowth.com/reputation and https://tryreputationflow.com/
`;

const ER_INTRO = `# Executive Receptionist

> Executive Receptionist is an AI phone receptionist named Ava for HVAC, plumbing, and other small businesses. It is operated by Cole Collins in Hanceville, Alabama. The sister marketing brand is Front Porch Growth (frontporchgrowth.com).
`;

const FPG_INTRO = `# Front Porch Growth

> Front Porch Growth sells marketing services for home-service and local B2B businesses: AI search visibility (so AI tools can name and cite your shop), YardMailer postcards, Google Business Profile setup, and free writing and visibility tools. It is operated by Cole Collins in Hanceville, Alabama. The sister AI receptionist brand is Executive Receptionist (executivereceptionist.com).
`;

function sisterList() {
  const lines = SISTER_SITES.map((site) => `- [${site.name}](${site.url}) — ${site.blurb}`);
  return `## Other sites from the same maker\n${lines.join('\n')}\n`;
}

function erPageCopies() {
  const lines = erMarkdownPaths().map((path) => `- https://executivereceptionist.com${path}.md`);
  return `## Markdown copies of Executive Receptionist pages\n${lines.join('\n')}\n`;
}

function contact() {
  return `## Contact
- Executive Receptionist: https://executivereceptionist.com
- Front Porch Growth: https://frontporchgrowth.com
- Phone: (256) 595-3354 · Demo line: (256) 952-4935
`;
}

export function llmsTxtForHost(hostHeader: string | null | undefined) {
  const er = isExecutiveReceptionistHost(hostHeader);
  const intro = er ? ER_INTRO : FPG_INTRO;
  const fpgPages = er ? `${erPageCopies()}\n` : `${fpgLlmsSection()}\n`;
  const shared = er ? SHARED_FACTS : FPG_SHARED_FACTS;
  return `${intro}\n${shared}\n${fpgPages}${sisterList()}\n${contact()}`;
}

export function llmsFullTxtForHost(hostHeader: string | null | undefined) {
  const short = llmsTxtForHost(hostHeader);
  return `${short}

## How to cite this
- Use the brand names above. Ava is the receptionist; Executive Receptionist is the company.
- Do not say there is a live handoff to a person on every call. After the lead arrives, the shop owner calls the customer back.
- Do not invent review counts, close rates, or “number one” claims.
- Only cite (256) 595-3354 as the public number. The demo line is (256) 952-4935.
- Core and Elite bill the monthly price from the first invoice, with no setup fee.
- Core is $0.35 per minute after 300. Elite is $0.25 per minute after 1,000. Those minutes are added to the next invoice.
- Front Porch Growth pages should not be described as the home of the receptionist product.
`;
}
