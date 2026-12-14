export function scoutLandingTarget(host: string, pathname: string, method: string): string | null {
  return host === 'scout.frontporchgrowth.com' && pathname === '/' && (method === 'GET' || method === 'HEAD')
    ? '/street-scout-bundle'
    : null;
}
