import Link from "next/link";
import type { ReactNode } from "react";
import { ChevronDown } from "lucide-react";
import { Markdown } from "@/components/content/Markdown";
import { ActionButton } from "@/components/contact/ContactButton";
import { ContactPanel } from "@/components/contact/ContactPanel";
import { ContactCta } from "@/components/pages/ContactCta";
import { BlogSection } from "@/components/sections/BlogSection";
import { CaseStudiesSection } from "@/components/sections/CaseStudiesSection";
import { CTASection } from "@/components/sections/CTASection";
import { FAQSection } from "@/components/sections/FAQSection";
import { FoundersSection } from "@/components/sections/FoundersSection";
import { HeroSection } from "@/components/sections/HeroSection";
import { Marquee } from "@/components/sections/LogoTicker";
import { PricingSection } from "@/components/sections/PricingSection";
import { ServicesSection } from "@/components/sections/ServicesSection";
import { TestimonialsSection } from "@/components/sections/TestimonialsSection";
import { AccentText } from "@/components/ui/AccentText";
import { Reveal } from "@/components/ui/Reveal";
import { SmartImage } from "@/components/ui/SmartImage";
import type { Block } from "@/lib/content/blocks";
import { publishedPosts } from "@/lib/content/queries";
import type { SiteContent } from "@/lib/content/types";
import { cn } from "@/lib/utils";

type Ctx = { content: SiteContent; topic?: string };

const str = (v: unknown) => (typeof v === "string" ? v : "");
type Item = Record<string, unknown>;
const list = (v: unknown) => (Array.isArray(v) ? (v as Item[]) : []);

/* ---------------- frame: background, spacing, width ---------------- */

const SPACING: Record<string, string> = {
  none: "py-0",
  sm: "py-[clamp(2rem,4vw,3.5rem)]",
  md: "py-[clamp(3.5rem,7vw,6rem)]",
  lg: "section-y",
};
const WIDTH: Record<string, string> = {
  narrow: "mx-auto max-w-3xl px-5 sm:px-6",
  normal: "container-x",
  wide: "mx-auto max-w-[90rem] px-5 sm:px-8",
  full: "w-full",
};

function Frame({ block, children, label }: { block: Block; children: ReactNode; label?: string }) {
  const background = str(block.background) || "none";
  const inner = (
    <div className={WIDTH[str(block.width) || "normal"] ?? WIDTH.normal}>
      <Reveal>{children}</Reveal>
    </div>
  );
  return (
    <section
      id={str(block.anchor) || undefined}
      aria-label={label || undefined}
      className={cn("relative scroll-mt-28", SPACING[str(block.spacing) || "md"] ?? SPACING.md)}
    >
      {background === "surface" && <div aria-hidden="true" className="absolute inset-0 -z-0 border-y border-line bg-surface/70" />}
      {background === "brand" && (
        <div aria-hidden="true" className="grain absolute inset-0 -z-0 overflow-hidden bg-brand-600">
          <div className="absolute -left-32 -top-32 h-96 w-96 rounded-full bg-brand-400/50 blur-[110px]" />
          <div className="absolute -bottom-40 -right-24 h-[28rem] w-[28rem] rounded-full bg-sand/20 blur-[120px]" />
        </div>
      )}
      {background === "glow" && (
        <div aria-hidden="true" className="pointer-events-none absolute left-1/2 top-1/2 -z-0 h-[30rem] w-[60rem] max-w-full -translate-x-1/2 -translate-y-1/2 rounded-full bg-brand-600/30 blur-[140px]" />
      )}
      <div className="relative">{inner}</div>
    </section>
  );
}

