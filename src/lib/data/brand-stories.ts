import type { BrandPalette } from "@/lib/data/brands";

/** Hand-written first-screen copy for high-interest brand hubs. */
export const BRAND_STORY_OVERRIDES: Partial<BrandPalette>[] = [
  {
    slug: "opencode",
    category: "Developer",
    websiteUrl: "https://opencode.ai",
    related: ["github", "claude-code", "cursor"],
    metaTitle: "OpenCode Hex Color #000000 — Logo Color Code",
    metaDescription:
      "OpenCode logo color is HEX #000000 (RGB 0, 0, 0). Copy HEX, RGB, RGBA, and CSS for the Simple Icons mark, then check contrast on light UI.",
    overview:
      "OpenCode is an open-source coding agent. The Simple Icons mark is catalogued as pure black #000000 — use it as ink or a logo fill on light surfaces, not as 14px body text on a dark canvas. This is a reference swatch from Simple Icons, not a substitute for OpenCode’s own brand files.",
  },
  {
    // Corrected at the company's request (November 2026). Simple Icons lists the same black mark.
    slug: "tata-consultancy-services",
    category: "Tech",
    primary: ["#000000", "#FFFFFF"],
    websiteUrl: "https://www.tcs.com",
    related: ["infosys", "wipro", "accenture"],
    sourceName: "Tata Consultancy Services",
    metaTitle: "Tata Consultancy Services Colors & HEX Codes",
    metaDescription:
      "The Tata Consultancy Services (TCS) logo is monochrome: black #000000 (CMYK 0/0/0/100) and white #FFFFFF. Copy both codes and find the official logo page.",
    overview:
      "The Tata Consultancy Services (TCS) corporate logo is monochrome. Its approved colors are black #000000 (RGB 0/0/0, CMYK 0/0/0/100, Pantone Black 6 C) and white #FFFFFF (RGB 255/255/255, CMYK 0/0/0/0). Use the black logo on light backgrounds and the white logo on dark ones, and download the artwork from the official TCS logo page.",
  },
];

export function applyBrandStories(brands: BrandPalette[]): BrandPalette[] {
  const stories = new Map(
    BRAND_STORY_OVERRIDES.filter((story) => story.slug).map((story) => [story.slug as string, story])
  );
  return brands.map((brand) => {
    const story = stories.get(brand.slug);
    return story ? { ...brand, ...story, related: story.related?.length ? story.related : brand.related } : brand;
  });
}
