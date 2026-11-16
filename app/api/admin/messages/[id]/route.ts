import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth-guards";
import { deleteMessage, setMessageRead } from "@/lib/messages";

type Ctx = { params: Promise<{ id: string }> };

/** PATCH /api/admin/messages/:id — admin only. Body: { read: boolean } */
export async function PATCH(req: Request, { params }: Ctx) {
  const check = await requireAdminApi();
  if (!check.ok) return check.response;
  const { id } = await params;
  const body = (await req.json().catch(() => null)) as { read?: unknown } | null;
  if (typeof body?.read !== "boolean") return NextResponse.json({ error: "read must be true or false" }, { status: 400 });
  const ok = await setMessageRead(id, body.read);
  return ok ? NextResponse.json({ ok: true }) : NextResponse.json({ error: "Message not found" }, { status: 404 });
}

/** DELETE /api/admin/messages/:id — admin only. */
export async function DELETE(_req: Request, { params }: Ctx) {
  const check = await requireAdminApi();
  if (!check.ok) return check.response;
  const { id } = await params;
  const ok = await deleteMessage(id);
  return ok ? NextResponse.json({ ok: true }) : NextResponse.json({ error: "Message not found" }, { status: 404 });
}
