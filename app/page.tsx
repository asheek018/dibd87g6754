import type { Metadata } from "next";
import { connection } from "next/server";
import { HomePage } from "@/components/HomePage";
import { JsonLd } from "@/components/seo/JsonLd";
import { getSiteContent } from "@/lib/content/store";
import { webPageSchema } from "@/lib/schema";
import { buildMetadata } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  await connection();
  const { pages, seo, brand } = await getSiteContent();
  return buildMetadata({
    title: pages.homeTitle,
    description: pages.homeDescription,
    path: "/",
    seo,
    brandName: brand.name,
  });
}

export default async function Page() {
  // Render on every request so dashboard edits show up immediately.
  await connection();
  const content = await getSiteContent();
  return (
    <>
      <JsonLd data={webPageSchema({ path: "/", name: content.pages.homeTitle, description: content.pages.homeDescription })} />
      <HomePage content={content} />
    </>
  );
}
