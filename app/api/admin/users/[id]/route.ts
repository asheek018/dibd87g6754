import { and, eq, ne } from "drizzle-orm";
import { headers } from "next/headers";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { user } from "@/db/schema";
import { auth } from "@/lib/auth";
import { requireAdminApi } from "@/lib/auth-guards";
import { getUserById } from "@/lib/users";

type Ctx = { params: Promise<{ id: string }> };

type PatchBody =
  | { action: "update"; name?: string; email?: string; role?: "user" | "admin" }
  | { action: "ban"; reason?: string; days?: number | null }
  | { action: "unban" };

function fail(message: string, status = 400) {
  return NextResponse.json({ error: message }, { status });
}

function errorMessage(error: unknown) {
  if (error && typeof error === "object" && "message" in error && typeof error.message === "string" && error.message) {
    return error.message;
  }
  return "Something went wrong. Please try again.";
}

/** GET /api/admin/users/:id — admin only. */
export async function GET(_req: Request, { params }: Ctx) {
  const check = await requireAdminApi();
  if (!check.ok) return check.response;
  const { id } = await params;
  const target = await getUserById(id);
  if (!target) return fail("User not found", 404);
  return NextResponse.json({
    id: target.id,
    name: target.name,
    email: target.email,
    role: target.role,
    banned: Boolean(target.banned),
    banReason: target.banReason,
    banExpires: target.banExpires,
    createdAt: target.createdAt,
  });
}

/**
 * PATCH /api/admin/users/:id — admin only.
 * Body: { action: "update", name?, email?, role? } | { action: "ban", reason?, days? } | { action: "unban" }
 */
export async function PATCH(req: Request, { params }: Ctx) {
  const check = await requireAdminApi();
  if (!check.ok) return check.response;
  const { id } = await params;
  const isSelf = id === check.session.user.id;

  let body: PatchBody;
  try {
    body = (await req.json()) as PatchBody;
  } catch {
    return fail("Invalid JSON");
  }

  const target = await getUserById(id);
  if (!target) return fail("User not found", 404);
  const requestHeaders = await headers();

  try {
    if (body.action === "update") {
      const data: { name?: string; email?: string } = {};
      if (typeof body.name === "string") {
        const name = body.name.trim();
        if (name.length < 1 || name.length > 100) return fail("Name must be 1–100 characters");
        if (name !== target.name) data.name = name;
      }
      if (typeof body.email === "string") {
        const email = body.email.trim().toLowerCase();
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) return fail("Enter a valid email address");
        if (email !== target.email) {
          const [taken] = await db
            .select({ id: user.id })
            .from(user)
            .where(and(eq(user.email, email), ne(user.id, id)))
            .limit(1);
          if (taken) return fail("Another account already uses that email", 409);
          data.email = email;
        }
      }
      if (Object.keys(data).length > 0) {
        await auth.api.adminUpdateUser({ body: { userId: id, data }, headers: requestHeaders });
      }
      if (body.role && body.role !== target.role) {
        if (body.role !== "user" && body.role !== "admin") return fail("Role must be user or admin");
        if (isSelf) return fail("You can't change your own role");
        await auth.api.setRole({ body: { userId: id, role: body.role }, headers: requestHeaders });
      }
    } else if (body.action === "ban") {
      if (isSelf) return fail("You can't ban yourself");
      const reason = typeof body.reason === "string" ? body.reason.trim().slice(0, 300) : "";
      const days = typeof body.days === "number" && body.days > 0 ? Math.min(Math.round(body.days), 3650) : null;
      await auth.api.banUser({
        body: {
          userId: id,
          banReason: reason || undefined,
          banExpiresIn: days ? days * 24 * 60 * 60 : undefined,
        },
        headers: requestHeaders,
      });
    } else if (body.action === "unban") {
      await auth.api.unbanUser({ body: { userId: id }, headers: requestHeaders });
    } else {
      return fail("Unknown action");
    }
  } catch (error) {
    console.error("[api/admin/users] update failed", error);
    return fail(errorMessage(error));
  }

  const updated = await getUserById(id);
  return NextResponse.json({ ok: true, user: updated });
}

/** DELETE /api/admin/users/:id — admin only. Permanently deletes the user and their sessions. */
export async function DELETE(_req: Request, { params }: Ctx) {
  const check = await requireAdminApi();
  if (!check.ok) return check.response;
  const { id } = await params;
  if (id === check.session.user.id) return fail("You can't delete your own account here");

  const target = await getUserById(id);
  if (!target) return fail("User not found", 404);

  try {
    await auth.api.removeUser({ body: { userId: id }, headers: await headers() });
  } catch (error) {
    console.error("[api/admin/users] delete failed", error);
    return fail(errorMessage(error));
  }
  return NextResponse.json({ ok: true });
}
