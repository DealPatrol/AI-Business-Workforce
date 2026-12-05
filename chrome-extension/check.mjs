/**
 * On-device "Are you the answer?" check.
 *
 * Reads public signals on the tab the user opened. No network calls and no
 * paid APIs. The popup imports this as an ES module. Node tests import it too.
 * collectPageFacts() is serialized into the page, so it must not use anything
 * defined outside its own body.
 */

export const AUDIT_ORIGIN = 'https://frontporchgrowth.com/are-you-the-answer';
export const PRIVACY_URL = 'https://frontporchgrowth.com/chrome-extension/privacy';
export const EXTENSION_HOME = 'https://frontporchgrowth.com/chrome-extension';

const LOCAL_TYPES = new Set([
  'localbusiness',
  'homeandconstructionbusiness',
  'hvacbusiness',
  'plumber',
  'electrician',
  'roofingcontractor',
  'generalcontractor',
  'housepainter',
  'locksmith',
  'movingcompany',
  'professionalservice',
  'store',
  'automotivebusiness',
  'autorepair',
  'autobodyshop',
  'cleaningservice',
  'landscapingbusiness',
  'pestcontrol',
  'emergencyservice',
  'dentist',
  'attorney',
  'legalservice',
  'physician',
  'medicalbusiness',
  'medicalclinic',
  'beautysalon',
  'hairsalon',
  'healthandbeautybusiness',
  'restaurant',
  'foodestablishment',
  'realestateagent',
  'homeinspector',
  'electricians',
  'hvacbusiness',
]);

const TYPE_TRADE = {
  hvacbusiness: 'HVAC',
  plumber: 'plumbing',
  electrician: 'electrical',
  roofingcontractor: 'roofing',
  generalcontractor: 'general contractor',
  housepainter: 'painting',
  locksmith: 'locksmith',
  movingcompany: 'moving',
  landscapingbusiness: 'landscaping',
  pestcontrol: 'pest control',
  dentist: 'dental',
  attorney: 'law',
  legalservice: 'law',
  physician: 'medical',
  medicalclinic: 'medical',
  autorepair: 'auto repair',
  autobodyshop: 'auto repair',
  cleaningservice: 'cleaning',
  beautysalon: 'salon',
  hairsalon: 'salon',
  healthandbeautybusiness: 'salon',
  realestateagent: 'real estate',
  homeinspector: 'home inspection',
};

const TRADE_TERMS = [
  ['heating and air', 'HVAC'],
  ['heating & air', 'HVAC'],
  ['air conditioning', 'HVAC'],
  ['hvac', 'HVAC'],
  ['furnace', 'HVAC'],
  ['plumber', 'plumbing'],
  ['plumbing', 'plumbing'],
  ['electrician', 'electrical'],
  ['electrical', 'electrical'],
  ['roofing', 'roofing'],
  ['roofer', 'roofing'],
  ['septic', 'septic'],
  ['pest control', 'pest control'],
  ['landscaping', 'landscaping'],
  ['lawn care', 'lawn care'],
  ['dentist', 'dental'],
  ['dental', 'dental'],
  ['attorney', 'law'],
  ['lawyer', 'law'],
  ['med spa', 'med spa'],
  ['salon', 'salon'],
  ['auto repair', 'auto repair'],
  ['mechanic', 'auto repair'],
  ['garage door', 'garage door'],
  ['pressure washing', 'pressure washing'],
  ['painting', 'painting'],
  ['painter', 'painting'],
  ['cleaning', 'cleaning'],
  ['real estate', 'real estate'],
  ['realtor', 'real estate'],
  ['tree service', 'tree service'],
  ['fencing', 'fencing'],
  ['locksmith', 'locksmith'],
];

const SKIP_HOSTS = [
  'facebook.com',
  'instagram.com',
  'twitter.com',
  'x.com',
  'youtube.com',
  'youtu.be',
  'linkedin.com',
  'tiktok.com',
  'reddit.com',
  'wikipedia.org',
];

