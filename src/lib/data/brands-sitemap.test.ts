import { describe, expect, it } from "vitest";
import { BRANDS, brandAllColors, getBrandBySlug, getBrandHexEntry, getBrandsUsingHex, isSitemapWorthyBrand } from "@/lib/data/brands";

describe("isSitemapWorthyBrand", () => {
  it("keeps non–Simple Icons brands", () => {
    const curated = BRANDS.find((b) => b.sourceName !== "Simple Icons");
    expect(curated).toBeTruthy();
    expect(isSitemapWorthyBrand(curated!)).toBe(true);
  });

  it("includes Simple Icons brand hubs that have a name and official HEX", () => {
    const stub = BRANDS.find((b) => b.sourceName === "Simple Icons" && !b.guidelinesUrl);
    const guided = BRANDS.find((b) => b.sourceName === "Simple Icons" && b.guidelinesUrl);
    expect(stub).toBeTruthy();
    expect(guided).toBeTruthy();
    expect(isSitemapWorthyBrand(stub!)).toBe(true);
    expect(isSitemapWorthyBrand(guided!)).toBe(true);
  });
});

describe("Tata Consultancy Services", () => {
  it("lists only the approved black and white logo colors", () => {
    const tcs = getBrandBySlug("tata-consultancy-services")!;
    expect(brandAllColors(tcs).map((c) => c.toUpperCase())).toEqual(["#000000", "#FFFFFF"]);
    expect(tcs.logoUrl).toBe("https://cdn.simpleicons.org/tcs/000000");
    expect(getBrandHexEntry(tcs.slug, "ee3984")).toBeUndefined();
    expect(getBrandsUsingHex("#ee3984").map((b) => b.slug)).not.toContain(tcs.slug);
  });
});
