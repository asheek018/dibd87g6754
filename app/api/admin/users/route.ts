import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth-guards";
import { listUsers, type UserFilter } from "@/lib/users";

const FILTERS: UserFilter[] = ["all", "admin", "user", "banned"];

/** GET /api/admin/users?search=&filter=all|admin|user|banned&page=1&pageSize=20 — admin only. */
export async function GET(req: Request) {
  const check = await requireAdminApi();
  if (!check.ok) return check.response;

  const url = new URL(req.url);
  const filterParam = url.searchParams.get("filter") ?? "all";
  const result = await listUsers({
    search: url.searchParams.get("search") ?? undefined,
    filter: FILTERS.includes(filterParam as UserFilter) ? (filterParam as UserFilter) : "all",
    page: Number(url.searchParams.get("page")) || 1,
    pageSize: Number(url.searchParams.get("pageSize")) || 20,
  });
  return NextResponse.json(result);
}
