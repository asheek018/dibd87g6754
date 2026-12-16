"use client";

import { useState } from "react";
import { TrendingUp } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { AccentText } from "@/components/ui/AccentText";
import { Reveal, SectionHeading } from "@/components/ui/Reveal";
import { SmartImage } from "@/components/ui/SmartImage";
import { caseStudyHref, hasCaseStudyPage } from "@/lib/content/queries";
import type { CaseStudyItem, HeadingsContent } from "@/lib/content/types";
import { cn } from "@/lib/utils";

function Badges({ study }: { study: CaseStudyItem }) {
  return (
    <ul className="flex flex-wrap gap-2">
      {study.badges.map((b, i) => (
        <li
          key={i}
          className="inline-flex items-center gap-2 rounded-full border border-brand-300/30 bg-ink/70 py-1.5 pl-1.5 pr-3.5 text-sm text-cream backdrop-blur-md"
        >
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-brand-600 text-sand">
            <TrendingUp className="h-3.5 w-3.5" aria-hidden="true" />
          </span>
          {b.text}
        </li>
      ))}
    </ul>
  );
}

export function CaseStudiesSection({ caseStudies, headings }: { caseStudies: CaseStudyItem[]; headings: HeadingsContent }) {
  const [activeId, setActiveId] = useState(caseStudies[0]?.id ?? "");
  if (caseStudies.length === 0) return null;
  const active = caseStudies.some((c) => c.id === activeId) ? activeId : caseStudies[0].id;

  return (
    <section id="work" aria-labelledby="work-title" className="section-y relative">
      <div className="container-x">
        <SectionHeading
          id="work-title"
          eyebrow={headings.workEyebrow}
          title={<AccentText text={headings.workTitle} />}
          intro={headings.workIntro || undefined}
        />

        {/* Desktop: expanding panels */}
        <Reveal className="mt-14 hidden h-[34rem] gap-4 lg:flex">
          {caseStudies.map((study) => {
            const isActive = study.id === active;
            return (
              <article
                key={study.id}
                onMouseEnter={() => setActiveId(study.id)}
                className={cn(
                  "group relative overflow-hidden rounded-3xl border transition-[flex-grow,border-color] duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]",
                  isActive ? "grow-[3.4] border-brand-300/40" : "grow border-line hover:border-line-strong",
                )}
                style={{ flexBasis: 0 }}
              >
                <SmartImage
                  src={study.thumbnail}
                  alt={study.imageAlt}
                  fill
                  sizes="760px"
                  className={cn(
                    "object-cover transition-[transform,filter,opacity] duration-700",
                    isActive ? "scale-105 opacity-70" : "opacity-40 grayscale",
                  )}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/70 to-brand-900/40" />

                {isActive ? (
                  <div className="relative flex h-full flex-col justify-between p-8 xl:p-10">
                    <Badges study={study} />
                    <div className="max-w-lg">
                      <h3 className="text-3xl font-semibold leading-tight tracking-tight text-cream">{study.title}</h3>
                      <p className="mt-3 text-base leading-relaxed text-muted">{study.description}</p>
                      <div className="mt-7">
                        <Button href={caseStudyHref(study)} variant="secondary">
                          {hasCaseStudyPage(study) ? "View case study" : "Get similar results"}
                        </Button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setActiveId(study.id)}
                    onFocus={() => setActiveId(study.id)}
                    className="relative flex h-full w-full items-end p-6 text-left"
                    aria-label={`Show case study: ${study.title}`}
                  >
                    <span className="line-clamp-2 max-h-full rotate-180 text-lg font-semibold leading-snug tracking-tight text-cream/85 [writing-mode:vertical-rl]">
                      {study.title}
                    </span>
                  </button>
                )}
              </article>
            );
          })}
        </Reveal>

        {/* Mobile & tablet: swipeable cards */}
        <div className="-mx-4 mt-12 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-4 [scrollbar-width:none] lg:hidden [&::-webkit-scrollbar]:hidden">
          {caseStudies.map((study) => (
            <article
              key={study.id}
              className="relative flex min-h-[30rem] w-[85%] shrink-0 snap-center flex-col justify-between overflow-hidden rounded-3xl border border-line p-6 sm:w-[60%]"
            >
              <SmartImage src={study.thumbnail} alt={study.imageAlt} fill sizes="(min-width: 640px) 60vw, 85vw" className="object-cover opacity-55" />
              <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/80 to-brand-900/30" />
              <div className="relative">
                <Badges study={study} />
              </div>
              <div className="relative">
                <h3 className="text-2xl font-semibold leading-tight tracking-tight text-cream">{study.title}</h3>
                <p className="mt-2 line-clamp-4 text-[15px] leading-relaxed text-muted">{study.description}</p>
                <div className="mt-6">
                  <Button href={caseStudyHref(study)} variant="secondary">
                    {hasCaseStudyPage(study) ? "View case study" : "Get similar results"}
                  </Button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
