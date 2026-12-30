import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";
import { PaletteFinder } from "@/components/inspiration/palette-finder";
import { LinkChips, h2 } from "@/components/inspiration/palette-sections";
import { PaletteGrid } from "@/components/inspiration/palette-tile";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { JsonLd } from "@/components/seo/json-ld";
import { getCategoryPalettes, getLiveCategories, getPublishedPalettes, paletteArtwork, palettePath, toFinderItem } from "@/lib/inspiration";
import { CATEGORY_GROUPS } from "@/lib/inspiration/categories";
import type { PublishedPalette } from "@/lib/inspiration/types";
import { breadcrumbJsonLd, createPageMetadata } from "@/lib/seo";
import { absoluteUrl } from "@/lib/utils";

const DESCRIPTION =
  "Find color palettes by mood, room, season or occasion. Copy named HEX codes, preview them in a room, brand or wedding, and download artwork for free.";

export const metadata: Metadata = createPageMetadata({
  title: "Color Inspiration – Palettes with HEX Codes",
  description: DESCRIPTION,
  path: "/inspiration",
});

const SEASONS = [
  { id: "spring", title: "Spring", text: "Blossom, new leaves and soft light" },
  { id: "summer", title: "Summer", text: "Sea blues, peach skies and sand" },
  { id: "autumn", title: "Autumn", text: "Clay, spice, wine and wood" },
  { id: "winter", title: "Winter", text: "Snow, pine, velvet and candlelight" },
];

const crumbs = [
  { name: "Home", href: "/" },
  { name: "Color Inspiration", href: "/inspiration" },
];

function Section({ title, text, href, linkLabel, children }: { title: string; text: string; href?: string; linkLabel?: string; children: React.ReactNode }) {
  return (
    <section className="mt-14">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className={h2}>{title}</h2>
          <p className="text-muted-foreground mt-1.5 max-w-2xl text-sm leading-relaxed">{text}</p>
        </div>
        {href && (
          <Link prefetch={false} href={href} className="text-primary inline-flex min-h-11 items-center gap-1 text-sm font-medium hover:underline">
            {linkLabel} <ArrowRight className="h-4 w-4" aria-hidden />
          </Link>
        )}
      </div>
      {children}
    </section>
  );
}

/** Two cover pictures per category, avoiding a palette already used by another card. */
function categoryCovers() {
  const used = new Set<string>();
  const live = getLiveCategories().map((c) => ({ slug: c.slug, palettes: getCategoryPalettes(c.slug) }));
  const covers = new Map<string, ReturnType<typeof getCategoryPalettes>>();
  // Smallest categories choose first because they have the fewest alternatives.
  for (const c of live.sort((a, b) => a.palettes.length - b.palettes.length)) {
    const fresh = c.palettes.filter((p) => !used.has(p.slug));
    const picks = [...fresh, ...c.palettes.filter((p) => used.has(p.slug))].slice(0, 2);
    picks.forEach((p) => used.add(p.slug));
    covers.set(c.slug, picks);
  }
  return covers;
}

function CategoryCards({ slugs }: { slugs: string[] }) {
  const live = getLiveCategories().filter((c) => slugs.includes(c.slug));
  const covers = categoryCovers();
  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
      {live.map((c) => {
        const palettes = getCategoryPalettes(c.slug);
        return (
          <Link
            key={c.slug}
            prefetch={false}
            href={`/inspiration/${c.slug}`}
            className="card-lift border-border/70 bg-card overflow-hidden rounded-2xl border"
          >
            <span className="grid grid-cols-2" aria-hidden>
              {(covers.get(c.slug) ?? []).map((p) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img key={p.slug} src={paletteArtwork(p).src} alt="" width={300} height={300} loading="lazy" decoding="async" className="aspect-square w-full object-cover" />
              ))}
            </span>
            <span className="block p-3 sm:p-4">
              <strong className="font-display block text-sm font-semibold sm:text-base">{c.label}</strong>
              <span className="text-muted-foreground text-xs">{palettes.length} palettes</span>
            </span>
          </Link>
        );
      })}
    </div>
  );
}

