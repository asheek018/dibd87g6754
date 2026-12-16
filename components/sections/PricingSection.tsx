"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Check } from "lucide-react";
import { ContactButton } from "@/components/contact/ContactButton";
import { AccentText } from "@/components/ui/AccentText";
import { Reveal, SectionHeading } from "@/components/ui/Reveal";
import type { HeadingsContent, PlanItem } from "@/lib/content/types";
import { cn } from "@/lib/utils";

type BillingPeriod = "monthly" | "yearly";

type PricingProps = {
  plans: PlanItem[];
  headings: HeadingsContent;
};

const money = new Intl.NumberFormat("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export function PricingSection({ plans, headings }: PricingProps) {
  const [billing, setBilling] = useState<BillingPeriod>("monthly");
  // Largest yearly discount across plans, e.g. "Save up to 40%".
  const maxSaving = plans.reduce((best, p) => {
    if (p.monthly <= 0 || p.yearly >= p.monthly) return best;
    return Math.max(best, Math.round((1 - p.yearly / p.monthly) * 100));
  }, 0);
  if (plans.length === 0) return null;

  return (
    <section id="pricing" aria-labelledby="pricing-title" className="section-y relative">
      <div aria-hidden="true" className="pointer-events-none absolute left-1/2 top-1/2 h-[36rem] w-[60rem] max-w-full -translate-x-1/2 -translate-y-1/2 rounded-full bg-brand-600/25 blur-[160px]" />
      <div className="container-x relative">
        <SectionHeading
          id="pricing-title"
          align="center"
          eyebrow={headings.pricingEyebrow}
          title={<AccentText text={headings.pricingTitle} />}
          intro={headings.pricingIntro || undefined}
        />

        <Reveal delay={0.08} className="mt-10 flex justify-center">
          <div role="radiogroup" aria-label="Billing period" className="relative inline-flex rounded-full border border-line bg-surface p-1.5">
            {(["monthly", "yearly"] as const).map((period) => {
              const selected = billing === period;
              return (
                <button
                  key={period}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => setBilling(period)}
                  className={cn(
                    "relative z-10 flex h-11 items-center gap-2 rounded-full px-6 text-sm font-semibold transition-colors",
                    selected ? "text-cream" : "text-muted hover:text-cream",
                  )}
                >
                  {selected && (
                    <motion.span
                      layoutId="billing-pill"
                      transition={{ type: "spring", stiffness: 380, damping: 30 }}
                      className="absolute inset-0 -z-10 rounded-full bg-brand-600 shadow-[0_8px_24px_-8px_rgba(147,67,108,0.9)]"
                    />
                  )}
                  {period === "monthly" ? "Monthly" : "Yearly"}
                  {period === "yearly" && maxSaving > 0 && (
                    <span className="rounded-full bg-sand px-2 py-0.5 text-[10px] font-bold text-brand-700">-{maxSaving}%</span>
                  )}
                </button>
              );
            })}
          </div>
        </Reveal>

        <div className="mx-auto mt-14 grid grid-cols-1 max-w-md gap-5 lg:max-w-none lg:grid-cols-3 lg:items-center">
          {plans.map((plan, idx) => {
            const price = billing === "monthly" ? plan.monthly : plan.yearly;
            const popular = plan.popular;
            return (
              <Reveal key={plan.id} delay={0.06 * idx} className="h-full">
                <div
                  className={cn(
                    "relative h-full rounded-[1.75rem]",
                    popular ? "bg-gradient-to-b from-brand-400 via-brand-600 to-brand-700 p-[1.5px] shadow-[0_30px_80px_-30px_rgba(147,67,108,0.9)]" : "",
                  )}
                >
                  {popular && (
                    <div className="px-6 pb-2 pt-3 text-center text-xs font-bold uppercase tracking-[0.18em] text-cream">Most popular</div>
                  )}
                  <article
                    className={cn(
                      "flex h-full flex-col rounded-[1.65rem] p-7 sm:p-8",
                      popular ? "bg-[linear-gradient(180deg,#2a1820,#161013)]" : "gradient-border",
                    )}
                  >
                    <h3 className="text-lg font-medium text-muted">{plan.name}</h3>
                    <div className="mt-4 flex items-baseline gap-1">
                      <span className="font-serif text-4xl italic text-sand">$</span>
                      <AnimatePresence mode="popLayout" initial={false}>
                        <motion.span
                          key={price}
                          initial={{ y: 14, opacity: 0 }}
                          animate={{ y: 0, opacity: 1 }}
                          exit={{ y: -14, opacity: 0 }}
                          transition={{ duration: 0.25 }}
                          className="text-[clamp(2.75rem,5vw,3.5rem)] font-semibold leading-none tracking-tight text-cream tabular-nums"
                        >
                          {money.format(price)}
                        </motion.span>
                      </AnimatePresence>
                    </div>
                    <p className="mt-2 text-sm text-subtle">per month{billing === "yearly" ? ", billed yearly" : ""}</p>

                    <div className="my-7 h-px bg-line" />

                    <ul className="grid gap-3.5">
                      {plan.features.map((feature, fIdx) => (
                        <li key={fIdx} className="flex items-start gap-3 text-[15px] text-cream/90">
                          <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand-600 text-sand">
                            <Check className="h-3 w-3" strokeWidth={3} aria-hidden="true" />
                          </span>
                          {feature}
                        </li>
                      ))}
                    </ul>

                    <div className="mt-auto pt-8">
                      <ContactButton
                        variant={popular ? "secondary" : "primary"}
                        className="w-full justify-between"
                        plan={`${plan.name} plan (${billing})`}
                        source="pricing"
                      >
                        Get started
                      </ContactButton>
                    </div>
                  </article>
                </div>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
