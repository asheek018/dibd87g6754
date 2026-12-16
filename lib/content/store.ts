import { eq } from "drizzle-orm";
import { cache } from "react";
import { db } from "@/db";
import { siteContent } from "@/db/schema";
import { DEFAULT_CONTENT } from "./defaults";
import { getSectionDef, SECTIONS } from "./sections";
import type { SectionKey, SiteContent } from "./types";
import {
  type Block,
  type CustomPage,
  DEFAULT_LAYOUTS,
  isLayoutKey,
  LAYOUT_PAGES,
  type LayoutKey,
  validateBlocks,
  validateCustomPage,
} from "./blocks";
import { ContentValidationError, validateSection } from "./validate";

export type SiteData = {
  content: SiteContent;
  layouts: Record<LayoutKey, Block[]>;
  customPages: CustomPage[];
};

const LAYOUT_PREFIX = "layout:";
const PAGE_PREFIX = "page:";

/**
 * Loads everything the public site needs in one query: section content,
 * page layouts and custom pages. Anything not saved by an admin falls back to
 * the defaults, and if the database is unreachable the site still renders.
 */
export const getSiteData = cache(async function getSiteData(): Promise<SiteData> {
  const content: SiteContent = structuredClone(DEFAULT_CONTENT);
  const layouts = structuredClone(DEFAULT_LAYOUTS);
  const customPages: CustomPage[] = [];
  try {
    const rows: { key: string; data: unknown }[] = await db.select({ key: siteContent.key, data: siteContent.data }).from(siteContent);
    for (const row of rows) {
      try {
        if (row.key.startsWith(LAYOUT_PREFIX)) {
          const key = row.key.slice(LAYOUT_PREFIX.length);
          if (!isLayoutKey(key)) continue;
          const page = LAYOUT_PAGES.find((p) => p.key === key)!;
          layouts[key] = validateBlocks(row.data, { requireMain: page.hasMain });
          continue;
        }
        if (row.key.startsWith(PAGE_PREFIX)) {
          customPages.push(validateCustomPage(row.data, row.key.slice(PAGE_PREFIX.length)));
          continue;
        }
        const def = getSectionDef(row.key);
        if (!def) continue;
        // Object sections saved before a field existed get that field's default value.
        const stored =
          def.kind === "object" && row.data && typeof row.data === "object" && !Array.isArray(row.data)
            ? { ...(DEFAULT_CONTENT[def.key] as object), ...(row.data as object) }
            : row.data;
        // Re-validate stored data so a bad row can never break the page.
        (content as Record<SectionKey, unknown>)[def.key] = validateSection(def, stored);
      } catch (error) {
        console.error(`[content] Ignoring invalid stored entry "${row.key}":`, error);
      }
    }
  } catch (error) {
    console.error("[content] Could not load content from the database, using defaults:", error);
  }
  customPages.sort((a, b) => a.title.localeCompare(b.title));
  return { content, layouts, customPages };
});

/** All website section content (see getSiteData). */
export async function getSiteContent(): Promise<SiteContent> {
  return (await getSiteData()).content;
}

/* ---------------- layouts ---------------- */

export async function saveLayout(key: LayoutKey, blocks: unknown, userId: string) {
  const page = LAYOUT_PAGES.find((p) => p.key === key)!;
  const clean = validateBlocks(blocks, { requireMain: page.hasMain });
  await upsert(`${LAYOUT_PREFIX}${key}`, clean, userId);
  return clean;
}

export async function resetLayout(key: LayoutKey) {
  await db.delete(siteContent).where(eq(siteContent.key, `${LAYOUT_PREFIX}${key}`));
  return DEFAULT_LAYOUTS[key];
}

export async function getLayoutStatuses() {
  const rows: { key: string; updatedAt: Date }[] = await db
    .select({ key: siteContent.key, updatedAt: siteContent.updatedAt })
    .from(siteContent);
  const byKey = new Map(rows.map((r) => [r.key, r.updatedAt]));
  return LAYOUT_PAGES.map((p) => ({ ...p, customized: byKey.has(`${LAYOUT_PREFIX}${p.key}`), updatedAt: byKey.get(`${LAYOUT_PREFIX}${p.key}`) ?? null }));
}

