import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { BlockRenderer } from "@/components/blocks/BlockRenderer";
import { PageHero } from "@/components/layout/PageHero";
import { JsonLd } from "@/components/seo/JsonLd";
import { SmartImage } from "@/components/ui/SmartImage";
import type { CustomPage } from "@/lib/content/blocks";
import { getSiteData } from "@/lib/content/store";
import { breadcrumbSchema, webPageSchema, type Crumb } from "@/lib/schema";
import { buildMetadata } from "@/lib/seo";

type Props = { params: Promise<{ slug: string }> };

async function findPage(slug: string): Promise<{ page: CustomPage | undefined; data: Awaited<ReturnType<typeof getSiteData>> }> {
  const data = await getSiteData();
  return { page: data.customPages.find((p) => p.published && p.slug === slug), data };
}

/** First text of the page, used when no meta description was written. */
function fallbackDescription(page: CustomPage) {
  if (page.intro) return page.intro;
  for (const b of page.blocks) {
    const text = [b.intro, b.text, b.body].find((v) => typeof v === "string" && v.trim());
    if (typeof text === "string") return text.replace(/[#*_`>[\]()!-]/g, " ");
  }
  return page.title;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  await connection();
  const { slug } = await params;
  const { page, data } = await findPage(slug);
  if (!page) return { title: "Page not found", robots: { index: false } };
  return buildMetadata({
    title: page.seoTitle || page.title,
    description: page.seoDescription || fallbackDescription(page),
    path: `/${page.slug}`,
    seo: data.content.seo,
    brandName: data.content.brand.name,
    image: page.ogImage || page.heroImage || undefined,
    imageAlt: page.heroImageAlt,
  });
}

/** Pages created in Dashboard → Pages & layout → Custom pages. */
export default async function CustomPageView({ params }: Props) {
  await connection();
  const { slug } = await params;
  const { page, data } = await findPage(slug);
  if (!page) notFound();

  const path = `/${page.slug}`;
  const crumbs: Crumb[] = [
    { name: "Home", path: "/" },
    { name: page.navLabel || page.title, path },
  ];
  const description = page.seoDescription || fallbackDescription(page);

  return (
    <>
      <JsonLd
        data={[
          webPageSchema({ path, name: page.seoTitle || page.title, description, crumbs, image: page.heroImage || undefined }),
          breadcrumbSchema(crumbs),
        ]}
      />
      {page.heroStyle === "none" ? (
        // No page header: keep the first block clear of the fixed menu, and keep one H1 for SEO.
        <div className="pt-28">
          <h1 className="sr-only">{page.title}</h1>
        </div>
      ) : (
        <PageHero crumbs={crumbs} eyebrow={page.eyebrow || undefined} title={page.title} intro={page.intro || undefined} />
      )}
      {page.heroStyle === "image" && page.heroImage && (
        <div className="container-x">
          <div className="relative aspect-[16/7] overflow-hidden rounded-3xl border border-line">
            <SmartImage src={page.heroImage} alt={page.heroImageAlt || page.title} fill priority sizes="(min-width: 1216px) 1152px, 100vw" className="object-cover" />
          </div>
        </div>
      )}
      <BlockRenderer blocks={page.blocks} content={data.content} topic={page.title} />
    </>
  );
}
