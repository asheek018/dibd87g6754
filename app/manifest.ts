import type { MetadataRoute } from "next";

/** /manifest.webmanifest — install name, colours and icons. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Digital Inventory BD — Digital Marketing Agency in Bangladesh",
    short_name: "Digital Inventory BD",
    description: "Digital marketing agency in Bangladesh: SEO, social media, Facebook & Google Ads, websites and branding.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#0e0a0c",
    theme_color: "#50253b",
    lang: "en-BD",
    categories: ["business", "marketing"],
    icons: [
      { src: "/icon.svg", type: "image/svg+xml", sizes: "any" },
      { src: "/apple-icon.png", type: "image/png", sizes: "180x180" },
      { src: "/logo.png", type: "image/png", sizes: "1200x1200", purpose: "any" },
    ],
  };
}
