export type InspirationCategory = {
  slug: string;
  /** Short label for navigation and cards. */
  label: string;
  group: "aesthetic" | "room" | "occasion" | "season";
  h1: string;
  title: string;
  description: string;
  introduction: string;
  advice: { title: string; text: string }[];
  examples: { title: string; text: string }[];
  related: string[];
  tools: { href: string; label: string }[];
};

/** The first 13 landing pages under /inspiration/<slug>. Copy is written per category, never templated. */
export const INSPIRATION_CATEGORIES: InspirationCategory[] = [
  {
    slug: "aesthetic",
    label: "Aesthetic",
    group: "aesthetic",
    h1: "Aesthetic Color Palettes",
    title: "Aesthetic Color Palettes with HEX Codes",
    description: "Browse aesthetic color palettes from dark academia to soft girl. Each has named HEX codes, a layout preview and a download for Canva or mood boards.",
    introduction:
      "An aesthetic is a mood you can recognize at a glance, and color does most of that work. These palettes each commit to one clear mood and include a dark tone for text, so they work in real posts and pages.",
    advice: [
      { title: "Choose the mood before the color", text: "Write down three words, such as quiet, bookish and warm. Remove any swatch that doesn't fit at least one of them." },
      { title: "Repeat one signature color", text: "People remember a feed by the color that returns. Use the same accent in every post, even if the backgrounds change." },
      { title: "Keep a readable dark", text: "Soft palettes often fail at captions. Every palette here has a deep tone you can use instead of plain black." },
    ],
    examples: [
      { title: "Canva brand kit", text: "Copy all the HEX codes, open Brand Kit in Canva and paste each code as a new color. Name them so you can find them later." },
      { title: "Nine-post grid", text: "Alternate three light posts, three colored posts and three photos. The grid stays calm while each post remains different." },
    ],
    related: ["pastel", "fashion", "branding", "nature"],
    tools: [{ href: "/palette-generator", label: "Palette generator" }, { href: "/image-palette-extractor", label: "Get colors from a photo" }, { href: "/typography-color-pairing", label: "Pair type and color" }],
  },
  {
    slug: "wedding",
    label: "Wedding",
    group: "occasion",
    h1: "Wedding Color Palettes",
    title: "Wedding Color Palettes with HEX Codes",
    description: "Wedding color palettes in blush, sage, burgundy, coastal blue and more. See each one on an invitation, dresses, flowers and a table before you decide.",
    introduction:
      "A wedding palette has to survive fabric, flowers, paper and photographs. These combinations name a job for every color, so you can brief a florist, a stationer and a dressmaker with the same list.",
    advice: [
      { title: "Start with what you can't change", text: "The venue's carpet, stone or foliage is already part of your scheme. Hold swatches against it before choosing dresses." },
      { title: "Limit the bright colors", text: "Two main colors, one accent, one neutral and one dark for text is enough for a full day." },
      { title: "Order real samples", text: "Dye lots and petals never match a screen. Use HEX codes to communicate direction, then approve fabric and flowers in daylight." },
    ],
    examples: [
      { title: "Supplier brief", text: "Send the palette image with the HEX list and say which color leads. It prevents three suppliers choosing three different pinks." },
      { title: "Season swap", text: "Keep the neutral and dark tones and change only the flower color to move a scheme from spring to autumn." },
    ],
    related: ["luxury", "pastel", "seasonal", "fashion"],
    tools: [{ href: "/colors-that-go-with", label: "Colors that go together" }, { href: "/print-color-proofing", label: "Check colors for print" }, { href: "/contrast-checker", label: "Check invitation text contrast" }],
  },
  {
    slug: "nature",
    label: "Nature",
    group: "aesthetic",
    h1: "Nature-Inspired Color Palettes",
    title: "Nature Color Palettes with HEX Codes",
    description: "Color palettes inspired by deserts, forests, oceans, snow and gardens. Copy the HEX codes and see how to use landscape colors at home or in design.",
    introduction:
      "Landscapes are useful teachers because they rarely use color evenly. A desert is mostly sand with a little plum shadow. Each palette here keeps those natural proportions, not just the colors.",
    advice: [
      { title: "Copy the proportions", text: "Look at how much of the view each color fills, then give it a similar share of your room or layout." },
      { title: "Mute before you brighten", text: "Most natural colors contain some grey or brown. A fully saturated leaf green looks artificial next to timber and stone." },
      { title: "Use distance", text: "Far hills are paler and bluer. Place light, cool colors in backgrounds and darker, warmer ones in front to create depth." },
    ],
    examples: [
      { title: "Digital landscape", text: "Fill the sky with the lightest two colors, block in the middle distance and keep the darkest tone for the foreground." },
      { title: "Outdoor brand", text: "Tie each product line to a landscape and share one neutral across all of them." },
    ],
    related: ["earth-tones", "seasonal", "bathroom", "aesthetic"],
    tools: [{ href: "/image-color-picker", label: "Pick colors from a landscape photo" }, { href: "/gradient-generator", label: "Build a sky gradient" }, { href: "/palette-library/category/nature", label: "More nature palettes" }],
  },
  {
    slug: "bedroom",
    label: "Bedroom",
    group: "room",
    h1: "Bedroom Color Palettes",
    title: "Bedroom Color Palettes for Walls & Bedding",
    description: "Bedroom color palettes with HEX codes for walls, bedding, curtains and furniture. Preview each scheme in a room illustration and swap the colors around.",
    introduction:
      "You see a bedroom mostly in the early morning and by lamplight, so its colors need to work when the light is low and warm. These palettes favour soft contrast and give each color a place in the room.",
    advice: [
      { title: "Test paint at night", text: "Look at a sample board under your bedside lamp as well as in daylight. Greens and greys change the most." },
      { title: "Treat bedding as a wall", text: "A made bed is one of the largest surfaces in the room. Choose its color at the same time as the paint." },
      { title: "Put the dark color low", text: "A deep headboard, bench or rug grounds the space without making the ceiling feel lower." },
    ],
    examples: [
      { title: "Small bedroom", text: "Use one pale color on walls, trim and ceiling, then bring in depth through the headboard and textiles." },
      { title: "Rental", text: "Leave the walls neutral and carry the palette through bedding, curtains, a rug and framed prints." },
    ],
    related: ["living-room", "bathroom", "pastel", "earth-tones"],
    tools: [{ href: "/interior-colors", label: "Palettes sampled from real room photos" }, { href: "/house-color-combinations", label: "House color combinations" }, { href: "/image-palette-extractor", label: "Get colors from your room photo" }],
  },
  {
    slug: "living-room",
    label: "Living room",
    group: "room",
    h1: "Living Room Color Palettes",
    title: "Living Room Color Palettes with HEX Codes",
    description: "Living room color palettes with HEX codes for walls, sofa, rug, curtains and cushions. Try each color in an illustrated room and save your favorites.",
    introduction:
      "A living room usually has to work around something that is staying: a sofa, a floor or a view. Find that color in one of these palettes first, then use the other swatches to plan everything around it.",
    advice: [
      { title: "Begin with the sofa", text: "It is expensive and large. Match it to a palette color, then choose a wall that is clearly lighter or clearly darker." },
      { title: "Use the 60-30-10 idea loosely", text: "One main color, one supporting color and a small accent is a useful check. The share listed with each swatch gives you a starting point." },
      { title: "Repeat accents three times", text: "A single rust cushion looks accidental. Rust in a cushion, a book and a print looks planned." },
    ],
    examples: [
      { title: "Open-plan space", text: "Share the neutral across the kitchen and living area and change only the accent color between them." },
      { title: "North-facing room", text: "Choose a palette with a cream or sand base, since cool white looks grey without direct sun." },
    ],
    related: ["bedroom", "kitchen", "earth-tones", "luxury"],
    tools: [{ href: "/interior-colors", label: "Palettes sampled from real room photos" }, { href: "/house-color-combinations", label: "House color combinations" }, { href: "/colors-that-go-with", label: "What goes with your sofa color" }],
  },
  {
    slug: "bathroom",
    label: "Bathroom",
    group: "room",
    h1: "Bathroom Color Palettes",
    title: "Bathroom Color Palettes for Tile & Vanity",
    description: "Bathroom color palettes with HEX codes for tile, vanity, fixtures and towels. Compare calm greens, ocean blues, warm sands and creams before you buy.",
    introduction:
      "Tile is hard to change, so a bathroom palette should separate the permanent surfaces from the easy ones. The palettes here give you a quiet color for tile and stronger colors for paint, towels and accessories.",
    advice: [
      { title: "Check the white first", text: "Baths and basins are usually a cool white. Hold tile and paint next to the ceramic, not next to paper." },
      { title: "Count the metal as a color", text: "Brass adds yellow, chrome adds blue-grey and black adds a hard line. Choose the finish with the palette." },
      { title: "Plan for artificial light", text: "Many bathrooms have no window. A warm bulb will push sage towards yellow and beige towards peach." },
    ],
    examples: [
      { title: "Half-height tile", text: "Tile the lower half in the deeper color and paint above in the palest. It protects the wall and keeps the room bright." },
      { title: "Quick update", text: "Keep white tile and paint only the vanity, then match towels to a second swatch." },
    ],
    related: ["bedroom", "kitchen", "nature", "luxury"],
    tools: [{ href: "/house-color-combinations", label: "House color combinations" }, { href: "/interior-colors", label: "Palettes sampled from real room photos" }, { href: "/tools/shades-tints-tones", label: "Find lighter and darker tile shades" }],
  },
  {
    slug: "kitchen",
    label: "Kitchen",
    group: "room",
    h1: "Kitchen Color Palettes",
    title: "Kitchen Color Palettes for Cabinets & Walls",
    description: "Kitchen color palettes with HEX codes for cabinets, walls, worktops and tile. Compare earthy, Scandinavian and cottage looks in an illustrated kitchen.",
    introduction:
      "Cabinets decide how a kitchen feels, and worktops, floors and appliances decide which cabinet colors will work. Each palette pairs a cabinet color with a wall, a wood tone and a small accent.",
    advice: [
      { title: "Match undertones, not names", text: "Two items both called cream can clash. Compare them side by side for yellow, pink or grey undertones." },
      { title: "Go darker below", text: "Deep lower cabinets hide scuffs and make the room feel stable, while pale uppers or open shelves keep it light." },
      { title: "Let food be the accent", text: "Fruit, herbs and copper pans add plenty of color. Leave some neutral space for them." },
    ],
    examples: [
      { title: "Two-tone cabinets", text: "Use the palette's deepest green, blue or brown on the island and its lightest neutral on the wall units." },
      { title: "No-renovation change", text: "Repaint a single wall or the inside of a glass cabinet, then repeat that color in tea towels and jars." },
    ],
    related: ["living-room", "bathroom", "earth-tones", "nature"],
    tools: [{ href: "/house-color-combinations", label: "House color combinations" }, { href: "/colors-that-go-with", label: "What goes with your cabinet color" }, { href: "/image-color-picker", label: "Pick a color from a kitchen photo" }],
  },
  {
    slug: "seasonal",
    label: "Seasonal",
    group: "season",
    h1: "Seasonal Color Palettes",
    title: "Seasonal Color Palettes for Every Time of Year",
    description: "Seasonal color palettes for spring blossom, summer sunsets, autumn weddings and winter snow. Copy the HEX codes for cards, campaigns and home decor.",
    introduction:
      "Seasonal color doesn't have to mean the same orange pumpkin or red-and-green card. These palettes start from what the light and landscape look like at each time of year.",
    advice: [
      { title: "Change the accent, keep the base", text: "Hold on to one neutral all year and rotate a single accent. Your home or feed stays recognizable while still feeling current." },
      { title: "Publish before the season", text: "People plan early. Prepare spring visuals in winter and winter ones in autumn." },
      { title: "Avoid the default pair", text: "Replace one expected color. Berry with icy blue still says winter without looking like stock holiday art." },
    ],
    examples: [
      { title: "Shop banner set", text: "Design one layout and swap four palettes through it for a full year of matching campaigns." },
      { title: "Table styling", text: "Keep plain plates and change napkins, candles and stems with the season." },
    ],
    related: ["nature", "wedding", "pastel", "aesthetic"],
    tools: [{ href: "/palette-generator", label: "Palette generator" }, { href: "/gradient-library", label: "Named gradients" }, { href: "/presentation-theme-generator", label: "Presentation themes" }],
  },
  {
    slug: "pastel",
    label: "Pastel",
    group: "aesthetic",
    h1: "Pastel Color Palettes",
    title: "Pastel Color Palettes with HEX Codes",
    description: "Pastel color palettes in lavender, blush, peach, baby blue and blossom pink. Each includes a darker tone, so text stays readable on soft backgrounds.",
    introduction:
      "Pastels are colors with a lot of white in them, which makes them gentle and also makes them hard to read. Every palette on this page pairs its soft shades with at least one deeper color for text and structure.",
    advice: [
      { title: "Never use pastel for small text", text: "Set words in the deepest swatch and use pastels behind them. Check the pair before you publish." },
      { title: "Vary the lightness a little", text: "If every pastel is equally pale, nothing stands out. One slightly stronger tone gives the eye a starting point." },
      { title: "Choose a warm or cool white", text: "Cream suits peach and butter tones. A clean white suits lilac and baby blue." },
    ],
    examples: [
      { title: "Planner or worksheet", text: "Assign one pastel to each subject and keep all headings in the same dark color." },
      { title: "Soft bedroom", text: "Limit pastel to the walls or the bedding, then ground the room with natural wood." },
    ],
    related: ["aesthetic", "wedding", "seasonal", "bedroom"],
    tools: [{ href: "/colors/pastel-colors", label: "Pastel color list with HEX codes" }, { href: "/contrast-checker", label: "Contrast checker" }, { href: "/tools/shades-tints-tones", label: "Make a pastel tint" }],
  },
  {
    slug: "luxury",
    label: "Luxury",
    group: "aesthetic",
    h1: "Luxury Color Palettes",
    title: "Luxury Color Palettes: Emerald, Gold & Navy",
    description: "Luxury color palettes in emerald, gold, champagne, burgundy and midnight navy. Get HEX codes with advice on metallics, foil, print and elegant spacing.",
    introduction:
      "Expensive-looking color is usually about restraint. These palettes rely on one deep or creamy main color, a single metallic and plenty of quiet space around them.",
    advice: [
      { title: "Use one metal", text: "Pick gold, bronze or silver and repeat it. Several finishes together weaken the effect." },
      { title: "Remember that gold is a material", text: "A HEX code can only suggest metal. In print, specify foil or metallic ink; on screen, keep gold to thin lines and large letters." },
      { title: "Leave space empty", text: "Generous margins around a small, dark wordmark do more than any ornament." },
    ],
    examples: [
      { title: "Jewellery box", text: "A deep matte exterior, a pale lining and a foil logo no wider than a third of the lid." },
      { title: "Gala invitation", text: "Dark card, light lettering and a thin metallic edge that catches the light." },
    ],
    related: ["wedding", "branding", "fashion", "living-room"],
    tools: [{ href: "/print-color-proofing", label: "Preview colors for print" }, { href: "/theme-builder", label: "Try the palette on a website" }, { href: "/typography-color-pairing", label: "Pair type and color" }],
  },
  {
    slug: "earth-tones",
    label: "Earth tones",
    group: "aesthetic",
    h1: "Earth Tone Color Palettes",
    title: "Earth Tone Color Palettes with HEX Codes",
    description: "Earth tone color palettes in terracotta, sand, mocha, clay and olive. Copy the HEX codes and learn how to layer warm neutrals without a flat brown room.",
    introduction:
      "Earth tones come from clay, sand, bark and spice, so they already share a warm brown base. That makes them easy to combine and easy to over-blend, which is why each palette here includes a clear light and a clear dark.",
    advice: [
      { title: "Watch the lightness steps", text: "Three mid-browns look like one. Aim for a pale, a middle and a deep tone that you can tell apart at a glance." },
      { title: "Add one cool note", text: "Sage, smoke blue or teal makes terracotta and rust look richer." },
      { title: "Choose matte surfaces", text: "Limewash, linen, unglazed clay and brushed wood show earth colors at their best." },
    ],
    examples: [
      { title: "Layered living room", text: "Sand walls, a camel chair, a rust cushion and one blue-grey vase cover the full range." },
      { title: "Natural product label", text: "Use the palest tone as uncoated paper, the darkest for type and one clay color for the brand mark." },
    ],
    related: ["nature", "living-room", "kitchen", "branding"],
    tools: [{ href: "/colors/family/brown", label: "Browse brown colors" }, { href: "/colors/neutral-colors", label: "Neutral color list" }, { href: "/house-color-combinations", label: "House color combinations" }],
  },
  {
    slug: "fashion",
    label: "Fashion",
    group: "aesthetic",
    h1: "Fashion Color Palettes",
    title: "Fashion Color Palettes for Outfits & Capsules",
    description: "Fashion color palettes for outfits, capsule wardrobes and lookbooks, from mocha and cream to jewel tones. Copy HEX codes and see them on an outfit.",
    introduction:
      "An outfit is a small color scheme with fixed proportions: one or two large pieces, a layer and an accessory. These palettes list a suggested share for each color, which translates neatly into what you wear.",
    advice: [
      { title: "Let one piece lead", text: "If the coat is the strongest color, keep trousers and shoes quieter." },
      { title: "Repeat the accent once", text: "Match a scarf to a bag, or a lip color to a belt. One echo is enough to look considered." },
      { title: "Check color by a window", text: "Shop lighting hides undertones. Navy and black, or cream and white, are easy to confuse indoors." },
    ],
    examples: [
      { title: "Ten-piece capsule", text: "Choose six neutrals from a palette, two mid-tones and two accents, and almost everything will combine." },
      { title: "Lookbook spread", text: "Use the palette's lightest color for the page and take the caption color from the darkest garment." },
    ],
    related: ["aesthetic", "luxury", "wedding", "branding"],
    tools: [{ href: "/colors-that-go-with", label: "What to wear with a color" }, { href: "/image-color-picker", label: "Pick a color from an outfit photo" }, { href: "/color-wheel", label: "Color wheel" }],
  },
  {
    slug: "branding",
    label: "Branding",
    group: "aesthetic",
    h1: "Branding Color Palettes",
    title: "Branding Color Palettes with HEX Codes",
    description: "Branding color palettes with a primary, secondary, background, text and call-to-action color. Preview each one on a logo sheet and a business card.",
    introduction:
      "A brand palette has jobs to do: identify you, organize information and show people where to click. The palettes here are broad enough to cover all three, and the preview lets you assign each job yourself.",
    advice: [
      { title: "Name roles, not only colors", text: "Decide which swatch is primary, which is the background and which is the button. Write it down so everyone applies it the same way." },
      { title: "Look at your competitors", text: "If every rival is blue, a clay or green lead color helps people remember you." },
      { title: "Test it in one color", text: "A logo still has to work in black on a receipt. Color should support the mark, not hold it together." },
    ],
    examples: [
      { title: "Café launch", text: "One dark for the wordmark, one cream for menus and one accent for cups and loyalty cards." },
      { title: "Online shop", text: "Reserve the brightest color for the buy button and never use it as decoration." },
    ],
    related: ["luxury", "earth-tones", "aesthetic", "fashion"],
    tools: [{ href: "/theme-builder", label: "UI theme builder" }, { href: "/contrast-checker", label: "Contrast checker" }, { href: "/brands", label: "Brand color reference" }],
  },
];

export const CATEGORY_GROUPS = [
  { id: "aesthetic", title: "Browse by aesthetic" },
  { id: "room", title: "Browse by room" },
] as const;
