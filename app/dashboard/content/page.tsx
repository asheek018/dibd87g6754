import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { PageHeader } from "@/components/dashboard/PageHeader";
import { requireAdminPage } from "@/lib/auth-guards";
import { getSectionStatuses } from "@/lib/content/store";

export const metadata: Metadata = { title: "Website content" };

const dateFmt = new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeStyle: "short" });

export default async function ContentIndexPage() {
  await requireAdminPage("/dashboard/content");
  const sections = await getSectionStatuses();
  return (
    <>
      <PageHeader
        title="Website content"
        description="Edit the text, links, images and lists used across the website. To arrange pages or add new blocks, use Pages & layout. Changes go live as soon as you save."
      />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {sections.map((s) => (
          <Link
            key={s.key}
            href={`/dashboard/content/${s.key}`}
            className="group flex flex-col justify-between rounded-2xl border border-line bg-surface p-5 transition-colors hover:border-brand-400/50"
          >
            <div>
              <div className="flex items-center justify-between gap-3">
                <h2 className="font-semibold text-cream">{s.title}</h2>
                <span
                  className={
                    s.customized
                      ? "rounded-full bg-brand-600 px-2 py-0.5 text-[11px] font-medium text-brand-100"
                      : "rounded-full bg-white/[0.06] px-2 py-0.5 text-[11px] font-medium text-muted"
                  }
                >
                  {s.customized ? "Edited" : "Default"}
                </span>
              </div>
              <p className="mt-1.5 text-sm text-muted">{s.description}</p>
            </div>
            <div className="mt-5 flex items-center justify-between text-xs text-subtle">
              <span>{s.updatedAt ? `Last saved ${dateFmt.format(s.updatedAt)}` : "Never edited"}</span>
              <span className="inline-flex items-center gap-1 font-medium text-brand-300 group-hover:text-brand-200">
                Edit <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
            </div>
          </Link>
        ))}
      </div>
    </>
  );
}
