import type { Metadata } from "next";
import type { SeoContent } from "@/lib/content/types";
import { absoluteUrl, NO_INDEX } from "@/lib/site";

export const BRAND_NAME = "Digital Inventory BD";

type BuildMetadataInput = {
  /** Page title. The brand name is appended when it fits and isn't already there. */
  title: string;
  description: string;
  /** Site path of the page, e.g. "/services/seo-services". Used for the canonical URL. */
  path: string;
  seo: SeoContent;
  brandName?: string;
  image?: string;
  imageAlt?: string;
  type?: "website" | "article";
  publishedTime?: string;
  modifiedTime?: string;
  authors?: string[];
  section?: string;
  noIndex?: boolean;
};

/** Trims text to a length at a word boundary (for descriptions built from content). */
export function truncate(text: string, max = 160) {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max - 1);
  return `${cut.slice(0, Math.max(cut.lastIndexOf(" "), max - 20)).replace(/[\s,.;:–-]+$/, "")}…`;
}

export function fullTitle(title: string, brandName = BRAND_NAME) {
  if (title.toLowerCase().includes(brandName.toLowerCase())) return title;
  const withBrand = `${title} | ${brandName}`;
  return withBrand.length <= 65 ? withBrand : title;
}

/** URL of the generated Open Graph image for a page without its own image. */
export function ogImageUrl(title: string, eyebrow?: string) {
  const params = new URLSearchParams({ title: title.slice(0, 120) });
  if (eyebrow) params.set("eyebrow", eyebrow.slice(0, 40));
  return `/og?${params.toString()}`;
}

/**
 * Builds complete page metadata: title, description, canonical URL, Open Graph,
 * X/Twitter card and robots rules. Every public page goes through this.
 */
export function buildMetadata(input: BuildMetadataInput): Metadata {
  const brandName = input.brandName || BRAND_NAME;
  const title = fullTitle(input.title, brandName);
  const description = truncate(input.description, 170);
  const url = absoluteUrl(input.path);
  const imageSrc = input.image || input.seo.ogImage || ogImageUrl(input.title, input.section);
  const imageAlt = input.imageAlt || (input.image ? input.title : input.seo.ogImageAlt) || title;
  const generated = imageSrc.startsWith("/og?");
  const images = [
    {
      url: absoluteUrl(imageSrc),
      alt: imageAlt,
      ...(generated ? { width: 1200, height: 630, type: "image/png" } : {}),
    },
  ];
  const noIndex = NO_INDEX || input.noIndex;
  const twitterHandle = input.seo.twitterHandle
    ? input.seo.twitterHandle.startsWith("@")
      ? input.seo.twitterHandle
      : `@${input.seo.twitterHandle}`
    : undefined;

  return {
    title: { absolute: title },
    description,
    alternates: { canonical: url },
    openGraph: {
      type: input.type ?? "website",
      url,
      siteName: brandName,
      title,
      description,
      locale: "en_US",
      images,
      ...(input.type === "article"
        ? {
            publishedTime: input.publishedTime || undefined,
            modifiedTime: input.modifiedTime || input.publishedTime || undefined,
            authors: input.authors,
            section: input.section,
          }
        : {}),
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: images.map((i) => i.url),
      ...(twitterHandle ? { site: twitterHandle, creator: twitterHandle } : {}),
    },
    robots: noIndex
      ? { index: false, follow: false }
      : {
          index: true,
          follow: true,
          googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 },
        },
  };
}
