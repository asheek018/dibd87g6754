import { ImageResponse } from "next/og";

/**
 * GET /og?title=…&eyebrow=… — branded 1200×630 Open Graph image used by any
 * page that doesn't have its own featured image.
 */
export function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const title = (searchParams.get("title") || "Digital marketing agency in Bangladesh").slice(0, 120);
  const eyebrow = (searchParams.get("eyebrow") || "Digital Inventory BD").slice(0, 40);
  const fontSize = title.length > 70 ? 56 : title.length > 40 ? 66 : 78;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px 80px",
          background: "radial-gradient(circle at 15% 0%, #93436c 0%, #50253b 35%, #0e0a0c 75%)",
          color: "#f7efe9",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <div
            style={{
              width: 72,
              height: 72,
              borderRadius: 20,
              background: "linear-gradient(135deg, #bf6995, #50253b)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <svg width="36" height="40" viewBox="0 0 354 396">
              <path fillRule="evenodd" fill="#f7efe9" d="M0 0H155A198 198 0 0 1 155 396H0Z M40 40V356H155A158 158 0 0 0 155 40Z" />
              <rect x="124" y="116" width="44" height="164" fill="#ecc9a8" />
            </svg>
          </div>
          <div style={{ display: "flex", fontSize: 32, fontWeight: 600, letterSpacing: -0.5 }}>Digital Inventory BD</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
          <div style={{ display: "flex", fontSize: 24, textTransform: "uppercase", letterSpacing: 4, color: "#ecc9a8" }}>{eyebrow}</div>
          <div style={{ display: "flex", fontSize, fontWeight: 700, lineHeight: 1.05, letterSpacing: -2, maxWidth: 1000 }}>{title}</div>
        </div>
        <div style={{ display: "flex", fontSize: 24, color: "#b7a9b0" }}>SEO · Social media · Facebook & Google Ads · Websites · Branding</div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
      headers: { "Cache-Control": "public, max-age=86400, s-maxage=604800, stale-while-revalidate=86400" },
    },
  );
}
