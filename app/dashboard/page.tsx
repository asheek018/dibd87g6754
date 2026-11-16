import Link from "next/link";
import { ArrowRight, Ban, FileText, Inbox, Mail, ShieldCheck, UserPlus, Users } from "lucide-react";
import { PageHeader } from "@/components/dashboard/PageHeader";
import { requireAdminPage } from "@/lib/auth-guards";
import { getSectionStatuses } from "@/lib/content/store";
import { countUnreadMessages } from "@/lib/messages";
import { getUserStats } from "@/lib/users";

const dateFmt = new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeStyle: "short" });

export default async function DashboardOverviewPage() {
  await requireAdminPage("/dashboard");
  const [stats, sections, unread] = await Promise.all([getUserStats(), getSectionStatuses(), countUnreadMessages()]);
  const customized = sections.filter((s) => s.customized).length;

  const cards = [
    { label: "Total users", value: stats.total, icon: Users, href: "/dashboard/users" },
    { label: "Admins", value: stats.admins, icon: ShieldCheck, href: "/dashboard/users?filter=admin" },
    { label: "Banned", value: stats.banned, icon: Ban, href: "/dashboard/users?filter=banned" },
    { label: "New this week", value: stats.newThisWeek, icon: UserPlus, href: "/dashboard/users" },
    { label: "Unread messages", value: unread, icon: Inbox, href: "/dashboard/messages" },
    { label: "Newsletter subscribers", value: stats.subscribers, icon: Mail, href: "/dashboard" },
  ];

  return (
    <>
      <PageHeader title="Overview" description="Manage your website content and user accounts." />

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-6">
        {cards.map(({ label, value, icon: Icon, href }) => (
          <Link
            key={label}
            href={href}
            className="group rounded-2xl border border-line bg-surface p-5 transition-colors hover:border-brand-400/50"
          >
            <div className="flex items-center justify-between text-muted">
              <span className="text-sm">{label}</span>
              <Icon className="h-4 w-4" aria-hidden="true" />
            </div>
            <p className="mt-3 text-3xl font-semibold tabular-nums text-cream">{value}</p>
          </Link>
        ))}
      </div>

      <section className="mt-10 rounded-2xl border border-line bg-surface">
        <div className="flex items-center justify-between border-b border-line px-5 py-4">
          <div>
            <h2 className="font-semibold text-cream">Website content</h2>
            <p className="text-sm text-muted">
              {customized} of {sections.length} sections edited
            </p>
          </div>
          <Link
            href="/dashboard/content"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-brand-300 hover:text-brand-200"
          >
            All sections <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
        <ul className="divide-y divide-white/10">
          {sections.map((s) => (
            <li key={s.key}>
              <Link
                href={`/dashboard/content/${s.key}`}
                className="flex items-center justify-between gap-4 px-5 py-3.5 hover:bg-white/[0.03]"
              >
                <span className="flex items-center gap-3">
                  <FileText className="h-4 w-4 text-subtle" aria-hidden="true" />
                  <span className="text-sm font-medium text-cream">{s.title}</span>
                </span>
                <span className="text-xs text-subtle">
                  {s.updatedAt ? `Edited ${dateFmt.format(s.updatedAt)}` : "Default content"}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
