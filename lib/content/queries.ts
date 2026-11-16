import { ROUTES } from "@/lib/site";
import type { BlogPostItem, CaseStudyItem, SiteContent } from "./types";

/** Today's date as YYYY-MM-DD in Bangladesh time (UTC+6). */
function todayInDhaka() {
  return new Date(Date.now() + 6 * 60 * 60 * 1000).toISOString().slice(0, 10);
}

/** Posts that have content and a publish date that isn't in the future, newest first. */
export function publishedPosts(content: SiteContent): BlogPostItem[] {
  const today = todayInDhaka();
  return content.blogPosts
    .filter((p) => p.body.trim().length > 0 && p.publishedAt && p.publishedAt <= today)
    .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
}

export function findPost(content: SiteContent, slug: string) {
  return publishedPosts(content).find((p) => p.id === slug);
}

/** Up to `limit` other posts, preferring the same category. */
export function relatedPosts(content: SiteContent, post: BlogPostItem, limit = 3) {
  const others = publishedPosts(content).filter((p) => p.id !== post.id);
  const same = others.filter((p) => post.category && p.category === post.category);
  const rest = others.filter((p) => !same.includes(p));
  return [...same, ...rest].slice(0, limit);
}

export function hasCaseStudyPage(study: CaseStudyItem) {
  return study.body.trim().length > 0;
}

export function caseStudyHref(study: CaseStudyItem) {
  if (hasCaseStudyPage(study)) return ROUTES.caseStudy(study.id);
  return study.href || ROUTES.contact;
}

export function findCaseStudy(content: SiteContent, slug: string) {
  return content.caseStudies.find((s) => s.id === slug && hasCaseStudyPage(s));
}

export function findServicePage(content: SiteContent, slug: string) {
  return content.servicePages.find((p) => p.id === slug && p.body.trim().length > 0);
}

export function servicePageLinks(content: SiteContent) {
  return content.servicePages
    .filter((p) => p.body.trim().length > 0)
    .map((p) => ({ label: p.name, href: ROUTES.service(p.id) }));
}

const dateFormat = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

/** "16 November 2026" from "2026-11-16". */
export function formatDate(iso: string) {
  if (!iso) return "";
  const d = new Date(`${iso}T00:00:00Z`);
  return Number.isNaN(d.getTime()) ? iso : dateFormat.format(d);
}
