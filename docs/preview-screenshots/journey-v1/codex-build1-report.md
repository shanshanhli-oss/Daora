# DAORA journey build pass 1

Branch `preview/daora-journey-v1` · original design pack commit `798b4de`

The client journey runs from the dawn opening through a sample booking to a synchronised consultation room, with a return to My Space from the consultation pages. The existing chart, divination and consultation engines remain in use. The captures show working states and remaining differences from the locked designs.

| Step | Routes and verified states | Approved-frame comparison |
| --- | --- | --- |
| 1 · Opening | `#/` · S1 dawn art, v2d ring and five selectable services. The crawl verifies the clockwise order and the initial line towards the centre. Idle motion, pointer acceleration, drifting particles and reduced motion are implemented. | [S1 and v2d](contact-sheet-01.jpg). The desktop composition follows the prototype. Header, mobile spacing and particle motion still differ. |
| 2 · Arrival dissolve | `#/transition` · layered SVG ink distortion and the gold light transition into the morning house. `?frame=open\|dissolve\|light\|settle\|line` holds the corresponding stage. Skip and reduced motion reach the message page. | [Transition stages](contact-sheet-02.jpg). Particles, ring dispersal and timing still differ from the motion reference. |
| 3 · Message | `#/welcome` · locked Chinese statement, English version, typing, Skip and details fade. `?state=statement\|empty\|filled\|error\|unknown` prepares the review states. The filled form uses the Beijing sample for 示例·林小姐, 1990-06-15 at 10:30. | [Message frames](contact-sheet-03.jpg). The morning asset and card composition are close. Preset controls, the advanced settings disclosure, field spacing and the live computed pillar preview differ from the mock. |
| 4 · World | `#/world?scene=hangu\|butterfly\|luofu` · daily scene rotation, links from the four destinations, story source, quiet-practice timer and return to My Space. | [World scenes](contact-sheet-04.jpg). The card copy and mobile image crop differ. The production Hulu replaces the old cloud guide. |
| 5 · My Space | `#/space` · vertical labels and red seals, hover or tap introductions, mobile tabs, daily draw, daily rhythm, sample Wood tint and seal ring. Review with `?intro=divination`, `?day=low\|good`, `?motion=reduce`, `?wuxing=a\|b` or `?tour=1\|2\|3`. Open the low-day card from the exclamation cue. The first onboarding visit triggers the tour, which can also be replayed. | [Direction C](contact-sheet-05.jpg). The five-column landscape composition is in place. Chip placement, the low-day sheet, willow effect and tour mask differ. The third tour step uses the live My Space screen. |
| 6 · Tools | `#/ask`, `#/chart`, `#/divination`, `#/tongling` and `#/ritual` each have their own entry scene. Ask proceeds through question, cast, hexagram, AI reading and practitioners. Moving lines and the resulting hexagram use the existing calculation. | [Entry scenes](contact-sheet-06.jpg) and [One Question](contact-sheet-06a.jpg). The cast uses a three-coin animation and holds a still in reduced motion. The approved coin choreography, moving-line animation, controls and panel layout differ. |
| 6b · Birth chart | `#/chart` · coloured computed pillars, chart, cycles and readings, near-solar-term comparison, unknown time, UK standard-time display and clock-change prompts. | [Birth chart](contact-sheet-06b.jpg). The visual hero and tabs use the locked palette and chart imagery. The settings and chart sections retain the application’s layout. The desktop clock-change comparison shows one live form state. |
| 6c · Practitioner links | `#/divination?result=1`, `#/tongling?after=1`, `#/ritual?done=1`, `#/space?draw=1`, `#/space?day=good`, `#/world?scene=butterfly` and `#/me`. The review states also have live triggers. | [Practitioner entry points](contact-sheet-06c.jpg). The result and history panels retain the working controls. Composite references are represented by individual destination states. |
| 7 · Directory and booking | `#/masters?shushu=&topic=&from=&ref=` · sample portraits, filters, profile and confirmation. The confirmation opens `shifu.html?role=client&lang=zh-Hans&room=demo#hub` in Chinese. | [Directory and booking](contact-sheet-07.jpg). The existing filters differ from the reference facets. The hub opens its standard 周师傅 consultation fixture. There is no payment. |
| 8 · Hub and room | `shifu.html?role=client&lang=zh-Hans&room=demo#hub` and `role=shifu` · shared destination links, return to My Space and both consultation sides. | [Hub and live room](contact-sheet-08.jpg). The dedicated consultation controls remain. On dense or scrolling screens the guide sits below the main content. |

## Verification

- `npm run lint` and `npm test` passed. The unit suite passed 168 tests.
- `npm run test:platform-ui` passed 156 route and interaction checks and 18 axe scans.
- `npm run test:shifu-ui` passed 144 route checks, 144 axe scans and 16 interaction checks.
- Both UI suites found zero serious or critical axe violations in the scanned states.
- `node tests/journey-crawl.mjs` clicked through the booking and dual-ready flow into the synced room, returned to My Space, and followed 387 internal route and role combinations.
- `node tests/journey-frames.mjs` captured 122 comparisons at the 1440 × 900 and 390 × 844 viewports. The manifest contains the state URL and approved reference for each capture. [Frame manifest](map.json)
- `npm run build:all` passed. The generated tracked `daora-standalone.html` was restored after the build.
- The authored journey copy was scanned for the banned wording and motif terms. The original glossary quotations retain their classical source data. The journey omits the flagged character when displaying excerpts and links to the original. Percent characters in CSS, URLs, SVG and internal metadata are implementation data.
- Motion captures show [opening idle and hover](motion/welcome.webm), [ink dissolve](motion/transition.webm) and [Hulu on a quiet day](motion/low-day.webm). GIF previews are next to the WebM files.

The capture runner uses a local Vite server on port 5181 by default. Set `PLATFORM_URL` to use another server and `CHROME_PATH` to use a local Chrome executable. Pillow is required for the contact sheets. The runner uses Playwright’s FFmpeg runtime for recording and supports `JOURNEY_FFMPEG` for GIF conversion.

This is a functional visual build with remaining differences from the locked frames. The side-by-side sheets are review evidence rather than pixel-equivalence assertions. The report is stored under the worktree because the task message restricted writes to `/tmp/daora-journey`.
