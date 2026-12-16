import { Facebook, Instagram, Linkedin, Youtube } from "lucide-react";
import { WhatsAppIcon } from "@/components/contact/WhatsAppIcon";
import { whatsappHref } from "@/lib/contact-info";
import type { BrandContent } from "@/lib/content/types";
import { cn } from "@/lib/utils";

/** Links to the company's social profiles (and WhatsApp), each only when set. */
export function SocialLinks({ brand, className }: { brand: BrandContent; className?: string }) {
  const wa = whatsappHref(brand.whatsapp, brand.whatsappMessage);
  const links = [
    { href: brand.facebook, label: "Facebook", icon: <Facebook className="h-4 w-4" aria-hidden="true" /> },
    { href: brand.instagram, label: "Instagram", icon: <Instagram className="h-4 w-4" aria-hidden="true" /> },
    { href: brand.linkedin, label: "LinkedIn", icon: <Linkedin className="h-4 w-4" aria-hidden="true" /> },
    { href: brand.youtube, label: "YouTube", icon: <Youtube className="h-4 w-4" aria-hidden="true" /> },
    { href: wa, label: "WhatsApp", icon: <WhatsAppIcon className="h-4 w-4" /> },
  ].filter((l) => l.href);
  if (links.length === 0) return null;
  return (
    <ul className={cn("flex flex-wrap items-center gap-2", className)}>
      {links.map((l) => (
        <li key={l.label}>
          <a
            href={l.href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${brand.name} on ${l.label}`}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-line-strong bg-white/[0.03] text-cream/80 transition-colors hover:border-brand-300 hover:bg-brand-600/40 hover:text-cream"
          >
            {l.icon}
          </a>
        </li>
      ))}
    </ul>
  );
}
