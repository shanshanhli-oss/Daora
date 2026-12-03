# Daora Journey v1 · Pass 9B

Built in `/tmp/daora-journey` on `preview/daora-journey-v1`, on top of Pass 9 commit `5062983`.

## Today’s fortune

- 气顺、平顺 and 宜静 each open a bilingual sheet with Hulu’s introduction, two 宜, two 不宜, a 留意事项 paragraph, three concrete suggestions and a next step. The quiet day retains Hulu’s glowing exclamation and links to the breathing ritual and practitioner directory. The reading is marked as a template, with a separate label for the sample chart.
- The calendar and day-master engine still choose the day level. The 平顺 reading varies its notice with the phase relationship. The sheet shows traditional direction, colour and double-hour correspondences for the day stem when available. The `?day=good|normal|low` review switches remain available.
- Good days play gold trails and embers on arrival and on opening. Steady days play seven drifting gold sparks. Reduced motion uses a still gold glow or spark. The effect sits behind the interactive controls.
- The mobile title and quiet line sit above the bottom navigation. The desktop title sits inside the scene and the fortune sheet scrolls in its own area. The mountain image contains no lantern. The separate Hulu artwork is positioned within viewport bounds and avoids the reading, chips, title and navigation.

## Verification

- `npm run lint`, all 195 tests in `npm test`, and `npm run build:all` passed. The build retained the existing large place-data chunk warning. Both generated tracked standalone files were restored.
- `npm run test:fortune-sheet` checked every day level in both languages at 390×844, 820×768, 1024×768 and 1440×900. It checked section structure, subdued copy, chip and title clearance, animation replay, gold pixel differences, focus return, all three engine-derived steady notices and reduced-motion fallbacks.
- `npm run test:space-flow` passed at 390 and 1440 px with a synthetic chart and engine-selected good, steady and quiet dates. The good-day rendered pixels were verified with no review override.
- The lot, realm CTA, platform UI, shifu UI, place picker, Ask fix and journey crawl checks passed. Journey Frames captured 122 stills. Video capture stopped because Playwright’s FFmpeg binary was absent.
- Chrome ran against a local Vite server. Verification used sample fixtures only.

## Screenshots

| State | 390 px | 1024 px |
| --- | --- | --- |
| 气顺 sheet | [Chinese](docs/preview-screenshots/journey-v1/fortune/sheet-good-390-zh.png) | [Chinese](docs/preview-screenshots/journey-v1/fortune/sheet-good-1024-zh.png) |
| 平顺 sheet | [Chinese](docs/preview-screenshots/journey-v1/fortune/sheet-normal-390-zh.png) | [Chinese](docs/preview-screenshots/journey-v1/fortune/sheet-normal-1024-zh.png) |
| Gold fireworks | [Still](docs/preview-screenshots/journey-v1/fortune/fireworks-390-zh.png) | [Still](docs/preview-screenshots/journey-v1/fortune/fireworks-1024-zh.png) |
| Drifting sparks | [Still](docs/preview-screenshots/journey-v1/fortune/sparks-390-zh.png) | [Still](docs/preview-screenshots/journey-v1/fortune/sparks-1024-zh.png) |
