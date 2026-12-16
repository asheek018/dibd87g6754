import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { TrendingUp } from "lucide-react";
import { Markdown } from "@/components/content/Markdown";
import { BlockRenderer } from "@/components/blocks/BlockRenderer";
import { PageHero } from "@/components/layout/PageHero";
import { JsonLd } from "@/components/seo/JsonLd";
import { SmartImage } from "@/components/ui/SmartImage";
import { findCaseStudy } from "@/lib/content/queries";
import { getSiteContent, getSiteData } from "@/lib/content/store";
import { breadcrumbSchema, caseStudySchema, webPageSchema, type Crumb } from "@/lib/schema";
import { buildMetadata } from "@/lib/seo";
import { ROUTES } from "@/lib/site";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  await connection();
  const { slug } = await params;
  const content = await getSiteContent();
  const study = findCaseStudy(content, slug);
  if (!study) return { title: "Case study not found", robots: { index: false } };
  return buildMetadata({
    title: study.seoTitle || study.title,
    description: study.seoDescription || study.description,
    path: ROUTES.caseStudy(study.id),
    seo: content.seo,
    brandName: content.brand.name,
    image: study.thumbnail || undefined,
    imageAlt: study.imageAlt,
    type: "article",
    section: "Case study",
  });
}

export default async function CaseStudyPage({ params }: Props) {
  await connection();
  const { slug } = await params;
  const { content, layouts } = await getSiteData();
  const study = findCaseStudy(content, slug);
  if (!study) notFound();

  const path = ROUTES.caseStudy(study.id);
  const crumbs: Crumb[] = [
    { name: "Home", path: "/" },
    { name: "Case studies", path: ROUTES.caseStudies },
    { name: study.title, path },
  ];
  const description = study.seoDescription || study.description;

  const main = (
    <>
      <JsonLd
        data={[
          webPageSchema({ path, name: study.seoTitle || study.title, description, crumbs, image: study.thumbnail || undefined }),
          breadcrumbSchema(crumbs),
          caseStudySchema(study, path, description),
        ]}
      />
      <PageHero
        crumbs={crumbs}
        eyebrow={[study.industry, study.client].filter(Boolean).join(" · ") || "Case study"}
        title={study.title}
        intro={study.description}
      >
        {study.badges.length > 0 && (
          <ul className="mt-8 flex flex-wrap gap-2">
            {study.badges.map((b, j) => (
              <li key={j} className="inline-flex items-center gap-2 rounded-full border border-brand-300/30 bg-ink/70 py-1.5 pl-1.5 pr-3.5 text-sm text-cream">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-brand-600 text-sand">
                  <TrendingUp className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
                {b.text}
              </li>
            ))}
          </ul>
        )}
      </PageHero>
      <article className="relative">
        <div className="container-x">
          {study.thumbnail && (
            <div className="relative mx-auto aspect-[16/9] max-w-4xl overflow-hidden rounded-3xl border border-line">
              <SmartImage src={study.thumbnail} alt={study.imageAlt || study.title} fill priority sizes="(min-width: 960px) 896px, 100vw" className="object-cover" />
            </div>
          )}
          <div className="mx-auto mt-12 max-w-3xl">
            <Markdown source={study.body} />
          </div>
        </div>
      </article>
    </>
  );

  return <BlockRenderer blocks={layouts.caseStudy} content={content} main={main} />;
}
