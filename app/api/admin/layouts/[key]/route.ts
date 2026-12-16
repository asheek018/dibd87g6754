import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth-guards";
import { isLayoutKey } from "@/lib/content/blocks";
import { resetLayout, saveLayout } from "@/lib/content/store";
import { ContentValidationError } from "@/lib/content/validate";

type Ctx = { params: Promise<{ key: string }> };

/** PUT /api/admin/layouts/:key — admin only. Body: { blocks } */
export async function PUT(req: Request, { params }: Ctx) {
  const check = await requireAdminApi();
  if (!check.ok) return check.response;
  const { key } = await params;
  if (!isLayoutKey(key)) return NextResponse.json({ error: "Unknown page" }, { status: 404 });
  const body = (await req.json().catch(() => null)) as { blocks?: unknown } | null;
  if (!body || !("blocks" in body)) return NextResponse.json({ error: "Body must be { blocks }" }, { status: 400 });
  try {
    const blocks = await saveLayout(key, body.blocks, check.session.user.id);
    return NextResponse.json({ blocks });
  } catch (error) {
    if (error instanceof ContentValidationError) return NextResponse.json({ error: error.message, path: error.path }, { status: 422 });
    console.error("[api/admin/layouts] save failed", error);
    return NextResponse.json({ error: "Could not save. Please try again." }, { status: 500 });
  }
}

/** DELETE /api/admin/layouts/:key — admin only. Restores the default layout. */
export async function DELETE(_req: Request, { params }: Ctx) {
  const check = await requireAdminApi();
  if (!check.ok) return check.response;
  const { key } = await params;
  if (!isLayoutKey(key)) return NextResponse.json({ error: "Unknown page" }, { status: 404 });
  const blocks = await resetLayout(key);
  return NextResponse.json({ blocks });
}
