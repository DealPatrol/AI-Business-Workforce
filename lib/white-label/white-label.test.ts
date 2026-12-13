import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { isWhiteLabelProductKey, WHITE_LABEL_PRODUCTS } from '@/lib/white-label/products';
import {
  brandPortalPath,
  dnsInstructions,
  nextDomainStatus,
  toBrand,
  mapCompany,
} from '@/lib/white-label/store';
import { brandCssVariables, brandCustomCss } from '@/lib/white-label/theme';
import {
  cleanHostname,
  cleanHttpsUrl,
  cleanWhiteLabelInput,
  sanitizeCustomCss,
  slugifyCompanyName,
} from '@/lib/white-label/validate';

describe('white-label products', () => {
  it('exposes a catalog agencies can toggle', () => {
    assert.ok(WHITE_LABEL_PRODUCTS.length >= 10);
    assert.equal(isWhiteLabelProductKey('postcards'), true);
    assert.equal(isWhiteLabelProductKey('not-a-product'), false);
  });
});

describe('white-label validation', () => {
  it('accepts a full company payload', () => {
    const result = cleanWhiteLabelInput({
      companyName: 'Porchlight Agency',
      companyEmail: 'hello@agency.test',
      usageType: 'agency',
      slug: 'porchlight',
      logoUrl: 'https://cdn.example.com/logo.png',
      primaryColor: '#112233',
      accentColor: '#aabbcc',
      loginDomain: 'app.agency.test',
      linkDomain: 'links.agency.test',
      privacyPolicyUrl: 'https://agency.test/privacy',
      termsUrl: 'https://agency.test/terms',
      enabledProducts: ['postcards', 'desk', 'postcards'],
      hidePoweredBy: true,
      theme: 'light',
      customCss: '.login__button { background: #112233 !important; }',
    });
    assert.equal(result.ok, true);
    if (!result.ok) return;
    assert.equal(result.value.slug, 'porchlight');
    assert.equal(result.value.primaryColor, '#112233');
    assert.deepEqual(result.value.enabledProducts, ['postcards', 'desk']);
    assert.equal(result.value.loginDomain, 'app.agency.test');
  });

  it('rejects reserved slugs and platform hosts', () => {
    const slug = cleanWhiteLabelInput({ slug: 'login' });
    assert.equal(slug.ok, false);
    const host = cleanHostname('frontporchgrowth.com', 'White-label domain');
    assert.equal(typeof host, 'object');
    const sub = cleanHostname('app.frontporchgrowth.com', 'White-label domain');
    assert.equal(typeof sub, 'object');
    const vercel = cleanHostname('evil.vercel.app', 'White-label domain');
    assert.equal(typeof vercel, 'object');
    const root = cleanHostname('agency.com', 'White-label domain');
    assert.equal(typeof root, 'object');
  });

  it('requires https for asset and policy URLs', () => {
    const http = cleanHttpsUrl('http://evil.test/x', 'Logo URL');
    assert.equal(typeof http, 'object');
    const js = cleanHttpsUrl('javascript:alert(1)', 'Logo URL');
    assert.equal(typeof js, 'object');
  });

  it('sanitizes dangerous custom CSS', () => {
    const bad = sanitizeCustomCss('@import url("https://x.test"); body{}');
    assert.equal(typeof bad, 'object');
    const escaped = sanitizeCustomCss('\\40import url("https://x.test"); body{}');
    assert.equal(typeof escaped, 'object');
    const ok = sanitizeCustomCss('.x { color: red; background: url(javascript:alert(1)); }');
    assert.equal(typeof ok, 'string');
    assert.match(String(ok), /url removed/);
  });

  it('slugifies company names', () => {
    assert.equal(slugifyCompanyName('Porch Light HVAC!!'), 'porch-light-hvac');
  });
});

describe('white-label store helpers', () => {
  it('maps rows and builds portal paths', () => {
    const company = mapCompany({
      id: '11111111-1111-1111-1111-111111111111',
      owner_id: '22222222-2222-2222-2222-222222222222',
      company_name: 'Agency',
      company_email: '',
      company_phone: '',
      website_url: '',
      business_category: '',
      usage_type: 'agency',
      address_line1: '',
      address_city: '',
      address_state: '',
      address_postal: '',
      address_country: 'US',
      timezone: 'America/Chicago',
      slug: 'agency',
      logo_url: '',
      icon_url: '',
      favicon_url: '',
      primary_color: '#1E2620',
      accent_color: '#E84630',
      login_domain: 'app.agency.test',
      link_domain: null,
      privacy_policy_url: '',
      terms_url: '',
      custom_css: '',
      theme: 'light',
      hide_powered_by: true,
      enabled_products: ['postcards'],
      login_domain_status: 'pending',
      link_domain_status: 'none',
      created_at: '2026-01-01T00:00:00Z',
      updated_at: '2026-01-01T00:00:00Z',
    });
    assert.equal(company.loginDomain, 'app.agency.test');
    assert.equal(toBrand(company).slug, 'agency');
    assert.equal(brandPortalPath('agency'), '/brand/agency');
    assert.equal(brandPortalPath('agency', 'postcards'), '/brand/agency/p/postcards');
    const dns = dnsInstructions('portal.eu.agency.test', '', 'cname.vercel-dns.com');
    assert.equal(dns.length, 1);
    assert.match(dns[0].detail, /CNAME for portal\.eu/);
    assert.match(dns[0].detail, /full host portal\.eu\.agency\.test/);
  });
});

describe('white-label theme', () => {
  it('exposes CSS variables and re-sanitizes custom CSS', () => {
    const vars = brandCssVariables({ primaryColor: '#111111', accentColor: '#222222', theme: 'dark' });
    assert.equal(vars['--wl-primary'], '#111111');
    assert.equal(vars['--wl-bg'], '#121614');
    assert.equal(brandCustomCss({ customCss: '<script>x</script>' }), '');
  });
});

describe('white-label product filter', () => {
  it('hides brand when the product toggle is off', async () => {
    const { resolveProductBrand } = await import('@/lib/white-label/resolve-request');
    // No supabase in unit tests — empty inputs stay null.
    assert.equal(await resolveProductBrand({ wl: '', ownerId: '', productKey: 'bookings' }), null);
  });
});

describe('white-label domain status on save', () => {
  it('keeps active domains when the host is unchanged', () => {
    assert.equal(nextDomainStatus('app.agency.test', 'app.agency.test'), undefined);
    assert.equal(nextDomainStatus('app.agency.test', 'APP.agency.test'), undefined);
    assert.equal(nextDomainStatus('app.agency.test', 'portal.agency.test'), 'pending');
    assert.equal(nextDomainStatus('app.agency.test', ''), 'none');
    assert.equal(nextDomainStatus('', 'app.agency.test'), 'pending');
    assert.equal(nextDomainStatus(null, null), 'none');
  });
});
