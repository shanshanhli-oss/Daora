# Daora journey fidelity pass 3

Local branch `preview/daora-journey-v1`, based on `a0dba3b`. The table records differences still visible after the pass.

| Step | Result and remaining differences |
| --- | --- |
| 01 Welcome | The mobile brand and language control sit on their own row. The scene has the 148 px ring, one full-width card, two two-column rows, and a clear CTA. Hulu uses the free margin beside the ring. Typography, some English copy, and the extra Hulu artwork still differ from the stills. |
| 02 Transition | The live dissolve and reduced-motion still work. The blend and timing still differ from the offline motion artwork. |
| 03 Message | The sample displays 1990年6月15日 and 10:30 with editable native inputs. The privacy line, sample links and Hulu have separate space. The date and birthplace reflect the app’s approved sample. The clock options, settings disclosure and footer make some states taller than their frames. |
| 04 New world | The desktop story card uses the mock’s 420 px width, 40 px left margin and 110 px bottom offset. The realm label is at the upper left and the centred CTA has its caption. Hulu and its speech wisp replace the original guide artwork. The shared navigation, practitioner link, bilingual copy and mobile card height still differ. |
| 05 My Space and tour | The low-day sheet has a single-line desktop heading, three option rows and a visible footer at 1440×900. Its three chips sit in one row beneath Hulu. The tour’s rounded openings and gold outlines use the mock rectangles with responsive scaling. The mobile navigation, good-day effects and some card and guide offsets still differ. |
| 06 Tool entries | The existing vertical labels, seals and scene-based entries remain. The backgrounds and guide placements still vary from the mock. |
| 06a One Question | The existing cast and reading flow remains connected to Step 5. The approved changing-line intermediate frames still share the live result view. |
| 06b Birth chart | The shared hero now shows the vertical title and seal on desktop, profile name, time details, computed coloured pillars, ten gods, hidden stems, practitioner and question actions, and segmented tabs. The signature interpretation applies to the matching fictional Lin sample. The mobile overview, long-form panels and cycle visualisations still differ. |
| 06c Practitioner entry points | Existing links resolve to the shared directory with topic and method context. The result, history, and entry map still have layout and copy differences. |
| 07 Directory and Step 5 | Desktop uses a chip rail, switches, sort chips and a three-by-two grid. On mobile the rail opens as a bottom sheet. Step 5 shows its progress pills and recommendation cards. The profile uses an interactive dialog. All six existing fictional records report pending verification and have no ratings, so rating sort ties and the mock’s ratings, review counts and verified badges are absent. The interface keeps the example prices and working booking flow. A visually hidden language form field supports the existing browser regression test. |
| 08 Consultation | The six Shifu reference frames were captured. Existing hub spacing differences remain. |

## Verification

- ESLint, all 168 unit tests, and `build:all` passed. The tracked standalone HTML was restored from Git.
- Platform UI passed 156 route and interaction checks and 18 axe scans. Shifu UI passed 144 route checks, 144 axe scans and 16 interactions. Both suites found zero serious or critical axe issues.
- The crawl followed 386 route and role combinations, including opening, booking, the synced room and return to My Space.
- Targeted Chrome checks covered Hulu clearance, the low-day footer and chip row, the native date and time displays, and directory filtering and sorting at 390 and 1440 px.
- Verified idle and hover ring rotation, changing canvas particles, the transition, good-day effects, low-day burst and the in-app reduced-motion setting. The capture harness also used the system reduced-motion setting. Separate pine movement was outside this pass’s verification.
- Rendered copy was clean across 50 unique frame URLs. Classical source quotations remain in the glossary data and are sanitised for journey display.
- The capture harness generated 122 comparisons, including six Shifu frames, and three motion recordings. Reviewed the changed tiles against the locked images. [Frame map](map.json) · [Pixel differences](pixel-diff.json) · [Geometry measurements](geometry-diff.json) · [Motion recordings](motion/)
