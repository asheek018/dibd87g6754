import type { Metadata } from "next";
import Link from "next/link";
import { Button } from "@/components/ui/Button";

export const metadata: Metadata = { title: "Page not found", robots: { index: false, follow: true } };

export default function NotFound() {
  return (
    <section className="grain relative isolate overflow-hidden pb-28 pt-40 text-center">
      <div aria-hidden="true" className="pointer-events-none absolute left-1/2 top-0 -z-10 h-[30rem] w-[60rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-brand-600/40 blur-3xl" />
      <div className="container-x">
        <p className="font-serif text-7xl italic text-brand-300">404</p>
        <h1 className="mt-4 text-[clamp(2rem,5vw,3.5rem)] font-semibold tracking-[-0.035em] text-cream">This page doesn&apos;t exist</h1>
        <p className="mx-auto mt-4 max-w-md text-muted">The link may be old or mistyped. Try one of these instead:</p>
        <ul className="mt-8 flex flex-wrap justify-center gap-3 text-sm">
          {[
            ["Services", "/services"],
            ["Case studies", "/case-studies"],
            ["Blog", "/blog"],
            ["Contact", "/contact"],
          ].map(([label, href]) => (
            <li key={href}>
              <Link href={href} className="rounded-full border border-line px-4 py-2 text-cream/85 transition-colors hover:border-brand-300 hover:text-cream">
                {label}
              </Link>
            </li>
          ))}
        </ul>
        <div className="mt-10">
          <Button href="/" variant="secondary">
            Back to homepage
          </Button>
        </div>
      </div>
    </section>
  );
}
