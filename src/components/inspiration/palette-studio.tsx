"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowDown, ArrowUp, Contrast, Copy, FileJson, Palette, RotateCcw, Share2 } from "lucide-react";
import { toast } from "sonner";
import { ArtworkDownloader } from "@/components/inspiration/artwork-downloader";
import { PinterestSave } from "@/components/inspiration/pinterest-save";
import { TrackedLink } from "@/components/inspiration/tracked-link";
import { PaletteHeart } from "@/components/library/palette-heart";
import { Button } from "@/components/ui/button";
import { track } from "@/lib/analytics";
import { formatRgb, getTextColor, hexToRgb } from "@/lib/colors/convert";
import { colorToolLinks } from "@/lib/colors/tool-links";
import type { SceneId } from "@/lib/inspiration/scenes";
import { absoluteUrl, copyToClipboard, downloadText, slugify } from "@/lib/utils";

export type StudioPalette = {
  slug: string;
  title: string;
  description: string;
  category: string;
  scene: SceneId;
  pinImage: string;
  colors: { name: string; hex: string }[];
};

const chip =
  "inline-flex min-h-11 items-center gap-1.5 rounded-full border border-border/60 bg-background/80 px-3.5 text-sm font-medium transition-colors hover:border-primary/40";

/** Swatches, copy, arrange, export and share. The published order never changes; arranging only affects this visit. */
export function PaletteStudio({ palette }: { palette: StudioPalette }) {
  const [colors, setColors] = useState(palette.colors);
  const [arranging, setArranging] = useState(false);
  const base = { palette_slug: palette.slug, palette_category: palette.category };
  const { slug, category } = palette;

  useEffect(() => track("palette_view", { palette_slug: slug, palette_category: category }), [slug, category]);

  async function copy(value: string, message: string) {
    const ok = await copyToClipboard(value).catch(() => false);
    if (ok) toast.success(message);
    else toast.error("Copying is blocked in this browser. Select the code and copy it by hand.");
    return ok;
  }

  async function copyOne(color: { name: string; hex: string }) {
    if (await copy(color.hex, `${color.name} ${color.hex} copied`)) track("copy_hex", { ...base, color_hex: color.hex });
  }

  async function copyAll(value: string, message: string, format: string) {
    if (await copy(value, message)) track("copy_all_colors", { ...base, download_format: format });
  }

  function move(index: number, by: -1 | 1) {
    const next = [...colors];
    [next[index], next[index + by]] = [next[index + by], next[index]];
    setColors(next);
  }

  const hexes = colors.map((c) => c.hex);
  const links = colorToolLinks(hexes[0], hexes);
  const css = `:root {\n${colors.map((c) => `  --${slugify(c.name)}: ${c.hex};`).join("\n")}\n}`;
  const json = JSON.stringify(
    { name: palette.title, url: absoluteUrl(`/inspiration/${slug}`), colors: colors.map(({ name, hex }) => ({ name, hex })) },
    null,
    2
  );
  const moved = colors.some((c, i) => c.hex !== palette.colors[i].hex);

  return (
    <div>
      <ol className="border-border/70 overflow-hidden rounded-2xl border shadow-[var(--shadow-sm)]" aria-label={`${palette.title} colors`}>
        {colors.map((c, i) => (
          <li key={c.hex} className="flex items-stretch" style={{ backgroundColor: c.hex, color: getTextColor(c.hex) }}>
            <button
              type="button"
              onClick={() => copyOne(c)}
              aria-label={`Copy ${c.name} ${c.hex}`}
              className="flex min-h-14 flex-1 items-center justify-between gap-3 px-4 py-2 text-left focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-current"
            >
              <span className="font-medium">{c.name}</span>
              <span className="inline-flex items-center gap-2 font-mono text-sm">
                {c.hex} <Copy className="h-4 w-4" aria-hidden />
              </span>
            </button>
            {arranging && (
              <span className="flex">
                <button type="button" disabled={i === 0} onClick={() => move(i, -1)} aria-label={`Move ${c.name} up`} className="w-11 disabled:opacity-30">
                  <ArrowUp className="mx-auto h-4 w-4" />
                </button>
                <button type="button" disabled={i === colors.length - 1} onClick={() => move(i, 1)} aria-label={`Move ${c.name} down`} className="w-11 disabled:opacity-30">
                  <ArrowDown className="mx-auto h-4 w-4" />
                </button>
              </span>
            )}
          </li>
        ))}
      </ol>

      <div className="mt-4 flex flex-wrap gap-2">
        <Button type="button" size="lg" onClick={() => copyAll(hexes.join(", "), `All ${hexes.length} HEX codes copied`, "hex")}>
          <Copy /> Copy all HEX codes
        </Button>
        <ArtworkDownloader title={palette.title} slug={slug} category={category} scene={palette.scene} colors={colors} />
        <PinterestSave slug={slug} category={category} title={palette.title} description={palette.description} image={palette.pinImage} />
      </div>

      <div className="mt-3 flex flex-wrap gap-2">
        <button type="button" className={chip} onClick={() => copyAll(colors.map((c) => formatRgb(hexToRgb(c.hex))).join("\n"), "RGB values copied", "rgb")}>
          Copy RGB
        </button>
        <button type="button" className={chip} onClick={() => copyAll(css, "CSS variables copied", "css")}>
          Copy CSS variables
        </button>
        <button
          type="button"
          className={chip}
          onClick={() => {
            downloadText(json, `${slug}-palette.json`, "application/json");
            track("download_palette", { ...base, download_format: "json" });
          }}
        >
          <FileJson className="h-4 w-4" aria-hidden /> Export JSON
        </button>
        <button type="button" className={chip} aria-pressed={arranging} onClick={() => setArranging((v) => !v)}>
          {arranging ? "Done arranging" : "Rearrange"}
        </button>
        {moved && (
          <button type="button" className={chip} onClick={() => setColors(palette.colors)}>
            <RotateCcw className="h-4 w-4" aria-hidden /> Original order
          </button>
        )}
        <button
          type="button"
          className={chip}
          onClick={async () => {
            const url = `${window.location.origin}/inspiration/${slug}`;
            if (navigator.share) {
              try {
                await navigator.share({ title: `${palette.title} color palette`, url });
              } catch (error) {
                if ((error as Error).name !== "AbortError") await copy(url, "Link copied");
              }
            } else await copy(url, "Link copied");
          }}
        >
          <Share2 className="h-4 w-4" aria-hidden /> Share
        </button>
        <PaletteHeart
          id={`inspiration-${slug}`}
          className="border-border/60 bg-background/80 border px-3.5 text-sm"
          onToggle={(saved) => saved && track("save_favorite", base)}
        />
      </div>

      <nav aria-label="Open this palette in a tool" className="mt-3 flex flex-wrap gap-2">
        <TrackedLink prefetch={false} href={links.palette} event="open_palette_generator" params={base} className={chip}>
          <Palette className="text-primary h-4 w-4" aria-hidden /> Open in palette generator
        </TrackedLink>
        <TrackedLink prefetch={false} href={strongestPairLink(hexes)} event="check_contrast" params={base} className={chip}>
          <Contrast className="text-primary h-4 w-4" aria-hidden /> Check contrast
        </TrackedLink>
        <Link prefetch={false} href={links.palette.replace("/palette-generator", "/theme-builder")} className={chip}>
          Try on a website
        </Link>
      </nav>
    </div>
  );
}

/** Contrast checker opened with the palette's darkest color on its lightest. */
function strongestPairLink(hexes: string[]) {
  const light = (hex: string) => {
    const { r, g, b } = hexToRgb(hex);
    return r * 0.2126 + g * 0.7152 + b * 0.0722;
  };
  const sorted = [...hexes].sort((a, b) => light(a) - light(b));
  return `/contrast-checker?fg=${sorted[0].slice(1).toLowerCase()}&bg=${sorted[sorted.length - 1].slice(1).toLowerCase()}`;
}
