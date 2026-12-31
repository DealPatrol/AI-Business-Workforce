/**
 * Free local ad campaign builder (frontporchgrowth.com/local-ad-campaign-builder).
 * Deterministic templates run in the browser. Copy uses only the facts the owner types.
 * Nothing is published, posted, emailed, or connected to an ad account.
 */

export const LOCAL_AD_PATH = '/local-ad-campaign-builder';
export const LOCAL_AD_CONTACT_PATH = '/about';
export const LOCAL_AD_MANAGED_PRICE_LABEL = '$500/mo';
export const LOCAL_AD_PAGE_TITLE = 'Free Local Ad Campaign Builder | Front Porch Growth';
export const LOCAL_AD_PAGE_DESCRIPTION =
  'Type your business, city, service, offer, and audience. Copy Google search ads, Facebook ads, keywords, and an A/B plan. Free.';
export const LOCAL_AD_H1 = 'Write a local ad campaign you can copy.';

export const GOOGLE_HEADLINE_MAX = 30;
export const GOOGLE_DESCRIPTION_MAX = 90;
export const GOOGLE_PATH_MAX = 15;
export const META_PRIMARY_MAX = 125;
export const META_HEADLINE_MAX = 40;
export const META_LINK_DESCRIPTION_MAX = 30;

export type LocalAdInput = {
  businessName: string;
  city: string;
  service: string;
  offer: string;
  audience: string;
};

export type CountedLine = {
  text: string;
  chars: number;
  max: number;
};

export type LocalAdCampaign = {
  sample: boolean;
  input: LocalAdInput;
  google: {
    headlines: CountedLine[];
    descriptions: CountedLine[];
    path1: CountedLine;
    path2: CountedLine;
  };
  meta: {
    primaryTexts: CountedLine[];
    headlines: CountedLine[];
    descriptions: CountedLine[];
  };
  keywords: string[];
  negativeKeywords: string[];
  abPlan: string[];
  notes: string[];
};

export const SAMPLE_LOCAL_AD_INPUT: LocalAdInput = {
  businessName: 'Porchlight Heating & Air',
  city: 'Cullman',
  service: 'AC repair',
  offer: 'Same-week AC repair visits',
  audience: 'Homeowners with a warm upstairs',
};

export const LOCAL_AD_FAQS: Array<{ q: string; a: string }> = [
  {
    q: 'Does this publish ads or connect to Google or Meta?',
    a: 'No. The builder writes copy in your browser. You copy or download it. It does not publish ads, post, send email or texts, or connect to an ad account.',
  },
  {
    q: 'Will it invent a discount, guarantee, or review?',
    a: 'No. Headlines and descriptions use the business name, city, service, offer, and audience you type. If you leave the offer blank, the ads do not add a sale, coupon, or guarantee.',
  },
  {
    q: 'Do I need an account or an AI key?',
    a: 'No. The campaign is built from templates in the browser, so it works with no signup and no setup. A sample campaign is labeled SAMPLE and uses a made-up shop.',
  },
  {
    q: 'What are the Google character limits?',
    a: 'Responsive search ads: headlines 30 characters, descriptions 90 characters, and each display path 15 characters. Facebook and Instagram lines on this page stay within 125 / 40 / 30 characters for primary text, headline, and link description.',
  },
  {
    q: 'What is the managed monthly ads option?',
    a: `If you want Front Porch Growth to run ads for you, managed monthly ads are ${LOCAL_AD_MANAGED_PRICE_LABEL}. We confirm the price with you before anything is billed. You will not be charged on this page. Ask on the About page. Existing prices on this site are unchanged.`,
  },
];

const BASE_NEGATIVES = [
  'jobs',
  'job',
  'career',
  'careers',
  'salary',
  'hiring',
  'diy',
  'youtube',
  'how to',
  'training',
  'course',
  'wholesale',
  'parts',
  'craigslist',
];

export function cleanFact(value: string) {
  return value.replace(/\s+/g, ' ').trim();
}

export function fitChars(text: string, max: number) {
  const cleaned = cleanFact(text);
  if (!cleaned) return '';
  if (cleaned.length <= max) return cleaned;
  const cut = cleaned.slice(0, max);
  const lastSpace = cut.lastIndexOf(' ');
  if (lastSpace >= Math.floor(max * 0.55)) return cut.slice(0, lastSpace).trim();
  return cut.trim();
}

export function counted(text: string, max: number): CountedLine {
  const fitted = fitChars(text, max);
  return { text: fitted, chars: fitted.length, max };
}

function pushUnique(out: CountedLine[], seen: Set<string>, text: string, max: number, limit: number) {
  if (!text || text.length > max || out.length >= limit) return;
  const key = text.toLowerCase();
  if (seen.has(key)) return;
  seen.add(key);
  out.push({ text, chars: text.length, max });
}

