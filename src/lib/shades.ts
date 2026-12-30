import { hexToHsl, hexToRgb } from "@/lib/colors/convert";
import { getAllNamedColors } from "@/lib/data/color-names";
import type { ColorGroup } from "@/lib/inspiration/browse";

type Hsl = { h: number; s: number; l: number };

/** Visible colorfulness, 0–100. HSL saturation alone overstates it for very light and dark colors. */
const chroma = ({ s, l }: Hsl) => s * (1 - Math.abs(l / 50 - 1));

export type ShadePage = {
  slug: string;
  label: string;
  /** Where the page lives. Purple keeps its existing, indexed URL. */
  path: string;
  introduction: string;
  undertones: string;
  examples: { title: string; text: string }[];
  /** Word that makes a name an especially good match, e.g. "green". */
  word: RegExp;
  match: (c: Hsl) => boolean;
  /** Palette filter used for "palettes with this color". */
  group: ColorGroup;
  /** Larger library listing this page links to. */
  library: { href: string; label: string };
};

const shade = (page: Omit<ShadePage, "path"> & { path?: string }): ShadePage => ({ path: `/shades/${page.slug}`, ...page });

export const SHADE_PAGES: ShadePage[] = [
  shade({
    slug: "green", label: "Green", word: /green|leaf|moss|olive|fern/i, group: "green",
    match: ({ h, s, l }) => h >= 75 && h <= 160 && s >= 18 && l >= 12 && l <= 92,
    introduction: "Green covers more ground than most color words, from yellow-leaning olive to blue-leaning emerald. The chart mixes bright, muted and dark greens so you can find the family you want before choosing an exact code.",
    undertones: "Greens with more yellow, such as olive and moss, feel warm and earthy. Greens with more blue, such as emerald and pine, feel cool and formal.",
    examples: [{ title: "Cabinets", text: "Dark, slightly grey greens hide marks and sit well with brass and oak." }, { title: "Success messages", text: "Use a mid-dark green for text and a very pale one behind it, and never rely on color alone." }, { title: "Botanical illustration", text: "Combine at least one warm and one cool green, since real foliage always contains both." }],
    library: { href: "/colors/family/green", label: "All green colors in the library" },
  }),
  shade({
    slug: "blue", label: "Blue", word: /blue|navy|azure|sky|cobalt/i, group: "blue",
    match: ({ h, s, l }) => h >= 196 && h <= 248 && s >= 20 && l >= 10 && l <= 94,
    introduction: "Blue is the most common choice for websites and shirts alike, which makes the exact shade matter. A small move towards green or violet can change a corporate navy into something coastal or regal.",
    undertones: "Blues that lean green, such as cerulean, look fresh and watery. Blues that lean violet, such as ultramarine, look richer and more formal.",
    examples: [{ title: "Links and buttons", text: "Mid-to-dark blues are familiar for links and usually keep good contrast on white." }, { title: "Bedrooms", text: "Choose a blue with some grey in it. Clear sky blue can feel cold after sunset." }, { title: "Menswear", text: "Navy is a softer alternative to black and works with brown leather." }],
    library: { href: "/colors/family/blue", label: "All blue colors in the library" },
  }),
  shade({
    slug: "pink", label: "Pink", word: /pink|rose|blush|flamingo/i, group: "pink",
    match: ({ h, s, l }) => (h >= 318 || h <= 14) && s >= 25 && l >= 64 && l <= 95,
    introduction: "Pink is light red, but its character comes from what else is in it. Add blue and it turns to orchid and bubblegum. Add yellow and it becomes salmon or blush.",
    undertones: "Peachy pinks flatter warm rooms and skin tones. Blue-based pinks look cleaner next to silver, grey and white.",
    examples: [{ title: "Wedding flowers", text: "Mix three or four pinks of different depths so the arrangement looks full in photographs." }, { title: "Packaging", text: "A strong pink with dark plum type reads as confident instead of sugary." }, { title: "Living rooms", text: "A dusty pink wall behaves like a warm neutral when it is paired with brown wood." }],
    library: { href: "/colors/family/pink", label: "All pink colors in the library" },
  }),
  shade({
    slug: "red", label: "Red", word: /red|crimson|scarlet|ruby|cherry/i, group: "red",
    match: ({ h, s, l }) => (h >= 345 || h <= 12) && s >= 40 && l >= 14 && l <= 62,
    introduction: "Red attracts attention faster than any other color, so the useful question is how loud you want it. The chart runs from bright scarlet to wine tones that are almost brown.",
    undertones: "Reds with orange in them, such as vermilion and tomato, feel energetic. Reds with blue in them, such as crimson and burgundy, feel deeper and dressier.",
    examples: [{ title: "Error states", text: "Pair a dark red message with an icon and clear wording so color-blind users aren't left out." }, { title: "Dining rooms", text: "Deep reds look best by lamplight. In strong daylight they can dominate." }, { title: "Lipstick and nails", text: "Compare the undertone with your jewellery: orange-reds suit gold and blue-reds suit silver." }],
    library: { href: "/colors/family/red", label: "All red colors in the library" },
  }),
  shade({
    slug: "purple", label: "Purple", path: "/colors/shades-of-purple", word: /purple|violet|lavender|plum|lilac/i, group: "purple",
    match: ({ h, s, l }) => h >= 255 && h <= 317 && s >= 18 && l >= 10 && l <= 94,
    introduction: "", undertones: "", examples: [],
    library: { href: "/colors/family/purple", label: "All purple colors in the library" },
  }),
  shade({
    slug: "brown", label: "Brown", word: /brown|chocolate|coffee|chestnut|umber|sienna/i, group: "brown",
    match: ({ h, s, l }) => h >= 8 && h <= 44 && s >= 18 && s <= 75 && l >= 10 && l <= 48,
    introduction: "On a screen, brown is simply dark orange. That explains why it looks warm, why it suits blue so well and why two browns can clash when one is redder than the other.",
    undertones: "Red-browns such as mahogany look rich. Yellow-browns such as umber look natural, and grey-browns such as taupe act as neutrals.",
    examples: [{ title: "Wood matching", text: "Compare a floor sample with the chart to see whether it leans red, yellow or grey before you buy furniture." }, { title: "Coffee and chocolate brands", text: "Use a very dark brown for text in place of black for a softer page." }, { title: "Autumn outfits", text: "Wear two browns that are clearly different in depth, not nearly the same." }],
    library: { href: "/colors/family/brown", label: "All brown colors in the library" },
  }),
  shade({
    slug: "beige", label: "Beige", word: /beige|cream|sand|linen|ivory|bisque|almond/i, group: "beige",
    match: ({ h, s, l }) => h >= 22 && h <= 58 && s >= 12 && s <= 78 && l >= 68 && l <= 95,
    introduction: "Beige is a family of pale, warm neutrals, and most problems with it come from undertone. Seen side by side, the differences between pink, yellow and grey beiges become obvious.",
    undertones: "Yellow beiges feel sunny, pink beiges feel soft and grey beiges, often called greige, feel modern.",
    examples: [{ title: "Whole-house color", text: "Pick one beige and use a lighter and darker version of it from room to room." }, { title: "Website backgrounds", text: "A barely-there beige is easier on the eyes than pure white and still supports dark text." }, { title: "Linen and upholstery", text: "Order fabric samples, since weave and thickness change how beige looks." }],
    library: { href: "/colors/neutral-colors", label: "Neutral colors with HEX codes" },
  }),
  shade({
    slug: "yellow", label: "Yellow", word: /yellow|gold|lemon|mustard|amber|honey/i, group: "yellow",
    match: ({ h, s, l }) => h >= 42 && h <= 68 && s >= 45 && l >= 42 && l <= 92,
    introduction: "Yellow is the lightest strong color, so it behaves differently from the rest. It stays bright at full saturation and turns olive or brown as soon as you darken it.",
    undertones: "Lemon shades lean green and look sharp. Golden shades lean orange and look mellow.",
    examples: [{ title: "Highlights", text: "Place dark text on yellow. White on yellow is very hard to read." }, { title: "Hallways", text: "A soft butter yellow brightens spaces that get little daylight." }, { title: "Warning labels", text: "Yellow with near-black is one of the most visible combinations from a distance." }],
    library: { href: "/colors/family/yellow", label: "All yellow colors in the library" },
  }),
  shade({
    slug: "orange", label: "Orange", word: /orange|coral|tangerine|apricot|peach|carrot/i, group: "orange",
    match: ({ h, s, l }) => h >= 13 && h <= 40 && s >= 55 && l >= 42 && l <= 86,
    introduction: "Orange ranges from pale apricot to burnt rust, and the two ends hardly look related. Use the light shades as warm backgrounds and the strong ones where you want action.",
    undertones: "Red-oranges such as coral feel lively. Yellow-oranges such as apricot feel gentle and sunny.",
    examples: [{ title: "Call-to-action buttons", text: "Bright orange needs dark text or a deeper orange behind white text. Check the pair first." }, { title: "Sports and outdoor gear", text: "Strong orange stays visible against grass, water and sky." }, { title: "Cozy rooms", text: "Choose rust or terracotta for walls and save bright tangerine for a cushion." }],
    library: { href: "/colors/family/orange", label: "All orange colors in the library" },
  }),
  shade({
    slug: "grey", label: "Grey", word: /gr[ea]y|silver|slate|ash|stone|smoke/i, group: "neutral",
    match: (c) => chroma(c) <= 10 && c.l >= 16 && c.l <= 92,
    introduction: "Very few greys are truly neutral. Most contain a little blue, green or brown, and that hidden tint decides whether a grey looks crisp, soft or muddy beside other colors.",
    undertones: "Blue-greys suit technology and cool light. Brown-greys suit homes and natural materials.",
    examples: [{ title: "Interface text", text: "Use a dark grey for body copy and keep mid-greys for borders, where contrast rules are less strict." }, { title: "Exterior paint", text: "View grey samples outdoors. They almost always look lighter and bluer than on a card." }, { title: "Photography backdrops", text: "A mid-grey backdrop keeps skin and product colors honest." }],
    library: { href: "/colors/family/grey", label: "All grey colors in the library" },
  }),
  shade({
    slug: "white", label: "White", word: /white|ivory|snow|cream|pearl|lace/i, group: "neutral",
    match: (c) => c.l >= 92 && chroma(c) <= 9,
    introduction: "White paint cards hold dozens of versions because a tiny tint changes a whole room. On screen the differences are just a few digits in the HEX code, but they are easy to see next to each other.",
    undertones: "Whites with yellow or pink feel warm. Whites with blue or green feel clean and can look stark in northern light.",
    examples: [{ title: "Trim and walls", text: "Use the same white in two finishes instead of two whites that nearly match." }, { title: "Wedding dresses", text: "Ivory photographs warmer than bright white, so choose stationery to match the dress." }, { title: "Page backgrounds", text: "An off-white page with pure white cards creates gentle layers without borders." }],
    library: { href: "/colors/family/white", label: "All white colors in the library" },
  }),
  shade({
    slug: "black", label: "Black", word: /black|ebony|onyx|jet|raven|midnight|charcoal/i, group: "black",
    match: (c) => c.l <= 16 && chroma(c) <= 9,
    introduction: "Pure black is rare outside screens and ink. Most blacks we admire are extremely dark versions of blue, green, brown or plum, and those small tints give them depth.",
    undertones: "Blue-blacks look sleek, brown-blacks look soft and green-blacks look natural and slightly aged.",
    examples: [{ title: "Dark mode", text: "A near-black background is more comfortable than #000000 and lets shadows stay visible." }, { title: "Print", text: "Ask your printer about rich black for large areas, and use plain black ink for small text." }, { title: "Front doors", text: "Try a green-black or blue-black, which reveals its color only in sunlight." }],
    library: { href: "/colors/family/black", label: "All black colors in the library" },
  }),
  shade({
    slug: "teal", label: "Teal", word: /teal|turquoise|aqua|cyan|lagoon|sea/i, group: "teal",
    match: ({ h, s, l }) => h >= 161 && h <= 195 && s >= 20 && l >= 10 && l <= 90,
    introduction: "Teal sits where blue and green meet, so people often disagree about which one it is. The chart includes its lighter relatives, turquoise and aqua, down to deep petrol tones.",
    undertones: "Greener teals feel botanical. Bluer teals feel nautical and a little more formal.",
    examples: [{ title: "Accent walls", text: "Deep teal flatters brass, walnut and terracotta, which all contain its opposite, orange." }, { title: "Health websites", text: "Teal offers the calm of blue while looking less common." }, { title: "Bridesmaid dresses", text: "Mid-depth teal suits many skin tones and photographs clearly against foliage." }],
    library: { href: "/colors/family/teal", label: "All teal colors in the library" },
  }),
  shade({
    slug: "lavender", label: "Lavender", word: /lavender|lilac|mauve|wisteria|violet|periwinkle/i, group: "purple",
    match: ({ h, s, l }) => h >= 232 && h <= 305 && s >= 15 && l >= 66 && l <= 96,
    introduction: "Lavender is the pale end of purple. This page stays with the soft tones, including lilac, wisteria and periwinkle, which are easy to confuse until you see them together.",
    undertones: "Periwinkle leans blue, lilac leans pink and true lavender sits between them with a hint of grey.",
    examples: [{ title: "Sleep and wellness brands", text: "Set deep violet text on lavender for a calm look that is still easy to read." }, { title: "Nurseries", text: "Greyed lavender works as a neutral and won't feel dated as a child grows." }, { title: "Spring tables", text: "Pair lavender napkins with cream and sage instead of bright white." }],
    library: { href: "/colors/shades-of-purple", label: "Deeper shades of purple" },
  }),
  shade({
    slug: "sage-green", label: "Sage Green", word: /sage|green|moss|olive|lichen|laurel/i, group: "green",
    match: (c) => c.h >= 65 && c.h <= 160 && c.s >= 5 && chroma(c) <= 21 && c.l >= 28 && c.l <= 90,
    introduction: "Sage is green with the volume turned down. Every color here has low saturation, so you can compare how much grey, yellow or blue each one carries without a bright green distracting you.",
    undertones: "Yellow-based sages feel sunny and herbal. Grey or blue-based sages, closer to eucalyptus, feel cooler and more refined.",
    examples: [{ title: "Kitchen cabinets", text: "Mid-depth sage is dark enough to contrast with white worktops and still feels light." }, { title: "Wedding stationery", text: "Use pale sage for envelopes and a forest tone for lettering." }, { title: "Bedroom walls", text: "Paint a large test board. Sage often looks greyer on a wall than on a chip." }],
    library: { href: "/shades/green", label: "All shades of green" },
  }),
];

