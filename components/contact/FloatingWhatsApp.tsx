"use client";

import { useContactModal } from "@/components/contact/ContactModal";
import { WhatsAppIcon } from "@/components/contact/WhatsAppIcon";
import { trackEvent } from "@/lib/analytics";

/** Floating "Chat on WhatsApp" button, bottom-right on every public page. */
export function FloatingWhatsApp() {
  const { whatsappUrl } = useContactModal();
  const url = whatsappUrl();
  if (!url) return null;
  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with us on WhatsApp"
      onClick={() => trackEvent("whatsapp_click", { source: "floating_button" })}
      className="group fixed bottom-5 right-5 z-30 flex h-14 items-center gap-2 rounded-full bg-[#25D366] pl-4 pr-4 text-[#062b14] shadow-[0_12px_30px_-8px_rgba(37,211,102,0.55)] transition-transform hover:-translate-y-0.5 sm:bottom-6 sm:right-6"
    >
      <WhatsAppIcon className="h-6 w-6" />
      <span className="hidden text-sm font-semibold sm:inline">Chat with us</span>
    </a>
  );
}
