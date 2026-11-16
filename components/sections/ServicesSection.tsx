import Link from "next/link";
import { ArrowUpRight, Megaphone, Palette, Search, Share2, type LucideIcon } from "lucide-react";
import { Reveal, SectionHeading } from "@/components/ui/Reveal";
import { SmartImage } from "@/components/ui/SmartImage";
import type { ServiceItem } from "@/lib/content/types";

const ICONS: LucideIcon[] = [Search, Megaphone, Share2, Palette];

export function ServicesSection({ services }: { services: ServiceItem[] }) {
  if (services.length === 0) return null;
  return (
    <section id="services" aria-labelledby="services-title" className="section-y relative">
      <div aria-hidden="true" className="pointer-events-none absolute left-0 top-1/3 h-[28rem] w-[28rem] -translate-x-1/2 rounded-full bg-brand-600/30 blur-[140px]" />
      <div className="container-x relative">
        <SectionHeading
          id="services-title"
          eyebrow="Services"
          title={
            <>
              What <span className="accent">you</span> get
            </>
          }
          intro="Strategy and execution under one roof, shaped around your brand, tone and audience."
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
                        <Link href={service.href} className="after:absolute after:inset-0 after:rounded-[1.5rem] focus-visible:outline-none">
                          {service.title}
                        </Link>
                      ) : (
                        service.title
                      )}
                    </h3>
                    <p className="mt-2 text-[15px] leading-relaxed text-muted">{service.details}</p>
                    {service.href && (
                      <span aria-hidden="true" className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-200 transition-colors group-hover:text-sand">
                        Learn more
                        <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                      </span>
                    )}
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
