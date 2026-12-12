export const WHITE_LABEL_COOKIE = 'wl_brand';
export const WHITE_LABEL_COOKIE_MAX_AGE = 60 * 60 * 24 * 30; // 30 days

export function readBrandSlugFromCookie(cookieHeader: string | null | undefined) {
  if (!cookieHeader) return '';
  const match = cookieHeader.match(/(?:^|;\s*)wl_brand=([^;]+)/i);
  if (!match?.[1]) return '';
  try {
    return decodeURIComponent(match[1]).trim().toLowerCase();
  } catch {
    return '';
  }
}
