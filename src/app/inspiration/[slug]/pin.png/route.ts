import { ImageResponse } from "next/og";
import { getPublishedPalette } from "@/lib/inspiration";
import { shareImage } from "@/lib/inspiration/share-image";

export const runtime = "nodejs";

/** 1000×1500 Pinterest image for palettes without uploaded Pin artwork. */
export async function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const palette = getPublishedPalette((await params).slug);
  if (!palette) return new Response("Not found", { status: 404 });
  return new ImageResponse(shareImage(palette, 1000, 1500), {
    width: 1000,
    height: 1500,
    headers: { "Cache-Control": "public, max-age=604800, stale-while-revalidate=2592000" },
  });
}
