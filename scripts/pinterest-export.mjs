#!/usr/bin/env node
/**
 * Writes Pinterest publishing details for every palette to a CSV file.
 *   npm run pinterest:export            -> pinterest-out/pins.csv
 *   npm run pinterest:export -- --images -> also saves the 1000×1500 images
 *     (needs a running site: --base-url http://localhost:3000)
 * It never contacts Pinterest and never publishes anything.
 */
import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const args = process.argv.slice(2);
const option = (name, fallback) => (args.includes(name) ? args[args.indexOf(name) + 1] : fallback);
const outDir = path.resolve(root, option("--out", "pinterest-out"));
const baseUrl = option("--base-url", "http://localhost:3000").replace(/\/$/, "");
const site = "https://colorbase.in";

/** First matching category decides the board. These are the boards on the ColorBase profile. */
const BOARDS = [
  ["wedding", "Wedding Color Palettes"],
  ["bathroom", "Bathroom Paint Color Ideas"],
  ["bedroom", "Bedroom Color Palettes"],
  ["living-room", "Living Room Color Combinations"],
];
const DEFAULT_BOARD = "Aesthetic Color Palettes with HEX Codes";

const palettes = JSON.parse(fs.readFileSync(path.join(root, "src/lib/data/inspiration-palettes.json"), "utf8"));
const clip = (text, max) => (text.length <= max ? text : `${text.slice(0, max - 1).replace(/[\s,;:]+\S*$/, "")}…`);
const list = (items) => (items.length < 2 ? items.join("") : `${items.slice(0, -1).join(", ")} and ${items.at(-1)}`);

function pinFor(p) {
  // The palette's leading category wins, so a sunset that also suits living rooms stays on the aesthetic board.
  const board = BOARDS.find(([category]) => p.categories[0] === category)?.[1] ?? DEFAULT_BOARD;
  const ready = p.status === "published" && p.verified && p.colors.every((c) => c.hex);
  const file = p.pinterestImage ? path.basename(p.pinterestImage) : `${p.slug}-pin.png`;
  return {
    "Pin title": clip(`${p.title} Color Palette with ${p.colors.length} HEX Codes`, 100),
    Description: ready
      ? clip(`${p.description} Colors: ${list(p.colors.map((c) => c.name))}. ${p.usageIdeas[0].title}: ${p.usageIdeas[0].description} Copy the HEX codes or download the palette on ColorBase.`, 500)
      : "",
    "Alt text": ready
      ? clip(p.imageAlt ?? `Illustrated ${p.title} palette with labelled swatches: ${p.colors.map((c) => `${c.name} ${c.hex}`).join(", ")}`, 500)
      : "",
    Board: board,
    Keywords: [...new Set([`${p.title.toLowerCase()} color palette`, ...p.tags, ...p.mood])].slice(0, 10).join(", "),
    "Destination URL": `${site}/inspiration/${p.slug}`,
    "Image filename": file,
    "Image URL": ready ? `${site}${p.pinterestImage ?? `/inspiration/${p.slug}/pin.png`}` : "",
    "Existing Pin": p.pinterestPinUrl ?? "",
    Status: ready ? (p.pinterestPinUrl ? "Ready - update link on existing Pin" : "Ready - new Pin") : "Not ready - HEX codes awaiting artwork check",
  };
}

const rows = palettes.map(pinFor);
const cell = (value) => `"${String(value).replace(/"/g, '""')}"`;
const columns = Object.keys(rows[0]);
fs.mkdirSync(outDir, { recursive: true });
// The BOM makes Excel read the file as UTF-8.
fs.writeFileSync(path.join(outDir, "pins.csv"), `\uFEFF${[columns, ...rows.map((r) => columns.map((c) => r[c]))].map((r) => r.map(cell).join(",")).join("\r\n")}\r\n`);
console.log(`${rows.length} rows written to ${path.join(outDir, "pins.csv")} (${rows.filter((r) => r.Status.startsWith("Ready")).length} ready)`);

if (args.includes("--images")) {
  for (const p of palettes.filter((x) => x.status === "published")) {
    const target = path.join(outDir, pinFor(p)["Image filename"]);
    if (p.pinterestImage) fs.copyFileSync(path.join(root, "public", p.pinterestImage), target);
    else {
      const response = await fetch(`${baseUrl}/inspiration/${p.slug}/pin.png`);
      if (!response.ok) throw new Error(`${p.slug}: ${response.status}`);
      fs.writeFileSync(target, Buffer.from(await response.arrayBuffer()));
    }
  }
  console.log("Images saved.");
}
