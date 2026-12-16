"use client";

import { ContactModalProvider } from "@/components/contact/ContactModal";
import { FloatingWhatsApp } from "@/components/contact/FloatingWhatsApp";
import { Footer, type FooterServiceLink } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import type { BrandContent, NavigationContent, NavLink } from "@/lib/content/types";

export type ExtraLinks = { header: NavLink[]; footer: NavLink[] };

/** Header, footer, contact popup and WhatsApp button shared by every public page. */
export function SiteShell({
  brand,
  navigation,
  services,
  extraLinks,
  children,
}: {
  brand: BrandContent;
  navigation: NavigationContent;
  services: FooterServiceLink[];
  extraLinks: ExtraLinks;
  children: React.ReactNode;
}) {
  return (
    <ContactModalProvider brand={brand}>
      <div className="relative min-h-screen bg-ink text-cream selection:bg-brand-500 selection:text-cream">
        <Header brandName={brand.name} links={[...navigation.header, ...extraLinks.header]} ctaLabel={navigation.headerCtaLabel} />
        <main id="main" className="relative z-10">
          {children}
        </main>
        <Footer brand={brand} navigation={navigation} services={services} extraLinks={extraLinks.footer} />
        {brand.floatingWhatsapp && <FloatingWhatsApp />}
      </div>
    </ContactModalProvider>
  );
}
