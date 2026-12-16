import type { Metadata, Viewport } from "next";
import { Instrument_Serif, Inter, Outfit } from "next/font/google";
import { connection } from "next/server";
import { Analytics } from "@/components/analytics/Analytics";
import { PublicChrome } from "@/components/layout/PublicChrome";
import { JsonLd } from "@/components/seo/JsonLd";
import { servicePageLinks } from "@/lib/content/queries";
import { getSiteContent, getSiteData } from "@/lib/content/store";
import { organizationSchema, websiteSchema } from "@/lib/schema";
import { buildMetadata } from "@/lib/seo";
import { NO_INDEX, SITE_URL } from "@/lib/site";
import "./globals.css";

// Font CSS variables use their own names; globals.css maps them onto Tailwind's
// --font-sans / --font-outfit / --font-serif theme tokens.
const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const outfit = Outfit({ subsets: ["latin"], variable: "--font-outfit-family", display: "swap" });
const instrumentSerif = Instrument_Serif({
  weight: "400",
  style: ["normal", "italic"],
  subsets: ["latin"],
  variable: "--font-instrument-serif",
  display: "swap",
});

/** Search engine verification codes come from environment variables, never from code. */
function verification(): Metadata["verification"] {
  const other: Record<string, string> = {};
  if (process.env.BING_SITE_VERIFICATION) other["msvalidate.01"] = process.env.BING_SITE_VERIFICATION;
  if (process.env.FACEBOOK_DOMAIN_VERIFICATION) other["facebook-domain-verification"] = process.env.FACEBOOK_DOMAIN_VERIFICATION;
  return {
    google: process.env.GOOGLE_SITE_VERIFICATION || undefined,
    yandex: process.env.YANDEX_SITE_VERIFICATION || undefined,
    other: Object.keys(other).length ? other : undefined,
  };
}

/**
 * Site-wide defaults. Every public page overrides title, description,
 * canonical URL and social images through buildMetadata().
 */
export async function generateMetadata(): Promise<Metadata> {
  await connection();
  const content = await getSiteContent();
  const base = buildMetadata({
    title: content.seo.siteTitle || content.brand.name,
    description: content.seo.defaultDescription || content.brand.description,
    path: "/",
    seo: content.seo,
    brandName: content.brand.name,
  });
  return {
    ...base,
    metadataBase: new URL(SITE_URL),
    title: {
      default: content.pages.homeTitle || content.brand.name,
      template: `%s | ${content.brand.name}`,
    },
    // No site-wide canonical: each page sets its own so pages never point at the homepage.
    alternates: undefined,
    applicationName: content.brand.name,
    authors: [{ name: content.brand.name, url: SITE_URL }],
    creator: content.brand.name,
    publisher: content.brand.name,
    category: "Digital marketing",
    formatDetection: { telephone: false, email: false, address: false },
    verification: verification(),
    robots: NO_INDEX ? { index: false, follow: false } : base.robots,
  };
}

export const viewport: Viewport = {
  themeColor: "#0e0a0c",
  colorScheme: "dark",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  await connection();
  const { content, customPages } = await getSiteData();
  const published = customPages.filter((p) => p.published);
  const extraLinks = {
    header: published.filter((p) => p.showInHeader).map((p) => ({ label: p.navLabel || p.title, href: `/${p.slug}` })),
    footer: published.filter((p) => p.showInFooter).map((p) => ({ label: p.navLabel || p.title, href: `/${p.slug}` })),
  };

  return (
    <html
      lang="en-BD"
      data-scroll-behavior="smooth"
      className={`${inter.variable} ${outfit.variable} ${instrumentSerif.variable} dark scroll-smooth`}
    >
      <body className="min-h-screen bg-ink font-sans text-cream antialiased selection:bg-brand-500 selection:text-cream">
        {/* Keeps content visible if JavaScript fails */}
        <noscript>
          <style>{`[data-reveal]{opacity:1!important;transform:none!important}`}</style>
        </noscript>
        {/* Organization + WebSite once per page; pages add their own WebPage, Service, Article… nodes. */}
        <JsonLd data={[organizationSchema(content), websiteSchema(content)]} />
        <PublicChrome
          brand={content.brand}
          navigation={content.navigation}
          services={servicePageLinks(content)}
          extraLinks={extraLinks}
        >
          {children}
        </PublicChrome>
        <Analytics />
      </body>
    </html>
  );
}
