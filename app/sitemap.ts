import type { MetadataRoute } from "next";
import { connection } from "next/server";
import { hasCaseStudyPage, publishedPosts } from "@/lib/content/queries";
import { getSiteData } from "@/lib/content/store";
import { absoluteUrl, NO_INDEX, ROUTES } from "@/lib/site";

/**
 * /sitemap.xml — every indexable public page, built from live content so new
 * posts, service pages and case studies appear automatically. Dashboard, auth
 * and API URLs are never listed.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  await connection();
  if (NO_INDEX) return [];
  const { content, customPages } = await getSiteData();
  const posts = publishedPosts(content);
  const latestPost = posts[0]?.updatedAt || posts[0]?.publishedAt;

  const entry = (path: string, priority: number, changeFrequency: "weekly" | "monthly" | "yearly", lastModified?: string) => ({
    url: absoluteUrl(path),
    priority,
    changeFrequency,
    ...(lastModified ? { lastModified: new Date(`${lastModified}T00:00:00Z`) } : {}),
  });

  return [
    entry(ROUTES.home, 1, "weekly"),
    entry(ROUTES.services, 0.9, "monthly"),
    ...content.servicePages.filter((s) => s.body.trim()).map((s) => entry(ROUTES.service(s.id), 0.9, "monthly")),
    entry(ROUTES.about, 0.7, "yearly"),
    entry(ROUTES.caseStudies, 0.7, "monthly"),
    ...content.caseStudies.filter(hasCaseStudyPage).map((s) => entry(ROUTES.caseStudy(s.id), 0.6, "yearly")),
    entry(ROUTES.blog, 0.8, "weekly", latestPost),
    ...posts.map((p) => entry(ROUTES.post(p.id), 0.7, "monthly", p.updatedAt || p.publishedAt)),
    entry(ROUTES.contact, 0.8, "yearly"),
    ...customPages.filter((p) => p.published).map((p) => entry(`/${p.slug}`, 0.6, "monthly", p.updatedAt.slice(0, 10))),
  ];
}
