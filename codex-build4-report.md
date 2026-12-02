# Daora Journey V1 · Pass 4

Implemented the birth-place picker on `#/welcome` in `preview/daora-journey-v1`. The country, optional province or state, and city fields support Chinese, pinyin, English and the supplied country aliases. City results include the province or prefecture and the IANA time zone. The exact-location option accepts coordinates, suggests the zone of the nearest recorded place and allows the user to choose a different zone. The selected location is saved in `input.birthPlace` alongside the earlier input fields, and earlier saved inputs still load.

## Gazetteer

- 252 countries and territories, 3,865 regions, 51,071 places including 18,938 Mainland China records, and 356 time zones.
- `src/geo/places.json` is 5,107,866 bytes (4.87 MiB), or about 1.63 MiB gzipped. The production Welcome page fetches it on picker interaction.
- The data comes from GeoNames under CC BY 4.0. It uses `cities15000.zip`, `CN.zip`, `alternatenames/CN.zip`, `alternateNamesV2.zip`, `countryInfo.txt`, `admin1CodesASCII.txt`, and `admin2Codes.txt`. Chinese country labels also use `i18n-iso-countries`. The build uses macOS Swift Foundation for simplified Chinese and Mandarin transliteration. Regeneration instructions are in `scripts/build-places.mjs`. [GeoNames data downloads and attribution](https://download.geonames.org/export/dump/)
- The search results use representative coordinates. Smaller places and some alternate names may be absent, particularly outside China. Near a time-zone boundary, the nearest listed place can be in a different zone, so the exact-location zone remains editable. Ürümqi retains the existing Beijing-time versus Xinjiang-time choice.

## Clock conversion

The chart engine resolves the birth-place wall time with its IANA zone. The display formats the same chosen instant at fixed UTC+8 and labels date rollover. For the synthetic London summer example, 05:27 BST displays as 12:27 Beijing time. For the synthetic 1990 China summer example, 10:30 at UTC+9 displays as 09:30 Beijing time, with a daylight-saving note. Unknown times and nonexistent wall times omit the conversion. For a repeated wall time, the display follows the chart’s selected interpretation. The existing solar-time switch adds a separate line when enabled.

## Verification

- `npm run lint` and `npm test` passed. The unit suite ran 188 tests.
- `npm run test:place-picker` passed in Chinese and English at 390×844 and 1440×900, with zero serious or critical axe findings in the picker scans. It exercised keyboard and touch selection, lazy loading, pre-existing saved inputs, exact coordinates, submission and rendered-copy checks.
- `npm run test:platform-ui` passed 156 route and interaction checks and 18 accessibility scans.
- `npm run test:shifu-ui` passed 144 route checks, 144 axe scans and 16 interactions.
- `node tests/journey-crawl.mjs` passed and followed 386 internal route and role combinations.
- `node tests/journey-frames.mjs` captured 122 frame comparisons and three motion recordings. The Welcome card uses the reference field styling and green clock panel. The new controls extend the form vertically.
- `npm run build:all` passed. Vite warned about the lazy gazetteer chunk size. The tracked standalone HTML was restored after the build.
- The 16 requested screenshots are in `docs/preview-screenshots/journey-v1/place-picker/`. Dates and times in tests and new screenshots are synthetic.

The report is inside the requested checkout. All commits are local to the preview branch.