export default function InspirationPage() {
  const palettes = getPublishedPalettes();
  const items = palettes.map(toFinderItem);
  const pick = (list: PublishedPalette[]) => list.map(toFinderItem);
  const fromPins = palettes.filter((p) => p.origin === "pinterest");
  const editors = palettes.filter((p) => p.editorsPick && p.origin === "original");
  const shown = new Set([...fromPins, ...editors]);
  const recent = palettes
    .filter((p) => !shown.has(p))
    .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt))
    .slice(0, 8);
  const categories = getLiveCategories();

  return (
    <div className="mx-auto max-w-7xl px-3 py-6 sm:px-4 sm:py-8 lg:px-6">
      <JsonLd
        data={[
          breadcrumbJsonLd(crumbs),
          {
            "@context": "https://schema.org",
            "@type": "CollectionPage",
            name: "Color Inspiration",
            description: DESCRIPTION,
            url: absoluteUrl("/inspiration"),
            mainEntity: {
              "@type": "ItemList",
              numberOfItems: palettes.length,
              itemListElement: palettes.map((p, i) => ({ "@type": "ListItem", position: i + 1, name: p.title, url: absoluteUrl(palettePath(p.slug)) })),
            },
          },
        ]}
      />
      <Breadcrumbs items={crumbs} />
      <header className="mt-4 max-w-3xl">
        <p className="text-primary inline-flex items-center gap-2 text-sm font-semibold">
          <Sparkles className="h-4 w-4" aria-hidden /> {palettes.length} curated palettes
        </p>
        <h1 className="font-display mt-2 text-3xl font-extrabold tracking-tight sm:text-5xl">Color Inspiration</h1>
        <p className="text-muted-foreground mt-3 text-base leading-relaxed sm:text-lg">
          Start with a mood, a room or a day worth celebrating. Every palette has named HEX codes, a job for each color and artwork you can download.
        </p>
      </header>

      <PaletteFinder items={items} suggestions={["cozy", "romantic", "winter", "sage", "wedding blue"]}>
        <Section title="From our Pinterest boards" text="The same artwork, color names and HEX codes as our published Pins.">
          <PaletteGrid items={pick(fromPins)} eager={2} />
        </Section>
        {CATEGORY_GROUPS.map((group) => (
          <Section
            key={group.id}
            title={group.title}
            text={group.id === "room" ? "Schemes with a place for walls, fabric, furniture and accents." : "Clear moods for feeds, brands, outfits and homes."}
            href={group.id === "room" ? "/interior-colors" : undefined}
            linkLabel="Palettes sampled from real rooms"
          >
            <CategoryCards slugs={categories.filter((c) => c.group === group.id).map((c) => c.slug)} />
          </Section>
        ))}
        <Section title="Editor's selections" text="Our own favorites for balance, range and everyday usefulness.">
          <PaletteGrid items={pick(editors)} />
        </Section>
        <Section title="Browse by occasion" text="Palettes for weddings, planned around dresses, flowers, tables and stationery." href="/inspiration/wedding" linkLabel="All wedding palettes">
          <PaletteGrid items={pick(getCategoryPalettes("wedding").slice(-4))} />
        </Section>
        <Section title="Seasonal collections" text="Colors that match the light and landscape at each time of year." href="/inspiration/seasonal" linkLabel="All seasonal palettes">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {SEASONS.map((season) => (
              <div key={season.id} className="border-border/70 bg-card rounded-2xl border p-4">
                <h3 className="font-display font-semibold">{season.title}</h3>
                <p className="text-muted-foreground text-xs">{season.text}</p>
                <ul className="mt-3 space-y-1">
                  {palettes
                    .filter((p) => p.season?.includes(season.id))
                    .sort((a, b) => (a.season?.length ?? 0) - (b.season?.length ?? 0))
                    .slice(0, 4)
                    .map((p) => (
                      <li key={p.slug}>
                        <Link prefetch={false} href={palettePath(p.slug)} className="hover:bg-muted -mx-2 flex min-h-11 items-center gap-3 rounded-lg px-2 text-sm">
                          <span className="flex h-6 w-16 shrink-0 overflow-hidden rounded-md" aria-hidden>
                            {p.colors.map((c) => (
                              <span key={c.hex} className="flex-1" style={{ backgroundColor: c.hex }} />
                            ))}
                          </span>
                          {p.title}
                        </Link>
                      </li>
                    ))}
                </ul>
              </div>
            ))}
          </div>
        </Section>
        <Section title="Recently added" text="New to the collection.">
          <PaletteGrid items={pick(recent)} />
        </Section>
      </PaletteFinder>

      <section className="mt-14">
        <h2 className={h2}>Keep exploring</h2>
        <p className="text-muted-foreground mt-1.5 text-sm">Build your own palette, or look up a single color.</p>
        <LinkChips
          label="Related color tools"
          links={[
            { href: "/palette-generator", label: "Palette generator" },
            { href: "/image-palette-extractor", label: "Get colors from a photo" },
            { href: "/shades", label: "Shades of every color" },
            { href: "/colors-that-go-with", label: "Colors that go together" },
            { href: "/contrast-checker", label: "Contrast checker" },
            { href: "/palette-library", label: "UI palette library" },
            { href: "/house-color-combinations", label: "House color combinations" },
          ]}
        />
      </section>
    </div>
  );
}