function uniqueFits(candidates: string[], max: number, limit: number) {
  const out: CountedLine[] = [];
  const seen = new Set<string>();
  for (const candidate of candidates) {
    pushUnique(out, seen, cleanFact(candidate), max, limit);
    if (out.length >= limit) break;
  }
  return out;
}

/** Keep full lines first. If that leaves too few, shorten leftover facts on a word boundary. */
function uniqueFitsAtLeast(candidates: string[], max: number, limit: number, minimum: number) {
  const out = uniqueFits(candidates, max, limit);
  if (out.length >= minimum) return out;
  const seen = new Set(out.map((line) => line.text.toLowerCase()));
  for (const candidate of candidates) {
    pushUnique(out, seen, fitChars(candidate, max), max, limit);
    if (out.length >= Math.max(minimum, limit) || out.length >= limit) break;
  }
  return out;
}

function firstThatFits(candidates: string[], max: number) {
  for (const candidate of candidates) {
    const text = cleanFact(candidate);
    if (text && text.length <= max) return text;
  }
  return '';
}

function pathSlug(value: string) {
  const slug = cleanFact(value)
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  if (!slug) return '';
  if (slug.length <= GOOGLE_PATH_MAX) return slug;
  const cut = slug.slice(0, GOOGLE_PATH_MAX).replace(/-+$/g, '');
  const lastDash = cut.lastIndexOf('-');
  return lastDash >= 3 ? cut.slice(0, lastDash) : cut;
}

function includesFactWord(haystack: string, needle: string) {
  const escaped = needle.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return new RegExp(`(?:^|[^a-z0-9])${escaped}(?:$|[^a-z0-9])`, 'i').test(haystack);
}

export function parseLocalAdInput(raw: Partial<LocalAdInput>): { ok: true; value: LocalAdInput } | { ok: false; error: string } {
  const value: LocalAdInput = {
    businessName: cleanFact(raw.businessName ?? ''),
    city: cleanFact(raw.city ?? ''),
    service: cleanFact(raw.service ?? ''),
    offer: cleanFact(raw.offer ?? ''),
    audience: cleanFact(raw.audience ?? ''),
  };
  if (!value.businessName) return { ok: false, error: 'Enter the business name.' };
  if (!value.city) return { ok: false, error: 'Enter the city.' };
  if (!value.service) return { ok: false, error: 'Enter the service.' };
  return { ok: true, value };
}

function googleHeadlines(input: LocalAdInput) {
  const { businessName, city, service, offer, audience } = input;
  const preferred = uniqueFits(
    [
      `${service} in ${city}`,
      businessName,
      `${city} ${service}`,
      offer,
      audience,
      `Call ${businessName}`,
      `${service} ${city}`,
      `${businessName} ${city}`,
      `Need ${service}?`,
      `${city} ${businessName}`,
      offer ? `${city}: ${offer}` : `${service} near ${city}`,
    ],
    GOOGLE_HEADLINE_MAX,
    10,
  );
  if (preferred.length >= 5) return preferred;
  const fromFacts = uniqueFitsAtLeast(
    [...preferred.map((line) => line.text), service, businessName, `${service} in ${city}`, `${city} ${service}`, `Call ${businessName}`, city],
    GOOGLE_HEADLINE_MAX,
    10,
    5,
  );
  if (fromFacts.length >= 3) return fromFacts;
  return uniqueFitsAtLeast(
    [...fromFacts.map((line) => line.text), 'Call today', 'Ask a question', 'Request a visit'],
    GOOGLE_HEADLINE_MAX,
    10,
    3,
  );
}

function googleDescriptions(input: LocalAdInput) {
  const { businessName, city, service, offer, audience } = input;
  const who = audience ? `${audience} in ${city}` : `People in ${city}`;
  const lines = uniqueFits(
    [
      `${businessName} offers ${service} in ${city}.`,
      `${businessName} offers ${service} in ${city}. Call to ask a question.`,
      offer ? `${offer}. ${businessName} serves ${city}.` : `${who} can call ${businessName} for ${service}.`,
      audience ? `${audience}: ${businessName} does ${service} in ${city}.` : `${businessName} does ${service} in ${city}.`,
      offer,
      audience ? `${audience}. Ask about ${service} in ${city}.` : '',
      offer ? `Ask ${businessName} about ${offer} in ${city}.` : `Ask ${businessName} about ${service} in ${city}.`,
      `${service} in ${city}. Contact ${businessName}.`,
      `Contact ${businessName} about ${service}.`,
    ],
    GOOGLE_DESCRIPTION_MAX,
    4,
  );
  if (lines.length >= 2) return lines;
  return uniqueFitsAtLeast(
    [...lines.map((line) => line.text), `${service} in ${city}.`, `Contact ${businessName}.`, businessName, service, `${businessName} in ${city}.`],
    GOOGLE_DESCRIPTION_MAX,
    4,
    2,
  );
}

