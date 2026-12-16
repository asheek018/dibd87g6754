"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { ExternalLink, FileText, Image as ImageIcon, Inbox, LayoutDashboard, LayoutTemplate, Loader2, LogOut, Menu, Users, X } from "lucide-react";
import { Logo } from "@/components/ui/Logo";
import { authClient } from "@/lib/auth-client";
import { cn } from "@/lib/utils";

const LINKS = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard, exact: true },
  { href: "/dashboard/pages", label: "Pages & layout", icon: LayoutTemplate },
  { href: "/dashboard/content", label: "Website content", icon: FileText },
  { href: "/dashboard/media", label: "Media library", icon: ImageIcon },
  { href: "/dashboard/messages", label: "Messages", icon: Inbox },
  { href: "/dashboard/users", label: "Users", icon: Users },
];

export function DashboardNav({ userName, userEmail }: { userName: string; userEmail: string }) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  async function handleSignOut() {
    setSigningOut(true);
    await authClient.signOut();
    router.replace("/login");
    router.refresh();
  }

  const nav = (
    <nav aria-label="Dashboard" className="flex flex-1 flex-col gap-1">
      {LINKS.map(({ href, label, icon: Icon, exact }) => {
        const active = exact ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);
        return (
          <Link
            key={href}
            href={href}
            onClick={() => setOpen(false)}
            aria-current={active ? "page" : undefined}
            className={cn(
              "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
              active ? "bg-brand-600 text-cream" : "text-muted hover:bg-white/[0.06] hover:text-cream",
            )}
          >
            <Icon className="h-4 w-4" aria-hidden="true" />
            {label}
          </Link>
        );
      })}
      <Link
        href="/"
        className="mt-2 flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-muted hover:bg-white/[0.06] hover:text-cream"
      >
        <ExternalLink className="h-4 w-4" aria-hidden="true" />
        View website
      </Link>

      <div className="mt-auto border-t border-line pt-4">
        <p className="truncate px-3 text-sm font-medium text-cream">{userName}</p>
        <p className="truncate px-3 text-xs text-muted">{userEmail}</p>
        <button
          type="button"
          onClick={handleSignOut}
          disabled={signingOut}
          className="mt-3 flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-muted hover:bg-white/[0.06] hover:text-cream"
        >
          {signingOut ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <LogOut className="h-4 w-4" aria-hidden="true" />}
          Log out
        </button>
      </div>
    </nav>
  );

  return (
    <>
      {/* Mobile top bar */}
      <div className="sticky top-0 z-30 flex items-center justify-between border-b border-line bg-ink-2/95 px-4 py-3 backdrop-blur lg:hidden">
        <Link href="/dashboard" className="rounded-lg" aria-label="Dashboard home">
          <Logo name="Digital Inventory BD" />
        </Link>
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-label={open ? "Close menu" : "Open menu"}
          className="flex h-10 w-10 items-center justify-center rounded-lg border border-line text-cream"
        >
          {open ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
        </button>
      </div>
      {open && <div className="flex min-h-[calc(100vh-65px)] flex-col bg-ink-2 p-4 lg:hidden">{nav}</div>}

      {/* Desktop sidebar */}
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col border-r border-line bg-ink-2 p-4 lg:flex">
        <Link href="/dashboard" className="mb-8 rounded-lg px-3 pt-2" aria-label="Dashboard home">
          <Logo name="Digital Inventory BD" />
          <span className="mt-2 block pl-[2.6rem] text-xs font-semibold uppercase tracking-[0.16em] text-brand-300">Admin</span>
        </Link>
        {nav}
      </aside>
    </>
  );
}
