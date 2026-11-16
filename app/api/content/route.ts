import { NextResponse } from "next/server";
import { getSiteContent } from "@/lib/content/store";

/** GET /api/content — all public website content. */
export async function GET() {
  const content = await getSiteContent();
  return NextResponse.json(content);
}
