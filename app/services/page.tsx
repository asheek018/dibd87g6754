import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { ArrowUpRight } from "lucide-react";
import { PageHero } from "@/components/layout/PageHero";
import { ContactCta } from "@/components/pages/ContactCta";
import { JsonLd } from "@/components/seo/JsonLd";
import { getSiteContent } from "@/lib/content/store";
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
  const { pages, servicePages } = await getSiteContent();
  const services = servicePages.filter((s) => s.body.trim().length > 0);
  const crumbs: Crumb[] = [
    { name: "Home", path: "/" },
    { name: "Services", path: PATH },
  ];

  return (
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
                    <Link href={ROUTES.service(service.id)} className="after:absolute after:inset-0 after:rounded-[1.5rem] focus-visible:outline-none">
                      {service.name}
                    </Link>
                  </h2>
                  <p className="relative mt-3 text-[15px] leading-relaxed text-muted">{service.excerpt}</p>
                  <span aria-hidden="true" className="relative mt-auto inline-flex items-center gap-1.5 pt-6 text-sm font-semibold text-brand-200 transition-colors group-hover:text-sand">
                    Learn more
                    <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                  </span>
                </article>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <ContactCta title="Not sure which service you need?" text="Tell us about your business and goals — we'll recommend where to start, even if it's just one channel." />
    </>
  );
}
