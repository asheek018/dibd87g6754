import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth-guards";
import { getSiteContent, resetSection, saveSection } from "@/lib/content/store";
import { isSectionKey } from "@/lib/content/sections";
import { ContentValidationError } from "@/lib/content/validate";

type Ctx = { params: Promise<{ section: string }> };

/** GET /api/content/:section — public. */
export async function GET(_req: Request, { params }: Ctx) {
  const { section } = await params;
  if (!isSectionKey(section)) return NextResponse.json({ error: "Unknown section" }, { status: 404 });
  const content = await getSiteContent();
  return NextResponse.json({ section, data: content[section] });
}

/** PUT /api/content/:section — admin only. Body: { data } */
export async function PUT(req: Request, { params }: Ctx) {
  const check = await requireAdminApi();
  if (!check.ok) return check.response;

  const { section } = await params;
  if (!isSectionKey(section)) return NextResponse.json({ error: "Unknown section" }, { status: 404 });

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }
  if (!body || typeof body !== "object" || !("data" in body)) {
    return NextResponse.json({ error: "Body must be { data }" }, { status: 400 });
  }

  try {
    const data = await saveSection(section, (body as { data: unknown }).data, check.session.user.id);
    return NextResponse.json({ section, data });
  } catch (error) {
    if (error instanceof ContentValidationError) {
      return NextResponse.json({ error: error.message, path: error.path }, { status: 422 });
    }
    console.error("[api/content] save failed", error);
    return NextResponse.json({ error: "Could not save. Please try again." }, { status: 500 });
  }
}

/** DELETE /api/content/:section — admin only. Restores the default content. */
export async function DELETE(_req: Request, { params }: Ctx) {
  const check = await requireAdminApi();
  if (!check.ok) return check.response;

  const { section } = await params;
  if (!isSectionKey(section)) return NextResponse.json({ error: "Unknown section" }, { status: 404 });
  const data = await resetSection(section);
  return NextResponse.json({ section, data });
}