/* ---------------- custom pages ---------------- */

export async function getCustomPageById(id: string): Promise<CustomPage | null> {
  const rows: { data: unknown }[] = await db.select({ data: siteContent.data }).from(siteContent).where(eq(siteContent.key, `${PAGE_PREFIX}${id}`));
  if (!rows[0]) return null;
  try {
    return validateCustomPage(rows[0].data, id);
  } catch {
    return null;
  }
}

/** Creates or updates a custom page. Throws ContentValidationError on bad input or a taken address. */
export async function saveCustomPage(id: string, input: unknown, userId: string) {
  const page = validateCustomPage(input, id, { touch: true });
  const { customPages } = await loadPagesFresh();
  const clash = customPages.find((p) => p.slug === page.slug && p.id !== id);
  if (clash) throw new ContentValidationError(`Another page (“${clash.title}”) already uses /${page.slug}`, "page.slug");
  await upsert(`${PAGE_PREFIX}${id}`, page, userId);
  return page;
}

export async function deleteCustomPage(id: string) {
  const rows = await db.delete(siteContent).where(eq(siteContent.key, `${PAGE_PREFIX}${id}`)).returning({ key: siteContent.key });
  return rows.length > 0;
}

/** Custom pages straight from the database (not the per-request cache). */
async function loadPagesFresh() {
  const rows: { key: string; data: unknown }[] = await db.select({ key: siteContent.key, data: siteContent.data }).from(siteContent);
  const customPages: CustomPage[] = [];
  for (const row of rows) {
    if (!row.key.startsWith(PAGE_PREFIX)) continue;
    try {
      customPages.push(validateCustomPage(row.data, row.key.slice(PAGE_PREFIX.length)));
    } catch {
      // skip broken rows
    }
  }
  return { customPages };
}

export async function listCustomPages() {
  return (await loadPagesFresh()).customPages.sort((a, b) => a.title.localeCompare(b.title));
}

async function upsert(key: string, data: unknown, userId: string) {
  await db
    .insert(siteContent)
    .values({ key, data, updatedBy: userId })
    .onConflictDoUpdate({
      target: siteContent.key,
      set: { data, updatedBy: userId, updatedAt: new Date() },
    });
}

export type SectionStatus = {
  key: SectionKey;
  title: string;
  description: string;
  customized: boolean;
  updatedAt: Date | null;
};

export async function getSectionStatuses(): Promise<SectionStatus[]> {
  const rows = await db
    .select({ key: siteContent.key, updatedAt: siteContent.updatedAt })
    .from(siteContent);
  const byKey = new Map<string, Date>(rows.map((r: { key: string; updatedAt: Date }) => [r.key, r.updatedAt]));
  return SECTIONS.map((s) => ({
    key: s.key,
    title: s.title,
    description: s.description,
    customized: byKey.has(s.key),
    updatedAt: byKey.get(s.key) ?? null,
  }));
}

export async function getSection<K extends SectionKey>(key: K): Promise<SiteContent[K]> {
  const all = await getSiteContent();
  return all[key];
}

/** Validates then upserts one section. Throws ContentValidationError on bad input. */
export async function saveSection(key: SectionKey, data: unknown, userId: string) {
  const def = getSectionDef(key);
  if (!def) throw new Error(`Unknown section: ${key}`);
  const clean = validateSection(def, data);
  await db
    .insert(siteContent)
    .values({ key, data: clean, updatedBy: userId })
    .onConflictDoUpdate({
      target: siteContent.key,
      set: { data: clean, updatedBy: userId, updatedAt: new Date() },
    });
  return clean;
}

/** Removes the saved override so the section shows the defaults again. */
export async function resetSection(key: SectionKey) {
  await db.delete(siteContent).where(eq(siteContent.key, key));
  return DEFAULT_CONTENT[key];
}
