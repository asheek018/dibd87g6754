import { QuickContact } from "@/components/contact/QuickContact";
import { ContactForm } from "@/components/pages/ContactForm";
import type { BrandContent } from "@/lib/content/types";

/** Contact form beside WhatsApp and call buttons (used by the "Contact form" page block). */
export function ContactPanel({ brand, services, defaultService }: { brand: BrandContent; services: string[]; defaultService?: string }) {
  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      <div className="gradient-border relative p-6 sm:p-8 lg:col-span-8">
        <ContactForm services={services} defaultService={defaultService} />
      </div>
      <div className="gradient-border flex flex-col justify-center p-6 sm:p-8 lg:col-span-4">
        <p className="text-lg font-semibold text-cream">Prefer to talk now?</p>
        <p className="mt-2 text-sm text-muted">Message us on WhatsApp or call — we usually reply within minutes during working hours.</p>
        <div className="mt-6">
          <QuickContact phoneLabel={brand.phone} source="contact_block" />
        </div>
      </div>
    </div>
  );
}
