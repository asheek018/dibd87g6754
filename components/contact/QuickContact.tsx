"use client";

import { Phone } from "lucide-react";
import { useContactModal } from "@/components/contact/ContactModal";
import { WhatsAppIcon } from "@/components/contact/WhatsAppIcon";
import { trackEvent } from "@/lib/analytics";

/** "Chat on WhatsApp" and "Call" buttons, using the numbers from Company & contact. */
export function QuickContact({ phoneLabel, message, source = "page" }: { phoneLabel: string; message?: string; source?: string }) {
  const { whatsappUrl, callUrl } = useContactModal();
  const wa = whatsappUrl(message);
  if (!wa && !callUrl) return null;
  return (
    <div className="grid gap-3">
      {wa && (
        <a
          href={wa}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => trackEvent("whatsapp_click", { source })}
          className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-[#25D366] px-5 text-sm font-semibold text-[#062b14] transition-colors hover:bg-[#2fe476]"
        >
          <WhatsAppIcon className="h-5 w-5" />
          Chat on WhatsApp
        </a>
      )}
      {callUrl && (
        <a
          href={callUrl}
          onClick={() => trackEvent("phone_call_click", { source })}
          className="inline-flex h-12 items-center justify-center gap-2 rounded-full border border-line-strong bg-white/[0.04] px-5 text-sm font-semibold text-cream transition-colors hover:border-brand-300"
        >
          <Phone className="h-4 w-4" aria-hidden="true" />
          Call {phoneLabel}
        </a>
      )}
    </div>
  );
}
