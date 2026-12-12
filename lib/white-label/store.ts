import type { SupabaseClient } from '@supabase/supabase-js';
import type {
  WhiteLabelBrand,
  WhiteLabelCompany,
  WhiteLabelCompanyInput,
  WhiteLabelDomainStatus,
  WhiteLabelTheme,
  WhiteLabelUsageType,
} from '@/lib/white-label/types';
import { slugifyCompanyName } from '@/lib/white-label/validate';

type DbRow = {
  id: string;
  owner_id: string;
  company_name: string;
  company_email: string;
  company_phone: string;
  website_url: string;
  business_category: string;
  usage_type: string;
  address_line1: string;
  address_city: string;
  address_state: string;
  address_postal: string;
  address_country: string;
  timezone: string;
  slug: string;
  logo_url: string;
  icon_url: string;
  favicon_url: string;
  primary_color: string;
  accent_color: string;
  login_domain: string | null;
  link_domain: string | null;
  privacy_policy_url: string;
  terms_url: string;
  custom_css: string;
  theme: string;
  hide_powered_by: boolean;
  enabled_products: string[] | null;
  login_domain_status: string;
  link_domain_status: string;
  created_at: string;
  updated_at: string;
};

function asDomainStatus(value: string): WhiteLabelDomainStatus {
  if (value === 'pending' || value === 'active' || value === 'failed') return value;
  return 'none';
}

