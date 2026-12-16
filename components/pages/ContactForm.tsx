"use client";

import { useState } from "react";
import { CheckCircle2, Loader2, Send } from "lucide-react";
import { trackEvent } from "@/lib/analytics";

type Status = { type: "idle" } | { type: "loading" } | { type: "success" } | { type: "error"; message: string };

const inputClass =
  "w-full rounded-xl border border-line bg-white/[0.04] px-4 py-3 text-base text-cream placeholder:text-subtle outline-none transition-colors focus:border-brand-400 focus-visible:ring-2 focus-visible:ring-brand-400/40";
const labelClass = "text-sm font-medium text-cream/85";

export function ContactForm({ services, defaultService = "" }: { services: string[]; defaultService?: string }) {
  const [status, setStatus] = useState<Status>({ type: "idle" });

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = Object.fromEntries(new FormData(form).entries());
    const name = String(data.name ?? "").trim();
    const email = String(data.email ?? "").trim();
    const message = String(data.message ?? "").trim();
    if (name.length < 2) return setStatus({ type: "error", message: "Please enter your name." });
    const phone = String(data.phone ?? "").trim();
    if (!email.includes("@") && phone.replace(/\D/g, "").length < 7) {
      return setStatus({ type: "error", message: "Please add a phone/WhatsApp number or an email so we can reply." });
    }
    if (email && !email.includes("@")) return setStatus({ type: "error", message: "Please enter a valid email address." });
    if (!message) return setStatus({ type: "error", message: "Please tell us a little about what you need." });

    setStatus({ type: "loading" });
    const res = await fetch("/api/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    }).catch(() => null);
    if (!res || !res.ok) {
      const json = (await res?.json().catch(() => null)) as { error?: string } | null;
      setStatus({ type: "error", message: json?.error ?? "Could not send your message. Please try again." });
      return;
    }
    form.reset();
    setStatus({ type: "success" });
    trackEvent("generate_lead", { form: "contact", service: String(data.service ?? "") || undefined });
  }

  if (status.type === "success") {
    return (
      <div role="status" className="flex items-start gap-3 rounded-2xl border border-emerald-400/30 bg-emerald-400/10 p-5 text-emerald-100">
        <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
        <div>
          <p className="font-semibold">Thanks — your message has been sent.</p>
          <p className="mt-1 text-sm text-emerald-100/80">We usually reply within one business day.</p>
        </div>
      </div>
    );
  }

  const options = defaultService && !services.includes(defaultService) ? [defaultService, ...services] : services;

  return (
    <form onSubmit={handleSubmit} noValidate className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      <div className="space-y-1.5">
        <label htmlFor="contact-name" className={labelClass}>
          Name
        </label>
        <input id="contact-name" name="name" type="text" autoComplete="name" required className={inputClass} placeholder="Your name…" />
      </div>
      <div className="space-y-1.5">
        <label htmlFor="contact-email" className={labelClass}>
          Email <span className="text-subtle">(optional if you add a phone)</span>
        </label>
        <input
          id="contact-email"
          name="email"
          type="email"
          inputMode="email"
          autoComplete="email"
          spellCheck={false}
          className={inputClass}
          placeholder="you@company.com"
        />
      </div>
      <div className="space-y-1.5">
        <label htmlFor="contact-phone" className={labelClass}>
          Phone / WhatsApp
        </label>
        <input id="contact-phone" name="phone" type="tel" inputMode="tel" autoComplete="tel" className={inputClass} placeholder="+880…" />
      </div>
      <div className="space-y-1.5">
        <label htmlFor="contact-company" className={labelClass}>
          Company <span className="text-subtle">(optional)</span>
        </label>
        <input id="contact-company" name="company" type="text" autoComplete="organization" className={inputClass} placeholder="Company name…" />
      </div>
      <div className="space-y-1.5 sm:col-span-2">
        <label htmlFor="contact-service" className={labelClass}>
          What do you need help with?
        </label>
        <select id="contact-service" name="service" defaultValue={defaultService} className={`${inputClass} appearance-none`}>
          <option value="">Not sure yet</option>
          {options.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>
      <div className="space-y-1.5 sm:col-span-2">
        <label htmlFor="contact-message" className={labelClass}>
          Message
        </label>
        <textarea
          id="contact-message"
          name="message"
          rows={6}
          required
          className={`${inputClass} resize-y`}
          placeholder="What do you sell, who are your customers and what would you like to improve?"
        />
      </div>
      {/* Honeypot for bots — hidden from people and assistive tech. */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label htmlFor="contact-website">Website</label>
        <input id="contact-website" name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>
      <div className="flex flex-col gap-3 sm:col-span-2 sm:flex-row sm:items-center sm:justify-between">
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
      </div>
    </form>
  );
}
