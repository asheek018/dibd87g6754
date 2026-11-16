"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { LayoutDashboard, Loader2, LogOut, UserRound } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { cn } from "@/lib/utils";

/** Log in link for guests; account menu (with Dashboard for admins) when signed in. */
export function UserMenu({ variant = "desktop" }: { variant?: "desktop" | "mobile" }) {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const [open, setOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    function onPointerDown(e: PointerEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setOpen(false);
    }
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  async function handleSignOut() {
    setSigningOut(true);
    await authClient.signOut();
    setSigningOut(false);
    setOpen(false);
    router.refresh();
  }

  if (isPending) {
    return <div className="h-11 w-11 animate-pulse rounded-full bg-white/[0.06]" aria-hidden="true" />;
  }

  if (!session) {
    return (
      <Link
        href="/login"
        className={cn(
          "inline-flex h-11 items-center justify-center rounded-full border border-line-strong px-5 text-sm font-medium text-cream/85 transition-colors hover:border-white/35 hover:text-cream",
          variant === "mobile" && "w-full",
        )}
      >
        Log in
      </Link>
    );
  }

  const { user } = session;
  const isAdmin = user.role === "admin";
  const initial = (user.name || user.email).trim().charAt(0).toUpperCase();

  if (variant === "mobile") {
    return (
      <div className="space-y-3">
        <p className="truncate text-sm text-muted">
          Signed in as <span className="text-cream">{user.name || user.email}</span>
        </p>
        {isAdmin && (
          <Link
            href="/dashboard"
            className="flex h-11 w-full items-center justify-center gap-2 rounded-full bg-brand-600 text-sm font-semibold text-cream hover:bg-brand-500"
          >
            <LayoutDashboard className="h-4 w-4" aria-hidden="true" />
            Dashboard
          </Link>
        )}
        <button
          type="button"
          onClick={handleSignOut}
          disabled={signingOut}
          className="flex h-11 w-full items-center justify-center gap-2 rounded-full border border-line-strong text-sm font-medium text-cream/85 hover:border-white/35"
        >
          {signingOut ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <LogOut className="h-4 w-4" aria-hidden="true" />}
          Log out
        </button>
      </div>
    );
  }

  return (
    <div ref={menuRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-haspopup="menu"
        aria-label={`Account menu for ${user.name || user.email}`}
        className="flex h-11 w-11 items-center justify-center rounded-full border border-line-strong bg-brand-600 text-sm font-semibold text-cream transition-colors hover:bg-brand-500"
      >
        {initial || <UserRound className="h-4 w-4" aria-hidden="true" />}
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 top-full mt-3 w-64 overflow-hidden rounded-2xl border border-line bg-ink-2/95 p-2 shadow-2xl backdrop-blur-xl"
        >
          <div className="px-3 py-2.5">
            <p className="truncate text-sm font-medium text-cream">{user.name}</p>
            <p className="truncate text-xs text-muted">{user.email}</p>
            <span className="mt-2 inline-block rounded-full bg-brand-600/60 px-2 py-0.5 text-[11px] font-medium uppercase tracking-wide text-brand-100">
              {isAdmin ? "Admin" : "User"}
            </span>
          </div>
          <div className="my-1 h-px bg-white/10" />
          {isAdmin && (
            <Link
              role="menuitem"
              href="/dashboard"
              onClick={() => setOpen(false)}
              className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm text-cream/85 hover:bg-white/[0.06] hover:text-cream"
            >
              <LayoutDashboard className="h-4 w-4" aria-hidden="true" />
              Dashboard
            </Link>
          )}
          <button
            role="menuitem"
            type="button"
            onClick={handleSignOut}
            disabled={signingOut}
            className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-sm text-cream/85 hover:bg-white/[0.06] hover:text-cream"
          >
            {signingOut ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <LogOut className="h-4 w-4" aria-hidden="true" />}
            Log out
          </button>
        </div>
      )}
    </div>
  );
}
