# Daora Journey V1 · Build Pass 6

The work is local on `preview/daora-journey-v1`. Implementation and browser tests are in commit `c949b38`. This report lives in the worktree because the turn restricted writes to `/tmp/daora-journey`.

## Changes

- The opening leads through the ink transition to the typed welcome message. The birth form follows, prefills the fictional Beijing sample and uses the existing cascading place picker. World arrival and My Space use the same saved birth input and chart.
- My Space uses the day pillar for the browser’s civil date, the chart’s day master and the engine’s balancing element. Calendar support opens the gold willow bloom. A controlling relation opens the quiet-day practice panel. Other relations show a steady line. The first display is tracked per day within the visit and the three review overrides still work.
- One sheet handles the five feature intros, daily card, daily rhythm and phase popover. Rapid changes replace the open sheet. Escape, tapping outside and the close control dismiss it. At 390×844 the sheet scrolls in the space above the chips and tabs.
- Hulu visits the five signs in order before explaining navigation and wayfinding. The spotlight follows each target. Users can step back, skip, finish or replay. The guide returns home after hover, supports tapping on mobile and uses still poses in reduced motion.

## Visual review

I reviewed the [390px screenshots](docs/preview-screenshots/journey-v1/space-flow-390) and [1440px screenshots](docs/preview-screenshots/journey-v1/space-flow-1440). The review caught a phase chip under the absolute header, animated sign hitboxes that delayed taps, a low-day pose overwritten by hover, a legacy rule that pinned Hulu on mobile, and a clipped intro action. The revised layout reserves separate space for the typography, sheets, chips and tab bar. Mobile low-day and five-phase sheets may require scrolling to reach their lower controls.

The specified sample produces `辛亥` in the existing BaZi engine, so its day-master phase is `金`. The reference shows `木`. The chart, Space chip and tint follow the computed result. The layouts follow the approved direction with changes for the scrollable, non-overlapping sheets. The frame tool captures side-by-side comparisons and geometry, so its pass does not establish pixel equivalence.

## Verification

- `npm run lint` and `npm test` passed. The unit suite passed 192 tests.
- `npm run test:space-flow` passed at 390×844 and 1440×900. Browser dates exercised all three day types without review flags. The run checked fast sheet switching, reserved control geometry, the five spotlight stops, guide travel, same-day re-entry, the static reduced-motion glow and the copy scan. It detected 9,487 gold pixels at 390px and 21,303 at 1440px. The desktop draw sheet was also checked at 1280×720 and 1920×1080.
- `npm run test:platform-ui` passed 156 route and interaction checks and 18 accessibility scans, including after the fix for a dialog closing during navigation.
- `npm run test:shifu-ui` passed 144 route checks, 144 accessibility scans and 16 interactions.
- `node tests/journey-crawl.mjs` passed the opening-to-room-and-back flow and followed 387 route and role combinations.
- `node tests/journey-frames.mjs` generated 122 comparisons and three motion recordings. The verification encoders and generated comparison set were kept out of the commits.
- `npm run build:all` passed with a bundle-size warning. The tracked standalone HTML was restored to its original contents.