export function collectPageFacts() {
  function clean(value, max) {
    return String(value || '')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, max);
  }

  function textOf(el, max) {
    if (!el) return '';
    return clean(el.textContent, max);
  }

  function isGoogleHost(hostname) {
    const host = String(hostname || '')
      .toLowerCase()
      .replace(/^www\./, '');
    return host === 'google.com' || host.indexOf('google.') === 0 || host.indexOf('.google.') !== -1;
  }

  function isMapsPage(hostname, pathname) {
    const host = String(hostname || '')
      .toLowerCase()
      .replace(/^www\./, '');
    if (host === 'maps.google.com' || host.indexOf('maps.google.') === 0 || host.indexOf('.maps.google.') !== -1) return true;
    return isGoogleHost(hostname) && (pathname === '/maps' || pathname.indexOf('/maps/') === 0);
  }

  function unwrap(href, depth) {
    if (!href || depth > 3) return '';
    try {
      const url = new URL(href, location.href);
      const host = url.hostname.replace(/^www\./, '');
      if (isGoogleHost(url.hostname) && url.pathname === '/url') {
        const next = url.searchParams.get('q') || url.searchParams.get('url');
        if (next && next !== href) return unwrap(next, depth + 1);
      }
      if (url.protocol !== 'http:' && url.protocol !== 'https:') return '';
      if (host === 'google.com' && url.pathname === '/url') return '';
      return url.href;
    } catch (error) {
      return '';
    }
  }

  const hostname = location.hostname;
  const pathname = location.pathname || '/';
  const onMaps = isMapsPage(hostname, pathname);

  const jsonLd = [];
  const scripts = document.querySelectorAll('script[type="application/ld+json"]');
  const scriptCount = Math.min(scripts.length, 8);
  for (let i = 0; i < scriptCount; i += 1) {
    const raw = scripts[i].textContent || '';
    if (raw.trim()) jsonLd.push(raw.slice(0, 50000));
  }

  const headings = [];
  const headingNodes = document.querySelectorAll('h1,h2,h3');
  const headingCount = Math.min(headingNodes.length, 30);
  for (let i = 0; i < headingCount; i += 1) {
    const heading = textOf(headingNodes[i], 180);
    if (heading) headings.push(heading);
  }

  const tel = [];
  const telNodes = document.querySelectorAll('a[href^="tel:"]');
  const telCount = Math.min(telNodes.length, 8);
  for (let i = 0; i < telCount; i += 1) {
    const number = clean((telNodes[i].getAttribute('href') || '').replace(/^tel:/i, ''), 40);
    if (number) tel.push(number);
  }

  let mapsLink = '';
  const anchors = document.querySelectorAll('a[href]');
  const anchorCount = Math.min(anchors.length, 400);
  for (let i = 0; i < anchorCount; i += 1) {
    const href = anchors[i].getAttribute('href') || '';
    if (/google\.[^/\s]+\/maps|maps\.google\.|maps\.app\.goo\.gl|g\.page\/|goo\.gl\/maps/i.test(href)) {
      mapsLink = (unwrap(href, 0) || href).slice(0, 500);
      break;
    }
  }

  const metaSite = document.querySelector('meta[property="og:site_name"]');
  const metaDesc = document.querySelector('meta[name="description"]');
  const facts = {
    href: String(location.href || '').slice(0, 1000),
    hostname,
    pathname: String(pathname).slice(0, 300),
    title: textOf(document.querySelector('title'), 200),
    h1: textOf(document.querySelector('h1'), 180),
    siteName: metaSite ? clean(metaSite.getAttribute('content'), 180) : '',
    description: metaDesc ? clean(metaDesc.getAttribute('content'), 300) : '',
    headings,
    tel,
    addressText: textOf(document.querySelector('address'), 300),
    mapsLink,
    jsonLd,
    onMaps,
    maps: null,
  };

  if (!onMaps) return facts;

  function labeled(prefix) {
    const nodes = document.querySelectorAll('[aria-label]');
    const count = Math.min(nodes.length, 500);
    const want = prefix.toLowerCase();
    for (let i = 0; i < count; i += 1) {
      const label = clean(nodes[i].getAttribute('aria-label'), 300);
      if (label.toLowerCase().indexOf(want) === 0) return label;
    }
    return '';
  }

  const addressNode = document.querySelector('[data-item-id="address"]');
  const phoneNode = document.querySelector('[data-item-id^="phone"]');
  const websiteNode = document.querySelector('a[data-item-id="authority"]');

  let address = '';
  if (addressNode) {
    address = clean(addressNode.getAttribute('aria-label'), 300).replace(/^address:\s*/i, '') || textOf(addressNode, 300);
  }
  if (!address) address = labeled('Address:').replace(/^address:\s*/i, '');

  let phone = '';
  if (phoneNode) {
    const id = phoneNode.getAttribute('data-item-id') || '';
    if (/^phone:tel:/i.test(id)) phone = clean(id.replace(/^phone:tel:/i, ''), 40);
    if (!phone) phone = clean(phoneNode.getAttribute('aria-label'), 80).replace(/^phone:\s*/i, '');
    if (!phone) phone = textOf(phoneNode, 40);
  }
  if (!phone) phone = labeled('Phone:').replace(/^phone:\s*/i, '');

  let website = '';
  if (websiteNode) website = unwrap(websiteNode.getAttribute('href') || '', 0);
  if (!website) {
    const raw = labeled('Website:').replace(/^website:\s*/i, '');
    if (raw) website = unwrap(raw.indexOf('http') === 0 ? raw : `https://${raw}`, 0);
  }

  let category = '';
  const buttons = document.querySelectorAll('button');
  const buttonCount = Math.min(buttons.length, 200);
  for (let i = 0; i < buttonCount; i += 1) {
    const action = buttons[i].getAttribute('jsaction') || '';
    if (action.indexOf('category') !== -1) {
      category = textOf(buttons[i], 80);
      if (category) break;
    }
  }

  let rating = '';
  let reviewCount = '';
  const ariaNodes = document.querySelectorAll('[aria-label]');
  const ariaCount = Math.min(ariaNodes.length, 500);
  for (let i = 0; i < ariaCount; i += 1) {
    const label = clean(ariaNodes[i].getAttribute('aria-label'), 200);
    if (!rating) {
      const stars = label.match(/([0-9]+(?:\.[0-9]+)?)\s+stars?/i);
      if (stars) rating = stars[1];
    }
    if (!reviewCount) {
      const reviews = label.match(/([\d,]{1,9})\s+reviews?/i);
      const kilo = label.match(/([0-9]+(?:\.[0-9]+)?)\s*k\s+reviews?/i);
      if (reviews) reviewCount = reviews[1].replace(/,/g, '');
      else if (kilo) reviewCount = String(Math.round(Number(kilo[1]) * 1000));
    }
    if (rating && reviewCount) break;
  }

  let urlName = '';
  const place = String(pathname).match(/\/maps\/place\/([^/@]+)/);
  if (place) {
    let raw = place[1].replace(/\+/g, ' ');
    try {
      raw = decodeURIComponent(raw);
    } catch (error) {
      raw = place[1].replace(/\+/g, ' ');
    }
    raw = clean(raw, 180);
    if (raw && raw !== 'data') urlName = raw;
  }

  facts.maps = {
    name: facts.h1 || urlName,
    category,
    address,
    phone: clean(phone, 40),
    website,
    rating,
    reviewCount,
  };
  if (!facts.h1 && urlName) facts.h1 = urlName;
  return facts;
}

