import { getPublishedPalette } from "@/lib/inspiration";
import { sceneSvg } from "@/lib/inspiration/scenes";

/** Palette illustration, drawn on request so no image files are stored. */
export async function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const palette = getPublishedPalette((await params).slug);
  if (!palette) return new Response("Not found", { status: 404 });
  return new Response(sceneSvg(palette.scene, palette.colors.map((c) => c.hex), palette.slug), {
    headers: {
      "Content-Type": "image/svg+xml; charset=utf-8",
      "Cache-Control": "public, max-age=604800, stale-while-revalidate=2592000",
    },
  });
}
