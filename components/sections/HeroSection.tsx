import { Sparkles } from "lucide-react";
import { Marquee } from "@/components/sections/LogoTicker";
import { CtaButton } from "@/components/contact/ContactButton";
import { SmartImage } from "@/components/ui/SmartImage";
import { Reveal } from "@/components/ui/Reveal";
import type { HeroContent } from "@/lib/content/types";

export function HeroSection({ hero }: { hero: HeroContent }) {
  return (
    <section aria-labelledby="hero-title" className="grain relative isolate overflow-hidden pb-16 pt-36 sm:pt-44 lg:pb-20 lg:pt-48">
      {hero.backgroundImage && (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-20">
          {/* Decorative background: loaded eagerly because it sits behind the first screen. */}
          <SmartImage src={hero.backgroundImage} alt="" fill priority sizes="100vw" className="object-cover opacity-30" />
          <div className="absolute inset-0 bg-gradient-to-b from-ink/40 via-ink/70 to-ink" />
        </div>
      )}
      {/* Glowing plum arc */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute left-1/2 top-0 h-[38rem] w-[70rem] -translate-x-1/2 -translate-y-1/3 rounded-full bg-[radial-gradient(closest-side,rgba(147,67,108,0.55),rgba(80,37,59,0.25)_55%,transparent)] blur-2xl" />
        <div className="absolute left-1/2 top-[73%] h-[120vw] w-[180vw] -translate-x-1/2 rounded-[50%] border-t border-brand-300/40 bg-ink shadow-[0_-30px_120px_-10px_rgba(147,67,108,0.75),0_-4px_40px_rgba(236,201,168,0.12)] sm:top-[70%] lg:top-[66%] lg:h-[110vw] lg:w-[150vw]" />
        <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(255,236,244,0.04)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,236,244,0.04)_1px,transparent_1px)] bg-[size:64px_64px] [mask-image:radial-gradient(ellipse_70%_55%_at_50%_30%,#000_30%,transparent_75%)]" />
      </div>

      <div className="container-x relative text-center">
        <Reveal>
          <span className="inline-flex items-center gap-2 rounded-full border border-brand-300/30 bg-brand-600/30 py-1.5 pl-2 pr-4 text-sm font-medium text-brand-100 shadow-[0_0_30px_-6px_rgba(147,67,108,0.8)] backdrop-blur-md">
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-brand-600 text-sand">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
            {hero.badge}
          </span>
        </Reveal>

        {/* The heading is the largest element on first paint (LCP), so it is not animated in. */}
        <h1
          id="hero-title"
          className="mx-auto mt-7 max-w-5xl text-[clamp(2.6rem,7.2vw,5.9rem)] font-semibold leading-[0.98] tracking-[-0.045em] text-cream"
        >
          {hero.titleStart} <span className="accent">{hero.titleHighlight}</span> {hero.titleEnd}
        </h1>

        <Reveal delay={0.12}>
          <p className="mx-auto mt-6 max-w-xl text-[clamp(1rem,1.6vw,1.2rem)] leading-relaxed text-muted">{hero.subtitle}</p>
        </Reveal>

        <Reveal delay={0.18} className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
          {hero.primaryCtaLabel && (
            <CtaButton href={hero.primaryCtaHref} variant="primary" size="lg" className="w-full sm:w-auto" source="hero">
              {hero.primaryCtaLabel}
            </CtaButton>
          )}
          {hero.secondaryCtaLabel && (
            <CtaButton href={hero.secondaryCtaHref} variant="ghost" size="lg" className="w-full sm:w-auto" source="hero">
              {hero.secondaryCtaLabel}
            </CtaButton>
          )}
        </Reveal>
      </div>

      <Reveal delay={0.26} className="relative mt-20 sm:mt-28">
        <Marquee items={hero.capabilities} />
      </Reveal>
    </section>
  );
}
