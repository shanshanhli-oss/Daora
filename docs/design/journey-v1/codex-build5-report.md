# Daora Journey V1 · Pass 5

Pass 5 is on `preview/daora-journey-v1`. The implementation and regression tests are in local commit `669cc2e`.

## One Question

- The header, Back to My Space and Realm map row, wrapping step pills, and first heading have separate space. The desktop Realm map uses the tour mini-map graphic. The mobile control fits next to the back link. The same layout applies to the tool pages and both Shifu hub roles.
- The step ③ link opens a full local template reading at step ④. It includes the question, both figures, the original judgement and Image, the two trigrams, changing lines in bottom-first order, Zhu Xi’s primary reading order, the changed figure, a reflection and practical steps. Classical passages appear in the original Chinese alongside plain-language explanations in the selected language. Template text is labelled in Chinese and English.
- Completed casts survive a refresh in the same tab. The reading can be saved in My Space or used to continue to a practitioner, ask a new question, or return to My Space. Sensitive and high-stakes questions retain their focused support copy.
- The sample question is “Should I change jobs next year?” with a bottom-first cast of `[8, 6, 7, 8, 9, 8]`. Water over Mountain, 蹇 (39), changes to Earth over Wind, 升 (46), at 六二 and 九五. The changing-line section lists 六二 first by position. The primary reading lists 九五 first under the two-line rule.

## Verification

- `npm run lint` and `npm test` passed. The 192 tests include all seven changing-line counts, both special six-line readings, the 64 King Wen patterns and the 384 line explanations.
- `node tests/ask-fix.mjs` passed the synthetic manual-cast flow in Chinese and English at 390×844 and 1440×900. It checked refresh and save, non-intersection and horizontal clipping across the requested routes, both Shifu hub roles, and zero axe violations at step ④. The rendered sample copy scan passed.
- `npm run test:platform-ui` passed 156 route and interaction checks plus 18 accessibility scans. `npm run test:shifu-ui` passed 144 route checks, 144 accessibility scans and 16 interactions against the built site.
- `node tests/journey-crawl.mjs` passed the opening-to-room journey and followed 387 route and role combinations.
- `node tests/journey-frames.mjs` completed 122 approved-frame comparisons, including all five Ask steps and both mobile practitioner frames, plus three WebM motion recordings.
- `npm run build:all` passed with Vite’s large gazetteer chunk warning. The tracked standalone HTML was restored afterward.

Eleven screenshots are in [the Ask preview folder](docs/preview-screenshots/journey-v1/ask-fix), including bilingual phone viewport and full-page captures, the Chinese desktop reading, and matching before and after phone captures using the pass-4 baseline. The new checks and screenshots use synthetic examples.
