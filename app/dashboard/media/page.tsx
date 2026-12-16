import type { Metadata } from "next";
import { MediaGrid } from "@/components/dashboard/MediaLibrary";
import { PageHeader } from "@/components/dashboard/PageHeader";
import { requireAdminPage } from "@/lib/auth-guards";

export const metadata: Metadata = { title: "Media library" };

export default async function MediaPage() {
  await requireAdminPage("/dashboard/media");
  return (
    <>
      <PageHeader
        title="Media library"
        description="Every image and video uploaded through the dashboard. Upload here, then pick files from any image field or page block."
      />
      <div className="rounded-2xl border border-line bg-surface p-5 sm:p-6">
        <MediaGrid kind="all" />
      </div>
    </>
  );
}