function metaPrimary(input: LocalAdInput) {
  const { businessName, city, service, offer, audience } = input;
  return uniqueFitsAtLeast(
    [
      audience
        ? `${audience} in ${city}: ${businessName} does ${service}.`
        : `${businessName} does ${service} in ${city}.`,
      offer
        ? `${offer}. Message ${businessName} in ${city} to ask a question.`
        : `Need ${service} in ${city}? Contact ${businessName}.`,
      `${businessName} does ${service} in ${city}.`,
      `Contact ${businessName} about ${service}.`,
    ],
    META_PRIMARY_MAX,
    2,
    1,
  );
}

function keywordsFor(input: LocalAdInput) {
  const { businessName, city, service, offer, audience } = input;
  const rows = [
    `${service} ${city}`,
    `${city} ${service}`,
    `${service} near me`,
    `${service} company ${city}`,
    `${businessName}`,
    `${businessName} ${city}`,
    audience && `${service} ${audience}`.length <= 60 ? `${service} ${audience}` : '',
    offer,
  ]
    .map(cleanFact)
    .filter(Boolean);
  return [...new Set(rows.map((row) => row.toLowerCase()))];
}

function negativesFor(input: LocalAdInput) {
  const blob = `${input.businessName} ${input.city} ${input.service} ${input.offer} ${input.audience}`.toLowerCase();
  return BASE_NEGATIVES.filter((word) => !includesFactWord(blob, word));
}

function sameLine(left: string, right: string) {
  return left.toLowerCase() === right.toLowerCase();
}

function findHeadline(headlines: string[], candidate: string) {
  return headlines.find((line) => sameLine(line, candidate)) || '';
}

function pickHeadline(headlines: string[], preferred: string[], avoid?: string) {
  for (const candidate of preferred) {
    const match = candidate ? findHeadline(headlines, candidate) : '';
    if (match && match !== avoid) return match;
  }
  return headlines.find((line) => line !== avoid) || headlines[0] || '';
}

function abPlan(input: LocalAdInput, headlines: CountedLine[], descriptions: CountedLine[]) {
  const texts = headlines.map((line) => line.text);
  const serviceCity = `${input.service} in ${input.city}`;
  const variantAHeadline = pickHeadline(texts, [serviceCity, input.service, input.businessName, input.city]);
  const variantA =
    variantAHeadline === serviceCity
      ? `Variant A leads with the service and city: “${variantAHeadline}”.`
      : `Variant A uses this headline: “${variantAHeadline}”.`;

  let variantB: string;
  const offerHeadline = input.offer ? findHeadline(texts, input.offer) : '';
  const audienceHeadline = input.audience ? findHeadline(texts, input.audience) : '';
  if (input.offer && input.offer.length <= GOOGLE_HEADLINE_MAX && offerHeadline && offerHeadline !== variantAHeadline) {
    variantB = `Variant B leads with the offer you typed: “${offerHeadline}”.`;
  } else if (input.offer && input.offer.length <= GOOGLE_HEADLINE_MAX) {
    const headline = pickHeadline(texts, [input.businessName, input.service, input.city], variantAHeadline);
    variantB = `Variant B uses this headline, because the offer matches another headline: “${headline}”.`;
  } else if (input.offer) {
    const headline = pickHeadline(texts, [input.businessName, input.service, input.city], variantAHeadline);
    const offerInDescription = descriptions.some((line) => line.text.toLowerCase().includes(input.offer.toLowerCase()));
    variantB = offerInDescription
      ? `Variant B keeps the full offer in the description, because the offer is longer than 30 characters. Headline: “${headline}”.`
      : `Variant B cannot fit the full offer in a 30-character headline or a 90-character description. Shorten the offer yourself before you use it. Headline: “${headline}”.`;
  } else if (input.audience && input.audience.length <= GOOGLE_HEADLINE_MAX && audienceHeadline && audienceHeadline !== variantAHeadline) {
    variantB = `Variant B leads with the audience you typed: “${audienceHeadline}”.`;
  } else if (input.audience && input.audience.length <= GOOGLE_HEADLINE_MAX) {
    const headline = pickHeadline(texts, [input.businessName, input.service, input.city], variantAHeadline);
    variantB = `Variant B uses this headline, because the audience matches another headline: “${headline}”.`;
  } else if (input.audience) {
    const headline = pickHeadline(texts, [input.businessName, input.service, input.city], variantAHeadline);
    variantB = `Variant B uses this headline, because the audience is longer than 30 characters: “${headline}”.`;
  } else {
    const cityService = `${input.city} ${input.service}`;
    const cityHeadline = pickHeadline(texts, [cityService, input.city], variantAHeadline);
    if (cityHeadline && cityHeadline !== variantAHeadline && (cityHeadline === cityService || cityHeadline === input.city)) {
      variantB = `Variant B leads with the city: “${cityHeadline}”.`;
    } else {
      const headline = pickHeadline(texts, [input.businessName, input.service], variantAHeadline);
      variantB = `Variant B uses this headline, because the city line is not a separate headline: “${headline}”.`;
    }
  }

  return [
    variantA,
    variantB,
    'Run both versions for 14 days with the same daily budget and the same landing page.',
    'Keep the version that gets more calls or messages. Pause the other. Do not change bids and copy on the same day.',
    'Write down spend, clicks, and calls yourself. This page does not read ad accounts or invent results.',
  ];
}

