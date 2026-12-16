import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { CustomPageEditor } from "@/components/dashboard/PageBuilder";
import { PageHeader } from "@/components/dashboard/PageHeader";
import { requireAdminPage } from "@/lib/auth-guards";
import { getCustomPageById } from "@/lib/content/store";

export const metadata: Metadata = { title: "Edit page" };

export default async function EditCustomPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await requireAdminPage(`/dashboard/pages/custom/${id}`);
  if (!/^[a-zA-Z0-9-]{1,40}$/.test(id)) notFound();
  const page = await getCustomPageById(id);
  if (!page) notFound();

  return (
    <>
      <Link href="/dashboard/pages" className="mb-4 inline-flex items-center gap-1.5 text-sm text-muted hover:text-cream">
        <ArrowLeft className="h-4 w-4" aria-hidden="true" /> All pages
      </Link>
      <PageHeader title={page.title} description="Build the page from blocks, then set its address, SEO and menu options in Page settings." />
      <CustomPageEditor initialPage={page} />
    </>
  );
}
