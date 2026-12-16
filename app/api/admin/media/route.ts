import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth-guards";
import { listMedia, recordMedia } from "@/lib/media";

/** GET /api/admin/media?kind=image|video&q=… — admin only. The media library. */
export async function GET(req: Request) {
  const check = await requireAdminApi();
  if (!check.ok) return check.response;
  const url = new URL(req.url);
  const kindParam = url.searchParams.get("kind");
  const kind = kindParam === "image" || kindParam === "video" ? kindParam : undefined;
  try {
    const items = await listMedia({ kind, search: url.searchParams.get("q")?.slice(0, 80) || undefined });
    return NextResponse.json({ items });
  } catch (error) {
    console.error("[api/admin/media] list failed", error);
    return NextResponse.json({ error: "Could not load the media library. Run `npm run db:push` to create the table." }, { status: 500 });
  }
}

const UPLOAD_HOST = /^https:\/\/([a-z0-9-]+\.ufs\.sh|utfs\.io)\//i;

/** POST /api/admin/media — admin only. The browser reports a finished UploadThing upload. */
export async function POST(req: Request) {
  const check = await requireAdminApi();
  if (!check.ok) return check.response;
  const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  const files = Array.isArray(body?.files) ? (body.files as Record<string, unknown>[]).slice(0, 25) : [];
  let saved = 0;
  for (const f of files) {
    const key = typeof f.key === "string" ? f.key : "";
    const url = typeof f.url === "string" ? f.url : "";
    if (!key || !UPLOAD_HOST.test(url)) continue;
    try {
      await recordMedia({
        key,
        url,
        name: typeof f.name === "string" ? f.name : key,
        type: typeof f.type === "string" ? f.type : "",
        size: typeof f.size === "number" ? f.size : 0,
        uploadedBy: check.session.user.id,
      });
      saved++;
    } catch (error) {
      console.error("[api/admin/media] record failed", error);
    }
  }
  return NextResponse.json({ saved });
}
