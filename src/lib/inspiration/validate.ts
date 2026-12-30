import type { InspirationPalette } from "@/lib/inspiration/types";

/**
 * Checks palette data before it ships. Returns readable problems; an empty
 * list means the data is ready. `assetExists` is injected so this file stays
 * free of filesystem access.
 */
export function validatePalettes(
  palettes: InspirationPalette[],
  categories: string[],
  scenes: string[],
  assetExists: (path: string) => boolean
) {
  const problems: string[] = [];
  const slugs = new Set<string>();
  const fingerprints = new Map<string, string>();
  const published = new Set(palettes.filter((p) => p.status === "published").map((p) => p.slug));

  for (const p of palettes) {
    const fail = (message: string) => problems.push(`${p.slug}: ${message}`);

    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(p.slug)) fail("slug must be lowercase words joined by hyphens");
    if (slugs.has(p.slug)) fail("duplicate slug");
    slugs.add(p.slug);
    if (categories.includes(p.slug)) fail("slug is already a category URL");
    if (!scenes.includes(p.scene)) fail(`unknown scene "${p.scene}"`);
    if (!p.categories.length) fail("needs at least one category");
    for (const c of p.categories) if (!categories.includes(c)) fail(`unknown category "${c}"`);
    for (const c of p.colors)
      if (c.hex !== null && !/^#[0-9A-F]{6}$/.test(c.hex)) fail(`"${c.hex}" is not an uppercase #RRGGBB code`);
    for (const image of [p.image, p.pinterestImage]) if (image && !assetExists(image)) fail(`missing file ${image}`);
    if (p.image && !p.imageAlt) fail("image needs imageAlt");
    if (p.image && !p.imageCredit) fail("image needs imageCredit");

    if (p.status !== "published") continue;

    if (!p.verified) fail("published palettes must be verified");
    if (p.colors.length < 5 || p.colors.length > 8) fail("needs 5 to 8 colors");
    if (p.colors.some((c) => !c.hex)) fail("every color needs a HEX code");
    if (p.colors.some((c) => !c.name || !c.recommendedUse)) fail("every color needs a name and recommended use");
    if (new Set(p.colors.map((c) => c.hex)).size !== p.colors.length) fail("repeats a color");
    if (p.colors.reduce((sum, c) => sum + c.share, 0) !== 100) fail("color shares must add up to 100");
    if (!p.publishedAt) fail("needs publishedAt");
    if (p.origin === "pinterest" && (!p.image || !p.pinterestPinUrl)) fail("Pin palettes need their artwork and Pin URL");
    for (const key of ["description", "introduction", "whyItWorks", "balance", "alternative"] as const)
      if (!p[key]) fail(`missing ${key}`);
    if (p.usageIdeas.length < 2 || !p.mistakes.length || !p.mood.length || !p.tags.length)
      fail("needs usage ideas, mistakes, moods and tags");
    for (const slug of p.relatedPalettes) {
      if (slug === p.slug) fail("lists itself as related");
      if (!published.has(slug)) fail(`related palette "${slug}" is not published`);
    }
    const fingerprint = p.colors.map((c) => c.hex).sort().join();
    const twin = fingerprints.get(fingerprint);
    if (twin) fail(`same colors as ${twin}`);
    fingerprints.set(fingerprint, p.slug);
  }
  return problems;
}
