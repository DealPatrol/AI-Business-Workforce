import { collectPageFacts, assess, previewModel, PRIVACY_URL, EXTENSION_HOME } from './check.mjs';

const STATUS = { pass: 'In place', warn: 'Partial', fail: 'Missing' };

const root = document.getElementById('app');
const preview = new URLSearchParams(location.search).get('preview');

if (location.protocol !== 'chrome-extension:' && preview) {
  renderPopup(root, previewModel(preview));
} else {
  scan();
}

async function scan() {
  renderPopup(root, { kind: 'loading', message: 'Reading this page…' });
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (!tab || !tab.url || !/^https?:/i.test(tab.url)) {
      renderPopup(root, {
        kind: 'unsupported',
        message: 'Open a Google Maps business listing or the shop’s own website, then click the icon again.',
        auditUrl: previewModel('empty').auditUrl,
        prefilled: [],
      });
      return;
    }
    const injected = await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      func: collectPageFacts,
    });
    const facts = injected && injected[0] && injected[0].result;
    if (!facts) {
      renderPopup(root, unsupported());
      return;
    }
    renderPopup(root, assess(facts));
  } catch {
    renderPopup(root, unsupported());
  }
}

function unsupported() {
  return {
    kind: 'unsupported',
    message: 'Chrome could not read this tab. Open the listing or website and try again.',
    auditUrl: 'https://frontporchgrowth.com/are-you-the-answer?source=chrome-extension',
    prefilled: [],
  };
}

export function renderPopup(mount, model) {
  mount.replaceChildren();
  const shell = el('div', 'shell');
  const parts = [header(), main(model)];
  if (model && model.kind !== 'loading' && model.auditUrl) parts.push(actions(model));
  parts.push(footer());
  shell.append(...parts);
  mount.append(shell);
}

function header() {
  const bar = el('header', 'bar');
  bar.append(mark());
  const titles = el('div', 'titles');
  titles.append(el('p', 'brand', 'Front Porch Growth'));
  titles.append(el('h1', null, 'Are you the answer?'));
  bar.append(titles);
  return bar;
}

function main(model) {
  const panel = el('main');
  if (!model || model.kind === 'loading') {
    const note = el('p', 'loading', model?.message || 'Reading this page…');
    note.setAttribute('role', 'status');
    panel.append(note);
    return panel;
  }

  if (model.kind !== 'result') {
    const message = el('p', 'lead', model.message || 'Open a business listing or website.');
    message.setAttribute('role', 'status');
    panel.append(message);
    return panel;
  }

  panel.append(el('h2', 'name', model.businessName || 'This business'));
  const meta = [model.town, model.trade, model.pageLabel].filter(Boolean).join(' · ');
  if (meta) panel.append(el('p', 'meta', meta));

  const score = el('div', `score ${model.verdict?.id || ''}`);
  const number = el('p', 'points');
  number.append(el('b', null, String(model.points)));
  number.append(el('span', null, ` of ${model.max}`));
  score.append(number);
  const verdict = el('p', 'verdict', model.verdict?.label || '');
  verdict.setAttribute('role', 'status');
  score.append(verdict);
  panel.append(score);

  panel.append(el('p', 'note', 'Not a live question to ChatGPT, Perplexity, Google, or Gemini.'));

  const list = el('ul', 'checks');
  for (const item of model.checks || []) {
    const row = el('li', item.status);
    const status = el('span', 'status', STATUS[item.status] || item.status);
    row.append(status);
    const copy = el('div');
    copy.append(el('strong', null, item.label));
    copy.append(el('p', null, item.detail));
    row.append(copy);
    list.append(row);
  }
  panel.append(list);
  return panel;
}

function actions(model) {
  const wrap = el('div', 'actions');
  const button = el('button', 'cta', 'Get the free audit');
  button.type = 'button';
  button.addEventListener('click', () => openUrl(model.auditUrl));
  wrap.append(button);

  const copy = el('button', 'ghost', 'Copy audit link');
  copy.type = 'button';
  copy.addEventListener('click', async () => {
    const ok = await writeClipboard(model.auditUrl);
    copy.textContent = ok ? 'Link copied' : 'Copy failed';
    window.setTimeout(() => {
      copy.textContent = 'Copy audit link';
    }, 1600);
  });
  wrap.append(copy);
  wrap.append(el('p', 'fine', prefillSentence(model.prefilled)));
  return wrap;
}

function prefillSentence(parts) {
  const labels = { name: 'name', website: 'website', town: 'town', trade: 'trade' };
  const list = (parts || []).map((part) => labels[part]).filter(Boolean);
  if (!list.length) return 'Opens the free audit. You can type the shop, website, and town there.';
  if (list.length === 1) return `Opens the free audit with the ${list[0]} filled in.`;
  const last = list[list.length - 1];
  return `Opens the free audit with the ${list.slice(0, -1).join(', ')} and ${last} filled in.`;
}

function footer() {
  const bar = el('footer');
  const privacy = el('button', 'text', 'Privacy');
  privacy.type = 'button';
  privacy.addEventListener('click', () => openUrl(PRIVACY_URL));
  const about = el('button', 'text', 'How it works');
  about.type = 'button';
  about.addEventListener('click', () => openUrl(EXTENSION_HOME));
  bar.append(privacy, about);
  return bar;
}

function openUrl(url) {
  if (!url) return;
  if (globalThis.chrome?.tabs?.create) {
    chrome.tabs.create({ url });
    return;
  }
  window.open(url, '_blank', 'noopener,noreferrer');
}

async function writeClipboard(url) {
  try {
    await navigator.clipboard.writeText(url);
    return true;
  } catch {
    return false;
  }
}

function mark() {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 32 32');
  svg.setAttribute('width', '28');
  svg.setAttribute('height', '28');
  svg.setAttribute('aria-hidden', 'true');
  svg.innerHTML =
    '<rect width="32" height="32" rx="8" fill="#1E2620"/>' +
    '<path d="M6 16 L16 7 L26 16" fill="none" stroke="#F7F5EF" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>' +
    '<path d="M8 16.5 H24" stroke="#F7F5EF" stroke-width="1.6" stroke-linecap="round"/>' +
    '<path d="M11 16.5 V25" stroke="#8CAE93" stroke-width="2.2" stroke-linecap="round"/>' +
    '<path d="M21 16.5 V25" stroke="#8CAE93" stroke-width="2.2" stroke-linecap="round"/>' +
    '<circle cx="16" cy="21.5" r="1.8" fill="#E84630"/>';
  return svg;
}

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text != null) node.textContent = text;
  return node;
}
