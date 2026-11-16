import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthForm } from "@/components/auth/AuthForm";
import { AuthShell } from "@/components/auth/AuthShell";
import { getServerSession } from "@/lib/auth-guards";

export const metadata: Metadata = { title: "Create account", robots: { index: false, follow: true } };

export default async function RegisterPage() {
  const session = await getServerSession();
  if (session) redirect(session.user.role === "admin" ? "/dashboard" : "/");

  return (
    <AuthShell title="Create your account" subtitle="It only takes a minute.">
      <AuthForm mode="register" />
    </AuthShell>
  );
}
