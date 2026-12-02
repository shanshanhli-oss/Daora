# Daora journey fidelity pass 2

Local preview branch `preview/daora-journey-v1`, starting from `5152cf6`. This pass improves the live journey and records the remaining visual differences. The locked references are still the acceptance criteria.

## Per-step results

| Step | What changed and what to check |
| --- | --- |
| 01 Opening | Made the header overlay the scene, used the compact language toggle, and put idle Hulu at the lower left. The ring, canvas stars and petals, and drifting mist continue to animate. Opening controls, typography and guide placement still differ from the locked v2d layouts. |
| 02 Transition | Retained the live dissolve and reduced-motion still. The phase timings and blend differ from the offline reference. |
| 03 Message | Reordered the birth fields and grouped date and time. Added the clock line and regrouped the computed four-pillar preview. The compact sample controls sit beneath the form so sample data can still be selected. Native date/time rendering, the advanced chart settings disclosure and mobile field height still differ from Refined A. |
| 04 New world | Uses three place medallions with one highlighted, bilingual story content, the one-minute practice, lower-right Hulu, and the bottom-centre entry button and caption. Kept a practitioner link inside the story card. Mobile card geometry and story text still differ from the reference. |
| 05 My Space | Ported the hanging feature columns, desktop draw and rhythm row, the mobile phase chip and bottom tabs, and the low-day option rows and sheet. Added the point and burst poses and the last tour step’s mini-map. Exact good-day firework, Wuxing art, tour positioning, cloud glow and some card sizes remain open. |
| 06 Tool entries | Used the mock's vertical title, scene label and line, red seal, and separated CTA. Background positions and guide speech placement still vary by scene. |
| 06a One Question | Reworked the question panel, SVG coin artwork, six-row cast panel, judgement and plain-language blocks, and the AI reading pane. Live casts, manual inputs, changed readings and practitioner routing remain connected. The approved bianyao intermediate keyframes still share the live changed-reading view. The cast motion uses the current engine timing and the live coin convention, with inscription side counted as three. |
| 06b Birth chart | Kept the computed chart, clock branches, pillar table and cycle and reading controls. Updated the two-column readings and table cards. The full locked chart hero, chart settings treatment, charts and long-form reading layout still differ. |
| 06c Practitioner entry points | Added scene-based result layouts for Divination, Inner Listening and Daily Ritual, and saved reading rows with reopen and directory links. The Shifu seal appears after Me with a first-visit consultation hint. History still reflects what the current app stores and the other approved result states retain layout and copy differences. |
| 07 Directory and booking | Updated the filter rail, sample price bands and video availability, sort chips, portraits, bilingual names, price line and practitioner cards. Kept verification badges conditional on profile data. The sample profiles currently have no verified badge. The profile close-up and responsive listing still vary from the mock. Booking leads to the Shifu hub without payment. |
| 08 Consultation | Client hub uses the shared nav order and seal and links back to My Space. Existing role routing, sample billing and room sync are retained. Hub spacing still differs from the approved frame. |

## Copy decision for Holly

The locked Message page contains `能量空间`. The live heading uses `清静空间` to meet the journey copy rule. The source glossary still holds published classical text. The HTML renderer masks the prohibited character before showing those quotations.

## Verification

- ESLint passed. The unit suite passed all 168 tests.
- The Platform browser suite passed 156 route and interaction checks and 18 axe scans. The Shifu browser suite passed 144 route checks, 144 axe scans and 16 interaction checks. Both suites found zero serious or critical axe issues.
- The journey crawl traversed opening → sample booking → client hub → a synced client and practitioner session → My Space, and checked 386 internal route and role combinations.
- Verified live idle and hover ring rotation, changing canvas particles, mist motion, transition dissolve, good-day firework, low-day Hulu burst, and still behavior under reduced motion. Separate pine movement was not verified.
- The build produced the Vite site and standalone HTML. The root standalone file was restored from Git. Its historical generated copy is outside the live journey scan.
- The copy check found no prohibited terms in the new user-facing copy. The matches in source code were the quotation sanitizer and legacy CSS class names.
- The frame run completed 122 comparisons, consisting of 116 existing platform references and six existing Shifu references under `docs/design/shifu-room-v1/`. All 122 pairs were reviewed in contact sheets. The run did not produce 128 distinct pairs.
- [Frame map](map.json), [pixel differences](pixel-diff.json) and [mock geometry measurements](geometry-diff.json) are included. Pixel values compare each capture with its approved image over their shared rectangle. Geometry compares selected elements in seven live mock HTML pages at the capture viewport. These checks measure differences and do not imply a pass threshold.
- The measured desktop My Space intro starts at x760/y430 in both builds and is about 43 pixels taller in the application. The mobile tab bar matches the 366×62 box at x12/y768, while the mobile rhythm and phase cards have different heights. The Step 3 reading card starts at x680/y200 in both builds, while its CTA remains higher in the application.
- Three refreshed WebM recordings and GIF previews are in [motion](motion/).
