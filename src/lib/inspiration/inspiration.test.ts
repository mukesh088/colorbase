import path from "node:path";
import { describe, expect, it } from "vitest";
import { catalogRouteDecision } from "@/lib/catalog-routes";
import { hexToRgb } from "@/lib/colors/convert";
import { INSPIRATION_PALETTES, getCategoryPalettes, getLiveCategories, getPublishedPalettes, getRelatedInspiration, paletteSeo } from "@/lib/inspiration";
import { ARTWORK_SIZES, ARTWORK_TEMPLATES, artworkSvg } from "@/lib/inspiration/artwork";
import { INSPIRATION_CATEGORIES } from "@/lib/inspiration/categories";
import { SCENE_IDS } from "@/lib/inspiration/scenes";
import { validatePalettes } from "@/lib/inspiration/validate";
import { DESCRIPTION_MAX, DESCRIPTION_MIN, MAX_TITLE_LENGTH, createPageMetadata, documentTitle } from "@/lib/seo";
import { SHADE_PAGES, getShades } from "@/lib/shades";
import { sitemapForId } from "@/lib/sitemaps";

const slugs = INSPIRATION_CATEGORIES.map((c) => c.slug);
// Read-only check that the published artwork is in the repo.
const fs = await import("node:fs");
const exists = (p: string) => fs.existsSync(path.join(process.cwd(), "public", p));
const paths = (id: string) => sitemapForId(id).map((e) => new URL(e.url).pathname);

describe("inspiration data", () => {
  it("is valid and ready to publish", () => {
    expect(validatePalettes(INSPIRATION_PALETTES, slugs, [...SCENE_IDS], exists)).toEqual([]);
  });

  it("reports broken entries", () => {
    const good = INSPIRATION_PALETTES[0];
    const bad = { ...good, categories: ["nope"], relatedPalettes: ["missing"], image: "/assets/none.webp", colors: good.colors.map((c) => ({ ...c, hex: "#12" })) };
    const text = validatePalettes([good, bad], slugs, [...SCENE_IDS], exists).join("\n");
    for (const part of ["duplicate slug", "unknown category", "not published", "missing file", "#RRGGBB"]) expect(text).toContain(part);
  });

  it("keeps Pin colors exactly as printed on the published artwork", () => {
    const codes = Object.fromEntries(getPublishedPalettes().filter((p) => p.origin === "pinterest").map((p) => [p.slug, p.colors.map((c) => c.hex).join(" ")]));
    expect(codes).toEqual({
      "desert-sunset": "#A45C40 #C97C5D #F3B289 #EDE3D6 #9CA77B #6E4B5C",
      "terracotta-courtyard": "#B55E3C #C9816A #E4C8A8 #F3EFE6 #7C8B62 #5A4A43",
      "monsoon-backwaters": "#4F7F2F #A8C95A #2E6B66 #C9D8D0 #5E6B73 #8A6A44",
      "spice-market": "#F07A1A #E3A21A #9BAA5A #B3261E #8B4A2B #3B2418",
      "jaipur-rose": "#D9777A #F2B8A2 #B5523B #F2B33D #FBF1E3 #1F6F78",
      "frosted-pine": "#5D7468 #B9D6E8 #D8DEE4 #FAFBFB #C9C4DC #B4A59A",
    });
  });

  it("has no near-identical palettes", () => {
    const all = getPublishedPalettes();
    const gap = (a: string, b: string) => { const x = hexToRgb(a), y = hexToRgb(b); return Math.hypot(x.r - y.r, x.g - y.g, x.b - y.b); };
    for (const a of all) for (const b of all) {
      if (a.slug >= b.slug) continue;
      const matches = a.colors.filter((c) => b.colors.some((d) => gap(c.hex, d.hex) < 14)).length;
      expect(matches / a.colors.length, `${a.slug} / ${b.slug}`).toBeLessThan(0.7);
    }
  });

  it("has unique titles and descriptions of the right length", () => {
    const pages = [...getPublishedPalettes().map(paletteSeo), ...INSPIRATION_CATEGORIES];
    expect(new Set(pages.map((p) => p.title)).size).toBe(pages.length);
    expect(new Set(pages.map((p) => p.description)).size).toBe(pages.length);
    for (const p of pages) {
      expect(documentTitle(p.title).length, p.title).toBeLessThanOrEqual(MAX_TITLE_LENGTH);
      const d = createPageMetadata({ ...p, path: "/x" }).description ?? "";
      expect(d.length, `${p.title}: ${d}`).toBeGreaterThanOrEqual(DESCRIPTION_MIN - 15);
      expect(d.length).toBeLessThanOrEqual(DESCRIPTION_MAX);
    }
  });
});

describe("inspiration routes", () => {
  it("lists published pages in the sitemap and leaves drafts out", () => {
    const listed = new Set(paths("inspiration"));
    for (const p of INSPIRATION_PALETTES) expect(listed.has(`/inspiration/${p.slug}`), p.slug).toBe(p.status === "published");
    for (const c of getLiveCategories()) expect(listed.has(`/inspiration/${c.slug}`)).toBe(true);
    expect(getLiveCategories().length).toBe(INSPIRATION_CATEGORIES.length);
  });

  it("returns 404 for unknown slugs", () => {
    expect(catalogRouteDecision("/inspiration/nope")).toEqual({ status: 404 });
    expect(catalogRouteDecision("/inspiration/wedding")).toBeNull();
    expect(catalogRouteDecision("/inspiration/sage-green-serenity")).toBeNull();
    expect(catalogRouteDecision("/shades/nope")).toEqual({ status: 404 });
    expect(catalogRouteDecision("/shades/green")).toBeNull();
  });

  it("only links to related pages that exist", () => {
    for (const c of INSPIRATION_CATEGORIES) {
      expect(getCategoryPalettes(c.slug).length).toBeGreaterThanOrEqual(4);
      for (const r of c.related) expect(slugs).toContain(r);
    }
    for (const p of getPublishedPalettes()) expect(new Set(getRelatedInspiration(p).map((r) => r.slug)).size).toBe(4);
  });
});

describe("artwork exports", () => {
  it("contain every name and HEX code from the data, at every size", () => {
    for (const p of getPublishedPalettes())
      for (const t of ARTWORK_TEMPLATES)
        for (const s of ARTWORK_SIZES) {
          const svg = artworkSvg({ ...p, template: t.id, width: s.width, height: s.height });
          expect(svg).toContain(`width="${s.width}" height="${s.height}"`);
          expect(svg).not.toMatch(/NaN|undefined/);
          for (const c of p.colors) expect(svg.includes(`>${c.hex}</text>`) && svg.includes(`>${c.name}</text>`), `${p.slug} ${t.id} ${c.name}`).toBe(true);
        }
  });
});

describe("shade pages", () => {
  it("offer unique, in-range shades and one canonical purple page", () => {
    for (const page of SHADE_PAGES) {
      const shades = getShades(page);
      expect(shades.length, page.slug).toBeGreaterThanOrEqual(10);
      expect(new Set(shades.map((s) => s.hex)).size).toBe(shades.length);
    }
    expect(paths("shades")).not.toContain("/shades/purple");
    expect(paths("shades")).toContain("/shades/sage-green");
  });
});
