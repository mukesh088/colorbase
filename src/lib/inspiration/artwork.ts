import { formatHsl, formatRgb, getTextColor, hexToHsl, hexToRgb, mixColors } from "@/lib/colors/convert";
import { SCENE_HEIGHT, SCENE_WIDTH, sceneMarkup, type SceneId } from "@/lib/inspiration/scenes";

export const ARTWORK_SIZES = [
  { id: "pinterest", label: "Pinterest portrait", width: 1000, height: 1500 },
  { id: "instagram", label: "Instagram portrait", width: 1080, height: 1350 },
  { id: "wallpaper", label: "Mobile wallpaper", width: 1080, height: 1920 },
  { id: "square", label: "Square post", width: 1080, height: 1080 },
  { id: "desktop", label: "Desktop wallpaper", width: 1920, height: 1080 },
] as const;
export type ArtworkSize = (typeof ARTWORK_SIZES)[number];

export const ARTWORK_TEMPLATES = [
  { id: "background", label: "Picture background" },
  { id: "minimal", label: "Minimal vertical swatches" },
  { id: "strips", label: "Horizontal strips" },
  { id: "cards", label: "Rounded cards" },
  { id: "editorial", label: "Editorial" },
  { id: "chart", label: "Printable chart" },
] as const;
export type ArtworkTemplate = (typeof ARTWORK_TEMPLATES)[number]["id"];

export type ArtworkInput = {
  title: string;
  slug: string;
  scene: SceneId;
  colors: { name: string; hex: string }[];
  template: ArtworkTemplate;
  width: number;
  height: number;
  /** Off gives a clean picture with no title, names or codes. */
  labels?: boolean;
};

const SERIF = "Georgia, 'Times New Roman', serif";
const SANS = "Arial, Helvetica, sans-serif";
const BRAND = "colorbase.in";

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const r = (v: number) => Math.round(v * 10) / 10;
const box = (x: number, y: number, w: number, h: number, fill: string, radius = 0, extra = "") =>
  `<rect x="${r(x)}" y="${r(y)}" width="${r(w)}" height="${r(h)}" rx="${r(radius)}" fill="${fill}" ${extra}/>`;

/** Largest font size (up to `max`) at which the text fits, using average glyph widths. */
function fit(text: string, width: number, max: number, em = 0.56) {
  return Math.min(max, width / (text.length * em));
}

function text(
  value: string,
  x: number,
  y: number,
  size: number,
  fill: string,
  { serif = false, bold = false, anchor = "start", spacing = 0 }: { serif?: boolean; bold?: boolean; anchor?: "start" | "middle" | "end"; spacing?: number } = {}
) {
  return `<text x="${r(x)}" y="${r(y)}" font-family="${serif ? SERIF : SANS}" font-size="${r(size)}" fill="${fill}" text-anchor="${anchor}"${bold ? ' font-weight="700"' : ""}${spacing ? ` letter-spacing="${r(spacing)}"` : ""}>${esc(value)}</text>`;
}

/** One size for every label in a group, so rows line up. */
const groupFit = (values: string[], width: number, max: number, em?: number) =>
  Math.min(...values.map((v) => fit(v, width, max, em)));

