import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CategoryView } from "@/components/inspiration/category-view";
import { DraftView } from "@/components/inspiration/draft-view";
import { PaletteView } from "@/components/inspiration/palette-view";
import {
  MIN_CATEGORY_PALETTES,
  getCategoryPalettes,
  getInspirationCategory,
  getInspirationPalette,
  getPublishedPalette,
  getPublishedPalettes,
  getLiveCategories,
  palettePath,
  paletteSeo,
} from "@/lib/inspiration";
import { createPageMetadata } from "@/lib/seo";
import { maybeStaticParams } from "@/lib/static-params";

type Props = { params: Promise<{ slug: string }> };

export const revalidate = 86400;
export const dynamicParams = true;

export function generateStaticParams() {
  return maybeStaticParams([...getLiveCategories(), ...getPublishedPalettes()].map(({ slug }) => ({ slug })));
}

/** One route serves categories and palettes; validation keeps their slugs from colliding. */
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const category = getInspirationCategory(slug);
  if (category) {
    return createPageMetadata({
      title: category.title,
      description: category.description,
      path: palettePath(slug),
      noIndex: getCategoryPalettes(slug).length < MIN_CATEGORY_PALETTES,
    });
  }
  const palette = getInspirationPalette(slug);
  if (!palette) notFound();
  const live = getPublishedPalette(slug);
  return createPageMetadata({
    ...paletteSeo(palette),
    path: palettePath(slug),
    noIndex: !live,
    ogImage: live ? `${palettePath(slug)}/opengraph-image` : undefined,
  });
}

export default async function InspirationSlugPage({ params }: Props) {
  const { slug } = await params;
  const category = getInspirationCategory(slug);
  if (category) return <CategoryView category={category} />;
  const live = getPublishedPalette(slug);
  if (live) return <PaletteView palette={live} />;
  const draft = getInspirationPalette(slug);
  if (!draft) notFound();
  return <DraftView palette={draft} />;
}
