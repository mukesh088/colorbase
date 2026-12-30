import { hexToHsl } from "@/lib/colors/convert";

/** Browsing helpers shared with client components. Keep palette data out of this file. */
export const COLOR_GROUPS = [
  { id: "green", label: "Green", hex: "#7F9A6B" },
  { id: "teal", label: "Teal", hex: "#2E7F7C" },
  { id: "blue", label: "Blue", hex: "#5B8DB8" },
  { id: "purple", label: "Purple", hex: "#8E78B5" },
  { id: "pink", label: "Pink", hex: "#E7A3B5" },
  { id: "red", label: "Red", hex: "#A93240" },
  { id: "orange", label: "Orange", hex: "#E88A55" },
  { id: "yellow", label: "Yellow", hex: "#E5BA4A" },
  { id: "brown", label: "Brown", hex: "#7A5540" },
  { id: "beige", label: "Beige", hex: "#E3D2B4" },
  { id: "neutral", label: "White & grey", hex: "#DADCDD" },
  { id: "black", label: "Near-black", hex: "#25262B" },
] as const;
export type ColorGroup = (typeof COLOR_GROUPS)[number]["id"];

/** Broad everyday color word for a HEX value, used only for browsing filters. */
export function colorGroup(hex: string): ColorGroup {
  const { h, s, l } = hexToHsl(hex);
  if (l <= 13) return "black";
  if (s <= 8 || l >= 96) return "neutral";
  if (h >= 14 && h < 52 && l >= 70) return s >= 85 && l < 82 ? (h < 32 ? "orange" : "yellow") : "beige";
  if (h >= 10 && h < 48 && (l <= 38 || s <= 42)) return "brown";
  if (h < 14 || h >= 345) return l >= 62 || (s < 45 && l >= 55) ? "pink" : "red";
  if (h < 38) return "orange";
  if (h < 62) return "yellow";
  if (h < 160) return "green";
  if (h < 195) return "teal";
  if (h < 245) return "blue";
  if (h < 300) return "purple";
  return "pink";
}

export type FinderItem = {
  slug: string;
  title: string;
  description: string;
  colors: { name: string; hex: string }[];
  groups: ColorGroup[];
  image: string;
  imageAlt: string;
  /** Lowercase text matched by the search box. */
  text: string;
};
