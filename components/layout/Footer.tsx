"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight, CheckCircle2, Loader2, Mail, MapPin, Phone } from "lucide-react";
import { Logo } from "@/components/ui/Logo";
import { trackEvent } from "@/lib/analytics";
import { SocialLinks } from "@/components/contact/SocialLinks";
import { WhatsAppIcon } from "@/components/contact/WhatsAppIcon";
import type { BrandContent, NavigationContent, NavLink } from "@/lib/content/types";
import { isRealEmail, isRealPhone, telHref, whatsappHref } from "@/lib/contact-info";

export type FooterServiceLink = { label: string; href: string };

type Status = { type: "idle" } | { type: "loading" } | { type: "success" } | { type: "error"; message: string };

function Newsletter() {
  const [status, setStatus] = useState<Status>({ type: "idle" });

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const email = String(new FormData(form).get("email") ?? "").trim();
    if (!email.includes("@")) {
      setStatus({ type: "error", message: "Please enter a valid email address." });
      return;
    }
    setStatus({ type: "loading" });
    const res = await fetch("/api/newsletter", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    }).catch(() => null);
    if (!res || !res.ok) {
      const json = (await res?.json().catch(() => null)) as { error?: string } | null;
      setStatus({ type: "error", message: json?.error ?? "Could not subscribe right now. Please try again." });
      return;
    }
    form.reset();
    setStatus({ type: "success" });
    trackEvent("newsletter_signup", { method: "footer" });
  }

  if (status.type === "success") {
    return (
      <p role="status" className="flex items-center gap-3 rounded-2xl border border-emerald-400/30 bg-emerald-400/10 p-4 text-sm font-medium text-emerald-200">
        <CheckCircle2 className="h-5 w-5 shrink-0" aria-hidden="true" />
        Thanks for subscribing. Look out for our next update.
      </p>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      <label htmlFor="newsletter-email" className="text-sm font-medium text-cream">
        Get growth insights in your inbox
      </label>
      <div className="mt-3 flex items-center gap-1 rounded-full border border-line-strong bg-white/[0.04] p-1.5 focus-within:border-brand-300">
        <input
          id="newsletter-email"
          name="email"
          type="email"
          inputMode="email"
          autoComplete="email"
          spellCheck={false}
          placeholder="you@company.com"
          onChange={() => status.type === "error" && setStatus({ type: "idle" })}
          className="min-w-0 flex-1 bg-transparent px-4 py-2 text-base text-cream placeholder:text-subtle focus:outline-none sm:text-sm"
        />
        <button
          type="submit"
          disabled={status.type === "loading"}
          className="flex h-10 shrink-0 items-center gap-1.5 rounded-full bg-brand-600 px-5 text-sm font-semibold text-cream transition-colors hover:bg-brand-500 disabled:opacity-70"
        >
          {status.type === "loading" ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <ArrowRight className="h-4 w-4" aria-hidden="true" />}
          Subscribe
        </button>
      </div>
      <p aria-live="polite" className="mt-2 min-h-5 px-2 text-sm text-red-300">
        {status.type === "error" ? status.message : ""}
      </p>
    </form>
  );
}

