import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { describe, it } from 'node:test';
import vm from 'node:vm';
import { assess, collectPageFacts, previewModel, townFromAddress, tidyWebsite } from './check.mjs';
import { EXTENSION_ZIP_FILES } from '../scripts/package-chrome-extension.mjs';

function element(text, attrs = {}) {
  return {
    textContent: text,
    getAttribute(name) {
      return Object.prototype.hasOwnProperty.call(attrs, name) ? attrs[name] : null;
    },
  };
}

function fakeDocument(selectors) {
  return {
    querySelector(selector) {
      const value = selectors[selector];
      if (!value) return null;
      return Array.isArray(value) ? value[0] : value;
    },
    querySelectorAll(selector) {
      const value = selectors[selector];
      if (!value) return [];
      return Array.isArray(value) ? value : [value];
    },
  };
}

describe('Are you the answer? check', () => {
  it('parses a town out of a US street address', () => {
    assert.equal(townFromAddress('2100 Main Ave SW, Cullman, AL 35055'), 'Cullman');
    assert.equal(townFromAddress('Hanceville, AL'), 'Hanceville');
    assert.equal(townFromAddress('123 County Road 747, Hanceville, Alabama 35077'), 'Hanceville');
    assert.equal(townFromAddress('Address: 12476 County Road 747, Hanceville, AL 35077'), 'Hanceville');
    assert.equal(townFromAddress('2100 Main Ave SW'), '');
    assert.equal(townFromAddress(''), '');
  });

  it('drops websites that are not the business site', () => {
    assert.equal(tidyWebsite('https://porchlightair.example/'), 'https://porchlightair.example');
    assert.equal(tidyWebsite('https://www.google.com/url?q=https%3A%2F%2Fporchlightair.example%2F'), '');
    assert.equal(tidyWebsite('javascript:alert(1)'), '');
    assert.equal(tidyWebsite('https://maps.app.goo.gl/abc'), '');
  });

  it('scores a complete Maps listing as likely without sending the phone number', () => {
    const model = previewModel('maps');
    assert.equal(model.kind, 'result');
    assert.equal(model.verdict.id, 'likely');
    assert.equal(model.points, 8);
    assert.equal(model.town, 'Cullman');
    assert.equal(model.website, 'https://porchlightair.example');
    assert.equal(model.trade, 'HVAC contractor');
    assert.equal(model.checks.find((item) => item.id === 'structured').status, 'warn');
    assert.equal(model.checks.find((item) => item.id === 'profile').status, 'pass');
    assert.equal(model.checks.find((item) => item.id === 'reviews').status, 'pass');
    const url = new URL(model.auditUrl);
    assert.equal(url.origin + url.pathname, 'https://frontporchgrowth.com/are-you-the-answer');
    assert.equal(url.searchParams.get('business'), 'Porchlight Heating & Air');
    assert.equal(url.searchParams.get('website'), 'https://porchlightair.example');
    assert.equal(url.searchParams.get('town'), 'Cullman');
    assert.equal(url.searchParams.get('trade'), 'HVAC contractor');
    assert.equal(url.searchParams.get('source'), 'chrome-extension');
    assert.equal(url.search.includes('555'), false);
  });

  it('scores a thin website as unlikely and a complete website as likely', () => {
    const thin = previewModel('thin');
    assert.equal(thin.verdict.id, 'unlikely');
    assert.equal(thin.points, 1);
    assert.equal(thin.checks.filter((item) => item.status === 'fail').length, 4);

    const strong = previewModel('strong');
    assert.equal(strong.verdict.id, 'likely');
    assert.equal(strong.points, 10);
    assert.equal(strong.town, 'Cullman');
    assert.equal(strong.trade, 'HVAC');
    assert.ok(strong.checks.every((item) => item.status === 'pass'));
  });

  it('warns when the schema phone and the page phone disagree', () => {
    const model = assess({
      href: 'https://porchlightair.example/',
      hostname: 'porchlightair.example',
      pathname: '/',
      onMaps: false,
      title: 'Porchlight Heating & Air',
      h1: 'Porchlight Heating & Air',
      headings: [],
      tel: ['(256) 555-0199'],
      addressText: '2100 Main Ave SW, Cullman, AL 35055',
      mapsLink: '',
      siteName: '',
      description: '',
      jsonLd: [
        JSON.stringify({
          '@type': 'HVACBusiness',
          name: 'Porchlight Heating & Air',
          telephone: '(256) 555-0100',
          address: { addressLocality: 'Cullman', addressRegion: 'AL' },
        }),
      ],
    });
    assert.equal(model.checks.find((item) => item.id === 'nap').status, 'warn');
    assert.match(model.checks.find((item) => item.id === 'nap').detail, /does not match/);
  });

  it('refuses a Google search page instead of scoring it', () => {
    const model = previewModel('empty');
    assert.equal(model.kind, 'not-business');
    assert.equal(model.checks.length, 0);
    assert.equal(new URL(model.auditUrl).searchParams.get('source'), 'chrome-extension');
    assert.equal(new URL(model.auditUrl).searchParams.get('business'), null);
  });

  it('keeps the injected reader self-contained and reads a Maps panel', () => {
    const source = collectPageFacts.toString();
    assert.equal(source.includes('tidyWebsite'), false);
    assert.equal(source.includes('assess'), false);

    const h1 = element('Porchlight Heating & Air');
    const address = element('2100 Main Ave SW, Cullman, AL 35055', {
      'aria-label': 'Address: 2100 Main Ave SW, Cullman, AL 35055',
    });
    const phone = element('(256) 555-0100', {
      'data-item-id': 'phone:tel:+12565550100',
      'aria-label': 'Phone: (256) 555-0100',
    });
    const website = element('site', {
      href: 'https://www.google.com/url?q=https%3A%2F%2Fporchlightair.example%2F&sa=U',
    });
    const category = element('HVAC contractor', { jsaction: 'pane.rating.category' });
    const reviews = element('', { 'aria-label': '4.8 stars 214 Reviews' });
    const sandbox = {
      URL,
      decodeURIComponent,
      location: {
        href: 'https://www.google.com/maps/place/Porchlight+Heating+%26+Air/',
        hostname: 'www.google.com',
        pathname: '/maps/place/Porchlight+Heating+%26+Air/',
      },
      document: fakeDocument({
        title: element('Porchlight Heating & Air - Google Maps'),
        h1,
        'h1,h2,h3': [h1],
        '[data-item-id="address"]': address,
        '[data-item-id^="phone"]': phone,
        'a[data-item-id="authority"]': website,
        button: [category],
        '[aria-label]': [address, phone, website, reviews, category],
      }),
    };
    vm.createContext(sandbox);
    const read = vm.runInContext(`(${source})`, sandbox);
    const facts = read();
    assert.equal(facts.onMaps, true);
    assert.equal(facts.maps.name, 'Porchlight Heating & Air');
    assert.equal(facts.maps.category, 'HVAC contractor');
    assert.equal(facts.maps.reviewCount, '214');
    assert.equal(facts.maps.website, 'https://porchlightair.example/');
    const model = assess(facts);
    assert.equal(model.town, 'Cullman');
    assert.equal(model.website, 'https://porchlightair.example');
    assert.equal(model.verdict.id, 'likely');
  });
});

