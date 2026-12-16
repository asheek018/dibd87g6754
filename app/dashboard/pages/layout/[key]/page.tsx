import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { LayoutEditor } from "@/components/dashboard/PageBuilder";
import { PageHeader } from "@/components/dashboard/PageHeader";
import { requireAdminPage } from "@/lib/auth-guards";
import { isLayoutKey, LAYOUT_PAGES } from "@/lib/content/blocks";
import { getLayoutStatuses, getSiteData } from "@/lib/content/store";

export const metadata: Metadata = { title: "Edit page layout" };

export default async function LayoutPage({ params }: { params: Promise<{ key: string }> }) {
  const { key } = await params;
  await requireAdminPage(`/dashboard/pages/layout/${key}`);
  if (!isLayoutKey(key)) notFound();
  const page = LAYOUT_PAGES.find((p) => p.key === key)!;
  const [{ layouts }, statuses] = await Promise.all([getSiteData(), getLayoutStatuses().catch(() => [])]);
  const customized = statuses.find((s) => s.key === key)?.customized ?? false;

  return (
    <>
      <Link href="/dashboard/pages" className="mb-4 inline-flex items-center gap-1.5 text-sm text-muted hover:text-cream">
        <ArrowLeft className="h-4 w-4" aria-hidden="true" /> All pages
      </Link>
      <PageHeader
        title={page.title}
        description={`${page.description} Texts inside ready-made sections are edited in Website content. Changes go live when you save.`}
      />
      <LayoutEditor layoutKey={key} initialBlocks={layouts[key]} customized={customized} viewHref={page.path} />
    </>
  );
}
