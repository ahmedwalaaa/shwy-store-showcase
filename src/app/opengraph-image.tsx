import { ImageResponse } from "next/og";
import { brand } from "@/config/brand";

export const alt = `${brand.name} — ${brand.landing.tagline}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** Link-preview image (WhatsApp, iMessage, X, Facebook…). Generated at build time from brand.ts. */
export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 72,
          background: "radial-gradient(circle at 80% 20%, #4a1416 0%, #0b0b0c 55%)",
          color: "#f6f4f1",
        }}
      >
        <div style={{ display: "flex", width: 120, height: 14, background: "#c0302f" }} />
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 260, fontWeight: 900, letterSpacing: -10, lineHeight: 1 }}>{brand.logo.wordmark}</div>
          <div style={{ fontSize: 36, letterSpacing: 10, textTransform: "uppercase", marginTop: 24, color: "#bdb9b4" }}>{brand.landing.tagline}</div>
        </div>
      </div>
    ),
    size,
  );
}
