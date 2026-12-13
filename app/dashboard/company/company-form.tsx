'use client';

import Link from 'next/link';
import { FormEvent, useMemo, useState } from 'react';
import type { WhiteLabelProduct } from '@/lib/white-label/products';
import type { WhiteLabelCompany, WhiteLabelCompanyInput } from '@/lib/white-label/types';
import { DEFAULT_WHITE_LABEL } from '@/lib/white-label/types';
import { brandCssVariables } from '@/lib/white-label/theme';
import { slugifyCompanyName } from '@/lib/white-label/validate';
import styles from './company.module.css';

type Tab = 'basic' | 'whitelabel' | 'products';

type DnsStep = { title: string; detail: string };

type Props = {
  initial: WhiteLabelCompany | null;
  products: readonly WhiteLabelProduct[];
  dns: DnsStep[];
  portalPath: string | null;
};

function toForm(company: WhiteLabelCompany | null): WhiteLabelCompanyInput {
  if (!company) return { ...DEFAULT_WHITE_LABEL };
  return {
    companyName: company.companyName,
    companyEmail: company.companyEmail,
    companyPhone: company.companyPhone,
    websiteUrl: company.websiteUrl,
    businessCategory: company.businessCategory,
    usageType: company.usageType,
    addressLine1: company.addressLine1,
    addressCity: company.addressCity,
    addressState: company.addressState,
    addressPostal: company.addressPostal,
    addressCountry: company.addressCountry,
    timezone: company.timezone,
    slug: company.slug,
    logoUrl: company.logoUrl,
    iconUrl: company.iconUrl,
    faviconUrl: company.faviconUrl,
    primaryColor: company.primaryColor,
    accentColor: company.accentColor,
    loginDomain: company.loginDomain,
    linkDomain: company.linkDomain,
    privacyPolicyUrl: company.privacyPolicyUrl,
    termsUrl: company.termsUrl,
    customCss: company.customCss,
    theme: company.theme,
    hidePoweredBy: company.hidePoweredBy,
    enabledProducts: company.enabledProducts,
  };
}