export function Footer({
  brand,
  navigation,
  services = [],
  extraLinks = [],
}: {
  brand: BrandContent;
  navigation: NavigationContent;
  services?: FooterServiceLink[];
  extraLinks?: NavLink[];
}) {
  const showEmail = isRealEmail(brand.email);
  const showPhone = isRealPhone(brand.phone);
  const wa = whatsappHref(brand.whatsapp, brand.whatsappMessage);
  return (
    <footer className="relative isolate overflow-hidden border-t border-line bg-ink-2">
      <div aria-hidden="true" className="pointer-events-none absolute -bottom-48 -left-40 -z-10 h-[34rem] w-[46rem] rounded-full bg-brand-600/55 blur-[140px]" />

      <div className="container-x pb-10 pt-20">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <Link href="/" aria-label={`${brand.name} home`} className="inline-block rounded-lg">
              <Logo name={brand.name} />
            </Link>
            <p className="mt-5 max-w-sm text-muted">{brand.tagline}</p>
            <SocialLinks brand={brand} className="mt-6" />
            <div className="mt-8 max-w-md">
              <Newsletter />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-8 md:grid-cols-4 lg:col-span-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_minmax(0,1fr)_minmax(0,1.45fr)]">
            {services.length > 0 && (
              <nav aria-label="Services" className="col-span-2 md:col-span-1">
                <h3 className="text-sm font-semibold uppercase tracking-[0.14em] text-subtle">Services</h3>
                <ul className="mt-5 grid gap-3">
                  {services.map((l) => (
                    <li key={l.href}>
                      <Link href={l.href} className="text-cream/85 transition-colors hover:text-sand">
                        {l.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
            )}
            <nav aria-label="Company">
              <h3 className="text-sm font-semibold uppercase tracking-[0.14em] text-subtle">Company</h3>
              <ul className="mt-5 grid gap-3">
                {[...navigation.footerCompany, ...extraLinks].map((l) => (
                  <li key={`${l.href}-${l.label}`}>
                    <Link href={l.href} className="text-cream/85 transition-colors hover:text-sand">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
            <nav aria-label="Resources">
              <h3 className="text-sm font-semibold uppercase tracking-[0.14em] text-subtle">Resources</h3>
              <ul className="mt-5 grid gap-3">
                {navigation.footerResources.map((l) => (
                  <li key={`${l.href}-${l.label}`}>
                    <Link href={l.href} className="text-cream/85 transition-colors hover:text-sand">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
            <div className="col-span-2 md:col-span-1">
              <h3 className="text-sm font-semibold uppercase tracking-[0.14em] text-subtle">Contact</h3>
              <ul className="mt-5 grid gap-3 text-sm text-cream/85">
                {showEmail && (
                  <li>
                    <a
                      href={`mailto:${brand.email}`}
                      className="inline-flex items-start gap-2 break-words transition-colors hover:text-sand"
                    >
                      <Mail className="mt-0.5 h-4 w-4 shrink-0 text-brand-300" aria-hidden="true" />
                      <span>{brand.email}</span>
                    </a>
                  </li>
                )}
                {showPhone && (
                  <li>
                    <a
                      href={telHref(brand.phone)}
                      className="inline-flex items-center gap-2 whitespace-nowrap transition-colors hover:text-sand"
                    >
                      <Phone className="h-4 w-4 shrink-0 text-brand-300" aria-hidden="true" />
                      <span>{brand.phone}</span>
                    </a>
                  </li>
                )}
                {wa && (
                  <li>
                    <a
                      href={wa}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 whitespace-nowrap transition-colors hover:text-sand"
                    >
                      <WhatsAppIcon className="h-4 w-4 shrink-0 text-brand-300" />
                      <span>WhatsApp chat</span>
                    </a>
                  </li>
                )}
                {brand.office && (
                  <li className="inline-flex items-start gap-2">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-brand-300" aria-hidden="true" />
                    <span>{brand.office}</span>
                  </li>
                )}
                <li>
                  <Link
                    href="/contact"
                    className="inline-flex items-center gap-2 whitespace-nowrap font-medium text-brand-200 transition-colors hover:text-sand"
                  >
                    <span>Send us a message</span>
                    <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                  </Link>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Oversized wordmark */}
        <p
          aria-hidden="true"
          className="mt-16 select-none whitespace-nowrap bg-gradient-to-b from-cream/25 to-cream/[0.03] bg-clip-text pb-2 text-center font-serif text-[clamp(2.25rem,9vw,8.75rem)] italic leading-none tracking-[-0.03em] text-transparent"
          translate="no"
        >
          {brand.name}
        </p>

        <div className="mt-8 flex flex-col gap-3 border-t border-line pt-6 text-sm text-subtle sm:flex-row sm:items-center sm:justify-between">
          <p>{brand.copyright}</p>
          <p>
            <Link href="/login" className="hover:text-cream">
              Client login
            </Link>
          </p>
        </div>
      </div>
    </footer>
  );
}