export type Shade = {
  name: string;
  hex: string;
  href: string;
  /** Whether the name is a CSS keyword or comes from a published color-name list. */
  source: "CSS keyword" | "Color-name list";
  /** 0 = first pick. The 10, 25 and 50 collections are the first N picks. */
  rank: number;
};

export const SHADE_SIZES = [10, 25, 50] as const;
const MAX_SHADES = 50;

export function getShadePage(slug: string) {
  return SHADE_PAGES.find((p) => p.slug === slug);
}

const distance = (a: string, b: string) => {
  const x = hexToRgb(a);
  const y = hexToRgb(b);
  const mean = (x.r + y.r) / 2;
  return Math.sqrt((2 + mean / 256) * (x.r - y.r) ** 2 + 4 * (x.g - y.g) ** 2 + (2 + (255 - mean) / 256) * (x.b - y.b) ** 2);
};

const cache = new Map<string, Shade[]>();

/**
 * Picks up to 50 named colors that look different from one another. Starts from
 * colors whose name fits the page, then keeps adding the one farthest from
 * everything already chosen, so even the 10-color set spans the range.
 */
export function getShades(page: ShadePage): Shade[] {
  const cached = cache.get(page.slug);
  if (cached) return cached;
  const seen = new Set<string>();
  const names = new Set<string>();
  // "catalog" entries carry generated names ("Sapphire Grove" on a green), so only
  // CSS keywords and the published name list are used here.
  const pool = getAllNamedColors()
    .filter((c) => c.source !== "catalog" && page.match(hexToHsl(c.hex)))
    .map((c) => ({ ...c, hex: c.hex.toUpperCase(), bonus: (page.word.test(c.displayName) ? 1.5 : 1) * (c.source === "css" ? 1.25 : 1) }))
    .sort((a, b) => b.bonus - a.bonus || a.slug.localeCompare(b.slug))
    .filter((c) => {
      const name = c.displayName.toLowerCase();
      if (seen.has(c.hex) || names.has(name)) return false;
      seen.add(c.hex);
      names.add(name);
      return true;
    });
  const picked: typeof pool = pool.splice(0, 1);
  const nearest = pool.map((c) => distance(c.hex, picked[0].hex));
  while (picked.length < MAX_SHADES && pool.length) {
    let best = 0;
    for (let i = 1; i < pool.length; i++) if (nearest[i] * pool[i].bonus > nearest[best] * pool[best].bonus) best = i;
    const [next] = pool.splice(best, 1);
    nearest.splice(best, 1);
    picked.push(next);
    pool.forEach((c, i) => (nearest[i] = Math.min(nearest[i], distance(c.hex, next.hex))));
  }
  const shades = picked.map((c, rank): Shade => ({
    name: c.displayName,
    hex: c.hex,
    href: `/color-names/${c.slug}`,
    source: c.source === "css" ? "CSS keyword" : "Color-name list",
    rank,
  }));
  cache.set(page.slug, shades);
  return shades;
}
