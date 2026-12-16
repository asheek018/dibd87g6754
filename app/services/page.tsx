import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { ArrowUpRight } from "lucide-react";
import { BlockRenderer } from "@/components/blocks/BlockRenderer";
import { ContactLink } from "@/components/contact/ContactButton";
import { PageHero } from "@/components/layout/PageHero";
import { JsonLd } from "@/components/seo/JsonLd";
import { getSiteContent, getSiteData } from "@/lib/content/store";
import { breadcrumbSchema, itemListSchema, webPageSchema, type Crumb } from "@/lib/schema";
import { buildMetadata } from "@/lib/seo";
import { ROUTES } from "@/lib/site";

const PATH = ROUTES.services;

export async function generateMetadata(): Promise<Metadata> {
  await connection();
  const { pages, seo, brand } = await getSiteContent();
  return buildMetadata({ title: pages.servicesTitle, description: pages.servicesDescription, path: PATH, seo, brandName: brand.name });
}

export default async function ServicesPage() {
  await connection();
  const { content, layouts } = await getSiteData();
  const { pages, servicePages } = content;
  const services = servicePages.filter((s) => s.body.trim().length > 0);
  const crumbs: Crumb[] = [
    { name: "Home", path: "/" },
    { name: "Services", path: PATH },
  ];

  const main = (
    <>
      <JsonLd
        data={[
          webPageSchema({ path: PATH, name: pages.servicesTitle, description: pages.servicesDescription, type: "CollectionPage", crumbs }),
          breadcrumbSchema(crumbs),
          itemListSchema(
            "Digital marketing services",
            services.map((s) => ({ name: s.name, path: ROUTES.service(s.id) })),
          ),
        ]}
      />
      <PageHero crumbs={crumbs} eyebrow="Services" title={pages.servicesH1} intro={pages.servicesIntro} />

      <section aria-label="All services" className="relative">
        <div className="container-x">
          <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {services.map((service, i) => (
              <li key={service.id}>
                <article className="gradient-border group relative flex h-full flex-col overflow-hidden p-6 transition-transform duration-300 hover:-translate-y-1 sm:p-7">
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-brand-500/25 blur-3xl transition-transform duration-500 group-hover:scale-125"
                  />
                  <span className="relative font-serif text-2xl italic text-subtle tabular-nums">{String(i + 1).padStart(2, "0")}</span>
                  <h2 className="relative mt-6 text-2xl font-semibold leading-tight tracking-tight text-cream">
                    <Link href={ROUTES.service(service.id)} className="transition-colors hover:text-sand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-300">
                      {service.name}
                    </Link>
                  </h2>
                  <p className="relative mt-3 text-[15px] leading-relaxed text-muted">{service.excerpt}</p>
                  <div className="relative mt-auto flex flex-wrap items-center gap-x-5 gap-y-3 pt-6">
                    <ContactLink
                      service={service.name}
                      source="services_page"
                      className="group/l inline-flex items-center gap-1.5 rounded-full bg-cream px-4 py-2 text-sm font-semibold text-brand-700 transition-colors hover:bg-sand"
                    >
                      Learn more
                      <ArrowUpRight className="h-4 w-4 transition-transform group-hover/l:-translate-y-0.5 group-hover/l:translate-x-0.5" aria-hidden="true" />
                    </ContactLink>
                    <Link href={ROUTES.service(service.id)} className="text-sm font-medium text-brand-200 underline-offset-4 transition-colors hover:text-sand hover:underline">
                      Service details<span className="sr-only">: {service.name}</span>
                    </Link>
                  </div>
                </article>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );

  return <BlockRenderer blocks={layouts.services} content={content} main={main} />;
}
