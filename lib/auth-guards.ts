import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { NextResponse } from "next/server";
import { cache } from "react";
import { auth } from "@/lib/auth";

/** Session for the current request (deduplicated across layout + page). */
export const getServerSession = cache(async () => auth.api.getSession({ headers: await headers() }));

/** For admin pages: sends guests to /login and non-admins to the homepage. */
export async function requireAdminPage(returnTo = "/dashboard") {
  const session = await getServerSession();
  if (!session) redirect(`/login?redirect=${encodeURIComponent(returnTo)}`);
  if (session.user.role !== "admin") redirect("/");
  return session;
}

type AdminCheck =
  | { ok: true; session: NonNullable<Awaited<ReturnType<typeof getServerSession>>> }
  | { ok: false; response: NextResponse };

/** For API route handlers: returns a 401/403 JSON response when not an admin. */
export async function requireAdminApi(): Promise<AdminCheck> {
  const session = await getServerSession();
  if (!session) {
    return { ok: false, response: NextResponse.json({ error: "Not signed in" }, { status: 401 }) };
  }
  if (session.user.role !== "admin") {
    return { ok: false, response: NextResponse.json({ error: "Admins only" }, { status: 403 }) };
  }
  return { ok: true, session };
}