function BlockTitle({ eyebrow, title, intro, align = "left" }: { eyebrow?: string; title?: string; intro?: string; align?: string }) {
  if (!eyebrow && !title && !intro) return null;
  return (
    <div className={cn("mb-10 max-w-3xl", align === "center" && "mx-auto text-center")}>
      {eyebrow && (
        <p className={cn("inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-brand-300", align === "center" && "justify-center")}>
          <span className="h-1.5 w-1.5 rounded-full bg-sand" aria-hidden="true" />
          {eyebrow}
        </p>
      )}
      {title && (
        <h2 className="mt-3 text-[clamp(1.75rem,3.6vw,2.9rem)] font-semibold leading-[1.1] tracking-[-0.03em] text-cream">
          <AccentText text={title} />
        </h2>
      )}
      {intro && <p className="mt-4 text-[clamp(1rem,1.5vw,1.15rem)] leading-relaxed text-muted">{intro}</p>}
    </div>
  );
}

const GRID: Record<string, string> = {
  "2": "sm:grid-cols-2",
  "3": "sm:grid-cols-2 lg:grid-cols-3",
  "4": "sm:grid-cols-2 lg:grid-cols-4",
};

function youTubeId(src: string) {
  try {
    const url = new URL(src);
    if (url.hostname === "youtu.be") return url.pathname.slice(1);
    if (url.hostname.endsWith("youtube.com")) {
      if (url.pathname.startsWith("/embed/") || url.pathname.startsWith("/shorts/")) return url.pathname.split("/")[2];
      return url.searchParams.get("v");
    }
  } catch {}
  return null;
}

function isGoogleMapsEmbed(url: string) {
  try {
    const u = new URL(url);
    return u.protocol === "https:" && /(^|\.)google\.[a-z.]+$/.test(u.hostname) && u.pathname.startsWith("/maps/embed");
  } catch {
    return false;
  }
}

/* ---------------- built-in sections ---------------- */

function SectionBlock({ name, ctx }: { name: string; ctx: Ctx }) {
  const c = ctx.content;
  switch (name) {
    case "hero":
      return <HeroSection hero={c.hero} />;
    case "why":
      return <FoundersSection headings={c.headings} items={c.why} />;
    case "services":
      return <ServicesSection services={c.services} headings={c.headings} />;
    case "work":
      return <CaseStudiesSection caseStudies={c.caseStudies} headings={c.headings} />;
    case "pricing":
      return <PricingSection plans={c.plans} headings={c.headings} />;
    case "testimonials":
      return <TestimonialsSection testimonials={c.testimonials} headings={c.headings} />;
    case "faq":
      return <FAQSection faqs={c.faqs} headings={c.headings} />;
    case "blog":
      return <BlogSection posts={publishedPosts(c).slice(0, 3)} headings={c.headings} />;
    case "homeCta":
      return <CTASection cta={c.cta} />;
    case "contactCta":
      return <ContactCta topic={ctx.topic} />;
    case "capabilities":
      return (
        <div className="py-10">
          <Marquee items={c.hero.capabilities} />
        </div>
      );
    default:
      return null;
  }
}

/* ---------------- one block ---------------- */

