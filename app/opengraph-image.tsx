import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { businessLocationLabel } from "@/lib/business-display";
import { getSiteData } from "@/lib/data";

export const alt = "Yaqoob Enterprises, printing and photocopying in Akhtar Colony, Karachi";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OpenGraphImage() {
  const [{ settings }, font, printer] = await Promise.all([
    getSiteData(),
    readFile(join(process.cwd(), "assets/archivo-display.ttf")),
    readFile(join(process.cwd(), "assets/share-printer.png"), "base64"),
  ]);

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", position: "relative", background: "#12b2e8", color: "#0a1440", fontFamily: "Archivo" }}>
        <img src={`data:image/png;base64,${printer}`} alt="" height={630} style={{ position: "absolute", right: -40, top: 0 }} />
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", width: 620, paddingLeft: 64 }}>
          <div style={{ display: "flex", fontSize: 76, lineHeight: 0.98, letterSpacing: -3 }}>Printing and photocopying</div>
          <div style={{ display: "flex", marginTop: 34, fontSize: 36, lineHeight: 1.15 }}>{settings.business_name}</div>
          <div style={{ display: "flex", marginTop: 6, fontSize: 28 }}>{businessLocationLabel(settings.address)}</div>
        </div>
        <div style={{ position: "absolute", bottom: 0, left: 0, display: "flex", width: "100%", height: 18 }}>
          <div style={{ flex: 1, background: "#ffffff" }} />
          <div style={{ flex: 1, background: "#d90d70" }} />
          <div style={{ flex: 1, background: "#ffd51e" }} />
          <div style={{ flex: 1, background: "#0a1440" }} />
        </div>
      </div>
    ),
    { ...size, fonts: [{ name: "Archivo", data: font, weight: 800, style: "normal" }] },
  );
}
