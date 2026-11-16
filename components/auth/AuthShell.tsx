import { Logo } from "@/components/ui/Logo";
import Link from "next/link";

export function AuthShell({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
}) {
  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-ink px-4 py-16">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-40 left-1/2 h-[520px] w-[820px] max-w-[150vw] -translate-x-1/2 rounded-full bg-brand-600/60 blur-[140px]"
      />
      <div className="relative w-full max-w-md">
        <Link href="/" className="mb-8 flex justify-center rounded-lg" aria-label="Digital Inventory BD home">
          <Logo name="Digital Inventory BD" />
        </Link>
        <div className="rounded-3xl border border-line bg-surface/90 p-8 shadow-2xl backdrop-blur-xl sm:p-10">
          <h1 className="text-2xl font-semibold tracking-tight text-cream">{title}</h1>
          <p className="mt-1.5 mb-8 text-sm text-muted">{subtitle}</p>
          {children}
        </div>
      </div>
    </main>
  );
}
