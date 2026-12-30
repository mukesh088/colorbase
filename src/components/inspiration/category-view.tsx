import { PaletteFinder } from "@/components/inspiration/palette-finder";
import { LinkChips, card, h2 } from "@/components/inspiration/palette-sections";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { JsonLd } from "@/components/seo/json-ld";
import { getCategoryPalettes, getLiveCategories, palettePath, toFinderItem } from "@/lib/inspiration";
import type { InspirationCategory } from "@/lib/inspiration/categories";
import { breadcrumbJsonLd } from "@/lib/seo";
import { absoluteUrl } from "@/lib/utils";

export function CategoryView({ category }: { category: InspirationCategory }) {
  const palettes = getCategoryPalettes(category.slug);
  const related = getLiveCategories().filter((c) => category.related.includes(c.slug));
  const crumbs = [
    { name: "Home", href: "/" },
    { name: "Color Inspiration", href: "/inspiration" },
    { name: category.label, href: palettePath(category.slug) },
  ];
  return (
    <div className="mx-auto max-w-7xl px-3 py-6 sm:px-4 sm:py-8 lg:px-6">
      <JsonLd
        data={[
          breadcrumbJsonLd(crumbs),
          {
            "@context": "https://schema.org",
            "@type": "CollectionPage",
            name: category.h1,
            description: category.description,
            url: absoluteUrl(palettePath(category.slug)),
            isPartOf: { "@type": "CollectionPage", url: absoluteUrl("/inspiration"), name: "Color Inspiration" },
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
        <h1 className="font-display text-3xl font-extrabold tracking-tight sm:text-5xl">{category.h1}</h1>
        <p className="text-muted-foreground mt-3 text-base leading-relaxed sm:text-lg">{category.introduction}</p>
      </header>
      <PaletteFinder items={palettes.map(toFinderItem)} showSearch={false} />
      <section className="mt-14">
        <h2 className={h2}>How to choose</h2>
        <div className="mt-5 grid gap-4 md:grid-cols-3">
          {category.advice.map((a) => (
            <article key={a.title} className={card}>
              <h3 className="font-display font-semibold">{a.title}</h3>
              <p className="text-muted-foreground mt-2 text-sm leading-relaxed">{a.text}</p>
            </article>
          ))}
        </div>
      </section>
      <section className="mt-12">
        <h2 className={h2}>Practical examples</h2>
        <div className="mt-5 grid gap-4 md:grid-cols-2">
          {category.examples.map((e) => (
            <article key={e.title} className={card}>
              <h3 className="font-display font-semibold">{e.title}</h3>
              <p className="text-muted-foreground mt-2 text-sm leading-relaxed">{e.text}</p>
            </article>
          ))}
        </div>
      </section>
      <section className="mt-12 grid gap-8 md:grid-cols-2">
        <div>
          <h2 className={h2}>Related collections</h2>
          <LinkChips label="Related collections" links={related.map((c) => ({ href: palettePath(c.slug), label: `${c.label} palettes` }))} />
        </div>
        <div>
          <h2 className={h2}>Helpful tools</h2>
          <LinkChips label="Helpful tools" links={category.tools} />
        </div>
      </section>
    </div>
  );
}
