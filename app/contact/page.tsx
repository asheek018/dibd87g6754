import type { Metadata } from "next";
import { connection } from "next/server";
import { Clock, Mail, MapPin, Phone } from "lucide-react";
import { BlockRenderer } from "@/components/blocks/BlockRenderer";
import { QuickContact } from "@/components/contact/QuickContact";
import { SocialLinks } from "@/components/contact/SocialLinks";
import { PageHero } from "@/components/layout/PageHero";
import { ContactForm } from "@/components/pages/ContactForm";
import { JsonLd } from "@/components/seo/JsonLd";
import { isRealEmail, isRealPhone, telHref } from "@/lib/contact-info";
import { getSiteContent, getSiteData } from "@/lib/content/store";
import { breadcrumbSchema, hasPhysicalAddress, webPageSchema, type Crumb } from "@/lib/schema";
import { buildMetadata } from "@/lib/seo";
import { ROUTES } from "@/lib/site";

const PATH = ROUTES.contact;

export async function generateMetadata(): Promise<Metadata> {
  await connection();
  const { pages, seo, brand } = await getSiteContent();
  return buildMetadata({ title: pages.contactTitle, description: pages.contactDescription, path: PATH, seo, brandName: brand.name });
}

function isGoogleMapsEmbed(url: string) {
  try {
    const u = new URL(url);
    return u.protocol === "https:" && /(^|\.)google\.[a-z.]+$/.test(u.hostname) && u.pathname.startsWith("/maps/embed");
  } catch {
    return false;
  }
}

export default async function ContactPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  await connection();
  const { content, layouts } = await getSiteData();
  const { pages, brand, seo } = content;
  const params = await searchParams;
  const plan = typeof params.plan === "string" ? params.plan.slice(0, 120) : "";
  const service = typeof params.service === "string" ? params.service.slice(0, 120) : "";
  const crumbs: Crumb[] = [
    { name: "Home", path: "/" },
    { name: "Contact", path: PATH },
  ];
  const fullAddress = hasPhysicalAddress(content)
    ? [seo.streetAddress, seo.locality, seo.region, seo.postalCode, "Bangladesh"].filter(Boolean).join(", ")
    : brand.office;
  const serviceNames = content.servicePages.map((s) => s.name);

  const main = (
    <>
      <JsonLd
        data={[
          webPageSchema({ path: PATH, name: pages.contactTitle, description: pages.contactDescription, type: "ContactPage", crumbs }),
          breadcrumbSchema(crumbs),
        ]}
      />
      <PageHero crumbs={crumbs} eyebrow="Contact" title={pages.contactH1} intro={pages.contactIntro} />

      <section className="relative pb-[clamp(4.5rem,9vw,8.5rem)]">
        <div className="container-x grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="gradient-border relative p-6 sm:p-8 lg:col-span-7">
            <h2 className="text-2xl font-semibold tracking-tight text-cream">Send us a message</h2>
            <p className="mt-2 text-muted">{plan ? `You selected: ${plan}. ` : ""}Add a phone/WhatsApp number or an email so we can reply.</p>
            <div className="mt-6">
              <ContactForm services={serviceNames} defaultService={plan ? `Plan: ${plan}` : service} />
            </div>
          </div>

          <aside className="space-y-5 lg:col-span-5" aria-labelledby="contact-details-title">
            <div className="gradient-border p-6 sm:p-8">
              <h2 id="contact-details-title" className="text-xl font-semibold text-cream">
                {brand.name}
              </h2>
              <div className="mt-5">
                <QuickContact phoneLabel={brand.phone} source="contact_page" />
              </div>
              <address className="mt-5 grid gap-4 not-italic text-cream/90">
                {fullAddress && (
                  <p className="flex items-start gap-3">
                    <MapPin className="mt-1 h-4 w-4 shrink-0 text-brand-300" aria-hidden="true" />
                    <span>
                      {fullAddress}
                      {seo.mapsUrl && (
                        <>
                          <br />
                          <a href={seo.mapsUrl} target="_blank" rel="noopener noreferrer" className="text-sm text-brand-200 underline underline-offset-4 hover:text-sand">
                            Open in Google Maps
                          </a>
                        </>
                      )}
                    </span>
                  </p>
                )}
                {isRealPhone(brand.phone) && (
                  <p className="flex items-center gap-3">
                    <Phone className="h-4 w-4 shrink-0 text-brand-300" aria-hidden="true" />
                    <a href={telHref(brand.phone)} className="hover:text-sand">
                      {brand.phone}
                    </a>
                  </p>
                )}
                {isRealEmail(brand.email) && (
                  <p className="flex items-center gap-3">
                    <Mail className="h-4 w-4 shrink-0 text-brand-300" aria-hidden="true" />
                    <a href={`mailto:${brand.email}`} className="break-all hover:text-sand">
                      {brand.email}
                    </a>
                  </p>
                )}
                {seo.openingHours.length > 0 && (
                  <p className="flex items-start gap-3">
                    <Clock className="mt-1 h-4 w-4 shrink-0 text-brand-300" aria-hidden="true" />
                    <span>{seo.openingHours.join(", ")}</span>
                  </p>
                )}
              </address>
              <SocialLinks brand={brand} className="mt-6" />
              <p className="mt-6 border-t border-line pt-5 text-sm text-muted">
                We work with businesses across Bangladesh — in Dhaka, Chattogram, Sylhet, Khulna, Rajshahi and beyond — and with
                international brands reaching Bangladeshi customers.
              </p>
            </div>

            {seo.mapEmbedUrl && isGoogleMapsEmbed(seo.mapEmbedUrl) && (
              <div className="overflow-hidden rounded-3xl border border-line">
                <iframe
                  src={seo.mapEmbedUrl}
                  title={`Map showing ${brand.name}`}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  className="block aspect-[4/3] w-full"
                />
              </div>
            )}
          </aside>
        </div>
      </section>
    </>
  );

  return <BlockRenderer blocks={layouts.contact} content={content} main={main} />;
}