function cleanField(value, max) {
  return String(value || '')
    .replace(/[\u0000-\u001f\u007f<>]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, max);
}

export function isGoogleHost(hostname) {
  const host = String(hostname || '')
    .toLowerCase()
    .replace(/^www\./, '');
  return host === 'google.com' || host.startsWith('google.') || host.includes('.google.');
}

export function isMapsPage(hostname, pathname) {
  const host = String(hostname || '')
    .toLowerCase()
    .replace(/^www\./, '');
  if (host === 'maps.google.com' || host.startsWith('maps.google.') || host.includes('.maps.google.')) return true;
  const path = pathname || '/';
  return isGoogleHost(hostname) && (path === '/maps' || path.startsWith('/maps/'));
}

function hostMatches(hostname, domain) {
  const host = String(hostname || '')
    .toLowerCase()
    .replace(/^www\./, '');
  return host === domain || host.endsWith(`.${domain}`);
}

export function townFromAddress(address) {
  const cleaned = String(address || '')
    .replace(/^address:\s*/i, '')
    .replace(/\s+/g, ' ')
    .trim();
  if (!cleaned) return '';
  const patterns = [
    /,\s*([A-Za-z][A-Za-z .'-]{1,40}?),\s*[A-Z]{2}(?:\s+\d{5}(?:-\d{4})?)?(?:$|[, ])/,
    /,\s*([A-Za-z][A-Za-z .'-]{1,40}?),\s*[A-Za-z]{4,20}(?:\s+\d{5}(?:-\d{4})?)?(?:$|[, ])/,
    /^([A-Za-z][A-Za-z .'-]{1,40}?),\s*[A-Z]{2}\b/,
  ];
  for (const pattern of patterns) {
    const match = cleaned.match(pattern);
    if (!match) continue;
    const town = match[1].replace(/\s+/g, ' ').trim();
    if (!town || /\d/.test(town)) continue;
    if (/^(street|avenue|road|highway|boulevard|drive|lane|suite|po box)$/i.test(town)) continue;
    return town;
  }
  return '';
}

function digits(phone) {
  const value = String(phone || '').replace(/\D/g, '');
  if (value.length === 11 && value.startsWith('1')) return value.slice(1);
  return value;
}

function asText(value) {
  if (value == null) return '';
  if (typeof value === 'string' || typeof value === 'number') return String(value);
  if (Array.isArray(value)) return value.map(asText).filter(Boolean).join(', ');
  if (typeof value === 'object') {
    if (value.name) return asText(value.name);
    return [value.streetAddress, value.addressLocality, value.addressRegion, value.postalCode].map(asText).filter(Boolean).join(', ');
  }
  return '';
}

function collectNodes(value, nodes) {
  if (!value || typeof value !== 'object') return;
  if (Array.isArray(value)) {
    value.forEach((item) => collectNodes(item, nodes));
    return;
  }
  nodes.push(value);
  if (value['@graph']) collectNodes(value['@graph'], nodes);
}

function parseJsonLd(scripts) {
  const nodes = [];
  for (const raw of scripts || []) {
    try {
      collectNodes(JSON.parse(raw), nodes);
    } catch {
      // Broken JSON-LD is a missing signal, not a crash.
    }
  }
  return nodes;
}

function typesOf(node) {
  const raw = node['@type'];
  const list = Array.isArray(raw) ? raw : raw ? [raw] : [];
  return list.map((type) => String(type).split('/').pop().toLowerCase());
}

function rawType(node) {
  const raw = node['@type'];
  const first = Array.isArray(raw) ? raw[0] : raw;
  return String(first || '').split('/').pop();
}

function findBusiness(nodes) {
  return nodes.find((node) => typesOf(node).some((type) => LOCAL_TYPES.has(type)) && cleanField(asText(node.name), 120)) || null;
}

function findOrganization(nodes) {
  return (
    nodes.find((node) => {
      const types = typesOf(node);
      return types.includes('organization') && !types.some((type) => LOCAL_TYPES.has(type)) && cleanField(asText(node.name), 120);
    }) || null
  );
}

function postalOf(node) {
  if (!node) return { street: '', locality: '', region: '', raw: '' };
  const address = node.address;
  if (!address) return { street: '', locality: '', region: '', raw: '' };
  if (typeof address === 'string') {
    return { street: '', locality: townFromAddress(address), region: '', raw: address };
  }
  const raw = asText(address);
  return {
    street: asText(address.streetAddress),
    locality: asText(address.addressLocality) || townFromAddress(raw),
    region: asText(address.addressRegion),
    raw,
  };
}

function phonesOf(node) {
  if (!node || node.telephone == null) return [];
  const list = Array.isArray(node.telephone) ? node.telephone : [node.telephone];
  return list.map((phone) => cleanField(asText(phone), 40)).filter(Boolean);
}

function sameAsOf(node) {
  if (!node || node.sameAs == null) return [];
  const list = Array.isArray(node.sameAs) ? node.sameAs : [node.sameAs];
  return list.map((item) => String(item || '')).filter(Boolean);
}

function isListingUrl(href) {
  return /google\.[^/\s]+\/maps|maps\.google\.|maps\.app\.goo\.gl|(^|\/\/|\.)g\.page\/|goo\.gl\/maps|business\.google\.com/i.test(String(href || ''));
}

function ratingOf(nodes) {
  for (const node of nodes) {
    const rating = node.aggregateRating && typeof node.aggregateRating === 'object' ? node.aggregateRating : typesOf(node).includes('aggregaterating') ? node : null;
    if (!rating) continue;
    const countRaw = rating.reviewCount ?? rating.ratingCount;
    const count = Number(String(countRaw ?? '').replace(/,/g, ''));
    const value = rating.ratingValue != null ? String(rating.ratingValue) : '';
    if ((Number.isFinite(count) && count > 0) || value) {
      return { count: Number.isFinite(count) ? count : 0, value };
    }
  }
  return null;
}

function hasFaqSchema(nodes) {
  return nodes.some((node) => typesOf(node).includes('faqpage') || typesOf(node).includes('qaPage'.toLowerCase()));
}

function hasFaqHeading(headings) {
  return (headings || []).some((heading) => /faq|frequently asked|common questions|questions?\s*(&|and)\s*answers?/i.test(heading));
}

function textHas(haystack, term) {
  const source = haystack.toLowerCase();
  const needle = term.toLowerCase();
  if (needle.includes(' ')) return source.includes(needle);
  return new RegExp(`(^|[^a-z0-9])${needle.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?=$|[^a-z0-9])`, 'i').test(source);
}

function tradeFromText(text) {
  for (const [term, trade] of TRADE_TERMS) {
    if (textHas(text, term)) return trade;
  }
  return '';
}

export function tidyWebsite(href) {
  const value = String(href || '').trim();
  if (!value || /^(javascript|data|vbscript):/i.test(value)) return '';
  try {
    const url = new URL(value);
    if (url.protocol !== 'http:' && url.protocol !== 'https:') return '';
    const host = url.hostname.toLowerCase();
    if (isGoogleHost(host) || host === 'maps.app.goo.gl' || host.endsWith('.goo.gl') || host === 'g.page' || host.endsWith('.g.page')) return '';
    const path = url.pathname === '/' ? '' : url.pathname.replace(/\/$/, '');
    return cleanField(url.origin + path, 300);
  } catch {
    return '';
  }
}

function titleName(title) {
  if (!title) return '';
  return cleanField(String(title).split(/\s+[|–—-]\s+/)[0], 120);
}

function namesConflict(leftName, rightName) {
  const normalize = (name) =>
    name
      .toLowerCase()
      .replace(/&/g, ' and ')
      .replace(/[^a-z0-9]+/g, ' ')
      .trim();
  const left = normalize(leftName);
  const right = normalize(rightName);
  if (!left || !right) return false;
  if (left.includes(right) || right.includes(left)) return false;
  const words = (name) => name.split(' ').filter((word) => word.length >= 4);
  const rightWords = new Set(words(right));
  if (words(left).some((word) => rightWords.has(word))) return false;
  return left.length >= 4 && right.length >= 4;
}

function check(id, label, status, detail) {
  return { id, label, status, detail };
}

function pointsOf(checks) {
  return checks.reduce((sum, item) => sum + (item.status === 'pass' ? 2 : item.status === 'warn' ? 1 : 0), 0);
}

function verdictFor(points) {
  if (points >= 8) return { id: 'likely', label: 'Likely, from this page' };
  if (points >= 4) return { id: 'mixed', label: 'Mixed, from this page' };
  return { id: 'unlikely', label: 'Unlikely, from this page' };
}

export function auditUrl(fields) {
  const params = new URLSearchParams();
  const business = cleanField(fields.businessName, 120);
  const website = tidyWebsite(fields.website);
  const town = cleanField(fields.town, 160);
  const trade = cleanField(fields.trade, 60);
  if (business) params.set('business', business);
  if (website) params.set('website', website);
  if (town) params.set('town', town);
  if (trade) params.set('trade', trade);
  params.set('source', 'chrome-extension');
  return `${AUDIT_ORIGIN}?${params.toString()}`;
}

function emptyState(kind, message) {
  return {
    kind,
    message,
    businessName: '',
    website: '',
    town: '',
    trade: '',
    pageLabel: '',
    verdict: null,
    points: 0,
    max: 10,
    checks: [],
    auditUrl: auditUrl({}),
    prefilled: [],
  };
}

function withLink(model) {
  const prefilled = [];
  if (model.businessName) prefilled.push('name');
  if (model.website) prefilled.push('website');
  if (model.town) prefilled.push('town');
  if (model.trade) prefilled.push('trade');
  return {
    ...model,
    prefilled,
    auditUrl: auditUrl(model),
  };
}

function reviewPhrase(count, value, where) {
  if (count > 0 && value) return `${count.toLocaleString('en-US')} reviews, rated ${value}, ${where}.`;
  if (count > 0) return `${count.toLocaleString('en-US')} reviews ${where}.`;
  if (value) return `A ${value} rating ${where}, without a review count.`;
  return '';
}

export function assess(raw) {
  const facts = raw || {};
  let page;
  try {
    page = new URL(facts.href);
  } catch {
    page = null;
  }
  if (!page || (page.protocol !== 'http:' && page.protocol !== 'https:')) {
    return emptyState('unsupported', 'Open a Google Maps business listing or the shop’s own website, then click the icon again.');
  }

  const hostname = String(facts.hostname || page.hostname).toLowerCase();
  const pathname = facts.pathname || page.pathname;
  const onMaps = Boolean(facts.onMaps) || isMapsPage(hostname, pathname);

  if (!onMaps && (hostMatches(hostname, 'maps.app.goo.gl') || hostMatches(hostname, 'goo.gl'))) {
    return emptyState('need-listing', 'This is a short Maps link. Wait until the listing opens, then click the icon again.');
  }
  if (!onMaps && isGoogleHost(hostname)) {
    return emptyState('not-business', 'This is a Google page, not one business. Open a Maps listing or the shop’s website.');
  }
  if (!onMaps && SKIP_HOSTS.some((domain) => hostMatches(hostname, domain))) {
    return emptyState('not-business', 'Open a Google Maps business listing or the shop’s own website, then click the icon again.');
  }

  const nodes = parseJsonLd(facts.jsonLd);
  const business = findBusiness(nodes);
  const organization = findOrganization(nodes);
  const schemaPhones = phonesOf(business || organization);
  const postal = postalOf(business || organization);
  const listingUrls = [...(facts.mapsLink ? [facts.mapsLink] : []), ...nodes.flatMap(sameAsOf)];
  const hasListingLink = listingUrls.some(isListingUrl);
  const rating = ratingOf(nodes);
  const faqSchema = hasFaqSchema(nodes);
  const faqHeading = hasFaqHeading(facts.headings);

  if (onMaps) {
    const maps = facts.maps || {};
    const businessName = cleanField(maps.name || facts.h1, 120);
    if (!businessName) {
      return emptyState('need-listing', 'Open one business on Google Maps, the panel with the name and address, then click the icon again.');
    }
    const town = cleanField(townFromAddress(maps.address), 160);
    const website = tidyWebsite(maps.website);
    const trade = cleanField(maps.category || tradeFromText(`${businessName} ${facts.title}`), 60);
    const reviewCount = Number(maps.reviewCount || 0);
    const checks = [
      business
        ? check('structured', 'Structured data', 'pass', `${rawType(business)} schema names ${cleanField(asText(business.name), 80)}.`)
        : check('structured', 'Structured data', 'warn', 'Schema lives on the website. This page is the Google listing.'),
      check('profile', 'Google listing', 'pass', 'This is the Google Maps listing.'),
      reviewCount >= 5
        ? check('reviews', 'Reviews', 'pass', reviewPhrase(reviewCount, maps.rating, 'on the listing'))
        : reviewCount > 0
          ? check('reviews', 'Reviews', 'warn', reviewPhrase(reviewCount, maps.rating, 'on the listing'))
          : check('reviews', 'Reviews', 'fail', 'No review count on this listing.'),
      faqSchema || faqHeading
        ? check('faq', 'FAQ content', 'pass', 'This listing has a questions section.')
        : check('faq', 'FAQ content', 'warn', 'No Q&A here. FAQ pages usually live on the website.'),
      mapsNap(businessName, maps.phone, maps.address, town),
    ];
    const points = pointsOf(checks);
    return withLink({
      kind: 'result',
      message: '',
      businessName,
      website,
      town,
      trade,
      pageLabel: 'Google Maps',
      verdict: verdictFor(points),
      points,
      max: 10,
      checks,
    });
  }

  const schemaName = cleanField(asText(business?.name || organization?.name), 120);
  const visibleName = cleanField(facts.h1 || facts.siteName || titleName(facts.title), 120);
  const businessName = schemaName || visibleName;
  const town = cleanField(postal.locality || townFromAddress(facts.addressText), 160);
  const website = tidyWebsite(page.origin);
  const specificType = business ? typesOf(business).find((type) => TYPE_TRADE[type]) : '';
  const trade = cleanField(mapsCategory(facts) || (specificType ? TYPE_TRADE[specificType] : '') || tradeFromText(`${businessName} ${facts.title} ${facts.h1} ${facts.description}`), 60);

  const checks = [
    scoreStructured(business, organization),
    hasListingLink
      ? check('profile', 'Google listing', 'pass', 'This page links to a Google listing.')
      : check('profile', 'Google listing', 'fail', 'No link to a Google listing on this page.'),
    scoreReviews(rating, 'in structured data'),
    faqSchema
      ? check('faq', 'FAQ content', 'pass', 'FAQ schema is on this page.')
      : faqHeading
        ? check('faq', 'FAQ content', 'warn', 'A FAQ heading is on this page. FAQ schema would make it easier to read.')
        : check('faq', 'FAQ content', 'fail', 'No FAQ section on this page.'),
    websiteNap({ schemaName, visibleName, schemaPhones, tel: facts.tel || [], postal, addressText: facts.addressText || '', town }),
  ];
  const points = pointsOf(checks);
  return withLink({
    kind: 'result',
    message: '',
    businessName,
    website,
    town,
    trade,
    pageLabel: hostname.replace(/^www\./, ''),
    verdict: verdictFor(points),
    points,
    max: 10,
    checks,
  });
}

function mapsCategory(facts) {
  return facts.maps && facts.maps.category ? facts.maps.category : '';
}

function scoreStructured(business, organization) {
  if (business) {
    const name = cleanField(asText(business.name), 80);
    const postal = postalOf(business);
    const phones = phonesOf(business);
    const extras = [phones.length ? 'a phone number' : '', postal.locality || postal.street ? postal.locality || 'an address' : ''].filter(Boolean);
    const tail = extras.length ? `, with ${extras.join(' and ')}` : '';
    return check('structured', 'Structured data', 'pass', `${rawType(business)} schema names ${name}${tail}.`);
  }
  if (organization) {
    return check('structured', 'Structured data', 'warn', 'Organization schema is here, without a LocalBusiness type.');
  }
  return check('structured', 'Structured data', 'fail', 'No LocalBusiness schema on this page.');
}

function scoreReviews(rating, where) {
  if (!rating) return check('reviews', 'Reviews', 'fail', 'No review count in the page’s structured data.');
  if (rating.count >= 5) return check('reviews', 'Reviews', 'pass', reviewPhrase(rating.count, rating.value, where));
  if (rating.count > 0 || rating.value) return check('reviews', 'Reviews', 'warn', reviewPhrase(rating.count, rating.value, where) || `A rating ${where}, without a review count.`);
  return check('reviews', 'Reviews', 'fail', 'No review count in the page’s structured data.');
}

function mapsNap(name, phone, address, town) {
  const hasPhone = digits(phone).length >= 10;
  const hasAddress = Boolean(cleanField(address, 300));
  if (hasPhone && hasAddress) {
    const place = town ? town : 'the address';
    return check('nap', 'Name, address, phone', 'pass', `Name, phone, and ${place} are on the listing.`);
  }
  if (hasPhone || hasAddress) {
    return check('nap', 'Name, address, phone', 'warn', 'The listing has the name, and is missing the phone or the address.');
  }
  return check('nap', 'Name, address, phone', 'warn', `${name} is named. The phone and address are not on this panel.`);
}

function websiteNap({ schemaName, visibleName, schemaPhones, tel, postal, addressText, town }) {
  const name = schemaName || visibleName;
  const visiblePhones = (tel || []).map((phone) => cleanField(phone, 40)).filter(Boolean);
  const schemaDigits = schemaPhones.map(digits).filter((phone) => phone.length >= 10);
  const visibleDigits = visiblePhones.map(digits).filter((phone) => phone.length >= 10);
  const hasPhone = schemaDigits.length > 0 || visibleDigits.length > 0;
  const hasPlace = Boolean(town || postal.street || cleanField(addressText, 20));
  const phoneMismatch = schemaDigits.length > 0 && visibleDigits.length > 0 && !schemaDigits.some((phone) => visibleDigits.includes(phone));
  const nameMismatch = schemaName && visibleName && namesConflict(schemaName, visibleName);
  const localityMismatch = postal.locality && addressText && !addressText.toLowerCase().includes(postal.locality.toLowerCase());

  if (!name) return check('nap', 'Name, address, phone', 'fail', 'No business name, phone, or town stood out on this page.');
  if (phoneMismatch) return check('nap', 'Name, address, phone', 'warn', 'The phone in the schema does not match the phone link on the page.');
  if (nameMismatch) return check('nap', 'Name, address, phone', 'warn', 'The schema name and the page heading do not look like the same business.');
  if (localityMismatch) return check('nap', 'Name, address, phone', 'warn', `Schema says ${postal.locality}, and the address on the page does not.`);
  if (hasPhone && hasPlace) return check('nap', 'Name, address, phone', 'pass', town ? `Name, phone, and ${town} agree on this page.` : 'Name, phone, and address agree on this page.');
  if (hasPhone || hasPlace) return check('nap', 'Name, address, phone', 'warn', 'Name is here. The page is missing a phone or a town.');
  return check('nap', 'Name, address, phone', 'warn', 'Name is here. The page is missing a phone or a town.');
}

export function previewModel(name) {
  if (name === 'maps') return assess(MAPS_FIXTURE);
  if (name === 'thin') return assess(THIN_FIXTURE);
  if (name === 'strong') return assess(STRONG_FIXTURE);
  if (name === 'empty') {
    return assess({
      href: 'https://www.google.com/search?q=hvac+cullman',
      hostname: 'www.google.com',
      pathname: '/search',
      onMaps: false,
      title: 'hvac cullman - Google Search',
      h1: '',
      headings: [],
      tel: [],
      jsonLd: [],
      mapsLink: '',
      addressText: '',
      siteName: '',
      description: '',
    });
  }
  return emptyState('unsupported', 'Open a Google Maps business listing or the shop’s own website, then click the icon again.');
}

const MAPS_FIXTURE = {
  href: 'https://www.google.com/maps/place/Porchlight+Heating+%26+Air/',
  hostname: 'www.google.com',
  pathname: '/maps/place/Porchlight+Heating+%26+Air/',
  onMaps: true,
  title: 'Porchlight Heating & Air - Google Maps',
  h1: 'Porchlight Heating & Air',
  headings: ['Porchlight Heating & Air'],
  tel: [],
  jsonLd: [],
  mapsLink: '',
  addressText: '',
  siteName: '',
  description: '',
  maps: {
    name: 'Porchlight Heating & Air',
    category: 'HVAC contractor',
    address: '2100 Main Ave SW, Cullman, AL 35055',
    phone: '(256) 555-0100',
    website: 'https://porchlightair.example/',
    rating: '4.8',
    reviewCount: '214',
  },
};

const THIN_FIXTURE = {
  href: 'https://bobs-heat.example/',
  hostname: 'bobs-heat.example',
  pathname: '/',
  onMaps: false,
  title: "Bob's Heat & Air",
  h1: "Bob's Heat & Air",
  headings: ["Bob's Heat & Air"],
  tel: [],
  jsonLd: [],
  mapsLink: '',
  addressText: '',
  siteName: '',
  description: 'Heating and cooling.',
  maps: null,
};

const STRONG_JSON_LD = JSON.stringify({
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'HVACBusiness',
      name: 'Porchlight Heating & Air',
      telephone: '(256) 555-0100',
      address: {
        '@type': 'PostalAddress',
        streetAddress: '2100 Main Ave SW',
        addressLocality: 'Cullman',
        addressRegion: 'AL',
        postalCode: '35055',
      },
      sameAs: ['https://www.google.com/maps/place/Porchlight+Heating'],
      aggregateRating: { '@type': 'AggregateRating', ratingValue: '4.8', reviewCount: '214' },
    },
    {
      '@type': 'FAQPage',
      mainEntity: [{ '@type': 'Question', name: 'Do you serve Cullman?', acceptedAnswer: { '@type': 'Answer', text: 'Yes.' } }],
    },
  ],
});

const STRONG_FIXTURE = {
  href: 'https://porchlightair.example/',
  hostname: 'porchlightair.example',
  pathname: '/',
  onMaps: false,
  title: 'Porchlight Heating & Air | HVAC in Cullman',
  h1: 'Porchlight Heating & Air',
  headings: ['Porchlight Heating & Air', 'Frequently asked questions'],
  tel: ['(256) 555-0100'],
  jsonLd: [STRONG_JSON_LD],
  mapsLink: 'https://www.google.com/maps/place/Porchlight+Heating',
  addressText: '2100 Main Ave SW, Cullman, AL 35055',
  siteName: 'Porchlight Heating & Air',
  description: 'HVAC repair in Cullman, Alabama.',
  maps: null,
};
