import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import type { Crumb } from "@/lib/schema";

/** Opening block for inner pages: breadcrumbs, eyebrow, the page's single H1 and an intro. */
export function PageHero({
  crumbs,
  eyebrow,
  title,
  intro,
  children,
}: {
  crumbs: Crumb[];
  eyebrow?: string;
  title: React.ReactNode;
  intro?: string;
  children?: React.ReactNode;
}) {
  return (
    <section className="grain relative isolate overflow-hidden pb-14 pt-32 sm:pb-20 sm:pt-40">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute left-1/2 top-0 h-[30rem] w-[60rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(147,67,108,0.5),rgba(80,37,59,0.2)_55%,transparent)] blur-2xl" />
        <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(255,236,244,0.035)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,236,244,0.035)_1px,transparent_1px)] bg-[size:64px_64px] [mask-image:radial-gradient(ellipse_60%_60%_at_50%_0%,#000_30%,transparent_75%)]" />
      </div>
      <div className="container-x">
        <Breadcrumbs crumbs={crumbs} />
        {eyebrow && (
          <p className="mt-8 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-brand-300">
            <span className="h-1.5 w-1.5 rounded-full bg-sand" aria-hidden="true" />
            {eyebrow}
          </p>
        )}
        <h1
          className={`${eyebrow ? "mt-4" : "mt-8"} max-w-4xl text-[clamp(2.4rem,6vw,4.75rem)] font-semibold leading-[1.02] tracking-[-0.04em] text-cream`}
        >
          {title}
        </h1>
        {intro && <p className="mt-6 max-w-2xl text-[clamp(1rem,1.6vw,1.2rem)] leading-relaxed text-muted">{intro}</p>}
        {children}
      </div>
    </section>
  );
}
