import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth-guards";
import { deleteCustomPage, getCustomPageById, saveCustomPage } from "@/lib/content/store";
import { ContentValidationError } from "@/lib/content/validate";

type Ctx = { params: Promise<{ id: string }> };

const ID = /^[a-zA-Z0-9-]{1,40}$/;

/** PUT /api/admin/pages/:id — admin only. Body: { page } */
export async function PUT(req: Request, { params }: Ctx) {
  const check = await requireAdminApi();
  if (!check.ok) return check.response;
  const { id } = await params;
  if (!ID.test(id) || !(await getCustomPageById(id))) return NextResponse.json({ error: "Page not found" }, { status: 404 });
  const body = (await req.json().catch(() => null)) as { page?: unknown } | null;
  if (!body?.page) return NextResponse.json({ error: "Body must be { page }" }, { status: 400 });
  try {
    const page = await saveCustomPage(id, body.page, check.session.user.id);
    return NextResponse.json({ page });
  } catch (error) {
    if (error instanceof ContentValidationError) return NextResponse.json({ error: error.message, path: error.path }, { status: 422 });
    console.error("[api/admin/pages] save failed", error);
    return NextResponse.json({ error: "Could not save the page." }, { status: 500 });
  }
}

/** DELETE /api/admin/pages/:id — admin only. */
export async function DELETE(_req: Request, { params }: Ctx) {
  const check = await requireAdminApi();
  if (!check.ok) return check.response;
  const { id } = await params;
  if (!ID.test(id)) return NextResponse.json({ error: "Page not found" }, { status: 404 });
  const ok = await deleteCustomPage(id);
  return ok ? NextResponse.json({ ok: true }) : NextResponse.json({ error: "Page not found" }, { status: 404 });
}
