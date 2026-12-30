import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { CopyButton } from "@/components/color/copy-button";
import { formatHsl, formatRgb, getContrastRatio, getLuminance, getTextColor, hexToHsl, hexToRgb } from "@/lib/colors/convert";
import type { PublishedPalette } from "@/lib/inspiration/types";

export const card = "border-border/70 bg-card rounded-2xl border p-5 sm:p-6";
export const h2 = "font-display text-xl font-semibold tracking-tight sm:text-2xl";

export function ColorDetails({ palette }: { palette: PublishedPalette }) {
  return (
    <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {palette.colors.map((c) => {
        const rgb = formatRgb(hexToRgb(c.hex));
        const hsl = formatHsl(hexToHsl(c.hex));
        return (
          <article key={c.hex} className="border-border/70 bg-card overflow-hidden rounded-2xl border">
            <div className="flex h-24 items-end justify-between p-3 text-sm font-medium" style={{ backgroundColor: c.hex, color: getTextColor(c.hex) }}>
              <span>{c.hex}</span>
              <span>{c.share}%</span>
            </div>
            <div className="p-4">
              <div className="flex items-start justify-between gap-2">
                <h3 className="font-display font-semibold">{c.name}</h3>
                <CopyButton value={c.hex} label={c.hex} />
              </div>
              <dl className="text-muted-foreground mt-2 space-y-1 text-xs">
                <div className="flex gap-2">
                  <dt className="w-8">RGB</dt>
                  <dd className="text-foreground font-mono">{rgb}</dd>
                </div>
                <div className="flex gap-2">
                  <dt className="w-8">HSL</dt>
                  <dd className="text-foreground font-mono">{hsl}</dd>
                </div>
              </dl>
              <p className="mt-3 text-sm leading-relaxed">
                <span className="font-medium">Use it for: </span>
                <span className="text-muted-foreground">{c.recommendedUse}</span>
              </p>
              <Link prefetch={false} href={`/color/${c.hex.slice(1).toLowerCase()}`} className="text-primary mt-3 inline-flex min-h-11 items-center gap-1 text-sm font-medium hover:underline">
                Shades and contrast<span className="sr-only"> for {c.name}</span> <ArrowRight className="h-3.5 w-3.5" aria-hidden />
              </Link>
            </div>
          </article>
        );
      })}
    </div>
  );
}

/** Three smaller combinations computed from the palette. */
export function paletteCombinations(colors: { name: string; hex: string }[]) {
  const byLight = [...colors].sort((a, b) => getLuminance(hexToRgb(b.hex)) - getLuminance(hexToRgb(a.hex)));
  const vividness = (hex: string) => {
    const { s, l } = hexToHsl(hex);
    return s * (1 - Math.abs(l / 50 - 1));
  };
  const light = byLight[0];
  const dark = byLight[byLight.length - 1];
  const middle = byLight.slice(1, -1).sort((a, b) => vividness(b.hex) - vividness(a.hex));
  const ratio = Math.round(getContrastRatio(light.hex, dark.hex) * 10) / 10;
  return [
    { title: "Clear and readable", colors: [light, dark, middle[0]], text: `${dark.name} on ${light.name} has the strongest contrast here at ${ratio}:1. Add ${middle[0].name} for buttons, borders or a single feature.` },
    { title: "Soft and quiet", colors: [light, byLight[1], middle[middle.length - 1] === byLight[1] ? byLight[2] : middle[middle.length - 1]], text: `These are the gentlest tones in the set. Use them for backgrounds, bedding or paper, and bring in ${dark.name} for any text.` },
    { title: "Rich and expressive", colors: [middle[0], middle[1], dark], text: `The two most colorful tones with the darkest one. Best for a feature wall, a poster or packaging, with ${light.name} nearby for relief.` },
  ];
}

export function Combinations({ palette }: { palette: PublishedPalette }) {
  return (
    <div className="mt-5 grid gap-4 md:grid-cols-3">
      {paletteCombinations(palette.colors).map((combo) => (
        <article key={combo.title} className="border-border/70 bg-card overflow-hidden rounded-2xl border">
          <div className="flex h-20" aria-hidden>
            {combo.colors.map((c) => (
              <span key={c.hex} className="flex-1" style={{ backgroundColor: c.hex }} />
            ))}
          </div>
          <div className="p-4">
            <h3 className="font-display font-semibold">{combo.title}</h3>
            <p className="mt-1 text-xs font-medium">{combo.colors.map((c) => c.name).join(" + ")}</p>
            <p className="text-muted-foreground mt-2 text-sm leading-relaxed">{combo.text}</p>
          </div>
        </article>
      ))}
    </div>
  );
}

export function LinkChips({ links, label }: { links: { href: string; label: string }[]; label: string }) {
  return (
    <nav aria-label={label} className="mt-4 flex flex-wrap gap-2">
      {links.map((l) => (
        <Link
          key={l.href}
          prefetch={false}
          href={l.href}
          className="border-border/70 bg-card hover:border-primary/40 inline-flex min-h-11 items-center rounded-full border px-4 text-sm font-medium transition-colors"
        >
          {l.label}
        </Link>
      ))}
    </nav>
  );
}
