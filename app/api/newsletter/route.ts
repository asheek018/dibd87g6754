import { NextResponse } from "next/server";
import { db } from "@/db";
import { newsletterSubscriber } from "@/db/schema";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** POST /api/newsletter — public. Body: { email } */
export async function POST(req: Request) {
  let email = "";
  try {
    const body = (await req.json()) as { email?: unknown };
    email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
  if (!EMAIL.test(email) || email.length > 254) {
    return NextResponse.json({ error: "Please enter a valid email address." }, { status: 422 });
  }
  try {
    await db
      .insert(newsletterSubscriber)
      .values({ id: crypto.randomUUID(), email })
      .onConflictDoNothing({ target: newsletterSubscriber.email });
  } catch (error) {
    console.error("[api/newsletter] insert failed", error);
    return NextResponse.json({ error: "Could not subscribe right now. Please try again later." }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}
