// The site's public address for canonicals, OG URLs, schema and sitemap links.
// Always https and without "www" (www is 301-redirected to the bare domain in .htaccess).
export const DEFAULT_SITE_ORIGIN = 'https://vantadubai.com';

// Old template domain that must never appear in canonicals or schema
const BLOCKED_HOSTS = /(^|\.)aerostore\.com$/i;

export const getSiteOrigin = (seoSettings) => {
  const configured = String(seoSettings?.siteUrl || '').trim();
  if (configured) {
    try {
      const url = new URL(configured);
      const host = url.hostname.replace(/^www\./i, '');
      if (!BLOCKED_HOSTS.test(host) && !/^(localhost|127\.0\.0\.1)$/.test(host)) {
        return `https://${host}`;
      }
    } catch (_) {}
  }
  return DEFAULT_SITE_ORIGIN;
};

// Canonical URL for a path on this site: no query string, no trailing slash except the homepage
export const canonicalFor = (seoSettings, path = '/') => {
  const clean = ('/' + String(path || '/').split(/[?#]/)[0]).replace(/\/{2,}/g, '/');
  const normalized = clean.length > 1 ? clean.replace(/\/+$/, '') : '/';
  return `${getSiteOrigin(seoSettings)}${normalized}`;
};
