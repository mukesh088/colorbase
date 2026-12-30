"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Copy, Download } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { track } from "@/lib/analytics";
import { formatRgb, getLuminance, getTextColor, hexToHsl, hexToRgb } from "@/lib/colors/convert";
import { shadeChartSvg } from "@/lib/inspiration/artwork";
import { downloadSvgAs } from "@/lib/inspiration/download";
import type { Shade } from "@/lib/shades";
import { copyToClipboard } from "@/lib/utils";

const SIZES = [10, 25, 50];
const SORTS = [
  { id: "light", label: "Light to dark" },
  { id: "dark", label: "Dark to light" },
  { id: "warm", label: "Warm to cool" },
] as const;

/** Higher = warmer. Orange (50°) is the warm pole; greys sit in the middle. */
const warmth = (hex: string) => {
  const { h, s, l } = hexToHsl(hex);
  return Math.cos(((h - 50) * Math.PI) / 180) * s * (1 - Math.abs(l / 50 - 1));
};
const light = (hex: string) => getLuminance(hexToRgb(hex));

export function ShadeChart({ label, slug, shades }: { label: string; slug: string; shades: Shade[] }) {
  const sizes = [...new Set([...SIZES.filter((n) => n < shades.length), shades.length])];
  const [size, setSize] = useState(shades.length);
  const [sort, setSort] = useState<(typeof SORTS)[number]["id"]>("light");
  const [busy, setBusy] = useState(false);

  const visible = useMemo(() => {
    const list = shades.filter((s) => s.rank < size);
    if (sort === "warm") return list.sort((a, b) => warmth(b.hex) - warmth(a.hex));
    return list.sort((a, b) => (sort === "light" ? light(b.hex) - light(a.hex) : light(a.hex) - light(b.hex)));
  }, [shades, size, sort]);

  async function copy(text: string, message: string) {
    if (await copyToClipboard(text).catch(() => false)) {
      toast.success(message);
      return true;
    }
    toast.error("Copying is blocked in this browser.");
    return false;
  }

  async function save(format: "png" | "svg") {
    setBusy(true);
    try {
      const svg = shadeChartSvg(`${visible.length} Shades of ${label}`, visible);
      const height = Number(/height="(\d+)"/.exec(svg)?.[1]);
      await downloadSvgAs(format, svg, `${visible.length}-shades-of-${slug}`, 1500, height);
      track("download_palette", { palette_slug: `shades-${slug}`, palette_category: "shades", download_format: format });
      toast.success("Chart downloaded");
    } catch {
      toast.error("This browser could not create the image. Try the SVG download.");
    } finally {
      setBusy(false);
    }
  }

  const pill = (on: boolean) =>
    `min-h-11 rounded-full border px-4 text-sm transition-colors ${on ? "border-primary bg-[var(--primary-soft)] font-medium" : "border-border/70 bg-card hover:border-primary/40"}`;

  return (
    <div>
      <div className="flex flex-wrap items-end gap-x-8 gap-y-4">
        <div role="group" aria-label="Collection size">
          <p className="mb-2 text-sm font-medium">How many shades</p>
          <div className="flex flex-wrap gap-2">
            {sizes.map((n) => (
              <button key={n} type="button" aria-pressed={size === n} className={pill(size === n)} onClick={() => setSize(n)}>
                {n}
              </button>
            ))}
          </div>
        </div>
        <div role="group" aria-label="Sort shades">
          <p className="mb-2 text-sm font-medium">Sort</p>
          <div className="flex flex-wrap gap-2">
            {SORTS.map((s) => (
              <button key={s.id} type="button" aria-pressed={sort === s.id} className={pill(sort === s.id)} onClick={() => setSort(s.id)}>
                {s.label}
              </button>
            ))}
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            variant="outline"
            size="lg"
            onClick={async () => {
              if (await copy(visible.map((s) => `${s.name} ${s.hex}`).join("\n"), `${visible.length} names and HEX codes copied`))
                track("copy_all_colors", { palette_slug: `shades-${slug}`, palette_category: "shades" });
            }}
          >
            <Copy /> Copy all
          </Button>
          <Button type="button" size="lg" disabled={busy} onClick={() => save("png")}>
            <Download /> Download PNG
          </Button>
          <Button type="button" size="lg" variant="outline" disabled={busy} onClick={() => save("svg")}>
            SVG
          </Button>
        </div>
      </div>
      <p className="sr-only" role="status">
        Showing {visible.length} shades
      </p>
      <ul className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {visible.map((s) => (
          <li key={s.hex} className="border-border/70 bg-card overflow-hidden rounded-2xl border">
            <button
              type="button"
              aria-label={`Copy ${s.name} ${s.hex}`}
              onClick={async () => {
                if (await copy(s.hex, `${s.name} ${s.hex} copied`)) track("copy_hex", { palette_slug: `shades-${slug}`, palette_category: "shades", color_hex: s.hex });
              }}
              className="flex h-24 w-full items-end justify-between p-3 font-mono text-sm focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-current"
              style={{ backgroundColor: s.hex, color: getTextColor(s.hex) }}
            >
              {s.hex} <Copy className="h-4 w-4" aria-hidden />
            </button>
            <div className="p-3">
              <Link prefetch={false} href={s.href} className="text-sm font-medium hover:underline">
                {s.name}
              </Link>
              <p className="text-muted-foreground mt-1 font-mono text-xs">{formatRgb(hexToRgb(s.hex))}</p>
              <p className="text-muted-foreground mt-1 text-xs">{s.source}</p>
            </div>
          </li>
        ))}
      </ul>
      <p className="text-muted-foreground mt-4 max-w-3xl text-xs leading-relaxed">
        “CSS keyword” names are part of the web standard and work in any stylesheet. “Color-name list” names come from published community lists; they are descriptive names, not an official standard.
      </p>
    </div>
  );
}
