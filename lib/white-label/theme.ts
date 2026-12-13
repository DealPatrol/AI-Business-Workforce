import type { WhiteLabelBrand } from '@/lib/white-label/types';
import { sanitizeCustomCss } from '@/lib/white-label/validate';

/** CSS custom properties applied to branded shells. */
export function brandCssVariables(brand: Pick<WhiteLabelBrand, 'primaryColor' | 'accentColor' | 'theme'>) {
  const dark = brand.theme === 'dark';
  return {
    '--wl-primary': brand.primaryColor,
    '--wl-accent': brand.accentColor,
    '--wl-bg': dark ? '#121614' : '#F7F5EF',
    '--wl-surface': dark ? '#1a201c' : '#ffffff',
    '--wl-text': dark ? '#F3F6F3' : '#1E2620',
    '--wl-muted': dark ? '#9aa89f' : '#5d6a61',
    '--wl-border': dark ? '#2c3530' : '#dfe6df',
  } as Record<string, string>;
}

export function brandStyleAttribute(brand: WhiteLabelBrand) {
  const vars = brandCssVariables(brand);
  return Object.entries(vars)
    .map(([key, value]) => `${key}:${value}`)
    .join(';');
}

/** Safe custom CSS for a <style> tag (already sanitized on save; re-check on read). */
export function brandCustomCss(brand: Pick<WhiteLabelBrand, 'customCss'>) {
  const css = sanitizeCustomCss(brand.customCss);
  return typeof css === 'string' ? css : '';
}

export function brandDisplayName(brand: Pick<WhiteLabelBrand, 'companyName' | 'slug'>) {
  return brand.companyName.trim() || brand.slug;
}