describe('extension package', () => {
  it('asks only for activeTab and scripting', () => {
    const manifest = JSON.parse(readFileSync(new URL('./manifest.json', import.meta.url), 'utf8'));
    assert.deepEqual(manifest.permissions, ['activeTab', 'scripting']);
    assert.equal(manifest.host_permissions, undefined);
    assert.equal(manifest.manifest_version, 3);
    assert.ok(manifest.description.length <= 132);
    assert.equal(manifest.homepage_url, 'https://frontporchgrowth.com/chrome-extension');
  });

  it('ships the popup and icons, and leaves the README out of the zip', () => {
    assert.ok(EXTENSION_ZIP_FILES.includes('manifest.json'));
    assert.ok(EXTENSION_ZIP_FILES.includes('icons/icon128.png'));
    assert.equal(EXTENSION_ZIP_FILES.includes('README.md'), false);
    assert.equal(EXTENSION_ZIP_FILES.includes('STORE_LISTING.md'), false);
    assert.equal(EXTENSION_ZIP_FILES.some((file) => file.endsWith('.svg')), false);
  });

  it('keeps the installed privacy page and the public page on the same promises', () => {
    const installed = readFileSync(new URL('./privacy.html', import.meta.url), 'utf8').replace(/\s+/g, ' ');
    const published = readFileSync(new URL('../app/chrome-extension/privacy/page.tsx', import.meta.url), 'utf8').replace(/\s+/g, ' ');
    const phrases = [
      'The check runs on your device.',
      'It does not ask ChatGPT, Perplexity, Google, or Gemini.',
      'Permissions are activeTab and scripting.',
      'We do not sell this information.',
      'business name, website, and town',
    ];
    for (const phrase of phrases) {
      assert.ok(installed.includes(phrase), phrase);
      assert.ok(published.includes(phrase), phrase);
    }
    assert.ok(installed.includes('hello@frontporchgrowth.com'));
    assert.ok(published.includes('FPG_PUBLIC_EMAIL'));
  });
});
