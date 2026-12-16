import type { BlogPostItem, CaseStudyItem, ServicePageItem, SiteContent } from "@/lib/content/types";
import { isRealEmail, isRealPhone } from "@/lib/contact-info";
import { absoluteUrl, SITE_URL } from "@/lib/site";

/**
 * schema.org JSON-LD builders. Only real, visible information goes in:
 * placeholder phone numbers and example emails are filtered out, and the
 * LocalBusiness-style type is only used once a street address is filled in.
 */

type Json = Record<string, unknown>;

export const ORG_ID = `${SITE_URL}/#organization`;
export const WEBSITE_ID = `${SITE_URL}/#website`;

function clean<T extends Json>(obj: T): T {
  for (const key of Object.keys(obj)) {
    const v = obj[key];
    if (v === "" || v === undefined || v === null || (Array.isArray(v) && v.length === 0)) delete obj[key];
  }
  return obj;
}

export function hasPhysicalAddress(content: SiteContent) {
  return Boolean(content.seo.streetAddress && content.seo.locality);
}

export function organizationSchema(content: SiteContent): Json {
  const { brand, seo } = content;
  const local = hasPhysicalAddress(content);
  const type = local ? seo.businessType || "ProfessionalService" : "Organization";
  const logo = absoluteUrl(seo.logo || "/logo.png");

  const org: Json = {
    "@type": type,
    "@id": ORG_ID,
    name: brand.name,
    legalName: seo.legalName,
    url: absoluteUrl("/"),
    description: brand.description,
    slogan: brand.tagline,
    foundingDate: seo.foundingYear,
    logo: { "@type": "ImageObject", url: logo },
    image: logo,
    email: isRealEmail(brand.email) ? brand.email : "",
    telephone: isRealPhone(brand.phone) ? brand.phone : "",
    sameAs: Array.from(new Set([brand.facebook, brand.instagram, brand.linkedin, brand.youtube, ...seo.sameAs].filter(Boolean))),
    areaServed: seo.areaServed.map((name) => ({ "@type": name === "Bangladesh" ? "Country" : "Place", name })),
  };

  if (local) {
    org.address = clean({
      "@type": "PostalAddress",
      streetAddress: seo.streetAddress,
      addressLocality: seo.locality,
      addressRegion: seo.region,
      postalCode: seo.postalCode,
      addressCountry: seo.country || "BD",
    });
    const lat = Number(seo.latitude);
    const lng = Number(seo.longitude);
    if (seo.latitude && seo.longitude && Number.isFinite(lat) && Number.isFinite(lng)) {
      org.geo = { "@type": "GeoCoordinates", latitude: lat, longitude: lng };
    }
    org.hasMap = seo.mapsUrl;
    org.openingHours = seo.openingHours;
    org.priceRange = seo.priceRange;
  } else if (isRealPhone(brand.phone) || isRealEmail(brand.email)) {
    org.contactPoint = clean({
      "@type": "ContactPoint",
      contactType: "customer service",
      telephone: isRealPhone(brand.phone) ? brand.phone : "",
      email: isRealEmail(brand.email) ? brand.email : "",
      areaServed: seo.country || "BD",
      availableLanguage: ["en", "bn"],
    });
  }
  return clean(org);
}

export function websiteSchema(content: SiteContent): Json {
  return {
    "@type": "WebSite",
    "@id": WEBSITE_ID,
    url: absoluteUrl("/"),
    name: content.brand.name,
    description: content.seo.defaultDescription,
    inLanguage: "en",
    publisher: { "@id": ORG_ID },
  };
}

export type Crumb = { name: string; path: string };

export function breadcrumbSchema(crumbs: Crumb[]): Json {
  return {
    "@type": "BreadcrumbList",
    "@id": `${absoluteUrl(crumbs[crumbs.length - 1]?.path ?? "/")}#breadcrumb`,
    itemListElement: crumbs.map((c, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: c.name,
      item: absoluteUrl(c.path),
    })),
  };
}

export function webPageSchema(input: {
  path: string;
  name: string;
  description: string;
  type?: "WebPage" | "AboutPage" | "ContactPage" | "CollectionPage";
  crumbs?: Crumb[];
  image?: string;
}): Json {
  const url = absoluteUrl(input.path);
  return clean({
    "@type": input.type ?? "WebPage",
    "@id": `${url}#webpage`,
    url,
    name: input.name,
    description: input.description,
    inLanguage: "en",
    isPartOf: { "@id": WEBSITE_ID },
    about: { "@id": ORG_ID },
    primaryImageOfPage: input.image ? { "@type": "ImageObject", url: absoluteUrl(input.image) } : undefined,
    breadcrumb: input.crumbs ? { "@id": `${url}#breadcrumb` } : undefined,
  });
}

export function serviceSchema(page: ServicePageItem, path: string): Json {
  return clean({
    "@type": "Service",
    "@id": `${absoluteUrl(path)}#service`,
    name: page.name,
    serviceType: page.name,
    description: page.excerpt,
    url: absoluteUrl(path),
    image: page.image ? absoluteUrl(page.image) : undefined,
    provider: { "@id": ORG_ID },
    areaServed: { "@type": "Country", name: "Bangladesh" },
    hasOfferCatalog:
      page.deliverables.length > 0
        ? {
            "@type": "OfferCatalog",
            name: `${page.name} — what's included`,
            itemListElement: page.deliverables.map((d) => ({
              "@type": "Offer",
              itemOffered: { "@type": "Service", name: d },
            })),
          }
        : undefined,
  });
}

export function blogPostingSchema(post: BlogPostItem, path: string, description: string): Json {
  const url = absoluteUrl(path);
  const isOrgAuthor = /team|digital inventory/i.test(post.author) || !post.author;
  return clean({
    "@type": "BlogPosting",
    "@id": `${url}#article`,
    headline: post.title.slice(0, 110),
    description,
    image: post.thumbnail ? [absoluteUrl(post.thumbnail)] : undefined,
    datePublished: post.publishedAt,
    dateModified: post.updatedAt || post.publishedAt,
    author: isOrgAuthor
      ? { "@type": "Organization", name: post.author || "Digital Inventory BD", url: absoluteUrl("/about") }
      : { "@type": "Person", name: post.author },
    publisher: { "@id": ORG_ID },
    mainEntityOfPage: { "@id": `${url}#webpage` },
    articleSection: post.category,
    inLanguage: "en",
    isPartOf: { "@id": WEBSITE_ID },
  });
}

export function caseStudySchema(study: CaseStudyItem, path: string, description: string): Json {
  const url = absoluteUrl(path);
  return clean({
    "@type": "Article",
    "@id": `${url}#article`,
    headline: study.title.slice(0, 110),
    description,
    image: study.thumbnail ? [absoluteUrl(study.thumbnail)] : undefined,
    author: { "@id": ORG_ID },
    publisher: { "@id": ORG_ID },
    mainEntityOfPage: { "@id": `${url}#webpage` },
    about: study.industry,
  });
}

export function itemListSchema(name: string, items: { name: string; path: string }[]): Json {
  return {
    "@type": "ItemList",
    name,
    itemListElement: items.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      url: absoluteUrl(item.path),
    })),
  };
}
