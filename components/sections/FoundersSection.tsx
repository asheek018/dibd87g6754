import { AccentText } from "@/components/ui/AccentText";
import { Reveal } from "@/components/ui/Reveal";
import { SmartImage } from "@/components/ui/SmartImage";
import type { HeadingsContent, WhyItem } from "@/lib/content/types";
import { cn } from "@/lib/utils";

/* ---------- small drawn illustrations (no external images) ---------- */

function ChartArt() {
  return (
    <svg viewBox="0 0 520 200" className="h-full w-full" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <linearGradient id="area" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#bf6995" stopOpacity="0.55" />
          <stop offset="1" stopColor="#50253b" stopOpacity="0" />
        </linearGradient>
      </defs>
      {[40, 90, 140].map((y) => (
        <line key={y} x1="0" x2="520" y1={y} y2={y} stroke="rgba(255,236,244,0.07)" />
      ))}
      <path d="M0 170 C60 150 90 160 130 120 S210 120 250 90 S330 110 370 60 S460 50 520 30 V200 H0Z" fill="url(#area)" />
      <path d="M0 170 C60 150 90 160 130 120 S210 120 250 90 S330 110 370 60 S460 50 520 30" fill="none" stroke="#d392b3" strokeWidth="2.5" />
      <path d="M0 185 C80 180 140 175 200 160 S320 150 380 130 S470 120 520 110" fill="none" stroke="rgba(236,201,168,0.45)" strokeWidth="1.5" strokeDasharray="4 6" />
      <line x1="370" x2="370" y1="20" y2="200" stroke="rgba(255,236,244,0.25)" />
      <circle cx="370" cy="60" r="7" fill="#f7efe9" stroke="#93436c" strokeWidth="4" />
    </svg>
  );
}

function ReportArt() {
  return (
    <div className="flex h-full flex-col gap-3 rounded-2xl border border-line bg-ink/70 p-4" aria-hidden="true">
      <div className="flex items-center justify-between">
        <span className="h-2 w-20 rounded-full bg-white/15" />
        <span className="rounded-full bg-emerald-400/15 px-2 py-0.5 text-[10px] font-semibold text-emerald-300">Live</span>
      </div>
      <div className="flex flex-1 items-end gap-2">
        {[38, 55, 46, 70, 62, 86].map((h, i) => (
          <span
            key={i}
            className={cn("flex-1 rounded-t-md", i === 5 ? "bg-sand" : "bg-brand-500/70")}
            style={{ height: `${h}%` }}
          />
        ))}
      </div>
      <div className="grid grid-cols-3 gap-2">
        {["CPC", "CTR", "ROAS"].map((k) => (
          <span key={k} className="rounded-lg bg-white/[0.04] px-2 py-1.5 text-center text-[10px] font-medium uppercase tracking-wide text-muted">
            {k}
          </span>
        ))}
      </div>
    </div>
  );
}

function IndustriesArt() {
  const items = ["E-commerce", "SaaS", "Real estate", "Healthcare", "Education", "Fintech", "Hospitality", "Retail"];
  return (
    <div className="flex h-full flex-wrap content-center justify-center gap-2" aria-hidden="true">
      {items.map((t, i) => (
        <span
          key={t}
          className={cn(
            "rounded-full border px-3.5 py-1.5 text-xs font-medium",
            i % 3 === 0 ? "border-brand-300/40 bg-brand-600/40 text-brand-100" : "border-line bg-white/[0.03] text-muted",
          )}
        >
          {t}
        </span>
      ))}
    </div>
  );
}

function TargetArt() {
  return (
    <svg viewBox="0 0 520 200" className="h-full w-full" aria-hidden="true">
      {[90, 66, 42].map((r, i) => (
        <circle key={r} cx="260" cy="100" r={r} fill="none" stroke={i === 2 ? "#bf6995" : "rgba(255,236,244,0.12)"} strokeWidth={i === 2 ? 2 : 1.5} />
      ))}
      <circle cx="260" cy="100" r="18" fill="#50253b" stroke="#ecc9a8" strokeWidth="2" />
      <circle cx="260" cy="100" r="5" fill="#ecc9a8" />
      {[
        [80, 50, "Leads"],
        [440, 60, "Revenue"],
        [100, 160, "Retention"],
        [430, 150, "ROAS"],
      ].map(([x, y, label]) => (
        <g key={String(label)}>
          <line x1={Number(x)} y1={Number(y)} x2="260" y2="100" stroke="rgba(211,146,179,0.35)" strokeDasharray="3 5" />
          <rect x={Number(x) - 40} y={Number(y) - 14} width="80" height="28" rx="14" fill="#221a1e" stroke="rgba(255,236,244,0.14)" />
          <text x={Number(x)} y={Number(y) + 4.5} textAnchor="middle" fontSize="12" fill="#f7efe9" fontFamily="inherit">
            {label}
          </text>
        </g>
      ))}
    </svg>
  );
}

const ARTS = [<ChartArt key="a" />, <ReportArt key="b" />, <IndustriesArt key="c" />, <TargetArt key="d" />];
// Alternating wide/narrow cards: 7+5, 5+7, …
const SPANS = ["lg:col-span-7", "lg:col-span-5", "lg:col-span-5", "lg:col-span-7"];

/** "Why choose us": heading and cards from the dashboard (Website content → Why choose us). */
export function FoundersSection({ headings, items }: { headings: HeadingsContent; items: WhyItem[] }) {
  return (
    <section id="about" aria-labelledby="about-title" className="section-y relative">
      <div className="container-x">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-8">
          <Reveal className="lg:col-span-4 lg:pt-3">
            <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-brand-300">
              <span className="h-1.5 w-1.5 rounded-full bg-sand" aria-hidden="true" />
              {headings.whyEyebrow}
            </span>
          </Reveal>
          <Reveal delay={0.06} className="lg:col-span-8">
            <h2
              id="about-title"
              className="text-[clamp(1.75rem,3.6vw,2.9rem)] font-semibold leading-[1.12] tracking-[-0.03em] text-cream"
            >
              <AccentText text={headings.whyTitle} />
            </h2>
          </Reveal>
        </div>

        <div className="mt-14 grid grid-cols-1 gap-4 sm:gap-5 lg:grid-cols-12">
          {items.map((card, i) => (
            <Reveal key={card.id} delay={0.05 * i} className={items.length === 1 ? "lg:col-span-12" : SPANS[i % SPANS.length]}>
              <article className="gradient-border group relative flex h-full flex-col overflow-hidden p-5 sm:p-6">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -right-20 -top-24 h-64 w-64 rounded-full bg-brand-500/25 blur-3xl transition-opacity duration-500 group-hover:opacity-100 sm:opacity-70"
                />
                <div className="relative h-44 overflow-hidden rounded-2xl bg-gradient-to-b from-white/[0.03] to-transparent sm:h-52">
                  {card.image ? (
                    <SmartImage src={card.image} alt={card.imageAlt} fill sizes="(min-width: 1024px) 680px, 100vw" className="object-cover" />
                  ) : (
                    ARTS[i % ARTS.length]
                  )}
                </div>
                <div className="relative mt-6">
                  <h3 className="text-xl font-semibold tracking-tight text-cream sm:text-2xl">{card.title}</h3>
                  <p className="mt-2 text-[15px] leading-relaxed text-muted">{card.text}</p>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
