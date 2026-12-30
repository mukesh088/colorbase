import data from "@/lib/data/inspiration-palettes.json";
import { fitDescription, fitTitle } from "@/lib/seo";
import { colorGroup, type ColorGroup, type FinderItem } from "@/lib/inspiration/browse";
import { INSPIRATION_CATEGORIES } from "@/lib/inspiration/categories";
import type { InspirationPalette, PublishedPalette } from "@/lib/inspiration/types";

export type { ColorGroup, FinderItem };
export const INSPIRATION_PALETTES = data as InspirationPalette[];

/** A category needs this many published palettes before it is linked and indexed. */
export const MIN_CATEGORY_PALETTES = 4;

// validate.ts guarantees that every published palette has HEX codes and a date.
const published = INSPIRATION_PALETTES.filter((p) => p.status === "published" && p.verified) as PublishedPalette[];

export function getPublishedPalettes(): PublishedPalette[] {
  return published;
}

export function getInspirationPalette(slug: string) {
  return INSPIRATION_PALETTES.find((p) => p.slug === slug);
}

export function getPublishedPalette(slug: string) {
  return published.find((p) => p.slug === slug);
}

export function getCategoryPalettes(category: string) {
  return published.filter((p) => p.categories.includes(category));
}

export function getInspirationCategory(slug: string) {
  return INSPIRATION_CATEGORIES.find((c) => c.slug === slug);
}

/** Categories with enough palettes to publish. */
export function getLiveCategories() {
  return INSPIRATION_CATEGORIES.filter((c) => getCategoryPalettes(c.slug).length >= MIN_CATEGORY_PALETTES);
}

export function getRelatedInspiration(palette: Pick<InspirationPalette, "slug" | "categories" | "relatedPalettes">, count = 4) {
  const picked = palette.relatedPalettes.flatMap((slug) => getPublishedPalette(slug) ?? []);
  const rest = published
    .filter((p) => p.slug !== palette.slug && !picked.includes(p))
    .map((p) => ({ p, shared: p.categories.filter((c) => palette.categories.includes(c)).length }))
    .sort((a, b) => b.shared - a.shared)
    .map(({ p }) => p);
  return [...picked, ...rest].slice(0, count);
}

/** Groups that make up a visible part of the palette (10% or more). */
export function paletteGroups(palette: PublishedPalette): ColorGroup[] {
  return [...new Set(palette.colors.filter((c) => c.share >= 10).map((c) => colorGroup(c.hex)))];
}

export function palettePath(slug: string) {
  return `/inspiration/${slug}`;
}

export function paletteSeo(p: InspirationPalette) {
  const n = p.colors.length;
  return {
    title: p.seoTitle ?? fitTitle(`${p.title} Color Palette – ${n} HEX Codes`, `${p.title} Color Palette`),
    description:
      p.seoDescription ??
      fitDescription(
        p.description,
        `Copy all ${n} HEX codes and download the palette.`,
        `Copy ${n} HEX codes or download it.`,
        `See previews and tips.`
      ),
  };
}

export function paletteImageAlt(p: InspirationPalette) {
  return (
    p.imageAlt ??
    `Illustration in the ${p.title} palette, drawn with ${p.colors.map((c) => c.name).join(", ")}`
  );
}

/** Portrait artwork shown on cards and at the top of the page. */
export function paletteArtwork(p: InspirationPalette) {
  return p.image
    ? { src: p.image, width: 720, height: 1080, illustration: false }
    : { src: `${palettePath(p.slug)}/art.svg`, width: 1200, height: 1500, illustration: true };
}

/** 1000×1500 image offered to Pinterest. */
export function palettePinImage(p: InspirationPalette) {
  return p.pinterestImage ?? `${palettePath(p.slug)}/pin.png`;
}

export function toFinderItem(p: PublishedPalette): FinderItem {
  const groups = paletteGroups(p);
  return {
    slug: p.slug,
    title: p.title,
    description: p.description,
    colors: p.colors.map(({ name, hex }) => ({ name, hex })),
    groups,
    image: paletteArtwork(p).src,
    imageAlt: paletteImageAlt(p),
    text: [
      p.title,
      ...p.tags,
      ...p.mood,
      ...p.categories,
      ...(p.season ?? []),
      ...(p.room ?? []),
      ...(p.occasion ?? []),
      ...groups,
      ...p.colors.flatMap((c) => [c.name, c.hex]),
    ]
      .join(" ")
      .replace(/-/g, " ")
      .toLowerCase(),
  };
}
