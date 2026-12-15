import { ImageResponse } from "next/og";

export const alt = "Richard Special Projects: Engineered for flow. Built for reliability.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OG() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 72, background: "linear-gradient(135deg,#050608 0%,#0b0d11 60%,#0c1a2e 100%)", color: "#e6ebf1", fontFamily: "sans-serif", position: "relative" }}>
        <div style={{ position: "absolute", left: 0, right: 0, top: 360, height: 34, background: "linear-gradient(90deg,transparent,#3ee6ff 30%,#2f7bff 70%,transparent)", opacity: 0.35 }} />
        <div style={{ position: "absolute", left: 0, right: 0, top: 368, height: 18, background: "linear-gradient(90deg,transparent,#c6ced8,transparent)", opacity: 0.5 }} />
        <div style={{ display: "flex", fontSize: 22, letterSpacing: 8, color: "#3ee6ff", textTransform: "uppercase" }}>Richard Special Projects</div>
        <div style={{ display: "flex", flexDirection: "column", fontSize: 84, fontWeight: 700, lineHeight: 1, letterSpacing: -3 }}>
          <span>Engineered for flow.</span>
          <span style={{ color: "#7d8796" }}>Built for reliability.</span>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 24, color: "#c6ced8" }}>
          <span>Plumbing · Residential · Commercial · Industrial</span>
          <span>Durban, KZN · 066 549 6867</span>
        </div>
      </div>
    ),
    size
  );
}
