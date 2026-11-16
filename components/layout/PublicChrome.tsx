"use client";

import { usePathname } from "next/navigation";
import { SiteShell } from "@/components/layout/SiteShell";
import type { FooterServiceLink } from "@/components/layout/Footer";
import type { BrandContent } from "@/lib/content/types";

/** Routes that have their own chrome (admin dashboard and sign-in screens). */
function isAppRoute(pathname: string) {
  return pathname.startsWith("/dashboard") || pathname === "/login" || pathname === "/register";
}

/**
 * Wraps every public page in the shared header, footer and cart. Living in the
 * root layout keeps the header and cart mounted while visitors move between pages.
 */
export function PublicChrome({
  brand,
  services,
  children,
}: {
  brand: BrandContent;
  services: FooterServiceLink[];
  children: React.ReactNode;
}) {
  const pathname = usePathname() ?? "/";
  if (isAppRoute(pathname)) return <>{children}</>;
  return (
    <SiteShell brand={brand} services={services}>
      {children}
    </SiteShell>
  );
}
