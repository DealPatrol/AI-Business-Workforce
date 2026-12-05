import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { auditPrefillFromSearch } from '@/lib/fpg/audit-prefill';

function params(query: string) {
  return new URLSearchParams(query);
}

describe('Are you the answer? audit prefill', () => {
  it('reads the extension query params and the shorter aliases', () => {
    const filled = auditPrefillFromSearch(
      params('business=Porchlight+Heating+%26+Air&website=https%3A%2F%2Fporchlightair.example&town=Cullman&trade=HVAC&source=chrome-extension'),
    );
    assert.deepEqual(filled, {
      business: 'Porchlight Heating & Air',
      website: 'https://porchlightair.example',
      town: 'Cullman',
      trade: 'HVAC',
      source: 'chrome-extension',
    });

    const aliases = auditPrefillFromSearch(params('name=Acme&site=acme.example&city=Hanceville'));
    assert.equal(aliases.business, 'Acme');
    assert.equal(aliases.website, 'acme.example');
    assert.equal(aliases.town, 'Hanceville');
    assert.equal(aliases.source, '');
  });

  it('drops scriptable websites and unsafe source values', () => {
    const filled = auditPrefillFromSearch(params('website=javascript:alert(1)&source=%3Cscript%3E&business=Shop'));
    assert.equal(filled.website, '');
    assert.equal(filled.source, '');
    assert.equal(filled.business, 'Shop');
  });

  it('returns blanks when the page is opened directly', () => {
    const filled = auditPrefillFromSearch(params(''));
    assert.deepEqual(filled, { business: '', website: '', town: '', trade: '', source: '' });
  });
});
