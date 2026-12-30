import { PalettePreviews } from "@/components/inspiration/palette-previews";
import { ColorDetails, Combinations, LinkChips, card, h2 } from "@/components/inspiration/palette-sections";
import { PaletteStudio } from "@/components/inspiration/palette-studio";
import { TrackedLink } from "@/components/inspiration/tracked-link";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { CodeExportPanel } from "@/components/library/code-export-panel";
import { PaletteContrastTable } from "@/components/library/palette-contrast-table";
import { JsonLd } from "@/components/seo/json-ld";
import {
  getInspirationCategory,
  getRelatedInspiration,
  paletteArtwork,
  paletteImageAlt,
  palettePath,
  palettePinImage,
  paletteSeo,
} from "@/lib/inspiration";
import type { PublishedPalette } from "@/lib/inspiration/types";
import { breadcrumbJsonLd } from "@/lib/seo";
import { absoluteUrl } from "@/lib/utils";

export function PaletteView({ palette }: { palette: PublishedPalette }) {
  const art = paletteArtwork(palette);
  const alt = paletteImageAlt(palette);
  const main = getInspirationCategory(palette.categories[0]);
  const related = getRelatedInspiration(palette);
  const url = absoluteUrl(palettePath(palette.slug));
  const crumbs = [
    { name: "Home", href: "/" },
    { name: "Color Inspiration", href: "/inspiration" },
    ...(main ? [{ name: main.label, href: palettePath(main.slug) }] : []),
    { name: palette.title, href: palettePath(palette.slug) },
  ];
  const colors = palette.colors.map(({ name, hex }) => ({ name, hex }));

  return (
    <div className="mx-auto max-w-7xl px-3 py-6 sm:px-4 sm:py-8 lg:px-6">
      <JsonLd
        data={[
          breadcrumbJsonLd(crumbs),
          {
            "@context": "https://schema.org",
            "@type": "WebPage",
            name: `${palette.title} Color Palette`,
            description: paletteSeo(palette).description,
            url,
            datePublished: palette.publishedAt,
            dateModified: palette.updatedAt ?? palette.publishedAt,
            publisher: { "@id": `${absoluteUrl()}/#organization` },
            primaryImageOfPage: {
              "@type": "ImageObject",
              contentUrl: absoluteUrl(art.src),
              caption: alt,
              width: art.width,
              height: art.height,
            },
          },
        ]}
      />
      <Breadcrumbs items={crumbs} />
      <header className="mt-4 max-w-3xl">
        <h1 className="font-display text-3xl font-extrabold tracking-tight sm:text-5xl">{palette.title} Color Palette</h1>
        <p className="text-muted-foreground mt-2 text-base leading-relaxed">{palette.description}</p>
      </header>

      <div className="mt-6 grid items-start gap-6 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-10">
        <figure>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={art.src}
            alt={alt}
            width={art.width}
            height={art.height}
            fetchPriority="high"
            className={`artwork w-full rounded-3xl object-cover shadow-[var(--shadow-md)] ${art.illustration ? "aspect-[5/4] md:aspect-[4/5]" : "aspect-[2/3]"}`}
          />
          <figcaption className="text-muted-foreground mt-2 text-xs">
            {art.illustration ? "Original ColorBase illustration using only the colors in this palette." : palette.imageCredit}
          </figcaption>
        </figure>
        <PaletteStudio
          palette={{
            slug: palette.slug,
            title: palette.title,
            description: palette.description,
            category: palette.categories[0],
            scene: palette.scene,
            pinImage: palettePinImage(palette),
            colors,
          }}
        />
      </div>

      <section className="mt-14">
        <h2 className={h2}>What makes it work</h2>
        <div className="text-muted-foreground mt-3 max-w-3xl space-y-3 leading-relaxed">
          <p>{palette.introduction}</p>
          <p>{palette.whyItWorks}</p>
          <p>
            <strong className="text-foreground font-medium">How much of each: </strong>
            {palette.balance}
          </p>
          <p>
            <strong className="text-foreground font-medium">Mood: </strong>
            {palette.mood.join(", ")}.
          </p>
        </div>
        <div className="mt-5 flex h-12 max-w-3xl overflow-hidden rounded-xl" role="img" aria-label={`Suggested proportions: ${palette.colors.map((c) => `${c.name} ${c.share}%`).join(", ")}`}>
          {palette.colors.map((c) => (
            <span key={c.hex} style={{ backgroundColor: c.hex, width: `${c.share}%` }} />
          ))}
        </div>
      </section>

      <section className="mt-14">
        <h2 className={h2}>The {palette.colors.length} colors in detail</h2>
        <p className="text-muted-foreground mt-1.5 max-w-3xl text-sm">The percentage is a suggested share of your design, not a measurement.</p>
        <ColorDetails palette={palette} />
      </section>

      <section className="mt-14">
        <h2 className={h2}>Smaller combinations to try</h2>
        <Combinations palette={palette} />
      </section>

      <section className="mt-14">
        <h2 className={h2}>See it in use</h2>
        <p className="text-muted-foreground mt-1.5 mb-5 max-w-3xl text-sm">Switch between examples and change which color goes where.</p>
        <PalettePreviews title={palette.title} colors={colors} categories={palette.categories} />
      </section>

      <section className="mt-14">
        <h2 className={h2}>Ideas for using {palette.title}</h2>
        <div className="mt-5 grid gap-4 md:grid-cols-3">
          {palette.usageIdeas.map((idea) => (
            <article key={idea.title} className={card}>
              <h3 className="font-display font-semibold">{idea.title}</h3>
              <p className="text-muted-foreground mt-2 text-sm leading-relaxed">{idea.description}</p>
            </article>
          ))}
        </div>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <div className={card}>
            <h3 className="font-display font-semibold">Common mistakes</h3>
            <ul className="text-muted-foreground mt-2 list-disc space-y-2 pl-5 text-sm leading-relaxed">
              {palette.mistakes.map((m) => (
                <li key={m}>{m}</li>
              ))}
            </ul>
          </div>
          <div className={card}>
            <h3 className="font-display font-semibold">An alternative version</h3>
            <p className="text-muted-foreground mt-2 text-sm leading-relaxed">{palette.alternative}</p>
          </div>
        </div>
      </section>

      <PaletteContrastTable colors={colors.map((c) => c.hex)} />

      <section className="mt-14">
        <h2 className={`${h2} mb-5`}>Export for CSS and design tokens</h2>
        <CodeExportPanel colors={colors.map((c) => c.hex)} name={palette.slug} />
      </section>

      <section className="mt-14">
        <h2 className={`${h2} mb-5`}>Related palettes</h2>
        <div className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-4">
          {related.map((r) => (
            <TrackedLink
              key={r.slug}
              prefetch={false}
              href={palettePath(r.slug)}
              event="related_palette_click"
              params={{ palette_slug: r.slug, palette_category: r.categories[0] }}
              className="card-lift border-border/70 bg-card overflow-hidden rounded-2xl border"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={paletteArtwork(r).src} alt={paletteImageAlt(r)} width={720} height={900} loading="lazy" decoding="async" className="artwork aspect-[4/5] w-full object-cover" />
              <span className="flex h-7" aria-hidden>
                {r.colors.map((c) => (
                  <span key={c.hex} className="flex-1" style={{ backgroundColor: c.hex }} />
                ))}
              </span>
              <span className="font-display block p-3 text-sm font-semibold">{r.title}</span>
            </TrackedLink>
          ))}
        </div>
      </section>

      <section className="mt-12">
        <h2 className={h2}>More to explore</h2>
        <LinkChips
          label="More to explore"
          links={[
            ...palette.categories.flatMap((slug) => {
              const c = getInspirationCategory(slug);
              return c ? [{ href: palettePath(slug), label: `${c.label} palettes` }] : [];
            }),
            ...(main?.tools ?? []),
          ]}
        />
      </section>
    </div>
  );
}
