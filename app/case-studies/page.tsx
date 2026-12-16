import type { Metadata } from "next";
import { connection } from "next/server";
import { TrendingUp } from "lucide-react";
import { BlockRenderer } from "@/components/blocks/BlockRenderer";
import { PageHero } from "@/components/layout/PageHero";
import { JsonLd } from "@/components/seo/JsonLd";
import { Button } from "@/components/ui/Button";
import { SmartImage } from "@/components/ui/SmartImage";
import { caseStudyHref, hasCaseStudyPage } from "@/lib/content/queries";
import { getSiteContent, getSiteData } from "@/lib/content/store";
import { breadcrumbSchema, webPageSchema, type Crumb } from "@/lib/schema";
import { buildMetadata } from "@/lib/seo";
import { ROUTES } from "@/lib/site";

const PATH = ROUTES.caseStudies;

export async function generateMetadata(): Promise<Metadata> {
  await connection();
  const { pages, seo, brand } = await getSiteContent();
  return buildMetadata({ title: pages.caseStudiesTitle, description: pages.caseStudiesDescription, path: PATH, seo, brandName: brand.name });
}

export default async function CaseStudiesPage() {
  await connection();
  const { content, layouts } = await getSiteData();
  const { pages, caseStudies } = content;
  const crumbs: Crumb[] = [
    { name: "Home", path: "/" },
    { name: "Case studies", path: PATH },
  ];

  const main = (
    <>
      <JsonLd
        data={[
          webPageSchema({ path: PATH, name: pages.caseStudiesTitle, description: pages.caseStudiesDescription, type: "CollectionPage", crumbs }),
          breadcrumbSchema(crumbs),
        ]}
      />
      <PageHero crumbs={crumbs} eyebrow="Our work" title={pages.caseStudiesH1} intro={pages.caseStudiesIntro} />

      <section aria-label="Case studies" className="relative">
        <div className="container-x grid gap-6">
          {caseStudies.map((study, i) => (
            <article key={study.id} className="gradient-border grid grid-cols-1 overflow-hidden p-2 md:grid-cols-2">
              <div className="relative aspect-[16/10] overflow-hidden rounded-[1.1rem] md:aspect-auto md:min-h-[22rem]">
                {study.thumbnail && (
                  <SmartImage
                    src={study.thumbnail}
                    alt={study.imageAlt || study.title}
                    fill
                    priority={i === 0}
                    sizes="(min-width: 768px) 570px, 100vw"
                    className="object-cover"
                  />
                )}
              </div>
              <div className="flex flex-col justify-center p-5 sm:p-8">
                {(study.industry || study.client) && (
                  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-brand-300">
                    {[study.industry, study.client].filter(Boolean).join(" · ")}
                  </p>
                )}
                <h2 className="mt-3 text-[clamp(1.5rem,2.6vw,2rem)] font-semibold leading-tight tracking-tight text-cream">{study.title}</h2>
                <p className="mt-3 text-[15px] leading-relaxed text-muted">{study.description}</p>
                {study.badges.length > 0 && (
                  <ul className="mt-5 flex flex-wrap gap-2">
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
                <div className="mt-7">
                  <Button href={caseStudyHref(study)} variant="secondary">
                    {hasCaseStudyPage(study) ? "Read the case study" : "Get similar results"}
                  </Button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>
    </>
  );

  return <BlockRenderer blocks={layouts.caseStudies} content={content} main={main} />;
}
