import { eq } from "drizzle-orm";
import { cache } from "react";
import { db } from "@/db";
import { siteContent } from "@/db/schema";
import { DEFAULT_CONTENT } from "./defaults";
import { getSectionDef, SECTIONS } from "./sections";
import type { SectionKey, SiteContent } from "./types";
import { validateSection } from "./validate";

/**
 * Loads all website content. Sections an admin has saved come from the
 * database; everything else falls back to DEFAULT_CONTENT. If the database is
 * unreachable the site still renders with the defaults.
 */
export const getSiteContent = cache(async function getSiteContent(): Promise<SiteContent> {
  const content: SiteContent = structuredClone(DEFAULT_CONTENT);
  try {
    const rows = await db.select().from(siteContent);
    for (const row of rows) {
      const def = getSectionDef(row.key);
      if (!def) continue;
      try {
        // Re-validate stored data so a bad row can never break the page.
        (content as Record<SectionKey, unknown>)[def.key] = validateSection(def, row.data);
      } catch (error) {
        console.error(`[content] Ignoring invalid stored section "${row.key}":`, error);
      }
    }
  } catch (error) {
    console.error("[content] Could not load content from the database, using defaults:", error);
  }
  return content;
});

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
