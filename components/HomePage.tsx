import { BlogSection } from "@/components/sections/BlogSection";
import { CaseStudiesSection } from "@/components/sections/CaseStudiesSection";
import { CTASection } from "@/components/sections/CTASection";
import { FAQSection } from "@/components/sections/FAQSection";
import { FoundersSection } from "@/components/sections/FoundersSection";
import { HeroSection } from "@/components/sections/HeroSection";
import { PricingSection } from "@/components/sections/PricingSection";
import { ServicesSection } from "@/components/sections/ServicesSection";
import { TestimonialsSection } from "@/components/sections/TestimonialsSection";
import { publishedPosts } from "@/lib/content/queries";
import type { SiteContent } from "@/lib/content/types";

/** Homepage sections. Header, footer and cart come from the shared SiteShell. */
export function HomePage({ content }: { content: SiteContent }) {
  return (
    <>
      <HeroSection hero={content.hero} />
      <FoundersSection />
      <ServicesSection services={content.services} />
      <CaseStudiesSection caseStudies={content.caseStudies} />
      <PricingSection plans={content.plans} />
      <TestimonialsSection testimonials={content.testimonials} />
      <FAQSection faqs={content.faqs} />
      <BlogSection posts={publishedPosts(content).slice(0, 3)} />
      <CTASection cta={content.cta} />
    </>
  );
}
