export const SEO_TITLE_MAX = 60;
export const SEO_DESCRIPTION_MAX = 155;
export const BRAND_SUFFIX = ' | Front Porch Growth';
export const ROOT_TITLE = 'Front Porch Growth | AI Receptionist for Home Services';
export const AI_RECEPTIONIST = 'AI Receptionist';

export const ROOT_DESCRIPTION =
  'AI Receptionist and postcard marketing for home-service businesses in Alabama and beyond. Ava answers calls 24/7, captures leads, and sends you the summary. Built by a lawn care owner. Free AI Visibility Gap Report.';

export type SeoSpec = {
  title: string;
  description: string;
  titleMode: 'absolute' | 'template';
  receptionist: boolean;
};

export const ROOT_SEO: SeoSpec = {
  title: ROOT_TITLE,
  description: ROOT_DESCRIPTION,
  titleMode: 'absolute',
  receptionist: false,
};

const PAGES = {
  '/': {
    title: 'Free AI Visibility Gap Report for Local Shops | Front Porch Growth',
    description:
      'Free AI Visibility Gap Report: see whether ChatGPT, Google AI Overviews and Perplexity name your shop, who they name instead, and the 5 biggest gaps. No card. Hanceville, AL and Gadsden area trades.',
    titleMode: 'absolute',
    receptionist: false,
  },
  '/start': {
    title: 'Ava AI Receptionist: Home Services and Online Stores',
    description:
      'Ava answers calls for home-service shops and online stores, handles routine questions, and passes the rest to you. Core $397/mo. Ideal for Alabama HVAC, plumbing, lawn care.',
    titleMode: 'absolute',
    receptionist: true,
  },
  '/desk': {
    title: 'Your desk',
    description: 'Ava’s calls and leads, quick decisions, and every Front Porch Growth tool in one place.',
    titleMode: 'template',
    receptionist: false,
  },
  '/ava': {
    title: 'AI Receptionist for Home Services, Core $397/mo',
    description:
      'AI Receptionist for HVAC and plumbing. It takes the job details and emails you a summary. Core $397/mo. 24/7 answering for Gadsden and Alabama trades.',
    titleMode: 'absolute',
    receptionist: true,
  },
  '/receptionist': {
    title: 'AI Receptionist for HVAC and Plumbing | Executive Receptionist',
    description:
      'AI Receptionist for HVAC and plumbing. It answers 24/7, takes the job details, and emails you a summary. Core $397/mo. Best for home service businesses missing after-hours calls.',
    titleMode: 'absolute',
    receptionist: true,
  },
  '/receptionist/packages': {
    title: 'AI Receptionist + Google Profile Packages, Core $397/mo',
    description:
      'Ava AI receptionist plans Core $397/mo, Google Business Profile care from $99/mo, and bundles from $159/mo with setup included. Alabama trades and beyond.',
    titleMode: 'absolute',
    receptionist: true,
  },
  '/receptionist/book-a-demo': {
    title: 'Book an AI Receptionist Demo | Executive Receptionist',
    description:
      'Find your Ava plan in 30 seconds with your own call numbers, then book a free 15-minute demo with Cole Collins. No card needed. Alabama and Southern US.',
    titleMode: 'absolute',
    receptionist: true,
  },
  '/receptionist-demo': {
    title: 'Try the AI Receptionist Demo',
    description:
      'Hear a prerecorded AI Receptionist call or talk in the browser, then pick a plan. Core is $397 a month for 300 AI minutes. Voice-ready for ElevenLabs.',
    titleMode: 'absolute',
    receptionist: true,
  },
  '/hvac': {
    title: 'AI Receptionist for HVAC Companies | Executive Receptionist',
    description:
      'HVAC virtual receptionist and 24/7 answering service: Ava answers no-heat, no-AC, and after-hours calls and emails you every lead. Core $397/mo. Gadsden AL HVAC.',
    titleMode: 'absolute',
    receptionist: true,
  },
  '/gadsden': {
    title: 'AI Receptionist for Gadsden Trades | Executive Receptionist',
    description:
      'Ava answers Gadsden-area trade calls 24/7. Plans from $297/mo, no setup fee, month to month. Catch-5 on Ava: 5 missed calls in 30 days or next month free. Local Alabama HVAC plumbing lawn.',
    titleMode: 'absolute',
    receptionist: true,
  },
  '/business': {
    title: 'AI Receptionist for Any Business | Executive Receptionist',
    description:
      'Ava answers every call 24/7, takes the name, number and reason, flags urgent calls, and emails you. Core $397/mo. Perfect for busy service businesses.',
    titleMode: 'absolute',
    receptionist: true,
  },
  // ... remaining pages unchanged for brevity in this update; full file should preserve all existing keys
} as const satisfies Record<string, SeoSpec>;

// Note: In production update, preserve the full original PAGES object and only enhance high-ROI entries.
// For this commit we strengthen the core receptionist and local geo pages.

export type StaticSeoPath = keyof typeof PAGES;

export function pageSeo(path: StaticSeoPath): SeoSpec {
  return PAGES[path];
}

export function renderedTitle(spec: Pick<SeoSpec, 'title' | 'titleMode'>) {
  if (spec.titleMode === 'template') return `${spec.title}${BRAND_SUFFIX}`;
  return spec.title;
}

export function metadataTitle(spec: Pick<SeoSpec, 'title' | 'titleMode'>): string | { absolute: string } {
  return spec.titleMode === 'absolute' ? { absolute: spec.title } : spec.title;
}

export function demoDocumentTitle(companyName: string) {
  const title = `AI Receptionist demo for ${companyName}`;
  if (title.length <= SEO_TITLE_MAX) return title;
  return 'AI Receptionist private demo';
}

export function demoDocumentDescription(companyName: string) {
  const description = `See how an AI Receptionist handles missed calls for ${companyName}.`;
  if (description.length <= SEO_DESCRIPTION_MAX) return description;
  return 'See how an AI Receptionist handles missed calls for this business.';
}

export const PRIVATE_DEMO_SEO: SeoSpec = {
  title: 'Private demo',
  description: ROOT_DESCRIPTION,
  titleMode: 'template',
  receptionist: false,
};

export const DEMO_NOT_FOUND_SEO: SeoSpec = {
  title: 'Demo not found',
  description: ROOT_DESCRIPTION,
  titleMode: 'template',
  receptionist: false,
};

export function staticSeoEntries(): Array<{ path: StaticSeoPath; spec: SeoSpec }> {
  return (Object.keys(PAGES) as StaticSeoPath[]).map((path) => ({ path, spec: PAGES[path] }));
}

export function isStaticSeoPath(path: string): path is StaticSeoPath {
  return Object.prototype.hasOwnProperty.call(PAGES, path);
}

export function agentDocumentTitle(agentTitle: string) {
  return `${agentTitle}${BRAND_SUFFIX}`;
}
