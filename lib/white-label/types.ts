export type WhiteLabelUsageType = 'agency' | 'business';
export type WhiteLabelTheme = 'light' | 'dark';
export type WhiteLabelDomainStatus = 'none' | 'pending' | 'active' | 'failed';

/** Full company row as stored / returned to the signed-in owner. */
export type WhiteLabelCompany = {
  id: string;
  ownerId: string;
  companyName: string;
  companyEmail: string;
  companyPhone: string;
  websiteUrl: string;
  businessCategory: string;
  usageType: WhiteLabelUsageType;
  addressLine1: string;
  addressCity: string;
  addressState: string;
  addressPostal: string;
  addressCountry: string;
  timezone: string;
  slug: string;
  logoUrl: string;
  iconUrl: string;
  faviconUrl: string;
  primaryColor: string;
  accentColor: string;
  loginDomain: string;
  linkDomain: string;
  privacyPolicyUrl: string;
  termsUrl: string;
  customCss: string;
  theme: WhiteLabelTheme;
  hidePoweredBy: boolean;
  enabledProducts: string[];
  loginDomainStatus: WhiteLabelDomainStatus;
  linkDomainStatus: WhiteLabelDomainStatus;
  createdAt: string;
  updatedAt: string;
};

/** Public brand payload for login, portals, and themed shells. */
export type WhiteLabelBrand = {
  slug: string;
  companyName: string;
  companyEmail: string;
  companyPhone: string;
  websiteUrl: string;
  logoUrl: string;
  iconUrl: string;
  faviconUrl: string;
  primaryColor: string;
  accentColor: string;
  loginDomain: string;
  linkDomain: string;
  privacyPolicyUrl: string;
  termsUrl: string;
  customCss: string;
  theme: WhiteLabelTheme;
  hidePoweredBy: boolean;
  enabledProducts: string[];
};

export type WhiteLabelCompanyInput = {
  companyName?: string;
  companyEmail?: string;
  companyPhone?: string;
  websiteUrl?: string;
  businessCategory?: string;
  usageType?: WhiteLabelUsageType;
  addressLine1?: string;
  addressCity?: string;
  addressState?: string;
  addressPostal?: string;
  addressCountry?: string;
  timezone?: string;
  slug?: string;
  logoUrl?: string;
  iconUrl?: string;
  faviconUrl?: string;
  primaryColor?: string;
  accentColor?: string;
  loginDomain?: string;
  linkDomain?: string;
  privacyPolicyUrl?: string;
  termsUrl?: string;
  customCss?: string;
  theme?: WhiteLabelTheme;
  hidePoweredBy?: boolean;
  enabledProducts?: string[];
};

export const DEFAULT_WHITE_LABEL: WhiteLabelCompanyInput = {
  companyName: '',
  companyEmail: '',
  companyPhone: '',
  websiteUrl: '',
  businessCategory: '',
  usageType: 'agency',
  addressLine1: '',
  addressCity: '',
  addressState: '',
  addressPostal: '',
  addressCountry: 'US',
  timezone: 'America/Chicago',
  slug: '',
  logoUrl: '',
  iconUrl: '',
  faviconUrl: '',
  primaryColor: '#1E2620',
  accentColor: '#E84630',
  loginDomain: '',
  linkDomain: '',
  privacyPolicyUrl: '',
  termsUrl: '',
  customCss: '',
  theme: 'light',
  hidePoweredBy: true,
  enabledProducts: [],
};
