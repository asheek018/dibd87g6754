import { count, desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { contactMessage, type ContactMessage } from "@/db/schema";

export async function listMessages(limit = 200): Promise<ContactMessage[]> {
  return db.select().from(contactMessage).orderBy(desc(contactMessage.createdAt)).limit(limit);
}

export async function countUnreadMessages(): Promise<number> {
  try {
    const [row] = await db.select({ value: count() }).from(contactMessage).where(eq(contactMessage.read, false));
    return Number(row?.value ?? 0);
  } catch {
    // Table not created yet (run `npm run db:push`).
    return 0;
  }
}

export async function setMessageRead(id: string, read: boolean) {
  const rows = await db.update(contactMessage).set({ read }).where(eq(contactMessage.id, id)).returning({ id: contactMessage.id });
  return rows.length > 0;
}

export async function deleteMessage(id: string) {
  const rows = await db.delete(contactMessage).where(eq(contactMessage.id, id)).returning({ id: contactMessage.id });
  return rows.length > 0;
}
