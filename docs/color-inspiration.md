# Color Inspiration

Visual landing pages for people arriving from Pinterest, Google Images and search.

## Routes

| Route | What it is |
| --- | --- |
| `/inspiration` | Hub with search, color filter, categories, seasons and picks |
| `/inspiration/<category>` | 13 category pages (wedding, bedroom, pastel, …) |
| `/inspiration/<palette>` | Palette page |
| `/inspiration/<palette>/art.svg` | Illustration, drawn on request |
| `/inspiration/<palette>/pin.png` | 1000×1500 Pinterest image, drawn on request |
| `/shades`, `/shades/<color>` | Named shade charts |

`/shades/purple` redirects to `/colors/shades-of-purple`, which was already indexed and now contains the same chart. `/shades/gray` redirects to `/shades/grey`.

## Where things live

| Path | Purpose |
| --- | --- |
| `src/lib/data/inspiration-palettes.json` | All palette content |
| `src/lib/inspiration/types.ts` | Data shape, with notes on each field |
| `src/lib/inspiration/categories.ts` | Category copy |
| `src/lib/inspiration/validate.ts` | Data checks, run by `npm test` |
| `src/lib/inspiration/scenes.ts` | Illustrations |
| `src/lib/inspiration/artwork.ts` | Download designs and sizes |
| `src/lib/shades.ts` | Shade ranges and copy |
| `src/components/inspiration/` | UI |

RGB, HSL, contrast, text colors and combinations are calculated from the HEX codes. They are never stored.

## Publishing rules

- A palette is public only when `status` is `"published"` and `verified` is `true`.
- Drafts have a `noindex` page that says the codes are being checked. They are left out of the sitemap, search and grids.
- A category is indexed and linked only with at least 4 published palettes (`MIN_CATEGORY_PALETTES`).
- Filters and search keep their state in the page, not the URL, so they create no duplicate URLs.

## Popular palettes

There is no "Popular" section. The site sends events to GA4 but has no way to read them back, and invented numbers are not acceptable. After a few weeks, check `palette_view` in GA4 and set `editorsPick` on the palettes that perform well.

## Analytics events

`palette_view`, `copy_hex`, `copy_all_colors`, `download_palette`, `download_wallpaper`, `save_favorite`, `open_palette_generator`, `check_contrast`, `related_palette_click`, `pinterest_save`.

Parameters: `palette_slug`, `palette_category`, `color_hex`, `download_format`. To see them in reports, register each one in GA4 under **Admin → Custom definitions**. Events go through the existing gtag and follow its consent settings.

## Hosting

Pages render on demand and stay in memory (`revalidate` with `isrFlushToDisk: false`), so they add no per-page files. The only new image files are 12 in `public/assets/inspiration`.

AdSense runs as Auto ads, which Google places. To keep ads away from the swatches, add `/inspiration/*` as a page exclusion in **AdSense → Ads → Edit → Excluded pages**.
