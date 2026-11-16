import { and, count, desc, eq, gte, ilike, or, type SQL } from "drizzle-orm";
import { db } from "@/db";
import { newsletterSubscriber, user } from "@/db/schema";

export type AdminUserRow = {
  id: string;
  name: string;
  email: string;
  role: string;
  banned: boolean;
  banReason: string | null;
  banExpires: string | null;
  createdAt: string;
};

export type UserFilter = "all" | "admin" | "user" | "banned";

export async function listUsers(opts: { search?: string; filter?: UserFilter; page?: number; pageSize?: number }) {
  const pageSize = Math.min(Math.max(opts.pageSize ?? 20, 1), 100);
  const page = Math.max(opts.page ?? 1, 1);
  const conditions: SQL[] = [];

  const search = opts.search?.trim();
  if (search) {
    const term = `%${search.replace(/[%_\\]/g, (c) => `\\${c}`)}%`;
    const match = or(ilike(user.name, term), ilike(user.email, term));
    if (match) conditions.push(match);
  }
  if (opts.filter === "admin") conditions.push(eq(user.role, "admin"));
  if (opts.filter === "user") conditions.push(eq(user.role, "user"));
  if (opts.filter === "banned") conditions.push(eq(user.banned, true));

  const where = conditions.length ? and(...conditions) : undefined;

  const [rows, [{ total }]] = await Promise.all([
    db
      .select({
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        banned: user.banned,
        banReason: user.banReason,
        banExpires: user.banExpires,
        createdAt: user.createdAt,
      })
      .from(user)
      .where(where)
      .orderBy(desc(user.createdAt))
      .limit(pageSize)
      .offset((page - 1) * pageSize),
    db.select({ total: count() }).from(user).where(where),
  ]);

  type Row = Omit<AdminUserRow, "banned" | "banExpires" | "createdAt"> & {
    banned: boolean | null;
    banExpires: Date | null;
    createdAt: Date;
  };
  const users: AdminUserRow[] = (rows as Row[]).map((r) => ({
    ...r,
    banned: Boolean(r.banned),
    banExpires: r.banExpires ? r.banExpires.toISOString() : null,
    createdAt: r.createdAt.toISOString(),
  }));

  return { users, total, page, pageSize, pageCount: Math.max(1, Math.ceil(total / pageSize)) };
}

export async function getUserStats() {
  const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
  const [[all], [admins], [banned], [recent], [subscribers]] = await Promise.all([
    db.select({ n: count() }).from(user),
    db.select({ n: count() }).from(user).where(eq(user.role, "admin")),
    db.select({ n: count() }).from(user).where(eq(user.banned, true)),
    db.select({ n: count() }).from(user).where(gte(user.createdAt, weekAgo)),
    db.select({ n: count() }).from(newsletterSubscriber),
  ]);
  return {
    total: all.n as number,
    admins: admins.n as number,
    banned: banned.n as number,
    newThisWeek: recent.n as number,
    subscribers: subscribers.n as number,
  };
}

export async function getUserById(id: string) {
  const [row] = await db.select().from(user).where(eq(user.id, id)).limit(1);
  return row ?? null;
}
