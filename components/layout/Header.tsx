"use client";

import Link from "next/link";
import { useEffect, useState, useSyncExternalStore } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Menu, ShoppingBag, X } from "lucide-react";
import { UserMenu } from "@/components/layout/UserMenu";
import { Button } from "@/components/ui/Button";
import { Logo } from "@/components/ui/Logo";
import { NAV_LINKS } from "@/lib/constants";
import { cn } from "@/lib/utils";

type HeaderProps = {
  brandName: string;
  cartCount?: number;
  onOpenCart?: () => void;
};

// Scroll position as an external store (no setState inside effects).
function subscribeToScroll(onChange: () => void) {
  window.addEventListener("scroll", onChange, { passive: true });
  return () => window.removeEventListener("scroll", onChange);
}
const getIsScrolled = () => window.scrollY > 24;
const getIsScrolledOnServer = () => false;

export function Header({ brandName, cartCount = 0, onOpenCart }: HeaderProps) {
  const scrolled = useSyncExternalStore(subscribeToScroll, getIsScrolled, getIsScrolledOnServer);
  const [menuOpen, setMenuOpen] = useState(false);

  // Close the mobile menu with Escape and lock page scroll while it is open.
  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMenuOpen(false);
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  return (
    <header className="fixed inset-x-0 top-0 z-40 px-3 pt-3 sm:px-4 sm:pt-4">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-cream focus:px-4 focus:py-2 focus:text-brand-700"
      >
        Skip to content
      </a>
      <div
        className={cn(
          "mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 rounded-full border pl-4 pr-2 transition-[background-color,border-color,box-shadow] duration-300 sm:pl-5",
          scrolled || menuOpen
            ? "border-line bg-ink-2/80 shadow-[0_20px_50px_-20px_rgba(0,0,0,0.8)] backdrop-blur-xl"
            : "border-transparent bg-white/[0.03] backdrop-blur-md",
        )}
      >
        <Link href="/" aria-label={`${brandName} home`} className="shrink-0 rounded-lg">
          <Logo name={brandName} />
        </Link>

        <nav aria-label="Main" className="hidden lg:block">
          <ul className="flex items-center gap-1">
            {NAV_LINKS.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="rounded-full px-4 py-2 text-sm font-medium text-muted transition-colors hover:bg-white/[0.05] hover:text-cream"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onOpenCart}
            className="relative flex h-11 w-11 items-center justify-center rounded-full text-muted transition-colors hover:bg-white/[0.06] hover:text-cream"
            aria-label={`Open cart, ${cartCount} ${cartCount === 1 ? "item" : "items"}`}
          >
            <ShoppingBag className="h-[18px] w-[18px]" aria-hidden="true" />
            {cartCount > 0 && (
              <span className="absolute right-1.5 top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-sand px-1 text-[10px] font-bold text-brand-700">
                {cartCount}
              </span>
            )}
          </button>

          <div className="hidden md:block">
            <UserMenu />
          </div>

          <div className="hidden sm:block">
            <Button href="/contact" variant="secondary">
              Book a call
            </Button>
          </div>

          <button
            type="button"
            onClick={() => setMenuOpen((v) => !v)}
            className="flex h-11 w-11 items-center justify-center rounded-full bg-white/[0.06] text-cream lg:hidden"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
          >
            {menuOpen ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {menuOpen && (
          <motion.div
            id="mobile-menu"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="mx-auto mt-2 max-h-[calc(100dvh-6rem)] max-w-6xl overflow-y-auto overscroll-contain rounded-3xl border border-line bg-ink-2/95 p-3 shadow-2xl backdrop-blur-xl lg:hidden"
          >
            <nav aria-label="Mobile">
              <ul className="grid gap-1">
                {NAV_LINKS.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      onClick={() => setMenuOpen(false)}
                      className="flex items-center justify-between rounded-2xl px-4 py-3.5 text-lg font-medium text-cream hover:bg-white/[0.05]"
                    >
                      {link.label}
                      <span className="text-subtle" aria-hidden="true">→</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
            <div className="mt-3 space-y-3 border-t border-line px-1 pt-4">
              <div className="md:hidden">
                <UserMenu variant="mobile" />
              </div>
              <Button href="/contact" variant="secondary" className="w-full sm:hidden">
                Book a call
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
