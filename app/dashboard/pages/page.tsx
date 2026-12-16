import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { PageHeader } from "@/components/dashboard/PageHeader";
import { NewPageButton } from "@/components/dashboard/PageBuilder";
import { requireAdminPage } from "@/lib/auth-guards";
import { getLayoutStatuses, listCustomPages } from "@/lib/content/store";

export const metadata: Metadata = { title: "Pages & layout" };

const dateFmt = new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Dhaka" });

export default async function PagesIndex() {
  await requireAdminPage("/dashboard/pages");
  let layouts: Awaited<ReturnType<typeof getLayoutStatuses>> = [];
  let pages: Awaited<ReturnType<typeof listCustomPages>> = [];
  let loadError = false;
  try {
    [layouts, pages] = await Promise.all([getLayoutStatuses(), listCustomPages()]);
  } catch (error) {
    console.error("[dashboard/pages] load failed", error);
    loadError = true;
  }

  return (
    <>
      <PageHeader
        title="Pages & layout"
        description="Arrange each page with blocks: headings, text, images, galleries, videos, cards, buttons, contact forms and ready-made sections. Create new pages too."
        actions={<NewPageButton />}
      />
      {loadError && (
        <p className="mb-6 rounded-2xl border border-amber-400/30 bg-amber-400/10 p-5 text-sm text-amber-100">
          Could not reach the database. Check DATABASE_URL and run <code>npm run db:push</code>.
        </p>
      )}

      <h2 className="mb-3 text-sm font-semibold uppercase tracking-[0.14em] text-subtle">Your pages</h2>
      {pages.length === 0 ? (
        <p className="mb-10 rounded-2xl border border-dashed border-line-strong px-5 py-8 text-center text-sm text-muted">
          No custom pages yet. Use <strong className="text-cream">New page</strong> to create a landing page, a location page or anything else.
        </p>
      ) : (
        <ul className="mb-10 grid gap-3">
          {pages.map((p) => (
            <li key={p.id}>
              <Link
                href={`/dashboard/pages/custom/${p.id}`}
                className="group flex items-center justify-between gap-4 rounded-2xl border border-line bg-surface p-4 transition-colors hover:border-brand-400/50"
              >
                <div className="min-w-0">
                  <p className="truncate font-semibold text-cream">{p.title}</p>
                  <p className="text-xs text-muted">
                    /{p.slug} · {p.blocks.length} block{p.blocks.length === 1 ? "" : "s"} · updated {dateFmt.format(new Date(p.updatedAt))}
                  </p>
                </div>
                <span className={p.published ? "rounded-full bg-emerald-400/15 px-2.5 py-1 text-xs text-emerald-300" : "rounded-full bg-white/[0.06] px-2.5 py-1 text-xs text-muted"}>
                  {p.published ? "Published" : "Draft"}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}

      <h2 className="mb-3 text-sm font-semibold uppercase tracking-[0.14em] text-subtle">Website pages</h2>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {layouts.map((l) => (
          <Link
            key={l.key}
            href={`/dashboard/pages/layout/${l.key}`}
            className="group flex flex-col justify-between rounded-2xl border border-line bg-surface p-5 transition-colors hover:border-brand-400/50"
          >
            <div>
              <div className="flex items-center justify-between gap-3">
                <h3 className="font-semibold text-cream">{l.title}</h3>
                <span
                  className={
                    l.customized
                      ? "rounded-full bg-brand-600 px-2 py-0.5 text-[11px] font-medium text-brand-100"
                      : "rounded-full bg-white/[0.06] px-2 py-0.5 text-[11px] font-medium text-muted"
                  }
                >
                  {l.customized ? "Edited" : "Default"}
                </span>
              </div>
              <p className="mt-1.5 text-sm text-muted">{l.description}</p>
            </div>
            <div className="mt-5 flex items-center justify-between text-xs text-subtle">
              <span>{l.updatedAt ? `Last saved ${dateFmt.format(l.updatedAt)}` : "Never edited"}</span>
              <span className="inline-flex items-center gap-1 font-medium text-brand-300 group-hover:text-brand-200">
                Edit layout <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
            </div>
          </Link>
        ))}
      </div>
    </>
  );
}
