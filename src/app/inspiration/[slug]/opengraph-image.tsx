import { ImageResponse } from "next/og";
import { notFound } from "next/navigation";
import { getPublishedPalette } from "@/lib/inspiration";
import { shareImage } from "@/lib/inspiration/share-image";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const alt = "Color palette with HEX codes";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function InspirationOg({ params }: { params: Promise<{ slug: string }> }) {
  const palette = getPublishedPalette((await params).slug);
  if (!palette) notFound();
  return new ImageResponse(shareImage(palette, size.width, size.height), size);
}
