import { ContactButton } from "@/components/contact/ContactButton";

/** Closing call to action used at the end of inner pages. */
export function ContactCta({
  title = "Ready to grow your business online?",
  text = "Tell us about your goals and we'll reply with honest next steps — usually within one business day.",
  label = "Talk to our team",
  topic,
}: {
  title?: string;
  text?: string;
  label?: string;
  /** Service or plan the visitor is reading about; pre-fills the contact popup. */
  topic?: string;
}) {
  return (
    <section aria-labelledby="page-cta-title" className="section-y relative">
      <div className="container-x">
        <div className="grain relative isolate overflow-hidden rounded-[2rem] border border-brand-300/30 bg-brand-600 px-6 py-14 text-center sm:px-12 sm:py-16">
          <div aria-hidden="true" className="absolute inset-0 -z-10">
            <div className="absolute -left-32 -top-32 h-96 w-96 rounded-full bg-brand-400/50 blur-[110px]" />
            <div className="absolute -bottom-40 -right-24 h-[28rem] w-[28rem] rounded-full bg-sand/25 blur-[120px]" />
          </div>
          <h2 id="page-cta-title" className="mx-auto max-w-2xl text-[clamp(1.8rem,4vw,3rem)] font-semibold leading-[1.08] tracking-[-0.03em] text-cream">
            {title}
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-base text-brand-100/80 sm:text-lg">{text}</p>
          <div className="mt-8 flex justify-center">
            <ContactButton variant="secondary" size="lg" service={topic} source="page_cta">
              {label}
            </ContactButton>
          </div>
        </div>
      </div>
    </section>
  );
}
