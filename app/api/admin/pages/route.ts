import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth-guards";
import { listCustomPages, saveCustomPage } from "@/lib/content/store";
import { ContentValidationError } from "@/lib/content/validate";

/** GET /api/admin/pages — admin only. Custom pages. */
export async function GET() {
  const check = await requireAdminApi();
  if (!check.ok) return check.response;
  return NextResponse.json({ pages: await listCustomPages() });
}

/** POST /api/admin/pages — admin only. Creates a custom page. Body: { page } */
export async function POST(req: Request) {
  const check = await requireAdminApi();
  if (!check.ok) return check.response;
  const body = (await req.json().catch(() => null)) as { page?: unknown } | null;
  if (!body?.page) return NextResponse.json({ error: "Body must be { page }" }, { status: 400 });
  try {
    const page = await saveCustomPage(crypto.randomUUID().slice(0, 12), body.page, check.session.user.id);
    return NextResponse.json({ page }, { status: 201 });
  } catch (error) {
    if (error instanceof ContentValidationError) return NextResponse.json({ error: error.message, path: error.path }, { status: 422 });
    console.error("[api/admin/pages] create failed", error);
    return NextResponse.json({ error: "Could not create the page." }, { status: 500 });
  }
}