export function CompanyForm({ initial, products, dns: initialDns, portalPath: initialPortal }: Props) {
  const [tab, setTab] = useState<Tab>('whitelabel');
  const [form, setForm] = useState<WhiteLabelCompanyInput>(() => toForm(initial));
  const [dns, setDns] = useState(initialDns);
  const [portalPath, setPortalPath] = useState(initialPortal);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  function update<K extends keyof WhiteLabelCompanyInput>(key: K, value: WhiteLabelCompanyInput[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  function toggleProduct(key: string) {
    setForm((current) => {
      const list = current.enabledProducts || [];
      return {
        ...current,
        enabledProducts: list.includes(key) ? list.filter((item) => item !== key) : [...list, key],
      };
    });
  }

  const previewBrand = useMemo(
    () => ({
      slug: form.slug || 'your-agency',
      companyName: form.companyName || 'Your agency',
      companyEmail: form.companyEmail || '',
      companyPhone: form.companyPhone || '',
      websiteUrl: form.websiteUrl || '',
      logoUrl: form.logoUrl || '',
      iconUrl: form.iconUrl || '',
      faviconUrl: form.faviconUrl || '',
      primaryColor: form.primaryColor || '#1E2620',
      accentColor: form.accentColor || '#E84630',
      loginDomain: form.loginDomain || '',
      linkDomain: form.linkDomain || '',
      privacyPolicyUrl: form.privacyPolicyUrl || '',
      termsUrl: form.termsUrl || '',
      customCss: form.customCss || '',
      theme: form.theme || 'light',
      hidePoweredBy: form.hidePoweredBy !== false,
      enabledProducts: form.enabledProducts || [],
    }),
    [form],
  );

  async function save(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError('');
    setNotice('');
    const payload = { ...form };
    if (!payload.slug && payload.companyName) {
      payload.slug = slugifyCompanyName(payload.companyName);
    }
    try {
      const response = await fetch('/api/company/whitelabel', {
        method: 'PUT',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || 'Could not save.');
      setForm(toForm(data.company));
      setDns(data.dns || []);
      setPortalPath(data.portalPath || null);
      setNotice(data.note || 'Saved.');
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Could not save.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className={styles.form} onSubmit={save}>
      <div className={styles.tabs} role="tablist" aria-label="Company settings">
        <button type="button" className={tab === 'basic' ? styles.tabActive : styles.tab} onClick={() => setTab('basic')}>
          Basic details
        </button>
        <button
          type="button"
          className={tab === 'whitelabel' ? styles.tabActive : styles.tab}
          onClick={() => setTab('whitelabel')}
        >
          Whitelabel
        </button>
        <button
          type="button"
          className={tab === 'products' ? styles.tabActive : styles.tab}
          onClick={() => setTab('products')}
        >
          Products
        </button>
      </div>

      {error ? (
        <p className={styles.alert} role="alert">
          {error}
        </p>
      ) : null}
      {notice ? <p className={styles.notice}>{notice}</p> : null}

      {tab === 'basic' ? (
        <section className={styles.panel}>
          <h2>Company info</h2>
          <p className={styles.quiet}>
            Same foundation as HighLevel&apos;s Company → Basic Details: name, contact, address, and whether you sell as an
            agency or run this for your own business.
          </p>
          <div className={styles.grid}>
            <label>
              Company name
              <input value={form.companyName || ''} onChange={(e) => update('companyName', e.target.value)} required />
            </label>
            <label>
              Usage type
              <select
                value={form.usageType || 'agency'}
                onChange={(e) => update('usageType', e.target.value as 'agency' | 'business')}
              >
                <option value="agency">Agency (white-label for clients)</option>
                <option value="business">Business (own brand only)</option>
              </select>
            </label>
            <label>
              Company email
              <input
                type="email"
                value={form.companyEmail || ''}
                onChange={(e) => update('companyEmail', e.target.value)}
                placeholder="hello@youragency.com"
              />
            </label>
            <label>
              Phone
              <input value={form.companyPhone || ''} onChange={(e) => update('companyPhone', e.target.value)} />
            </label>
            <label className={styles.gridFull}>
              Website
              <input
                type="url"
                value={form.websiteUrl || ''}
                onChange={(e) => update('websiteUrl', e.target.value)}
                placeholder="https://youragency.com"
              />
            </label>
            <label>
              Business category
              <input
                value={form.businessCategory || ''}
                onChange={(e) => update('businessCategory', e.target.value)}
                placeholder="Marketing agency"
              />
            </label>
            <label>
              Time zone
              <input value={form.timezone || ''} onChange={(e) => update('timezone', e.target.value)} />
            </label>
            <label className={styles.gridFull}>
              Street address
              <input value={form.addressLine1 || ''} onChange={(e) => update('addressLine1', e.target.value)} />
            </label>
            <label>
              City
              <input value={form.addressCity || ''} onChange={(e) => update('addressCity', e.target.value)} />
            </label>
            <label>
              State
              <input value={form.addressState || ''} onChange={(e) => update('addressState', e.target.value)} />
            </label>
            <label>
              ZIP
              <input value={form.addressPostal || ''} onChange={(e) => update('addressPostal', e.target.value)} />
            </label>
            <label>
              Country
              <input value={form.addressCountry || ''} onChange={(e) => update('addressCountry', e.target.value)} />
            </label>
          </div>
        </section>
      ) : null}

      {tab === 'whitelabel' ? (
        <section className={styles.panel}>
          <h2>Whitelabel</h2>
          <p className={styles.quiet}>
            Modeled on HighLevel Company → Whitelabel: logo, colors, login domain, branded link domain, policy URLs, and
            optional CSS. Clients see your brand instead of Front Porch Growth.
          </p>
          <div className={styles.grid}>
            <label>
              Portal slug
              <input
                value={form.slug || ''}
                onChange={(e) => update('slug', e.target.value.toLowerCase())}
                placeholder="your-agency"
              />
              <p className={styles.hint}>Public portal: /brand/{form.slug || 'your-agency'}</p>
            </label>
            <label>
              Theme
              <select value={form.theme || 'light'} onChange={(e) => update('theme', e.target.value as 'light' | 'dark')}>
                <option value="light">Light</option>
                <option value="dark">Dark</option>
              </select>
            </label>
            <label className={styles.gridFull}>
              Logo URL (https)
              <input
                type="url"
                value={form.logoUrl || ''}
                onChange={(e) => update('logoUrl', e.target.value)}
                placeholder="https://…/logo.png — ~350×180, under 2.5 MB"
              />
              <p className={styles.hint}>Shows on login, portal header, and emails once mail uses your brand.</p>
            </label>
            <label>
              Square icon URL
              <input type="url" value={form.iconUrl || ''} onChange={(e) => update('iconUrl', e.target.value)} />
            </label>
            <label>
              Favicon URL
              <input type="url" value={form.faviconUrl || ''} onChange={(e) => update('faviconUrl', e.target.value)} />
            </label>
            <label>
              Primary color
              <span className={styles.colors}>
                <input
                  type="color"
                  value={form.primaryColor || '#1E2620'}
                  onChange={(e) => update('primaryColor', e.target.value.toUpperCase())}
                />
                <input
                  value={form.primaryColor || '#1E2620'}
                  onChange={(e) => update('primaryColor', e.target.value.toUpperCase())}
                />
              </span>
            </label>
            <label>
              Accent color
              <span className={styles.colors}>
                <input
                  type="color"
                  value={form.accentColor || '#E84630'}
                  onChange={(e) => update('accentColor', e.target.value.toUpperCase())}
                />
                <input
                  value={form.accentColor || '#E84630'}
                  onChange={(e) => update('accentColor', e.target.value.toUpperCase())}
                />
              </span>
            </label>
            <label>
              White-label domain
              <input
                value={form.loginDomain || ''}
                onChange={(e) => update('loginDomain', e.target.value.toLowerCase())}
                placeholder="app.youragency.com"
              />
              <p className={styles.hint}>
                Subdomain only. Saves as pending — it does not route traffic until an operator marks it active after DNS
                and Vercel Domains are confirmed.
              </p>
            </label>
            <label>
              Branded link domain
              <input
                value={form.linkDomain || ''}
                onChange={(e) => update('linkDomain', e.target.value.toLowerCase())}
                placeholder="links.youragency.com"
              />
              <p className={styles.hint}>Also pending until activated. For system links (booking, QR, forms) under your domain.</p>
            </label>
            <label>
              Privacy policy URL
              <input type="url" value={form.privacyPolicyUrl || ''} onChange={(e) => update('privacyPolicyUrl', e.target.value)} />
            </label>
            <label>
              Terms URL
              <input type="url" value={form.termsUrl || ''} onChange={(e) => update('termsUrl', e.target.value)} />
            </label>
            <label className={styles.gridFull}>
              Custom CSS
              <textarea
                value={form.customCss || ''}
                onChange={(e) => update('customCss', e.target.value)}
                placeholder={'.wl-shell .wl-cta { border-radius: 4px; }'}
              />
              <p className={styles.hint}>Unsupported overrides. No @import, script tags, or javascript: URLs.</p>
            </label>
            <label className={`${styles.checkRow} ${styles.gridFull}`}>
              <input
                type="checkbox"
                checked={form.hidePoweredBy !== false}
                onChange={(e) => update('hidePoweredBy', e.target.checked)}
              />
              Hide “Powered by Front Porch Growth” on branded portals
            </label>
          </div>

          <ul className={styles.dns}>
            {dns.map((step) => (
              <li key={step.title}>
                <strong>{step.title}</strong>
                <p>{step.detail}</p>
              </li>
            ))}
          </ul>

          <div className={styles.preview} style={brandCssVariables(previewBrand)}>
            <div className={styles.previewBar}>
              {previewBrand.logoUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={previewBrand.logoUrl} alt="" />
              ) : (
                <strong style={{ color: 'var(--wl-primary)' }}>{previewBrand.companyName}</strong>
              )}
            </div>
            <div className={styles.previewBody}>
              <p>Client login and product portals use these colors and your logo.</p>
              <span className={styles.previewCta}>Open product</span>
            </div>
          </div>
        </section>
      ) : null}

      {tab === 'products' ? (
        <section className={styles.panel}>
          <h2>Products to white-label</h2>
          <p className={styles.quiet}>
            Turn on any product from this site. Enabled products appear on your branded portal for clients.
          </p>
          <ul className={styles.products}>
            {products.map((product) => {
              const on = (form.enabledProducts || []).includes(product.key);
              return (
                <li key={product.key}>
                  <input type="checkbox" checked={on} onChange={() => toggleProduct(product.key)} aria-label={product.name} />
                  <div>
                    <strong>{product.name}</strong>
                    <span>{product.what}</span>
                  </div>
                </li>
              );
            })}
          </ul>
        </section>
      ) : null}

      <div className={styles.actions}>
        <button className={styles.primary} type="submit" disabled={busy}>
          {busy ? 'Saving…' : 'Save company settings'}
        </button>
        {portalPath ? (
          <Link className={styles.ghost} href={portalPath} target="_blank">
            Open branded portal
          </Link>
        ) : null}
      </div>
    </form>
  );
}