/** Builds a complete, self-contained SVG. Used for downloads and previews. */
export function artworkSvg(input: ArtworkInput) {
  const { title, colors, template, width: w, height: h, labels = true } = input;
  const u = Math.min(w, h) / 100;
  const hexes = colors.map((c) => c.hex);
  const names = colors.map((c) => c.name);
  const count = colors.length;
  const wide = w > h;
  const scene = (x: number, y: number, sw: number, sh: number) =>
    `<svg x="${r(x)}" y="${r(y)}" width="${r(sw)}" height="${r(sh)}" viewBox="0 0 ${SCENE_WIDTH} ${SCENE_HEIGHT}" preserveAspectRatio="xMidYMid slice">${sceneMarkup(input.scene, hexes, input.slug)}</svg>`;
  const paper = "#FFFFFF";
  const ink = "#1C1917";
  const soft = "#6B6560";
  let body = "";

  if (template === "background") {
    body = scene(0, 0, w, h);
    if (labels) {
      const side = wide ? w * 0.3 : w * 0.18;
      const pw = w - side * 2;
      const titleSize = fit(title, pw - u * 6, u * 6.4);
      const top = h * (wide ? 0.05 : 0.07);
      const head = u * 11;
      const gap = u * 1.8;
      const area = h - top * 2 - head - u * 7;
      const ph = Math.min(u * 13, (area - gap * (count - 1)) / count);
      const start = top + head + (area - ph * count - gap * (count - 1)) / 2 + u;
      body += box(side, top, pw, head, paper, u * 3, 'opacity=".94"') + text(title, w / 2, top + head / 2 + titleSize * 0.34, titleSize, ink, { serif: true, bold: true, anchor: "middle" });
      const nameSize = groupFit(names, pw - u * 8, ph * 0.36);
      colors.forEach((c, i) => {
        const y = start + i * (ph + gap);
        const fg = getTextColor(c.hex);
        body += box(side, y, pw, ph, c.hex, u * 2.2, 'stroke="#FFFFFF" stroke-opacity=".55" stroke-width="2"') + text(c.name, side + u * 4, y + ph * 0.46, nameSize, fg, { serif: true, bold: true }) + text(c.hex, side + u * 4, y + ph * 0.8, ph * 0.25, fg, { spacing: 1 });
      });
      body += box(w / 2 - u * 12, h - top - u * 4.4, u * 24, u * 5, paper, u * 2.5) + text(BRAND, w / 2, h - top - u * 1.05, u * 2.6, ink, { bold: true, anchor: "middle" });
    }
  } else if (template === "strips") {
    const head = labels ? h * (wide ? 0.16 : 0.12) : 0;
    const band = (h - head) / count;
    body = box(0, 0, w, h, paper);
    if (labels) body += text(title, u * 6, head * 0.66, fit(title, w - u * 34, Math.min(u * 7, head * 0.5)), ink, { serif: true, bold: true }) + text(BRAND, w - u * 6, head * 0.66, u * 2.6, soft, { anchor: "end" });
    const size = groupFit(names, w * 0.55, Math.min(u * 5, band * 0.32));
    colors.forEach((c, i) => {
      const y = head + i * band;
      const fg = getTextColor(c.hex);
      body += box(0, y, w, band + 1, c.hex);
      if (labels) body += text(c.name, u * 6, y + band / 2 + size * 0.35, size, fg, { serif: true }) + text(c.hex, w - u * 6, y + band / 2 + size * 0.3, size * 0.8, fg, { anchor: "end", spacing: 1 });
    });
  } else if (template === "minimal") {
    const pad = u * 6;
    const gap = u * 1.4;
    const cw = (w - pad * 2 - gap * (count - 1)) / count;
    const top = labels ? h * 0.17 : pad;
    const bottom = labels ? h * 0.17 : pad;
    body = box(0, 0, w, h, paper);
    if (labels) body += text(title, w / 2, h * 0.1, fit(title, w - pad * 2, u * 7.4), ink, { serif: true, anchor: "middle" });
    const size = groupFit(names, cw, u * 2.6, 0.53);
    const code = fit("#FFFFFF", cw, u * 2.4, 0.68);
    colors.forEach((c, i) => {
      const x = pad + i * (cw + gap);
      body += box(x, top, cw, h - top - bottom, c.hex, u * 1.6, 'stroke="#1C1917" stroke-opacity=".1"');
      if (labels) body += text(c.name, x + cw / 2, h - bottom + u * 4.2, size, ink, { anchor: "middle", bold: true }) + text(c.hex, x + cw / 2, h - bottom + u * 7.4, code, soft, { anchor: "middle" });
    });
    if (labels) body += text(BRAND, w / 2, h - u * 4, u * 2.4, soft, { anchor: "middle" });
  } else if (template === "cards") {
    const columns = wide ? Math.ceil(count / 2) : 2;
    const rows = Math.ceil(count / columns);
    const pad = u * 7;
    const gap = u * 3;
    const top = labels ? h * (wide ? 0.2 : 0.15) : pad;
    const bottom = labels ? u * 11 : pad;
    const cw = (w - pad * 2 - gap * (columns - 1)) / columns;
    const ch = (h - top - bottom - gap * (rows - 1)) / rows;
    body = box(0, 0, w, h, mixColors(hexes[hexes.length - 1], "#FFFFFF", 0.88));
    if (labels) body += text(title, w / 2, top * 0.66, fit(title, w - pad * 2, u * 7.4), ink, { serif: true, bold: true, anchor: "middle" });
    const size = groupFit(names, cw - u * 6, Math.min(u * 4, ch * 0.13));
    colors.forEach((c, i) => {
      const row = Math.floor(i / columns);
      const inRow = Math.min(columns, count - row * columns);
      const x = (w - inRow * cw - (inRow - 1) * gap) / 2 + (i % columns) * (cw + gap);
      const y = top + row * (ch + gap);
      const foot = labels ? size * 3.5 : 0;
      body += box(x, y, cw, ch, paper, u * 3) + `<path d="M${r(x)} ${r(y + ch - foot)} V${r(y + u * 3)} Q${r(x)} ${r(y)} ${r(x + u * 3)} ${r(y)} H${r(x + cw - u * 3)} Q${r(x + cw)} ${r(y)} ${r(x + cw)} ${r(y + u * 3)} V${r(y + ch - foot)}Z" fill="${c.hex}"/>`;
      if (!labels) body += box(x, y, cw, ch, c.hex, u * 3);
      else body += text(c.name, x + u * 3, y + ch - size * 1.95, size, ink, { bold: true }) + text(c.hex, x + u * 3, y + ch - size * 0.75, size * 0.85, soft, { spacing: 1 });
    });
    if (labels) body += text(BRAND, w / 2, h - u * 4, u * 2.6, soft, { anchor: "middle" });
  } else if (template === "editorial") {
    const bg = mixColors(hexes[0], "#FFFFFF", 0.93);
    body = box(0, 0, w, h, bg);
    const pic = wide ? { x: 0, y: 0, w: w * 0.45, h } : { x: 0, y: 0, w, h: h * (labels ? (h / w < 1.2 ? 0.44 : 0.56) : 0.8) };
    body += scene(pic.x, pic.y, pic.w, pic.h);
    const left = wide ? pic.w + u * 6 : u * 7;
    const span = w - left - (wide ? u * 6 : u * 7);
    const dot = Math.min(span / count / 2.25, u * 8);
    const step = (span - dot * 2) / Math.max(1, count - 1);
    if (labels) {
      const tSize = fit(title, span, u * 8.4);
      const tY = wide ? h * 0.36 : pic.h + (h - pic.h) * 0.27;
      const dY = wide ? h * 0.6 : pic.h + (h - pic.h) * 0.55;
      body += text("COLOR PALETTE", left, tY - tSize * 1.15, u * 2.2, soft, { spacing: u * 0.6 }) + text(title, left, tY, tSize, ink, { serif: true });
      const code = fit("#FFFFFF", step * 0.94, u * 2.3, 0.64);
      const nameSize = groupFit(names, step * 0.94, u * 2, 0.55);
      colors.forEach((c, i) => {
        const cx = left + dot + i * step;
        body += `<circle cx="${r(cx)}" cy="${r(dY)}" r="${r(dot)}" fill="${c.hex}" stroke="#1C1917" stroke-opacity=".12"/>` + text(c.hex, cx, dY + dot + u * 4, code, ink, { anchor: "middle", bold: true }) + text(c.name, cx, dY + dot + u * 6.8, nameSize, soft, { anchor: "middle" });
      });
      body += text(BRAND, left, h - u * 3.6, u * 2.4, soft);
    } else {
      const slot = wide ? h / count : w / count;
      colors.forEach((c, i) => (body += wide ? box(pic.w, i * slot, w - pic.w, slot + 1, c.hex) : box(i * slot, pic.h, slot + 1, h - pic.h, c.hex)));
    }
  } else {
    const pad = u * 7;
    const top = h * (wide ? 0.2 : 0.16);
    const row = (h - top - u * 10) / count;
    body = box(0, 0, w, h, paper) + text(title, pad, top * 0.55, fit(title, w - pad * 2, u * 6.6), ink, { serif: true, bold: true }) + text("HEX, RGB and HSL color chart", pad, top * 0.55 + u * 4.6, u * 2.6, soft);
    const sw = wide ? w * 0.22 : w * 0.3;
    const size = groupFit(names, w - pad * 2 - sw - u * 5, Math.min(u * 4, row * 0.24));
    colors.forEach((c, i) => {
      const y = top + i * row;
      const x = pad + sw + u * 5;
      body += box(pad, y, sw, row - u * 1.8, c.hex, u, 'stroke="#1C1917" stroke-opacity=".25"') + text(c.name, x, y + row * 0.28, size, ink, { bold: true }) + text(c.hex, x, y + row * 0.5, size * 0.85, ink) + text(`${formatRgb(hexToRgb(c.hex))}   ${formatHsl(hexToHsl(c.hex))}`, x, y + row * 0.7, fit("rgb(255, 255, 255)   hsl(360, 100%, 100%)", w - x - pad, size * 0.7, 0.5), soft);
    });
    body += text(`${BRAND}  |  Screen colors can differ from print and paint`, pad, h - u * 4, u * 2, soft);
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${body}</svg>`;
}

/** Printable grid of shades (used on /shades pages). */
export function shadeChartSvg(title: string, shades: { name: string; hex: string }[]) {
  const columns = shades.length > 10 ? 5 : 2;
  const rows = Math.ceil(shades.length / columns);
  const w = 1500;
  const pad = 60;
  const gap = 14;
  const cw = (w - pad * 2 - gap * (columns - 1)) / columns;
  const ch = columns === 2 ? 190 : 168;
  const h = 220 + rows * (ch + gap) + 80;
  const size = groupFit(shades.map((s) => s.name), cw - 32, 30, 0.58);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${box(0, 0, w, h, "#FFFFFF")}${text(title, w / 2, 130, fit(title, w - 200, 84), "#1C1917", { serif: true, bold: true, anchor: "middle" })}${shades
    .map((s, i) => {
      const x = pad + (i % columns) * (cw + gap);
      const y = 200 + Math.floor(i / columns) * (ch + gap);
      const fg = getTextColor(s.hex);
      return box(x, y, cw, ch, s.hex, 16, 'stroke="#1C1917" stroke-opacity=".15"') + text(s.name, x + 16, y + ch - 56, size, fg, { bold: true }) + text(s.hex, x + 16, y + ch - 22, 24, fg);
    })
    .join("")}${text(BRAND, w / 2, h - 34, 28, "#6B6560", { anchor: "middle" })}</svg>`;
}
