# Daora Build Pass 7

Implemented on `preview/daora-journey-v1` from `40c1a39` in `/tmp/daora-journey`.

## Typography and composition

- English and other non-Chinese locales use horizontal typography across the five tool entries, flow and result inscriptions, chart colophons, My Space labels, and Shifu title rails. The Chinese entry titles and My Space labels still compute to `vertical-rl` at 1440px.
- Each English tool entry places the eyebrow over the title and its seal, followed by the description and CTA. The mobile layout reserves room for the bottom nav and gourd. My Space uses a five-column desktop grid and a two-column mobile grid, with room for the chips, sheet and tour.
- Cormorant Garamond serves headings and literary copy. Source Sans 3 serves navigation, labels and controls. EB Garamond is the display fallback. Latin Unicode ranges include extended characters, combining marks, punctuation and arrows. The existing CJK faces remain available for Chinese glyphs.
- The ten requested PNGs are in `docs/preview-screenshots/journey-v1/en-type/`.

## Font assets

| File under `src/fonts` | Bytes | Use |
|---|---:|---|
| `cormorant.woff2` | 62,844 | Cormorant Garamond upright, weights 400–600 |
| `cormorant-italic.woff2` | 36,268 | Cormorant Garamond italic, weight 400 |
| `source-sans.woff2` | 46,148 | Source Sans 3 upright, weights 400–600 |
| `cormorantgaramond-OFL.txt` | 4,387 | Cormorant Garamond license |
| `sourcesans3-OFL.txt` | 4,579 | Source Sans 3 license |

The fonts come from the official [Cormorant Garamond](https://github.com/google/fonts/tree/main/ofl/cormorantgaramond) and [Source Sans 3](https://github.com/google/fonts/tree/main/ofl/sourcesans3) sources. The fonttools recipe is `scripts/subset-english-fonts.py`. The downloaded TTFs were removed after subsetting.

## Copy

- Tool entries and Ask colophons use the locale keys for Bamboo Grove, Still Lake, Star Field, Cloud Peak and Morning Incense. My Space introductions use the same place names.
- Divination leads with drawing a lot or casting a hexagram. Ask keeps the lake and the question coming into view. Chart and Tong Ling are phrased directly. Ritual describes a quiet morning the length of one incense stick.
- Welcome, the My Space tour, the world guide, practitioner filters and the Shifu hub received light edits. “Today’s rhythm” uses ordinary tracking and kerning.

## Verification

- `npm run lint` and `npm test` passed. The latter ran 192 tests.
- `npm run test:en-type` passed at 390×844, 1024×768 and 1440×900. It checks computed writing modes and fonts, entry geometry, My Space label separation, role-specific Shifu headings, rendered English copy, and Chinese and pseudo-locale controls.
- `npm run test:platform-ui`, `npm run test:shifu-ui`, `npm run test:place-picker` and `npm run test:space-flow` passed. The place-picker test now explicitly opens the existing empty welcome fixture for its required-place check, then uses the regular route to check saved data.
- `node tests/journey-crawl.mjs` passed 387 internal route and role combinations.
- `node tests/journey-frames.mjs` captured 122 approved-frame comparisons and three motion recordings with worktree-local FFmpeg helpers.
- `npm run build:all` passed with Vite's large-chunk warning for the place gazetteer. The generated standalone HTML and its generated companion CSS were restored.

The Chinese world story already named Cormorant for its English translation, so that excerpt now resolves to the bundled italic face. The report is saved in the worktree per the requested scope.
