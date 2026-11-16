import type { Metadata } from "next";
import { DashboardNav } from "@/components/dashboard/DashboardNav";
import { requireAdminPage } from "@/lib/auth-guards";

export const metadata: Metadata = {
  title: { default: "Dashboard", template: "%s · Dashboard | Digital Inventory BD" },
  robots: { index: false, follow: false },
};

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  // Real gate: only signed-in admins get past this point.
  const session = await requireAdminPage();

  return (
    <div className="min-h-screen bg-ink text-cream lg:flex">
      <DashboardNav userName={session.user.name} userEmail={session.user.email} />
      <main id="main" className="min-w-0 flex-1 px-4 py-8 sm:px-8 lg:px-10 lg:py-10">
        <div className="mx-auto max-w-6xl">{children}</div>
      </main>
    </div>
  );
}
