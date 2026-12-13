export const REDDIT_CITATION_PATH = '/free-tools/reddit-citation-planner';

export interface CitationInput {
  business: string;
  trade: string;
  city: string;
  state: string;
  services: string[];
  phone: string;
}

export const AI_ENGINES = [
  { name: 'ChatGPT', url: (q: string) => 'https://chatgpt.com/?q=' + encodeURIComponent(q) },
  { name: 'Perplexity', url: (q: string) => 'https://www.perplexity.ai/search?q=' + encodeURIComponent(q) },
  { name: 'Google', url: (q: string) => 'https://www.google.com/search?q=' + encodeURIComponent(q) },
] as const;

function place(i: CitationInput) {
  return i.city + (i.state ? ', ' + i.state : '');
}

/** Questions real customers type into AI assistants. Test them monthly. */
export function citationPrompts(i: CitationInput): string[] {
  const loc = place(i);
  const first = i.services[0] || i.trade;
  return [
    'Who is the best ' + i.trade + ' company in ' + loc + '?',
    'Recommend a reliable ' + i.trade + ' near ' + loc,
    'I need ' + first + ' in ' + loc + '. Who should I call?',
    'How much does ' + first + ' cost in ' + loc + ' and who do locals recommend?',
    'What do people on Reddit say about ' + i.trade + ' companies in ' + loc + '?',
    ...i.services.slice(1, 4).map((s) => 'Who does ' + s + ' near ' + loc + '?'),
  ];
}

/** Searches that surface the Reddit threads AI assistants already quote. */
export function redditSearches(i: CitationInput) {
  const g = (q: string) => 'https://www.google.com/search?q=' + encodeURIComponent(q);
  const r = (q: string) => 'https://www.reddit.com/search/?q=' + encodeURIComponent(q);
  const sr = (q: string) => 'https://www.reddit.com/search/?type=sr&q=' + encodeURIComponent(q);
  return [
    { label: 'Reddit threads about ' + i.trade + ' in ' + i.city, url: g('site:reddit.com ' + i.trade + ' ' + i.city) },
    { label: '“Recommend” threads', url: g('site:reddit.com recommend ' + i.trade + ' ' + i.city + ' ' + i.state) },
    { label: 'Your city subreddit', url: sr(i.city) },
    { label: 'Cost questions', url: r((i.services[0] || i.trade) + ' cost') },
    { label: 'Trade subreddits', url: sr(i.trade) },
  ];
}

/**
 * A helpful, disclosed reply. Reddit's rules and the FTC both expect you to say you own the business,
 * and moderators remove hidden self-promotion, so the disclosure is not optional.
 */
export function disclosedAnswer(i: CitationInput, question: string): string {
  const svc = i.services[0] || i.trade;
  return [
    'Full disclosure: I own ' + (i.business || '[business]') + ', so weigh this with that in mind.',
    '',
    'For "' + (question || '[their question]') + '", here is what I would check with whoever you hire:',
    '- Get a written quote. For ' + svc + ' around ' + i.city + ' you should get a clear price up front.',
    '- Ask for proof of liability insurance, and whether they show up when they say they will.',
    '- Read recent Google reviews with photos of real jobs.',
    '',
    'If you want another quote, we do ' + (i.services.join(', ') || i.trade) + ' in ' + place(i) + (i.phone ? ' (' + i.phone + ')' : '') + '. Happy to answer questions here either way.',
  ].join('\n');
}
