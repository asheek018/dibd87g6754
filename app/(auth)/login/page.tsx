import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthForm } from "@/components/auth/AuthForm";
import { AuthShell } from "@/components/auth/AuthShell";
import { getServerSession } from "@/lib/auth-guards";
import { safeRedirect } from "@/lib/safe-redirect";

export const metadata: Metadata = { title: "Log in", robots: { index: false, follow: true } };

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const redirectTo = safeRedirect(params.redirect, "");
  const session = await getServerSession();
  if (session) redirect(session.user.role === "admin" ? "/dashboard" : "/");

  return (
    <AuthShell title="Welcome back" subtitle="Log in to your account.">
      <AuthForm mode="login" redirectTo={redirectTo || undefined} />
    </AuthShell>
  );
}
