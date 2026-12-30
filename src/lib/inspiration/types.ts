import type { SceneId } from "@/lib/inspiration/scenes";

export type InspirationColor = {
  name: string;
  /** Null only in drafts whose code has not been checked against the original artwork. */
  hex: string | null;
  recommendedUse: string;
  /** Suggested share of the design, in percent. Published palettes add up to 100. */
  share: number;
};

export type InspirationPalette = {
  id: string;
  slug: string;
  title: string;
  /** Code-drawn illustration used when there is no owned photo (see scenes.ts). */
  scene: SceneId;
  categories: string[];
  tags: string[];
  mood: string[];
  season?: string[];
  room?: string[];
  occasion?: string[];
  description: string;
  introduction: string;
  colors: InspirationColor[];
  whyItWorks: string;
  balance: string;
  usageIdeas: { title: string; description: string }[];
  mistakes: string[];
  alternative: string;
  relatedPalettes: string[];
  /** "pinterest" = colors, names and order copied from a published ColorBase Pin. */
  origin: "pinterest" | "original";
  /** Owned or licensed artwork. Omit it to use the illustration. */
  image?: string;
  imageAlt?: string;
  imageCredit?: string;
  /** JPEG used for "Save to Pinterest"; omit it to use the generated pin image. */
  pinterestImage?: string;
  pinterestPinUrl?: string;
  /** Optional overrides; by default both are built from the title and description. */
  seoTitle?: string;
  seoDescription?: string;
  editorsPick?: boolean;
  publishedAt?: string;
  updatedAt?: string;
  status: "draft" | "published";
  verified: boolean;
};

export type PublishedColor = InspirationColor & { hex: string };
export type PublishedPalette = Omit<InspirationPalette, "colors" | "status"> & {
  colors: PublishedColor[];
  status: "published";
  publishedAt: string;
};
