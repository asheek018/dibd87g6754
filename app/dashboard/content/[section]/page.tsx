import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { ContentEditor } from "@/components/dashboard/ContentEditor";
import { PageHeader } from "@/components/dashboard/PageHeader";
import { requireAdminPage } from "@/lib/auth-guards";
import { getSectionStatuses, getSiteContent } from "@/lib/content/store";
import { getSectionDef } from "@/lib/content/sections";

type Props = { params: Promise<{ section: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { section } = await params;
  return { title: getSectionDef(section)?.title ?? "Content" };
}

export default async function EditSectionPage({ params }: Props) {
  const { section } = await params;
  await requireAdminPage(`/dashboard/content/${section}`);
  const def = getSectionDef(section);
  if (!def) notFound();

  const [content, statuses] = await Promise.all([getSiteContent(), getSectionStatuses()]);
  const status = statuses.find((s) => s.key === def.key);

  return (
    <>
      <Link
        href="/dashboard/content"
        className="mb-4 inline-flex items-center gap-1.5 text-sm text-muted hover:text-cream"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" /> All sections
      </Link>
      <PageHeader title={def.title} description={def.description} />
      <ContentEditor def={def} initialData={content[def.key]} customized={Boolean(status?.customized)} />
    </>
  );
}
