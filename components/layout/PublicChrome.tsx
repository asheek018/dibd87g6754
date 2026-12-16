"use client";

import { usePathname } from "next/navigation";
import type { FooterServiceLink } from "@/components/layout/Footer";
import { type ExtraLinks, SiteShell } from "@/components/layout/SiteShell";
import type { BrandContent, NavigationContent } from "@/lib/content/types";

/** Routes that have their own chrome (admin dashboard and sign-in screens). */
function isAppRoute(pathname: string) {
  return pathname.startsWith("/dashboard") || pathname === "/login" || pathname === "/register";
}

/**
 * Wraps every public page in the shared header, footer and contact popup.
 * Living in the root layout keeps them mounted while visitors move between pages.
 */
export function PublicChrome({
  brand,
  navigation,
  services,
  extraLinks,
  children,
}: {
  brand: BrandContent;
  navigation: NavigationContent;
  services: FooterServiceLink[];
  extraLinks: ExtraLinks;
  children: React.ReactNode;
}) {
  const pathname = usePathname() ?? "/";
  if (isAppRoute(pathname)) return <>{children}</>;
  return (
    <SiteShell brand={brand} navigation={navigation} services={services} extraLinks={extraLinks}>
      {children}
    </SiteShell>
  );
}
