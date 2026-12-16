"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { AccentText } from "@/components/ui/AccentText";
import { Reveal, SectionHeading } from "@/components/ui/Reveal";
import { SmartImage } from "@/components/ui/SmartImage";
import type { HeadingsContent, TestimonialItem } from "@/lib/content/types";
import { cn } from "@/lib/utils";

const INTERVAL = 6500;

export function TestimonialsSection({ testimonials, headings }: { testimonials: TestimonialItem[]; headings: HeadingsContent }) {
  const [current, setCurrent] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const reduce = useReducedMotion();
  const count = testimonials.length;

  useEffect(() => {
    if (isPaused || reduce || count < 2) return;
    const interval = setInterval(() => setCurrent((prev) => (prev + 1) % count), INTERVAL);
    return () => clearInterval(interval);
  }, [isPaused, reduce, count]);

  if (count === 0) return null;
  const activeIndex = current % count;
  const t = testimonials[activeIndex];
  const go = (dir: 1 | -1) => setCurrent((prev) => (prev + dir + count) % count);

  return (
    <section aria-labelledby="testimonials-title" className="section-y relative">
      <div className="container-x">
        <SectionHeading
          id="testimonials-title"
          eyebrow={headings.testimonialsEyebrow}
          title={<AccentText text={headings.testimonialsTitle} />}
          intro={headings.testimonialsIntro || undefined}
        />

        <Reveal className="mt-14">
          <div
            className="gradient-border relative overflow-hidden p-6 sm:p-10 lg:p-12"
            onMouseEnter={() => setIsPaused(true)}
            onMouseLeave={() => setIsPaused(false)}
            onFocusCapture={() => setIsPaused(true)}
            onBlurCapture={() => setIsPaused(false)}
            aria-roledescription="carousel"
          >
            <div aria-hidden="true" className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-brand-500/30 blur-3xl" />

            <AnimatePresence mode="wait" initial={false}>
              <motion.figure
                key={t.id}
                initial={{ opacity: 0, x: 24 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -24 }}
                transition={{ duration: 0.4, ease: "easeOut" }}
                className="relative grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-12"
                aria-roledescription="slide"
                aria-label={`${activeIndex + 1} of ${count}`}
              >
                <div className="lg:col-span-7">
                  <svg viewBox="0 0 48 36" className="h-9 w-12 text-brand-400" aria-hidden="true">
                    <path
                      fill="currentColor"
                      d="M0 36V22.4C0 9.6 6.6 2.1 19.7 0l1.7 4.4C14.6 6.3 11 10.3 10.9 16.2H20V36H0Zm27.9 0V22.4C27.9 9.6 34.5 2.1 47.6 0l1.7 4.4C42.5 6.3 38.9 10.3 38.8 16.2h9.1V36h-20Z"
                    />
                  </svg>
                  <blockquote className="mt-6 text-[clamp(1.25rem,2.4vw,1.9rem)] font-medium leading-snug tracking-tight text-cream">
                    {t.quote}
                  </blockquote>
                  <figcaption className="mt-8 flex items-center gap-4">
                    {t.image && (
                      <SmartImage src={t.image} alt="" width={48} height={48} sizes="48px" className="h-12 w-12 rounded-full object-cover ring-2 ring-brand-500 lg:hidden" />
                    )}
                    <div>
                      <div className="text-lg font-semibold text-cream">{t.author}</div>
                      <div className="text-sm text-muted">{t.role}</div>
                    </div>
                  </figcaption>
                </div>
                <div className="hidden justify-end lg:col-span-5 lg:flex">
                  <div className="relative aspect-[4/5] w-full max-w-sm overflow-hidden rounded-3xl border border-line">
                    {t.image && <SmartImage src={t.image} alt={`Portrait of ${t.author}`} fill sizes="384px" className="object-cover" />}
                    <div className="absolute inset-0 bg-gradient-to-t from-brand-900/70 via-transparent to-transparent mix-blend-multiply" />
                  </div>
                </div>
              </motion.figure>
            </AnimatePresence>

            {count > 1 && (
              <div className="relative mt-10 flex items-center justify-between gap-6 border-t border-line pt-6">
                <div className="flex flex-1 gap-2" role="tablist" aria-label="Choose testimonial">
                  {testimonials.map((item, idx) => (
                    <button
                      key={item.id}
                      type="button"
                      role="tab"
                      aria-selected={idx === activeIndex}
                      aria-label={`Testimonial ${idx + 1}: ${item.author}`}
                      onClick={() => setCurrent(idx)}
                      className="group relative h-6 max-w-24 flex-1"
                    >
                      <span className="absolute inset-x-0 top-1/2 h-1 -translate-y-1/2 overflow-hidden rounded-full bg-white/10">
                        {idx === activeIndex && (
                          <motion.span
                            key={`fill-${activeIndex}-${isPaused}`}
                            className="block h-full rounded-full bg-gradient-to-r from-brand-400 to-sand"
                            initial={{ width: isPaused || reduce ? "100%" : "0%" }}
                            animate={{ width: "100%" }}
                            transition={{ duration: isPaused || reduce ? 0 : INTERVAL / 1000, ease: "linear" }}
                          />
                        )}
                      </span>
                    </button>
                  ))}
                </div>
                <div className="flex gap-2">
                  {([-1, 1] as const).map((dir) => (
                    <button
                      key={dir}
                      type="button"
                      onClick={() => go(dir)}
                      aria-label={dir === -1 ? "Previous testimonial" : "Next testimonial"}
                      className={cn(
                        "flex h-11 w-11 items-center justify-center rounded-full border border-line-strong text-cream transition-colors hover:border-brand-300 hover:bg-brand-600",
                      )}
                    >
                      {dir === -1 ? <ArrowLeft className="h-4 w-4" aria-hidden="true" /> : <ArrowRight className="h-4 w-4" aria-hidden="true" />}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
