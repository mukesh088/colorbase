# Add a new palette

You only edit one file: `src/lib/data/inspiration-palettes.json`. No component is needed.

1. Copy an existing entry and change its `id` and `slug`. The slug can't match a category such as `wedding`.
2. Fill in every field. Each color needs a name, an uppercase `#RRGGBB` code, a recommended use and a `share`. Shares add up to 100.
3. Set `scene` to one of: `arches`, `bedroom`, `blossom`, `books`, `botanical`, `clouds`, `cup`, `deco`, `dunes`, `fields`, `florals`, `forest`, `living`, `night`, `pots`, `snow`, `still`, `sunset`, `waves`.
4. List 3 published palettes in `relatedPalettes`.
5. Set `publishedAt`, `updatedAt`, `"status": "published"` and `"verified": true`.
6. Run `npm test`. It names anything missing or wrong.

On Windows, run tests from a path with an upper-case drive letter (`C:\...`).

## Use your own photo or Pin artwork

Only use images you own or have licensed.

1. Save a WebP (720×1080) and a JPEG (1000×1500) in `public/assets/inspiration/`.
2. Add `image` (the WebP), `pinterestImage` (the JPEG), `imageAlt` and `imageCredit`.

Without these, the page uses the illustration.

## Finish the five draft Pin palettes

Tropical Paradise, Romantic Rose Garden, Misty Mountains, Mediterranean Sunset and Autumn Forest are drafts because their artwork is not in the repository or in the public Pinterest feeds.

For each one:

1. Open the original image and read the printed codes. For Tropical Paradise, compare them with the provisional codes already in the file.
2. Enter the `hex` values, keeping the names and order as printed.
3. Add the images, `pinterestPinUrl` and the written fields.
4. Publish as above, and add the codes to the "exactly as printed" test in `src/lib/inspiration/inspiration.test.ts`.
