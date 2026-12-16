import { NextResponse } from "next/server";
import { UTApi } from "uploadthing/server";
import { requireAdminApi } from "@/lib/auth-guards";
import { deleteMediaRow, updateMediaAlt } from "@/lib/media";

type Ctx = { params: Promise<{ id: string }> };

/** PATCH /api/admin/media/:id — admin only. Body: { alt: string } */
export async function PATCH(req: Request, { params }: Ctx) {
  const check = await requireAdminApi();
  if (!check.ok) return check.response;
  const { id } = await params;
  const body = (await req.json().catch(() => null)) as { alt?: unknown } | null;
  if (typeof body?.alt !== "string") return NextResponse.json({ error: "alt must be text" }, { status: 400 });
  const ok = await updateMediaAlt(id, body.alt.trim());
  return ok ? NextResponse.json({ ok: true }) : NextResponse.json({ error: "File not found" }, { status: 404 });
}

/** DELETE /api/admin/media/:id — admin only. Removes the file from UploadThing and the library. */
export async function DELETE(_req: Request, { params }: Ctx) {
  const check = await requireAdminApi();
  if (!check.ok) return check.response;
  const { id } = await params;
  const row = await deleteMediaRow(id);
  if (!row) return NextResponse.json({ error: "File not found" }, { status: 404 });
  try {
    await new UTApi().deleteFiles(row.key);
  } catch (error) {
    // The library entry is gone either way; the file can also be removed in the UploadThing dashboard.
    console.error("[api/admin/media] UploadThing delete failed", error);
  }
  return NextResponse.json({ ok: true });
}
