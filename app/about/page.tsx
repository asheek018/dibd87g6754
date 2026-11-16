import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { ArrowUpRight } from "lucide-react";
import { Markdown } from "@/components/content/Markdown";
import { PageHero } from "@/components/layout/PageHero";
import { ContactCta } from "@/components/pages/ContactCta";
import { FoundersSection } from "@/components/sections/FoundersSection";
import { JsonLd } from "@/components/seo/JsonLd";
import { servicePageLinks } from "@/lib/content/queries";
import { getSiteContent } from "@/lib/content/store";
import { breadcrumbSchema, webPageSchema, type Crumb } from "@/lib/schema";
import { buildMetadata } from "@/lib/seo";
import { ROUTES } from "@/lib/site";

const PATH = ROUTES.about;

export async function generateMetadata(): Promise<Metadata> {
  await connection();
  const { pages, seo, brand } = await getSiteContent();
  return buildMetadata({ title: pages.aboutTitle, description: pages.aboutDescription, path: PATH, seo, brandName: brand.name });
}

export default async function AboutPage() {
  await connection();
  const content = await getSiteContent();
  const { pages } = content;
  const crumbs: Crumb[] = [
    { name: "Home", path: "/" },
    { name: "About", path: PATH },
  ];

  return (
    <>
      <JsonLd
        data={[
          webPageSchema({ path: PATH, name: pages.aboutTitle, description: pages.aboutDescription, type: "AboutPage", crumbs }),
          breadcrumbSchema(crumbs),
        ]}
      />
      <PageHero crumbs={crumbs} eyebrow="About us" title={pages.aboutH1} intro={pages.aboutIntro} />

      <section className="relative pb-6">
        <div className="container-x grid grid-cols-1 gap-12 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <Markdown source={pages.aboutBody} />
          </div>
          <aside className="lg:col-span-4" aria-labelledby="about-services-title">
            <div className="gradient-border p-6 lg:sticky lg:top-28">
              <h2 id="about-services-title" className="text-lg font-semibold text-cream">
                Our services
              </h2>
              <ul className="mt-4 grid gap-2">
                {servicePageLinks(content).map((s) => (
                  <li key={s.href}>
                    <Link href={s.href} className="flex items-center justify-between gap-3 rounded-xl px-3 py-2 text-muted transition-colors hover:bg-white/[0.05] hover:text-cream">
                      {s.label}
                      <ArrowUpRight className="h-4 w-4 shrink-0 text-brand-300" aria-hidden="true" />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </aside>
        </div>
      </section>

      <FoundersSection />
      <ContactCta />
    </>
  );
}
