"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { CheckCircle2, Loader2, Phone, Send, X } from "lucide-react";
import { WhatsAppIcon } from "@/components/contact/WhatsAppIcon";
import { trackEvent } from "@/lib/analytics";
import { isRealPhone, telHref, whatsappHref } from "@/lib/contact-info";
import type { BrandContent } from "@/lib/content/types";

export type ContactTopic = { service?: string; plan?: string; source?: string };

type ContactModalContextValue = {
  open: (topic?: ContactTopic) => void;
  /** False until the modal is mounted (links then just navigate to /contact). */
  ready: boolean;
  whatsappUrl: (message?: string) => string;
  callUrl: string;
};

const ContactModalContext = createContext<ContactModalContextValue>({
  open: () => {},
  ready: false,
  whatsappUrl: () => "",
  callUrl: "",
});

export function useContactModal() {
  return useContext(ContactModalContext);
}

type Status = { type: "idle" } | { type: "loading" } | { type: "success" } | { type: "error"; message: string };

const inputClass =
  "w-full rounded-xl border border-line bg-white/[0.04] px-4 py-3 text-base text-cream placeholder:text-subtle outline-none transition-colors focus:border-brand-400 focus-visible:ring-2 focus-visible:ring-brand-400/40";

function topicLabel(topic: ContactTopic) {
  if (topic.plan) return `Plan: ${topic.plan}`;
  return topic.service ?? "";
}

/**
 * Site-wide contact popup: WhatsApp chat, a direct call button and a short
 * message form. Opened by "Get started" / "Learn more" buttons anywhere.
 */
