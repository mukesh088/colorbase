import type { Metadata } from "next";
import Link from "next/link";
import { LinkChips, h2 } from "@/components/inspiration/palette-sections";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { JsonLd } from "@/components/seo/json-ld";
import { getLuminance, hexToRgb } from "@/lib/colors/convert";
import { breadcrumbJsonLd, createPageMetadata } from "@/lib/seo";
import { SHADE_PAGES, getShades } from "@/lib/shades";

export const metadata: Metadata = createPageMetadata({
  title: "Color Shades: Charts with Names & HEX Codes",
  description:
    "Compare shades of green, blue, pink, beige, teal and ten more colors. Each chart has names, HEX and RGB codes, sorting and a free printable download.",
  path: "/shades",
});

const crumbs = [
  { name: "Home", href: "/" },
  { name: "Shades", href: "/shades" },
];

export default function ShadesHub() {
  return (
    <div className="mx-auto max-w-7xl px-3 py-6 sm:px-4 sm:py-8 lg:px-6">
      <JsonLd data={breadcrumbJsonLd(crumbs)} />
      <Breadcrumbs items={crumbs} />
      <header className="mt-4 max-w-3xl">
        <h1 className="font-display text-3xl font-extrabold tracking-tight sm:text-5xl">Color Shade Charts</h1>
        <p className="text-muted-foreground mt-3 text-base leading-relaxed">
          Choose a color to see its named shades side by side. Show 10, 25 or up to 50 at a time, sort them, and download the chart.
        </p>
      </header>
      <div className="mt-8 grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 lg:grid-cols-5">
        {SHADE_PAGES.map((page) => {
          const shades = getShades(page);
          const strip = shades.slice(0, 10).sort((a, b) => getLuminance(hexToRgb(b.hex)) - getLuminance(hexToRgb(a.hex)));
          return (
            <Link key={page.slug} prefetch={false} href={page.path} className="card-lift border-border/70 bg-card overflow-hidden rounded-2xl border">
              <span className="grid grid-cols-5" aria-hidden>
                {strip.map((s) => (
                  <span key={s.hex} className="aspect-square" style={{ backgroundColor: s.hex }} />
                ))}
              </span>
              <span className="block p-3 sm:p-4">
                <strong className="font-display block text-sm font-semibold sm:text-base">Shades of {page.label}</strong>
                <span className="text-muted-foreground text-xs">{shades.length} named shades</span>
              </span>
            </Link>
          );
        })}
      </div>
      <section className="mt-12">
        <h2 className={h2}>Related color tools</h2>
        <LinkChips
          label="Related color tools"
          links={[
            { href: "/inspiration", label: "Color inspiration" },
            { href: "/tools/shades-tints-tones", label: "Make tints and shades of any color" },
            { href: "/color-names", label: "Color names" },
            { href: "/colors", label: "Color library" },
          ]}
        />
      </section>
    </div>
  );
}
