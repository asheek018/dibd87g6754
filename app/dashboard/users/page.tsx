import type { Metadata } from "next";
import { PageHeader } from "@/components/dashboard/PageHeader";
import { UsersManager } from "@/components/dashboard/UsersManager";
import { requireAdminPage } from "@/lib/auth-guards";

export const metadata: Metadata = { title: "Users" };

export default async function UsersPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const session = await requireAdminPage("/dashboard/users");
  const params = await searchParams;
  const filter = typeof params.filter === "string" ? params.filter : "all";

  return (
    <>
      <PageHeader
        title="Users"
        description="Search accounts, change roles, ban or remove users. Admins can open the dashboard; users can only log in and out."
      />
      <UsersManager currentUserId={session.user.id} initialFilter={filter} />
    </>
  );
}
