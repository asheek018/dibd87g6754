"use client";
import { motion, useReducedMotion } from "motion/react";

/** Fades content up once as it enters the viewport. */
export function Reveal({
  children,
  delay = 0,
  className,
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      data-reveal
      className={className}
      initial={reduce ? false : { opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.7, delay, ease: [0.16, 1, 0.3, 1] }}
    >
      {children}
    </motion.div>
  );
}

/** Section heading: small eyebrow label, title with serif accent, optional intro. */
export function SectionHeading({
  eyebrow,
  title,
  intro,
  align = "split",
  id,
}: {
  eyebrow: string;
  title: React.ReactNode;
  intro?: string;
  align?: "split" | "center";
  id?: string;
}) {
  const centered = align === "center";
  return (
    <div
      className={
        centered
          ? "mx-auto max-w-2xl text-center"
          : "flex flex-col gap-5 md:flex-row md:items-end md:justify-between md:gap-12"
      }
    >
      <Reveal>
        <span className={`inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-brand-300 ${centered ? "justify-center" : ""}`}>
          <span className="h-1.5 w-1.5 rounded-full bg-sand" aria-hidden="true" />
          {eyebrow}
        </span>
        <h2
          id={id}
          className="mt-4 text-[clamp(2rem,4.6vw,3.5rem)] font-semibold leading-[1.05] tracking-[-0.035em] text-cream"
        >
          {title}
        </h2>
      </Reveal>
      {intro && (
        <Reveal delay={0.08} className={centered ? "mt-4" : "md:max-w-sm"}>
          <p className="text-base leading-relaxed text-muted sm:text-lg">{intro}</p>
        </Reveal>
      )}
    </div>
  );
}