export function buildLocalAdCampaign(raw: Partial<LocalAdInput>, sample = false): LocalAdCampaign | { error: string } {
  const parsed = parseLocalAdInput(raw);
  if (!parsed.ok) return { error: parsed.error };
  const input = parsed.value;
  const headlines = googleHeadlines(input);
  const descriptions = googleDescriptions(input);
  const notes = [
    'Copy uses only the business name, city, service, offer, and audience you entered.',
    'Empty offer or audience fields are left out. No extra promise is added.',
    'Google headlines are capped at 30 characters. Descriptions are capped at 90. Paths are capped at 15.',
    'This draft is for you to paste into Google Ads or Meta Ads Manager yourself. Nothing is published from this page.',
  ];
  if (sample) notes.unshift('SAMPLE DATASET. Porchlight Heating & Air is a made-up shop so you can see the format.');
  return {
    sample,
    input,
    google: {
      headlines,
      descriptions,
      path1: counted(pathSlug(input.service) || 'service', GOOGLE_PATH_MAX),
      path2: counted(pathSlug(input.city) || 'city', GOOGLE_PATH_MAX),
    },
    meta: {
      primaryTexts: metaPrimary(input),
      headlines: uniqueFitsAtLeast(
        [
          `${input.service} in ${input.city}`,
          input.offer,
          input.businessName,
          input.audience,
          `${input.city} ${input.service}`,
          input.service,
        ],
        META_HEADLINE_MAX,
        3,
        1,
      ),
      descriptions: uniqueFitsAtLeast(
        [input.offer, `${input.service} in ${input.city}`, input.businessName, input.service, input.city],
        META_LINK_DESCRIPTION_MAX,
        3,
        1,
      ),
    },
    keywords: keywordsFor(input),
    negativeKeywords: negativesFor(input),
    abPlan: abPlan(input, headlines, descriptions),
    notes,
  };
}

export function sampleLocalAdCampaign() {
  const campaign = buildLocalAdCampaign(SAMPLE_LOCAL_AD_INPUT, true);
  if ('error' in campaign) throw new Error(campaign.error);
  return campaign;
}

function lineList(lines: CountedLine[]) {
  return lines.map((line) => `- ${line.text} (${line.chars}/${line.max})`).join('\n');
}

export function campaignToMarkdown(campaign: LocalAdCampaign) {
  const { input } = campaign;
  return `# Local ad campaign${campaign.sample ? ' (SAMPLE DATASET)' : ''}

Business: ${input.businessName}
City: ${input.city}
Service: ${input.service}
Offer: ${input.offer || '(none typed)'}
Audience: ${input.audience || '(none typed)'}

## Google search ads
### Headlines (30 characters)
${lineList(campaign.google.headlines)}

### Descriptions (90 characters)
${lineList(campaign.google.descriptions)}

### Display paths (15 characters)
- ${campaign.google.path1.text}
- ${campaign.google.path2.text}

## Facebook / Instagram ads
### Primary text (125 characters)
${lineList(campaign.meta.primaryTexts)}

### Headlines (40 characters)
${lineList(campaign.meta.headlines)}

### Link descriptions (30 characters)
${lineList(campaign.meta.descriptions)}

## Suggested keywords
${campaign.keywords.map((word) => `- ${word}`).join('\n')}

## Suggested negative keywords
${campaign.negativeKeywords.map((word) => `- ${word}`).join('\n')}

## A/B testing plan
${campaign.abPlan.map((step, index) => `${index + 1}. ${step}`).join('\n')}

## Notes
${campaign.notes.map((note) => `- ${note}`).join('\n')}
`;
}

export function campaignToPlainText(campaign: LocalAdCampaign) {
  return campaignToMarkdown(campaign).replace(/^#+\s/gm, '').replace(/\*\*/g, '');
}
