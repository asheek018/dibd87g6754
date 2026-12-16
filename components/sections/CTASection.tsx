import { CtaButton } from "@/components/contact/ContactButton";
import { Reveal } from "@/components/ui/Reveal";
import type { CtaContent } from "@/lib/content/types";

export function CTASection({ cta }: { cta: CtaContent }) {
  return (
    <section id="contact" aria-labelledby="cta-title" className="section-y relative">
      <div className="container-x">
        <Reveal>
          <div className="grain relative isolate overflow-hidden rounded-[2rem] border border-brand-300/30 bg-brand-600 px-6 py-16 text-center sm:px-12 sm:py-20 lg:py-24">
            <div aria-hidden="true" className="absolute inset-0 -z-10">
              <div className="absolute -left-32 -top-32 h-96 w-96 rounded-full bg-brand-400/50 blur-[110px]" />
              <div className="absolute -bottom-40 -right-24 h-[28rem] w-[28rem] rounded-full bg-sand/25 blur-[120px]" />
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(255,236,244,0.08)_1px,transparent_1px)] bg-[size:22px_22px] [mask-image:radial-gradient(ellipse_at_center,#000_20%,transparent_70%)]" />
            </div>

            <h2
              id="cta-title"
              className="mx-auto max-w-3xl text-[clamp(2rem,5vw,3.75rem)] font-semibold leading-[1.05] tracking-[-0.035em] text-cream"
            >
              {cta.titleStart}{" "}
              <span className="font-serif font-normal italic text-sand">{cta.titleHighlight}</span> {cta.titleMiddle}{" "}
              <span className="font-serif font-normal italic text-sand">{cta.titleHighlight2}</span>
            </h2>
            <p className="mx-auto mt-5 max-w-xl text-base text-brand-100/80 sm:text-lg">{cta.subtitle}</p>
            <div className="mt-10 flex justify-center">
              <CtaButton href={cta.buttonHref} variant="secondary" size="lg" source="home_cta">
                {cta.buttonLabel}
              </CtaButton>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
