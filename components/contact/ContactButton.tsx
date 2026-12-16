"use client";

import { useContactModal, type ContactTopic } from "@/components/contact/ContactModal";
import { Button } from "@/components/ui/Button";
import { trackEvent } from "@/lib/analytics";

type Variant = "primary" | "secondary" | "ghost";

/**
 * A button that opens the contact popup. It is a real link to /contact, so it
 * still works (and is crawlable) before JavaScript loads.
 */
export function ContactButton({
  children,
  variant = "primary",
  size = "md",
  className,
  service,
  plan,
  source,
}: {
  children: React.ReactNode;
  variant?: Variant;
  size?: "md" | "lg";
  className?: string;
} & ContactTopic) {
  const { open, ready } = useContactModal();
  const params = new URLSearchParams();
  if (plan) params.set("plan", plan);
  else if (service) params.set("service", service);
  const query = params.toString();
  const href = `/contact${query ? `?${query}` : ""}`;
  return (
    <Button
      href={href}
      variant={variant}
      size={size}
      className={className}
      onClick={(e) => {
        if (!ready) return;
        e.preventDefault();
        open({ service, plan, source });
      }}
    >
      {children}
    </Button>
  );
}

/** A plain text-style trigger for the contact popup (used inside cards). */
export function ContactLink({
  children,
  className,
  service,
  plan,
  source,
}: { children: React.ReactNode; className?: string } & ContactTopic) {
  const { open, ready } = useContactModal();
  return (
    <a
      href={`/contact${service ? `?service=${encodeURIComponent(service)}` : ""}`}
      className={className}
      onClick={(e) => {
        if (!ready) return;
        e.preventDefault();
        open({ service, plan, source });
      }}
    >
      {children}
    </a>
  );
}

/** Button for page blocks: contact popup, link, WhatsApp chat or phone call. */
export function ActionButton({
  label,
  action,
  href,
  variant = "primary",
  size = "md",
  className,
  topic,
}: {
  label: string;
  action: string;
  href?: string;
  variant?: Variant;
  size?: "md" | "lg";
  className?: string;
  topic?: string;
}) {
  const { whatsappUrl, callUrl } = useContactModal();
  if (!label) return null;
  if (action === "contact") {
    return (
      <ContactButton variant={variant} size={size} className={className} service={topic} source="block">
        {label}
      </ContactButton>
    );
  }
  if (action === "whatsapp") {
    const url = whatsappUrl();
    if (!url) return null;
    return (
      <Button href={url} target="_blank" rel="noopener noreferrer" variant={variant} size={size} className={className} onClick={() => trackEvent("whatsapp_click", { source: "block" })}>
        {label}
      </Button>
    );
  }
  if (action === "call") {
    if (!callUrl) return null;
    return (
      <Button href={callUrl} variant={variant} size={size} className={className} onClick={() => trackEvent("phone_call_click", { source: "block" })}>
        {label}
      </Button>
    );
  }
  if (!href) return null;
  return (
    <Button href={href} variant={variant} size={size} className={className}>
      {label}
    </Button>
  );
}

/**
 * Button for content-managed links: "/contact" (or "#contact") opens the
 * contact popup; any other link navigates normally.
 */
export function CtaButton({
  href,
  children,
  variant = "primary",
  size = "md",
  className,
  source,
}: {
  href: string;
  children: React.ReactNode;
  variant?: Variant;
  size?: "md" | "lg";
  className?: string;
  source?: string;
}) {
  if (!href || href === "/contact" || href === "#contact" || href === "/#contact") {
    return (
      <ContactButton variant={variant} size={size} className={className} source={source}>
        {children}
      </ContactButton>
    );
  }
  return (
    <Button href={href} variant={variant} size={size} className={className}>
      {children}
    </Button>
  );
}
