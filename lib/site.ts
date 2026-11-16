/**
 * The one place the site's public URL is read. Set NEXT_PUBLIC_SITE_URL (or
 * NEXT_PUBLIC_APP_URL) to your production https:// domain.
 */
function readSiteUrl() {
  const raw = process.env.NEXT_PUBLIC_SITE_URL || process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  try {
    const url = new URL(raw);
    return url.origin;
  } catch {
    return "http://localhost:3000";
  }
}

export const SITE_URL = readSiteUrl();

/** Set SEO_NOINDEX=true on staging or preview deployments to keep them out of search results. */
export const NO_INDEX = process.env.SEO_NOINDEX === "true";

/** Absolute URL for a site path or an already-absolute URL. */
export function absoluteUrl(pathOrUrl = "/") {
  if (/^https?:\/\//i.test(pathOrUrl)) return pathOrUrl;
  return new URL(pathOrUrl.startsWith("/") ? pathOrUrl : `/${pathOrUrl}`, SITE_URL).toString();
}

/** Public routes, used by the sitemap, navigation and breadcrumbs. */
export const ROUTES = {
  home: "/",
  about: "/about",
  services: "/services",
  service: (slug: string) => `/services/${slug}`,
  caseStudies: "/case-studies",
  caseStudy: (slug: string) => `/case-studies/${slug}`,
  blog: "/blog",
  post: (slug: string) => `/blog/${slug}`,
  contact: "/contact",
} as const;
