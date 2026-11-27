# DAORA Platform v1 preview

The preview is a separate Vite entry. Use Node 22.19 or newer for the full verification toolchain.

```sh
npm ci
npm run dev
```

Open [the local development preview](http://localhost:5173/platform.html). To verify the production build under the project base:

```sh
npm run build:pages
npm run preview -- --host 127.0.0.1 --base /Daora/
```

Open [the /Daora/ production preview](http://127.0.0.1:4173/Daora/platform.html). Select a birth example in Welcome, then open Life Chart and its Cycles tab. The legacy landing and sanctuary remain available at the existing Vite entries.

## Verification commands

```sh
npm run lint
npm test
npx playwright install chromium
npm run test:platform-ui
npm run test:platform-lighthouse
```

Set `CHROME_PATH` to use an installed Chrome for browser checks. To regenerate screenshots, set `PLATFORM_SCREENSHOTS=docs/preview-screenshots/platform-v1` for the browser suite. For the padded right-to-left layout check, append `?lang=ar-XA` before the route fragment. The pull-request workflow uploads the built preview as a CI artifact with read-only repository permissions.

## Decisions and open items

- The chart uses the IANA wall-time reading for the UTC instant and a separate history of standard meridians for day and hour. The supplied China DST, UK experiments, historical meridians and Xinjiang choices have regression cases. The global table is a snapshot and is not independently audited era by era across all IANA zones.
- The mirror chart re-evaluates the direction and starting interval at the reflected instant. At other solar terms, direction stays fixed. Its next or previous eligible term can differ from the main chart, as in the locked Awakening of Insects golden examples.
- The chart assertions port the handoff expectations into Node, with the 600-moment palace check using lunar-javascript. The independent DE440s and sxtwl calculations from the handoff prototype are not run in this JavaScript suite.
- The coin convention is inscription-side yang (`zi-yang`). Welcome pillars are computed. The preview uses the hulu guide and a simple scene arrival without the retired cloud or its older four markers. Classical quotations follow the supplied Book of Changes data pending review of a named edition. The welcome statement in English, the Tong Ling name and full-sum Plum Blossom rule retain the supplied defaults.
- Practitioner profiles are examples with 30-minute sessions. Booking shows the coming-soon panel. The reading preview composes local templates. Its support link reference is [Samaritans](https://www.samaritans.org/how-we-can-help/contact-samaritan/talk-us-phone/).
- Timing and layout follow the supplied assets and specifications where implemented. The opening transition is a fade, the tour is dialog-based, and coins can be clicked or entered manually. Full portal and tour choreography, motion-sensor casting, practitioner matching by question category, full locale extraction, and frame-by-frame fidelity are still open.
- The remaining chart-design items include the equation of time, the post-2000 Life Trigram formula, and finer-grained audit of interpretation content. The era table and the chart glossary should be reviewed as data.

## Local results

- Clean locked install, lint, default build and `/Daora/` build passed.
- 157 unit tests passed, including 64 chart cases and 40 divination-engine cases.
- 156 Playwright route and interaction checks passed on each local server, development and production. Axe reported zero serious or critical findings on the 18 scanned routes.
- Lighthouse mobile performance in the local run was 95 for Opening, 98 for My Space and 100 for Life Chart.
- [Route screenshot contact sheet](preview-screenshots/platform-v1/contact-sheet.jpg) and [390px cycle timeline](preview-screenshots/platform-v1/chart-cycles-en-390.jpg).
