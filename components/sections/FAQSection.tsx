"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Plus } from "lucide-react";
import { ContactButton } from "@/components/contact/ContactButton";
import { AccentText } from "@/components/ui/AccentText";
import { Reveal, SectionHeading } from "@/components/ui/Reveal";
import type { FaqItem, HeadingsContent } from "@/lib/content/types";
import { cn } from "@/lib/utils";

export function FAQSection({ faqs, headings }: { faqs: FaqItem[]; headings: HeadingsContent }) {
  const [openId, setOpenId] = useState<string | null>(faqs[0]?.id ?? null);
  if (faqs.length === 0) return null;

  return (
    <section id="faq" aria-labelledby="faq-title" className="section-y relative">
      <div className="container-x grid grid-cols-1 gap-12 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <div className="lg:sticky lg:top-32">
            <SectionHeading
              id="faq-title"
              align="center"
              eyebrow={headings.faqEyebrow}
              title={<AccentText text={headings.faqTitle} />}
              intro={headings.faqIntro || undefined}
            />
            <Reveal delay={0.1} className="mt-6 hidden text-center lg:block">
              <p className="text-muted">Still have a question?</p>
              <div className="mt-4">
                <ContactButton variant="ghost" source="faq">
                  Talk to us
                </ContactButton>
              </div>
            </Reveal>
          </div>
        </div>

        <ul className="grid gap-3 lg:col-span-8">
          {faqs.map((faq, idx) => {
            const isOpen = openId === faq.id;
            const panelId = `faq-panel-${faq.id}`;
            const buttonId = `faq-button-${faq.id}`;
            return (
              <li key={faq.id}>
                <Reveal delay={0.04 * idx}>
                <div
                  className={cn(
                    "overflow-hidden rounded-2xl border transition-colors duration-300",
                    isOpen ? "border-brand-300/40 bg-surface-2" : "border-line bg-surface hover:border-line-strong",
                  )}
                >
                  <h3>
                    <button
                      id={buttonId}
                      type="button"
                      onClick={() => setOpenId(isOpen ? null : faq.id)}
                      aria-expanded={isOpen}
                      aria-controls={panelId}
                      className="flex w-full items-center justify-between gap-4 p-5 text-left sm:p-6"
                    >
                      <span className="text-base font-semibold text-cream sm:text-lg">{faq.q}</span>
                      <span
                        className={cn(
                          "flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition-[transform,background-color] duration-300",
                          isOpen ? "rotate-45 bg-brand-600 text-sand" : "bg-white/[0.06] text-muted",
                        )}
                      >
                        <Plus className="h-4 w-4" aria-hidden="true" />
                      </span>
                    </button>
                  </h3>
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        id={panelId}
                        role="region"
                        aria-labelledby={buttonId}
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                      >
                        <p className="px-5 pb-6 text-[15px] leading-relaxed text-muted sm:px-6">{faq.a}</p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
                </Reveal>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
