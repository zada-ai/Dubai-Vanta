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

// Normalize a route path: leading slash, no query/hash, no trailing slash except '/'
export const normalizePath = (path = '/') => {
  const clean = ('/' + String(path || '/').split(/[?#]/)[0]).replace(/\/{2,}/g, '/');
  return clean.length > 1 ? clean.replace(/\/+$/, '') : '/';
};

// Canonical URL for a path on this site: checks Super Admin customCanonicals first, then pageSeo, then self-referencing non-www
export const canonicalFor = (seoSettings, path = '/') => {
  const normalized = normalizePath(path);

  const customList = Array.isArray(seoSettings?.customCanonicals) ? seoSettings.customCanonicals : [];
  const customMatch = customList.find(
    (entry) => entry && entry.enabled !== false && normalizePath(entry.path) === normalized && String(entry.canonicalUrl || '').trim()
  );
  if (customMatch) {
    const val = String(customMatch.canonicalUrl).trim();
    if (/^https?:\/\//i.test(val) && !BLOCKED_HOSTS.test(val)) {
      return val;
    }
  }

  const pages = seoSettings?.pages && typeof seoSettings.pages === 'object' ? Object.values(seoSettings.pages) : [];
  const pageMatch = pages.find(
    (p) => p && normalizePath(p.path || '/') === normalized && String(p.canonicalUrl || '').trim()
  );
  if (pageMatch) {
    const val = String(pageMatch.canonicalUrl).trim();
    if (/^https?:\/\//i.test(val) && !BLOCKED_HOSTS.test(val) && !/^(https?:\/\/)?(localhost|127\.0\.0\.1)/i.test(val)) {
      return val;
    }
  }

  return `${getSiteOrigin(seoSettings)}${normalized}`;
};
