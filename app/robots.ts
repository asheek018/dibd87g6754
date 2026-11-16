import type { MetadataRoute } from "next";
import { absoluteUrl, NO_INDEX, SITE_URL } from "@/lib/site";

/**
 * /robots.txt — keeps crawlers out of the admin dashboard and API. Login and
 * register pages stay crawlable so search engines can see their noindex tag.
 * Set SEO_NOINDEX=true on staging to block everything.
 */
export default function robots(): MetadataRoute.Robots {
  if (NO_INDEX) {
    return { rules: [{ userAgent: "*", disallow: "/" }] };
  }
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/dashboard", "/dashboard/", "/api/"],
      },
    ],
    sitemap: absoluteUrl("/sitemap.xml"),
    host: SITE_URL,
  };
}
