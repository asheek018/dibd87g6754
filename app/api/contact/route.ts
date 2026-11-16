import { NextResponse } from "next/server";
import { db } from "@/db";
import { contactMessage } from "@/db/schema";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function field(body: Record<string, unknown>, key: string, max: number) {
  const v = body[key];
  return typeof v === "string" ? v.trim().slice(0, max) : "";
}

/** POST /api/contact — public. Saves a contact-page message for admins to read in the dashboard. */
export async function POST(req: Request) {
  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  // Honeypot: real visitors never fill this hidden field.
  if (field(body, "website", 200)) return NextResponse.json({ ok: true });

  const name = field(body, "name", 120);
  const email = field(body, "email", 254).toLowerCase();
  const phone = field(body, "phone", 40);
  const company = field(body, "company", 160);
  const service = field(body, "service", 160);
  const message = field(body, "message", 5000);

  if (name.length < 2) return NextResponse.json({ error: "Please enter your name." }, { status: 422 });
  if (!EMAIL.test(email)) return NextResponse.json({ error: "Please enter a valid email address." }, { status: 422 });
  if (message.length < 10) return NextResponse.json({ error: "Please tell us a little more (at least 10 characters)." }, { status: 422 });

  try {
    await db.insert(contactMessage).values({
      id: crypto.randomUUID(),
      name,
      email,
      phone: phone || null,
      company: company || null,
      service: service || null,
      message,
    });
  } catch (error) {
    console.error("[api/contact] insert failed", error);
    return NextResponse.json({ error: "Could not send your message right now. Please try again later." }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}
