import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { ArrowUpRight, Check } from "lucide-react";
import { Markdown } from "@/components/content/Markdown";
import { BlockRenderer } from "@/components/blocks/BlockRenderer";
import { PageHero } from "@/components/layout/PageHero";
import { JsonLd } from "@/components/seo/JsonLd";
import { ContactButton } from "@/components/contact/ContactButton";
import { Button } from "@/components/ui/Button";
import { SmartImage } from "@/components/ui/SmartImage";
import { findServicePage, servicePageLinks } from "@/lib/content/queries";
import { getSiteContent, getSiteData } from "@/lib/content/store";
import { breadcrumbSchema, serviceSchema, webPageSchema, type Crumb } from "@/lib/schema";
import { buildMetadata } from "@/lib/seo";
import { ROUTES } from "@/lib/site";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  await connection();
  const { slug } = await params;
  const content = await getSiteContent();
  const page = findServicePage(content, slug);
  if (!page) return { title: "Service not found", robots: { index: false } };
  return buildMetadata({
    title: page.seoTitle || page.h1,
    description: page.seoDescription || page.excerpt,
    path: ROUTES.service(page.id),
    seo: content.seo,
    brandName: content.brand.name,
    image: page.image || undefined,
    imageAlt: page.imageAlt,
    section: "Services",
  });
}

export default async function ServicePage({ params }: Props) {
  await connection();
  const { slug } = await params;
  const { content, layouts } = await getSiteData();
  const page = findServicePage(content, slug);
  if (!page) notFound();

  const path = ROUTES.service(page.id);
  const crumbs: Crumb[] = [
    { name: "Home", path: "/" },
    { name: "Services", path: ROUTES.services },
    { name: page.name, path },
  ];
  const others = servicePageLinks(content).filter((s) => s.href !== path);
  const description = page.seoDescription || page.excerpt;

  const main = (
    <>
      <JsonLd
        data={[
          webPageSchema({ path, name: page.seoTitle || page.h1, description, crumbs, image: page.image || undefined }),
          breadcrumbSchema(crumbs),
          serviceSchema(page, path),
        ]}
      />
      <PageHero crumbs={crumbs} eyebrow={page.name} title={page.h1} intro={page.excerpt}>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <ContactButton variant="secondary" size="lg" service={page.name} source="service_page">
            Get a free consultation
          </ContactButton>
          <Button href="/#pricing" variant="ghost" size="lg">
            See pricing
          </Button>
        </div>
      </PageHero>

      {page.image && (
        <div className="container-x">
          <div className="relative aspect-[16/7] overflow-hidden rounded-3xl border border-line">
            {/* Above the fold: loaded eagerly as the page's main image. */}
            <SmartImage src={page.image} alt={page.imageAlt || page.name} fill priority sizes="(min-width: 1216px) 1152px, 100vw" className="object-cover" />
          </div>
        </div>
      )}

      <section className="relative pt-12">
        <div className="container-x grid grid-cols-1 gap-12 lg:grid-cols-12">
          <article className="lg:col-span-8">
            <Markdown source={page.body} />
          </article>
          <aside className="space-y-5 lg:col-span-4">
            {page.deliverables.length > 0 && (
              <div className="gradient-border p-6">
                <h2 className="text-lg font-semibold text-cream">What&apos;s included</h2>
                <ul className="mt-4 grid gap-3">
                  {page.deliverables.map((d) => (
                    <li key={d} className="flex items-start gap-3 text-[15px] text-cream/90">
                      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand-600 text-sand">
                        <Check className="h-3 w-3" strokeWidth={3} aria-hidden="true" />
                      </span>
                      {d}
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {others.length > 0 && (
              <nav aria-labelledby="other-services" className="gradient-border p-6">
                <h2 id="other-services" className="text-lg font-semibold text-cream">
                  Other services
                </h2>
                <ul className="mt-4 grid gap-1">
                  {others.map((s) => (
                    <li key={s.href}>
                      <Link href={s.href} className="flex items-center justify-between gap-3 rounded-xl px-3 py-2 text-muted transition-colors hover:bg-white/[0.05] hover:text-cream">
                        {s.label}
                        <ArrowUpRight className="h-4 w-4 shrink-0 text-brand-300" aria-hidden="true" />
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
            )}
          </aside>
        </div>
      </section>
    </>
  );

  return <BlockRenderer blocks={layouts.service} content={content} topic={page.name} main={main} />;
}