function BlockView({ block, ctx, main }: { block: Block; ctx: Ctx; main?: ReactNode }) {
  switch (block.type) {
    case "main":
      return <>{main}</>;
    case "section":
      return <SectionBlock name={str(block.section)} ctx={ctx} />;

    case "heading":
      return (
        <Frame block={block}>
          <div className={cn("max-w-3xl", block.align === "center" && "mx-auto text-center")}>
            {str(block.eyebrow) && (
              <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-brand-300">
                <span className="h-1.5 w-1.5 rounded-full bg-sand" aria-hidden="true" />
                {str(block.eyebrow)}
              </p>
            )}
            <h2 className="mt-3 text-[clamp(1.9rem,4.4vw,3.4rem)] font-semibold leading-[1.05] tracking-[-0.035em] text-cream">
              <AccentText text={str(block.title)} />
            </h2>
            {str(block.intro) && <p className="mt-5 text-[clamp(1rem,1.6vw,1.2rem)] leading-relaxed text-muted">{str(block.intro)}</p>}
          </div>
        </Frame>
      );

    case "richText":
      return (
        <Frame block={block}>
          <Markdown source={str(block.body)} />
        </Frame>
      );

    case "image": {
      const src = str(block.image);
      if (!src) return null;
      const ratio = str(block.ratio) || "auto";
      const img =
        ratio === "auto" ? (
          <SmartImage src={src} alt={str(block.alt)} width={1600} height={1000} sizes="(min-width: 1216px) 1152px, 100vw" className="h-auto w-full rounded-3xl border border-line" />
        ) : (
          <div className="relative overflow-hidden rounded-3xl border border-line" style={{ aspectRatio: ratio }}>
            <SmartImage src={src} alt={str(block.alt)} fill sizes="(min-width: 1216px) 1152px, 100vw" className="object-cover" />
          </div>
        );
      return (
        <Frame block={block}>
          <figure>
            {str(block.href) ? <Link href={str(block.href)}>{img}</Link> : img}
            {str(block.caption) && <figcaption className="mt-3 text-center text-sm text-subtle">{str(block.caption)}</figcaption>}
          </figure>
        </Frame>
      );
    }

    case "imageText": {
      const right = block.imageSide === "right";
      return (
        <Frame block={block}>
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-2 lg:gap-16">
            <div className={cn("relative aspect-[4/3] overflow-hidden rounded-3xl border border-line bg-surface", right && "lg:order-2")}>
              {str(block.image) && <SmartImage src={str(block.image)} alt={str(block.alt)} fill sizes="(min-width: 1024px) 560px, 100vw" className="object-cover" />}
            </div>
            <div>
              {str(block.eyebrow) && (
                <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-brand-300">
                  <span className="h-1.5 w-1.5 rounded-full bg-sand" aria-hidden="true" />
                  {str(block.eyebrow)}
                </p>
              )}
              <h2 className="mt-3 text-[clamp(1.75rem,3.4vw,2.75rem)] font-semibold leading-[1.1] tracking-[-0.03em] text-cream">
                <AccentText text={str(block.title)} />
              </h2>
              <Markdown source={str(block.body)} className="prose-content mt-5" />
              <div className="mt-8">
                <ActionButton label={str(block.buttonLabel)} action={str(block.buttonAction)} href={str(block.buttonHref)} topic={ctx.topic} />
              </div>
            </div>
          </div>
        </Frame>
      );
    }

    case "gallery": {
      const images = list(block.images).filter((i) => str(i.image));
      if (images.length === 0) return null;
      return (
        <Frame block={block}>
          <BlockTitle title={str(block.title)} />
          <ul className={cn("grid grid-cols-1 gap-4", GRID[str(block.columns)] ?? GRID["3"])}>
            {images.map((img, i) => (
              <li key={i}>
                <figure>
                  <div className="relative aspect-[4/3] overflow-hidden rounded-2xl border border-line">
                    <SmartImage src={str(img.image)} alt={str(img.alt)} fill sizes="(min-width: 1024px) 380px, 50vw" className="object-cover transition-transform duration-700 hover:scale-105" />
                  </div>
                  {str(img.caption) && <figcaption className="mt-2 text-sm text-subtle">{str(img.caption)}</figcaption>}
                </figure>
              </li>
            ))}
          </ul>
        </Frame>
      );
    }

    case "video": {
      const src = str(block.video);
      if (!src) return null;
      const yt = youTubeId(src);
      return (
        <Frame block={block}>
          <figure>
            {yt ? (
              <iframe
                src={`https://www.youtube-nocookie.com/embed/${encodeURIComponent(yt)}`}
                title={str(block.title) || "Video"}
                loading="lazy"
                allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
                className="aspect-video w-full rounded-3xl border border-line"
              />
            ) : (
              <video
                controls
                preload="metadata"
                playsInline
                poster={str(block.poster) || undefined}
                aria-label={str(block.title) || "Video"}
                className="aspect-video w-full rounded-3xl border border-line bg-black"
              >
                <source src={src} />
              </video>
            )}
            {str(block.caption) && <figcaption className="mt-3 text-center text-sm text-subtle">{str(block.caption)}</figcaption>}
          </figure>
        </Frame>
      );
    }

    case "cards": {
      const items = list(block.items);
      return (
        <Frame block={block}>
          <BlockTitle eyebrow={str(block.eyebrow)} title={str(block.title)} intro={str(block.intro)} />
          <ul className={cn("grid grid-cols-1 gap-4", GRID[str(block.columns)] ?? GRID["3"])}>
            {items.map((item, i) => (
              <li key={i}>
                <article className="gradient-border relative flex h-full flex-col overflow-hidden p-6">
                  {str(item.image) && (
                    <div className="relative mb-5 h-14 w-14 overflow-hidden rounded-2xl border border-brand-300/30 bg-brand-600/60">
                      <SmartImage src={str(item.image)} alt="" fill sizes="56px" className="object-cover" />
                    </div>
                  )}
                  <h3 className="text-xl font-semibold tracking-tight text-cream">{str(item.title)}</h3>
                  <p className="mt-2 text-[15px] leading-relaxed text-muted">{str(item.text)}</p>
                  {str(item.href) && (
                    <Link href={str(item.href)} className="mt-auto pt-5 text-sm font-semibold text-brand-200 hover:text-sand">
                      {str(item.linkLabel) || "Learn more"} →
                    </Link>
                  )}
                </article>
              </li>
            ))}
          </ul>
        </Frame>
      );
    }

    case "columns": {
      const items = list(block.items);
      const cols = items.length >= 4 ? "4" : items.length === 3 ? "3" : "2";
      return (
        <Frame block={block}>
          <BlockTitle title={str(block.title)} />
          <div className={cn("grid grid-cols-1 gap-10", GRID[cols])}>
            {items.map((item, i) => (
              <div key={i}>
                {str(item.image) && (
                  <div className="relative mb-5 aspect-[16/10] overflow-hidden rounded-2xl border border-line">
                    <SmartImage src={str(item.image)} alt={str(item.alt)} fill sizes="(min-width: 1024px) 380px, 100vw" className="object-cover" />
                  </div>
                )}
                {str(item.title) && <h3 className="text-xl font-semibold tracking-tight text-cream">{str(item.title)}</h3>}
                <Markdown source={str(item.body)} className="prose-content mt-3 text-base" />
              </div>
            ))}
          </div>
        </Frame>
      );
    }

    case "stats": {
      const items = list(block.items);
      return (
        <Frame block={block}>
          <BlockTitle title={str(block.title)} align="center" />
          <dl className={cn("grid grid-cols-2 gap-4", items.length >= 4 ? "lg:grid-cols-4" : "lg:grid-cols-3")}>
            {items.map((item, i) => (
              <div key={i} className="gradient-border p-6 text-center">
                <dt className="sr-only">{str(item.label)}</dt>
                <dd>
                  <span className="block font-serif text-[clamp(2.4rem,5vw,3.75rem)] italic leading-none text-sand">{str(item.value)}</span>
                  <span className="mt-3 block text-sm text-muted" aria-hidden="true">
                    {str(item.label)}
                  </span>
                </dd>
              </div>
            ))}
          </dl>
        </Frame>
      );
    }

    case "accordion": {
      const items = list(block.items);
      return (
        <Frame block={block}>
          <BlockTitle title={str(block.title)} />
          <div className="grid gap-3">
            {items.map((item, i) => (
              <details key={i} className="group gradient-border overflow-hidden">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 p-5 text-left text-lg font-medium text-cream sm:p-6 [&::-webkit-details-marker]:hidden">
                  {str(item.q)}
                  <ChevronDown className="h-5 w-5 shrink-0 text-brand-300 transition-transform group-open:rotate-180" aria-hidden="true" />
                </summary>
                <div className="px-5 pb-6 sm:px-6">
                  <Markdown source={str(item.a)} className="prose-content text-[15px]" />
                </div>
              </details>
            ))}
          </div>
        </Frame>
      );
    }

    case "cta": {
      const onBrand = str(block.background) === "brand";
      return (
        <Frame block={block}>
          <div className="mx-auto max-w-3xl text-center">
            <h2 className="text-[clamp(1.9rem,4.4vw,3.25rem)] font-semibold leading-[1.08] tracking-[-0.035em] text-cream">
              <AccentText text={str(block.title)} />
            </h2>
            {str(block.text) && <p className={cn("mt-4 text-base sm:text-lg", onBrand ? "text-brand-100/85" : "text-muted")}>{str(block.text)}</p>}
            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <ActionButton
                label={str(block.primaryLabel)}
                action={str(block.primaryAction)}
                href={str(block.primaryHref)}
                variant="secondary"
                size="lg"
                topic={ctx.topic}
              />
              <ActionButton
                label={str(block.secondaryLabel)}
                action={str(block.secondaryAction)}
                href={str(block.secondaryHref)}
                variant="ghost"
                size="lg"
                topic={ctx.topic}
              />
            </div>
          </div>
        </Frame>
      );
    }

    case "logos": {
      const logos = list(block.logos).filter((l) => str(l.image));
      if (logos.length === 0) return null;
      return (
        <Frame block={block}>
          <BlockTitle title={str(block.title)} align="center" />
          <ul className="flex flex-wrap items-center justify-center gap-x-10 gap-y-6">
            {logos.map((logo, i) => {
              const img = (
                <SmartImage src={str(logo.image)} alt={str(logo.alt)} width={160} height={60} className="h-10 w-auto max-w-[160px] object-contain opacity-75 grayscale transition hover:opacity-100 hover:grayscale-0" />
              );
              return (
                <li key={i}>
                  {str(logo.href) ? (
                    <a href={str(logo.href)} target="_blank" rel="noopener noreferrer">
                      {img}
                    </a>
                  ) : (
                    img
                  )}
                </li>
              );
            })}
          </ul>
        </Frame>
      );
    }

    case "contactForm":
      return (
        <Frame block={block}>
          <BlockTitle title={str(block.title)} intro={str(block.intro)} />
          <ContactPanel brand={ctx.content.brand} services={ctx.content.servicePages.map((s) => s.name)} defaultService={ctx.topic} />
        </Frame>
      );

    case "map": {
      const url = str(block.embedUrl);
      if (!isGoogleMapsEmbed(url)) return null;
      return (
        <Frame block={block}>
          <BlockTitle title={str(block.title)} />
          <div className="overflow-hidden rounded-3xl border border-line">
            <iframe src={url} title={str(block.title) || "Map"} loading="lazy" referrerPolicy="no-referrer-when-downgrade" className="block aspect-[16/9] w-full" />
          </div>
        </Frame>
      );
    }

    case "spacer": {
      const size = str(block.size);
      return (
        <div aria-hidden="true" className={cn("container-x", size === "sm" ? "py-4" : size === "lg" ? "py-16" : "py-8")}>
          {block.divider === true && <hr className="border-line" />}
        </div>
      );
    }

    default:
      return null;
  }
}

/**
 * Renders a page's blocks in order. `main` is the page's own content, placed
 * where the "Page content" block sits.
 */
export function BlockRenderer({
  blocks,
  content,
  main,
  topic,
}: {
  blocks: Block[];
  content: SiteContent;
  main?: ReactNode;
  topic?: string;
}) {
  const ctx: Ctx = { content, topic };
  return (
    <>
      {blocks
        .filter((b) => !b.hidden)
        .map((block) => (
          <BlockView key={block.id} block={block} ctx={ctx} main={main} />
        ))}
    </>
  );
}
