import Link from "next/link";
import { ArrowUpRight, Megaphone, Palette, Search, Share2, type LucideIcon } from "lucide-react";
import { ContactLink } from "@/components/contact/ContactButton";
import { AccentText } from "@/components/ui/AccentText";
import { Reveal, SectionHeading } from "@/components/ui/Reveal";
import { SmartImage } from "@/components/ui/SmartImage";
import type { HeadingsContent, ServiceItem } from "@/lib/content/types";

const ICONS: LucideIcon[] = [Search, Megaphone, Share2, Palette];

export function ServicesSection({ services, headings }: { services: ServiceItem[]; headings: HeadingsContent }) {
  if (services.length === 0) return null;
  return (
    <section id="services" aria-labelledby="services-title" className="section-y relative">
      <div aria-hidden="true" className="pointer-events-none absolute left-0 top-1/3 h-[28rem] w-[28rem] -translate-x-1/2 rounded-full bg-brand-600/30 blur-[140px]" />
      <div className="container-x relative">
        <SectionHeading
          id="services-title"
          eyebrow={headings.servicesEyebrow}
          title={<AccentText text={headings.servicesTitle} />}
          intro={headings.servicesIntro || undefined}
        />

        <div className="mt-14 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {services.map((service, i) => {
            const Icon = ICONS[i % ICONS.length];
            return (
              <Reveal key={service.id} delay={0.06 * i} className="h-full">
                <article className="gradient-border group relative flex h-full min-h-[22rem] flex-col overflow-hidden p-6 transition-transform duration-300 hover:-translate-y-1">
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -left-16 -top-16 h-56 w-56 rounded-full bg-brand-500/35 blur-3xl transition-transform duration-500 group-hover:scale-125"
                  />
                  <div className="relative flex items-start justify-between">
                    <span className="flex h-14 w-14 items-center justify-center rounded-2xl border border-brand-300/30 bg-brand-600/70 text-sand shadow-[0_10px_30px_-10px_rgba(147,67,108,0.9)]">
                      {service.icon ? (
                        <SmartImage src={service.icon} alt="" width={28} height={28} className="h-7 w-7 object-contain" />
                      ) : (
                        <Icon className="h-6 w-6" aria-hidden="true" />
                      )}
                    </span>
                    <span className="font-serif text-2xl italic text-subtle tabular-nums">{String(i + 1).padStart(2, "0")}</span>
                  </div>

                  <div className="relative mt-auto pt-16">
                    <span className="inline-block rounded-full border border-line bg-white/[0.04] px-3 py-1 text-xs font-medium text-brand-200">
                      {service.badge}
                    </span>
                    <h3 className="mt-4 text-2xl font-semibold leading-tight tracking-tight text-cream">
                      {service.href ? (
                        <Link href={service.href} className="transition-colors hover:text-sand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-300">
                          {service.title}
                        </Link>
                      ) : (
                        service.title
                      )}
                    </h3>
                    <p className="mt-2 text-[15px] leading-relaxed text-muted">{service.details}</p>
                    <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2">
                      <ContactLink
                        service={service.title}
                        source="services_section"
                        className="group/l inline-flex items-center gap-1.5 rounded-full bg-cream px-4 py-2 text-sm font-semibold text-brand-700 transition-colors hover:bg-sand"
                      >
                        Learn more
                        <ArrowUpRight className="h-4 w-4 transition-transform group-hover/l:-translate-y-0.5 group-hover/l:translate-x-0.5" aria-hidden="true" />
                      </ContactLink>
                      {service.href && (
                        <Link href={service.href} className="text-sm font-medium text-brand-200 underline-offset-4 transition-colors hover:text-sand hover:underline">
                          Details<span className="sr-only"> about {service.title}</span>
                        </Link>
                      )}
                    </div>
                  </div>
                </article>
              </Reveal>
            );
          })}
        </div>
        <p className="mt-10 text-center">
          <Link href="/services" className="inline-flex items-center gap-1.5 font-semibold text-brand-200 transition-colors hover:text-sand">
            Explore all digital marketing services
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </p>
      </div>
    </section>
  );
}
