import { getTextColor } from "@/lib/colors/convert";
import { sceneSvg } from "@/lib/inspiration/scenes";
import type { PublishedPalette } from "@/lib/inspiration/types";

/** JSX for next/og: the illustration with labelled swatches, in portrait (Pin) or landscape (social card). */
export function shareImage(palette: PublishedPalette, width: number, height: number) {
  const portrait = height > width;
  const art = `data:image/svg+xml;base64,${Buffer.from(sceneSvg(palette.scene, palette.colors.map((c) => c.hex), palette.slug)).toString("base64")}`;
  const swatches = palette.colors.map((c) => (
    <div
      key={c.hex}
      style={{
        display: "flex",
        flexDirection: portrait ? "column" : "row",
        justifyContent: portrait ? "center" : "space-between",
        alignItems: portrait ? "flex-start" : "center",
        flex: 1,
        background: c.hex,
        color: getTextColor(c.hex),
        borderRadius: portrait ? 24 : 0,
        border: portrait ? "2px solid rgba(255,255,255,.6)" : "0",
        padding: portrait ? "0 40px" : "0 32px",
      }}
    >
      <div style={{ display: "flex", fontSize: portrait ? 42 : 27 }}>{c.name}</div>
      <div style={{ display: "flex", fontSize: portrait ? 28 : 23, letterSpacing: 1 }}>{c.hex}</div>
    </div>
  ));

  if (portrait) {
    return (
      <div style={{ display: "flex", width: "100%", height: "100%", position: "relative" }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={art} alt="" width={1200} height={1500} style={{ position: "absolute", left: -100, top: 0 }} />
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", width: "100%", height: "100%", padding: "80px 170px 70px" }}>
          <div style={{ display: "flex", justifyContent: "center", width: "100%", background: "#ffffff", color: "#1c1917", borderRadius: 28, padding: "28px 20px", fontSize: palette.title.length > 21 ? 44 : 54 }}>
            {palette.title}
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 20, width: "100%", flex: 1, margin: "44px 0" }}>{swatches}</div>
          <div style={{ display: "flex", background: "#ffffff", color: "#1c1917", borderRadius: 30, padding: "12px 32px", fontSize: 28 }}>colorbase.in</div>
        </div>
      </div>
    );
  }
  return (
    <div style={{ display: "flex", width: "100%", height: "100%", background: "#ffffff", color: "#1c1917" }}>
      <div style={{ display: "flex", width: 504, height: 630, overflow: "hidden" }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={art} alt="" width={504} height={630} />
      </div>
      <div style={{ display: "flex", flexDirection: "column", flex: 1 }}>
        <div style={{ display: "flex", flexDirection: "column", padding: "36px 32px 28px" }}>
          <div style={{ display: "flex", fontSize: 22, letterSpacing: 2 }}>COLORBASE.IN</div>
          <div style={{ display: "flex", fontSize: palette.title.length > 20 ? 46 : 58, marginTop: 8 }}>{palette.title}</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", flex: 1 }}>{swatches}</div>
      </div>
    </div>
  );
}
