import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LinkChips, card, h2 } from "@/components/inspiration/palette-sections";
import { PaletteGrid } from "@/components/inspiration/palette-tile";
import { ShadeChart } from "@/components/inspiration/shade-chart";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { JsonLd } from "@/components/seo/json-ld";
import { getPublishedPalettes, paletteGroups, toFinderItem } from "@/lib/inspiration";
import { breadcrumbJsonLd, createPageMetadata, fitDescription } from "@/lib/seo";
import { SHADE_PAGES, getShadePage, getShades } from "@/lib/shades";
import { maybeStaticParams } from "@/lib/static-params";
import { absoluteUrl } from "@/lib/utils";

type Props = { params: Promise<{ color: string }> };

export const revalidate = 86400;
export const dynamicParams = true;

/** Purple lives at /colors/shades-of-purple; next.config.js redirects /shades/purple there. */
const find = (slug: string) => {
  const page = getShadePage(slug);
  return page && page.path === `/shades/${slug}` ? page : undefined;
};

export function generateStaticParams() {
  return maybeStaticParams(SHADE_PAGES.filter((p) => find(p.slug)).map((p) => ({ color: p.slug })));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const page = find((await params).color);
  if (!page) notFound();
  const shades = getShades(page);
  const name = page.label.toLowerCase();
  return createPageMetadata({
    title: `${shades.length} Shades of ${page.label}: Names & HEX Codes`,
    description: fitDescription(
      `See ${shades.length} shades of ${name} with names, HEX and RGB codes, including ${shades[0].name} and ${shades[1].name}.`,
      "Sort from light to dark and download the chart.",
      "Download the chart."
    ),
    path: page.path,
  });
}

export default async function ShadesPage({ params }: Props) {
  const page = find((await params).color);
  if (!page) notFound();
  const shades = getShades(page);
  const palettes = getPublishedPalettes().filter((p) => paletteGroups(p).includes(page.group)).slice(0, 4);
  const crumbs = [
    { name: "Home", href: "/" },
    { name: "Shades", href: "/shades" },
    { name: `Shades of ${page.label}`, href: page.path },
  ];
  return (
    <div className="mx-auto max-w-7xl px-3 py-6 sm:px-4 sm:py-8 lg:px-6">
      <JsonLd
        data={[
          breadcrumbJsonLd(crumbs),
          {
            "@context": "https://schema.org",
            "@type": "CollectionPage",
            name: `Shades of ${page.label}`,
            url: absoluteUrl(page.path),
            mainEntity: {
              "@type": "ItemList",
              numberOfItems: shades.length,
              itemListElement: shades.map((s, i) => ({ "@type": "ListItem", position: i + 1, name: `${s.name} ${s.hex}`, url: absoluteUrl(s.href) })),
            },
          },
        ]}
      />
      <Breadcrumbs items={crumbs} />
      <header className="mt-4 max-w-3xl">
        <h1 className="font-display text-3xl font-extrabold tracking-tight sm:text-5xl">Shades of {page.label}</h1>
        <p className="text-muted-foreground mt-3 text-base leading-relaxed">{page.introduction}</p>
      </header>
      <section className="mt-8" aria-label={`Chart of ${page.label.toLowerCase()} shades`}>
        <ShadeChart label={page.label} slug={page.slug} shades={shades} />
      </section>
      <section className="mt-14">
        <h2 className={h2}>Warm and cool {page.label.toLowerCase()}</h2>
        <p className="text-muted-foreground mt-3 max-w-3xl leading-relaxed">{page.undertones}</p>
      </section>
      <section className="mt-12">
        <h2 className={h2}>Where to use {page.label.toLowerCase()}</h2>
        <div className="mt-5 grid gap-4 md:grid-cols-3">
          {page.examples.map((e) => (
            <article key={e.title} className={card}>
              <h3 className="font-display font-semibold">{e.title}</h3>
              <p className="text-muted-foreground mt-2 text-sm leading-relaxed">{e.text}</p>
            </article>
          ))}
        </div>
      </section>
      {palettes.length > 0 && (
        <section className="mt-12">
          <h2 className={`${h2} mb-5`}>Palettes with {page.group === "neutral" ? "white and grey" : page.label.toLowerCase()}</h2>
          <PaletteGrid items={palettes.map(toFinderItem)} />
        </section>
      )}
      <section className="mt-12">
        <h2 className={h2}>More shades and tools</h2>
        <LinkChips
          label="More shades and tools"
          links={[
            page.library,
            { href: "/shades", label: "All shade charts" },
            { href: "/tools/shades-tints-tones", label: "Make tints and shades of any color" },
            { href: "/colors-that-go-with", label: "Colors that go together" },
          ]}
        />
      </section>
    </div>
  );
}