export function ContactModalProvider({ brand, children }: { brand: BrandContent; children: React.ReactNode }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [topic, setTopic] = useState<ContactTopic | null>(null);
  const [status, setStatus] = useState<Status>({ type: "idle" });

  const whatsappNumber = brand.whatsapp || brand.phone;
  const whatsappUrl = useCallback(
    (message?: string) => whatsappHref(whatsappNumber, message || brand.whatsappMessage),
    [whatsappNumber, brand.whatsappMessage],
  );
  const callUrl = isRealPhone(brand.phone) ? telHref(brand.phone) : "";

  const open = useCallback((t: ContactTopic = {}) => {
    setTopic(t);
    setStatus({ type: "idle" });
    trackEvent("contact_popup_open", { service: t.service, plan: t.plan, source: t.source });
  }, []);
  const close = useCallback(() => setTopic(null), []);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (topic && !dialog.open) dialog.showModal();
    if (!topic && dialog.open) dialog.close();
  }, [topic]);

  const value = useMemo(() => ({ open, ready: true, whatsappUrl, callUrl }), [open, whatsappUrl, callUrl]);
  const label = topic ? topicLabel(topic) : "";
  const waMessage = label ? `Hi ${brand.name}, I'm interested in ${label.replace(/^Plan: /, "the ")}.` : brand.whatsappMessage;
  const waUrl = whatsappUrl(waMessage);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = Object.fromEntries(new FormData(form).entries()) as Record<string, string>;
    if ((data.name ?? "").trim().length < 2) return setStatus({ type: "error", message: "Please enter your name." });
    if (!(data.phone ?? "").trim() && !(data.email ?? "").includes("@")) {
      return setStatus({ type: "error", message: "Please add a phone/WhatsApp number or an email so we can reply." });
    }
    setStatus({ type: "loading" });
    const res = await fetch("/api/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...data, service: label }),
    }).catch(() => null);
    if (!res?.ok) {
      const json = (await res?.json().catch(() => null)) as { error?: string } | null;
      setStatus({ type: "error", message: json?.error ?? "Could not send your message. Please try WhatsApp or call us." });
      return;
    }
    form.reset();
    setStatus({ type: "success" });
    trackEvent("generate_lead", { form: "contact_popup", service: label || undefined });
  }

  return (
    <ContactModalContext.Provider value={value}>
      {children}
      <dialog
        ref={dialogRef}
        onClose={close}
        onClick={(e) => {
          if (e.target === dialogRef.current) close();
        }}
        aria-labelledby="contact-modal-title"
        className="m-auto max-h-[calc(100dvh-1.5rem)] w-[calc(100%-1.5rem)] max-w-lg overflow-y-auto rounded-3xl border border-line bg-surface p-0 text-cream shadow-2xl backdrop:bg-black/75 backdrop:backdrop-blur-sm"
        style={{ overscrollBehavior: "contain" }}
      >
        {topic && (
          <div className="relative p-6 sm:p-8">
            <div aria-hidden="true" className="pointer-events-none absolute -right-20 -top-24 h-56 w-56 rounded-full bg-brand-500/30 blur-3xl" />
            <div className="relative flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-brand-300">Let&apos;s talk</p>
                <h2 id="contact-modal-title" className="mt-2 text-2xl font-semibold leading-tight tracking-tight">
                  {label ? <>Get started with {label.replace(/^Plan: /, "the ")}</> : "How can we help?"}
                </h2>
                <p className="mt-2 text-sm text-muted">Chat with us on WhatsApp, call directly, or leave a message — we reply fast.</p>
              </div>
              <button
                type="button"
                onClick={close}
                aria-label="Close"
                className="-m-1 flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-muted hover:bg-white/[0.06] hover:text-cream"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <div className="relative mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {waUrl && (
                <a
                  href={waUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => trackEvent("whatsapp_click", { source: "contact_popup", service: label || undefined })}
                  className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-[#25D366] px-5 text-sm font-semibold text-[#062b14] transition-colors hover:bg-[#2fe476]"
                >
                  <WhatsAppIcon className="h-5 w-5" />
                  Chat on WhatsApp
                </a>
              )}
              {callUrl && (
                <a
                  href={callUrl}
                  onClick={() => trackEvent("phone_call_click", { source: "contact_popup" })}
                  className="inline-flex h-12 items-center justify-center gap-2 rounded-full border border-line-strong bg-white/[0.04] px-5 text-sm font-semibold text-cream transition-colors hover:border-brand-300"
                >
                  <Phone className="h-4 w-4" aria-hidden="true" />
                  Call {brand.phone}
                </a>
              )}
            </div>

            <div className="relative my-6 flex items-center gap-3 text-xs uppercase tracking-[0.14em] text-subtle">
              <span className="h-px flex-1 bg-line" /> or send a message <span className="h-px flex-1 bg-line" />
            </div>

            {status.type === "success" ? (
              <div role="status" className="relative flex items-start gap-3 rounded-2xl border border-emerald-400/30 bg-emerald-400/10 p-5 text-emerald-100">
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
                <div>
                  <p className="font-semibold">Thanks — we got your message.</p>
                  <p className="mt-1 text-sm text-emerald-100/80">We&apos;ll get back to you shortly, usually within one business day.</p>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="relative grid gap-3">
                <label className="grid gap-1.5">
                  <span className="text-sm font-medium text-cream/85">Name</span>
                  <input name="name" autoComplete="name" required className={inputClass} placeholder="Your name…" />
                </label>
                <div className="grid gap-3 sm:grid-cols-2">
                  <label className="grid gap-1.5">
                    <span className="text-sm font-medium text-cream/85">Phone / WhatsApp</span>
                    <input name="phone" type="tel" inputMode="tel" autoComplete="tel" className={inputClass} placeholder="01XXXXXXXXX" />
                  </label>
                  <label className="grid gap-1.5">
                    <span className="text-sm font-medium text-cream/85">
                      Email <span className="text-subtle">(optional)</span>
                    </span>
                    <input name="email" type="email" inputMode="email" autoComplete="email" spellCheck={false} className={inputClass} placeholder="you@company.com" />
                  </label>
                </div>
                <label className="grid gap-1.5">
                  <span className="text-sm font-medium text-cream/85">
                    Message <span className="text-subtle">(optional)</span>
                  </span>
                  <textarea name="message" rows={3} className={`${inputClass} resize-y`} placeholder="Tell us a little about your business and goals…" />
                </label>
                <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
                  <input name="website" type="text" tabIndex={-1} autoComplete="off" />
                </div>
                <p aria-live="polite" className="min-h-5 text-sm text-red-300">
                  {status.type === "error" ? status.message : ""}
                </p>
                <button
                  type="submit"
                  disabled={status.type === "loading"}
                  className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-cream px-7 text-sm font-semibold text-brand-700 transition-colors hover:bg-sand disabled:opacity-70"
                >
                  {status.type === "loading" ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Send className="h-4 w-4" aria-hidden="true" />}
                  Send message
                </button>
              </form>
            )}
          </div>
        )}
      </dialog>
    </ContactModalContext.Provider>
  );
}