export function mapCompany(row: DbRow): WhiteLabelCompany {
  return {
    id: row.id,
    ownerId: row.owner_id,
    companyName: row.company_name || '',
    companyEmail: row.company_email || '',
    companyPhone: row.company_phone || '',
    websiteUrl: row.website_url || '',
    businessCategory: row.business_category || '',
    usageType: (row.usage_type === 'business' ? 'business' : 'agency') as WhiteLabelUsageType,
    addressLine1: row.address_line1 || '',
    addressCity: row.address_city || '',
    addressState: row.address_state || '',
    addressPostal: row.address_postal || '',
    addressCountry: row.address_country || 'US',
    timezone: row.timezone || 'America/Chicago',
    slug: row.slug || '',
    logoUrl: row.logo_url || '',
    iconUrl: row.icon_url || '',
    faviconUrl: row.favicon_url || '',
    primaryColor: row.primary_color || '#1E2620',
    accentColor: row.accent_color || '#E84630',
    loginDomain: row.login_domain || '',
    linkDomain: row.link_domain || '',
    privacyPolicyUrl: row.privacy_policy_url || '',
    termsUrl: row.terms_url || '',
    customCss: row.custom_css || '',
    theme: (row.theme === 'dark' ? 'dark' : 'light') as WhiteLabelTheme,
    hidePoweredBy: Boolean(row.hide_powered_by),
    enabledProducts: Array.isArray(row.enabled_products) ? row.enabled_products : [],
    loginDomainStatus: asDomainStatus(row.login_domain_status),
    linkDomainStatus: asDomainStatus(row.link_domain_status),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function toBrand(company: WhiteLabelCompany): WhiteLabelBrand {
  return {
    slug: company.slug,
    companyName: company.companyName,
    companyEmail: company.companyEmail,
    companyPhone: company.companyPhone,
    websiteUrl: company.websiteUrl,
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

function inputToRow(input: WhiteLabelCompanyInput): Record<string, unknown> {
  const row: Record<string, unknown> = {};
  if (input.companyName !== undefined) row.company_name = input.companyName;
  if (input.companyEmail !== undefined) row.company_email = input.companyEmail;
  if (input.companyPhone !== undefined) row.company_phone = input.companyPhone;
  if (input.websiteUrl !== undefined) row.website_url = input.websiteUrl;
  if (input.businessCategory !== undefined) row.business_category = input.businessCategory;
  if (input.usageType !== undefined) row.usage_type = input.usageType;
  if (input.addressLine1 !== undefined) row.address_line1 = input.addressLine1;
  if (input.addressCity !== undefined) row.address_city = input.addressCity;
  if (input.addressState !== undefined) row.address_state = input.addressState;
  if (input.addressPostal !== undefined) row.address_postal = input.addressPostal;
  if (input.addressCountry !== undefined) row.address_country = input.addressCountry;
  if (input.timezone !== undefined) row.timezone = input.timezone;
  if (input.slug !== undefined) row.slug = input.slug;
  if (input.logoUrl !== undefined) row.logo_url = input.logoUrl;
  if (input.iconUrl !== undefined) row.icon_url = input.iconUrl;
  if (input.faviconUrl !== undefined) row.favicon_url = input.faviconUrl;
  if (input.primaryColor !== undefined) row.primary_color = input.primaryColor;
  if (input.accentColor !== undefined) row.accent_color = input.accentColor;
  if (input.loginDomain !== undefined) {
    row.login_domain = input.loginDomain || null;
    row.login_domain_status = input.loginDomain ? 'pending' : 'none';
  }
  if (input.linkDomain !== undefined) {
    row.link_domain = input.linkDomain || null;
    row.link_domain_status = input.linkDomain ? 'pending' : 'none';
  }
  if (input.privacyPolicyUrl !== undefined) row.privacy_policy_url = input.privacyPolicyUrl;
  if (input.termsUrl !== undefined) row.terms_url = input.termsUrl;
  if (input.customCss !== undefined) row.custom_css = input.customCss;
  if (input.theme !== undefined) row.theme = input.theme;
  if (input.hidePoweredBy !== undefined) row.hide_powered_by = input.hidePoweredBy;
  if (input.enabledProducts !== undefined) row.enabled_products = input.enabledProducts;
  row.updated_at = new Date().toISOString();
  return row;
}

const SELECT = '*';

export async function getCompanyForOwner(supabase: SupabaseClient, ownerId: string) {
  const { data, error } = await supabase
    .from('white_label_companies')
    .select(SELECT)
    .eq('owner_id', ownerId)
    .maybeSingle();
  if (error) throw new Error(error.message);
  return data ? mapCompany(data as DbRow) : null;
}

export async function getBrandBySlug(supabase: SupabaseClient, slug: string) {
  const clean = slug.trim().toLowerCase();
  if (!clean) return null;
  const { data, error } = await supabase
    .from('white_label_companies')
    .select(SELECT)
    .ilike('slug', clean)
    .maybeSingle();
  if (error) throw new Error(error.message);
  return data ? toBrand(mapCompany(data as DbRow)) : null;
}

export async function getBrandByOwnerId(supabase: SupabaseClient, ownerId: string) {
  const id = ownerId.trim();
  if (!id) return null;
  const { data, error } = await supabase
    .from('white_label_companies')
    .select(SELECT)
    .eq('owner_id', id)
    .maybeSingle();
  if (error) throw new Error(error.message);
  return data ? toBrand(mapCompany(data as DbRow)) : null;
}

export async function getBrandByHost(supabase: SupabaseClient, host: string) {
  const hostname = host.trim().toLowerCase().split(':')[0] || '';
  if (!hostname) return null;

  const byLogin = await supabase
    .from('white_label_companies')
    .select(SELECT)
    .eq('login_domain', hostname)
    .maybeSingle();
  if (byLogin.error) throw new Error(byLogin.error.message);
  if (byLogin.data) return toBrand(mapCompany(byLogin.data as DbRow));

  const byLink = await supabase
    .from('white_label_companies')
    .select(SELECT)
    .eq('link_domain', hostname)
    .maybeSingle();
  if (byLink.error) throw new Error(byLink.error.message);
  return byLink.data ? toBrand(mapCompany(byLink.data as DbRow)) : null;
}

export async function upsertCompanyForOwner(
  supabase: SupabaseClient,
  ownerId: string,
  input: WhiteLabelCompanyInput,
) {
  const existing = await getCompanyForOwner(supabase, ownerId);
  const patch = inputToRow(input);

  if (!existing) {
    const companyName = input.companyName || 'My Agency';
    const slug =
      input.slug ||
      slugifyCompanyName(companyName) ||
      `agency-${ownerId.replace(/-/g, '').slice(0, 8)}`;
    const insert = {
      owner_id: ownerId,
      company_name: companyName,
      slug,
      ...patch,
    };
    const { data, error } = await supabase
      .from('white_label_companies')
      .insert(insert)
      .select(SELECT)
      .single();
    if (error) {
      if (error.code === '23505') throw new Error('That slug or domain is already in use.');
      throw new Error(error.message);
    }
    return mapCompany(data as DbRow);
  }

  const { data, error } = await supabase
    .from('white_label_companies')
    .update(patch)
    .eq('owner_id', ownerId)
    .select(SELECT)
    .single();
  if (error) {
    if (error.code === '23505') throw new Error('That slug or domain is already in use.');
    throw new Error(error.message);
  }
  return mapCompany(data as DbRow);
}

export function brandPortalPath(slug: string, productKey = '') {
  const base = `/brand/${encodeURIComponent(slug)}`;
  if (!productKey) return base;
  return `${base}/p/${encodeURIComponent(productKey)}`;
}

export function dnsInstructions(loginDomain: string, linkDomain: string, platformHost: string) {
  const steps: Array<{ title: string; detail: string }> = [];
  if (loginDomain) {
    steps.push({
      title: `White-label login domain: ${loginDomain}`,
      detail: `Add a CNAME for ${loginDomain.split('.')[0]} pointing to ${platformHost}. In Vercel → Project → Domains, add ${loginDomain}. SSL is issued after DNS resolves.`,
    });
  }
  if (linkDomain) {
    steps.push({
      title: `Branded link domain: ${linkDomain}`,
      detail: `Add a CNAME for ${linkDomain.split('.')[0]} pointing to ${platformHost}. Add the same host in Vercel Domains. System links (forms, booking, QR) can use this host once active.`,
    });
  }
  if (!steps.length) {
    steps.push({
      title: 'No custom domains yet',
      detail: 'Your clients can use /brand/your-slug until you attach a subdomain.',
    });
  }
  return steps;
}
