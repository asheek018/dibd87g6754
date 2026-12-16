import { and, desc, eq, ilike } from "drizzle-orm";
import { db } from "@/db";
import { media, type MediaRow } from "@/db/schema";

export type MediaItem = {
  id: string;
  key: string;
  url: string;
  name: string;
  type: string;
  size: number;
  alt: string | null;
  createdAt: string;
};

function toItem(row: MediaRow): MediaItem {
  return { ...row, createdAt: row.createdAt.toISOString() };
}

export type NewMedia = { key: string; url: string; name: string; type: string; size: number; uploadedBy?: string | null };

/** Records an uploaded file. Safe to call twice for the same file (from the upload callback and the browser). */
export async function recordMedia(file: NewMedia) {
  await db
    .insert(media)
    .values({
      id: crypto.randomUUID(),
      key: file.key,
      url: file.url,
      name: file.name.slice(0, 200),
      type: file.type.slice(0, 100) || "application/octet-stream",
      size: Math.max(0, Math.round(file.size || 0)),
      uploadedBy: file.uploadedBy ?? null,
    })
    .onConflictDoNothing({ target: media.key });
}

export async function listMedia(opts: { kind?: "image" | "video"; search?: string; limit?: number } = {}): Promise<MediaItem[]> {
  const filters = [
    opts.kind ? ilike(media.type, `${opts.kind}/%`) : undefined,
    opts.search ? ilike(media.name, `%${opts.search.replace(/[%_]/g, "")}%`) : undefined,
  ].filter(Boolean);
  const rows: MediaRow[] = await db
    .select()
    .from(media)
    .where(filters.length ? and(...filters) : undefined)
    .orderBy(desc(media.createdAt))
    .limit(Math.min(opts.limit ?? 200, 500));
  return rows.map(toItem);
}

export async function updateMediaAlt(id: string, alt: string) {
  const rows = await db.update(media).set({ alt: alt.slice(0, 200) || null }).where(eq(media.id, id)).returning({ id: media.id });
  return rows.length > 0;
}

export async function deleteMediaRow(id: string): Promise<MediaRow | null> {
  const rows: MediaRow[] = await db.delete(media).where(eq(media.id, id)).returning();
  return rows[0] ?? null;
}
