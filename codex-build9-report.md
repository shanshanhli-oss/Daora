# Daora Journey v1 · Pass 9

Implemented in `/tmp/daora-journey` on `preview/daora-journey-v1`, starting at `b34c75b`.

## Delivered

- The bamboo grove has three method cards. 摇签 opens a bamboo tube ritual with tap, hold, and optional phone motion. 六爻 uses the existing six rounds of the three-coin cast and opens the full step ④ reading. 梅花易数 offers time and number casts, with number inputs revealed only on request.
- The lot corpus contains 64 original four-line Chinese verses in King Wen theme order. Every lot has bilingual notes, plain-language lines, a gentle grade, a reflection, and guidance for work, relationships, wellbeing, travel, and everyday life. English readers see the Chinese poem alongside the English rendering. A submitted question appears within the reflection.
- Lot draws use browser randomness by default. The picker also accepts a reproducible seed. The daily record holds the local civil date, lot number, and optional question. Reloading reopens the same result. Within the day, another attempt offers the existing lot. Web Locks coordinate simultaneous draws where supported.
- Both cast readings reuse the local template. Plum Blossom includes the original and changed figures, moving line, body and use, the nuclear figure, and practical steps. Both languages carry the example label and a practitioner link.
- Chinese entry heroes give the vertical inscription, seal, and CTA separate space. The tool content renders only after entering the tool. The lot guide sits inside the ritual and reading, clear of the chooser and bottom navigation.

## Verification

- `npm run lint` and `npm test` passed. The unit suite ran 195 tests, including corpus completeness, copy, seeding, and the daily limit.
- `npm run build:all` passed. The build reported a bundle-size warning for the existing place data. Both tracked standalone files were restored after the build.
- `npm run test:lots-flow` passed in Chinese and English at 390×844 and 1024×768. It exercised tap and hold, reduced motion, a simulated motion event, denied permission, missing motion API, reload, same-day limits, full cast flows, and copy scanning. Motion was tested with Chrome emulation.
- `npm run test:realm-cta` passed across 390, 810, 1024, and 1440 px for all five entry routes in both languages.
- `npm run test:en-type` passed English typography at all three tested widths and checked Chinese and the pseudo-locale.
- `npm run test:shifu-ui` passed 144 route checks, 144 accessibility scans, and 16 interaction checks.
- `npm run test:platform-ui` passed 156 route and interaction checks and 18 accessibility scans. `npm run test:place-picker`, `npm run test:space-flow`, `node tests/ask-fix.mjs`, and `node tests/journey-crawl.mjs` passed.
- Frame encoding was skipped because ffmpeg is unavailable. The screenshots below are PNG stills.
- The tests used existing sample birth fixtures. All commits are local to the preview branch.

## Screenshots

- [Chinese chooser, 1024 px](docs/preview-screenshots/journey-v1/lots/chooser-1024-zh.png)
- [Chinese bamboo tube during a hold, 390 px](docs/preview-screenshots/journey-v1/lots/shake-390-zh.png)
- [Chinese lot and verse, 390 px](docs/preview-screenshots/journey-v1/lots/lot-390-zh.png)
- [Chinese full reading, 390 px](docs/preview-screenshots/journey-v1/lots/reading-390-zh.png)
- [English lot and verse, 390 px](docs/preview-screenshots/journey-v1/lots/lot-390-en.png)
- [English full reading, 390 px](docs/preview-screenshots/journey-v1/lots/reading-390-en.png)
