import Link from "next/link";
import { LinkChips, card, h2 } from "@/components/inspiration/palette-sections";
import { PaletteGrid } from "@/components/inspiration/palette-tile";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { getRelatedInspiration, palettePath, toFinderItem } from "@/lib/inspiration";
import type { InspirationPalette } from "@/lib/inspiration/types";

/** Noindex page for a Pin palette whose HEX codes are not verified yet. Shows no codes on purpose. */
export function DraftView({ palette }: { palette: InspirationPalette }) {
  return (
    <div className="mx-auto max-w-7xl px-3 py-6 sm:px-4 sm:py-8 lg:px-6">
      <Breadcrumbs
        items={[
          { name: "Home", href: "/" },
          { name: "Color Inspiration", href: "/inspiration" },
          { name: palette.title, href: palettePath(palette.slug) },
        ]}
      />
      <h1 className="font-display mt-4 text-3xl font-extrabold tracking-tight sm:text-5xl">{palette.title} Color Palette</h1>
      <div className={`${card} mt-6 max-w-3xl`}>
        <p className="font-medium">We are checking these HEX codes against the original artwork.</p>
        <p className="text-muted-foreground mt-2 text-sm leading-relaxed">
          The palette has {palette.colors.length} colors: {palette.colors.map((c) => c.name).join(", ")}. We will publish the codes once they match the Pin exactly. If you have the Pin saved, you can read its colors now with the{" "}
          <Link href="/image-color-picker" className="text-primary underline underline-offset-4">
            image color picker
          </Link>
          .
        </p>
      </div>
      <section className="mt-12">
        <h2 className={`${h2} mb-5`}>Similar palettes ready to use</h2>
        <PaletteGrid items={getRelatedInspiration(palette).map(toFinderItem)} />
        <LinkChips label="More inspiration" links={[{ href: "/inspiration", label: "All color inspiration" }]} />
      </section>
    </div>
  );
}
