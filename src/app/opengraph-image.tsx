import { ImageResponse } from "next/og";

export const alt = "Harish Laturkar Academy";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div style={{ display: "flex", width: "100%", height: "100%", flexDirection: "column", justifyContent: "center", background: "#11100f", color: "#fafafa", padding: 80 }}>
        <div style={{ display: "flex", width: 72, height: 8, background: "#fed7aa", marginBottom: 34 }} />
        <div style={{ fontSize: 88, fontWeight: 700, lineHeight: 1.04, maxWidth: 950 }}>Harish Laturkar Academy</div>
        <div style={{ fontSize: 36, color: "#fed7aa", marginTop: 34 }}>NMMS Maharashtra and MSCE Scholarship</div>
      </div>
    ),
    size,
  );
}