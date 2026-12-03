# Pass 9C — Chinese typography and birth chart sex

Implemented on `preview/daora-journey-v1` from Pass 9B commit `77d6bb1`.

## Chinese typography

- The Chinese journey loads a self-hosted Noto Serif SC variable WOFF2. Body and controls use the regular range, literary lines and secondary headings use 600, and page headings and seals use 700. The English typography retains its existing fonts and horizontal writing rules.
- The subset covers Chinese copy, locale strings, place names, the hexagram and lot corpus, and Chinese punctuation. The WOFF2 is about 1.2 MiB. The OFL is beside the font. Regenerate it with `python scripts/subset-journey-font.py /path/to/NotoSerifSC.ttf` using FontTools and Brotli. The font master is external to the repo.
- [Typography and birth form screenshots](docs/preview-screenshots/journey-v1/type-zh/) include matched Pass 9B and Pass 9C views of the welcome form, 我的空间, 卜卦 hero and 林小姐’s 命盘 at 390, 1024 and 1440 px. Additional images cover the landing page, 通灵, the segmented control at 390 and 1024 px, and 大运 strips for 林小姐 and 陈先生.

## Birth details and 大运

- The same form serves onboarding and the 命盘 birth settings link. It shows a required 男 / 女 radio group next to the birth date and time, with a bilingual explanation and post-submit validation. The selection is saved in `state.input.gender` and retained on re-edit. Existing inputs without a selection remain readable and ask for one when saved again.
- The journey’s `computeMingpan` and the sanctuary’s `computeChart` already apply the classic direction rule. The sanctuary passes 1 for 男 and 0 for 女 to `eight.getYun`; its existing 紫微 calculation takes the same sex value. The journey renders the Ba Zi chart and cycles.
- Synthetic fixtures cover 庚午年 with a 壬午 month (男 顺排 → 癸未, 女 逆排 → 辛巳) and 辛未年 with a 甲午 month (男 逆排 → 癸巳, 女 顺排 → 乙未). The browser test switches the same sample date from 女 to 男 and verifies the saved input and cycle. All captures and tests use synthetic examples.

## Verification

- `npm run lint`, `npm test` (200 passed), and `npm run build:all` passed. The standalone HTML and its generated tracked CSS were restored after building. Vite reported the existing large places chunk.
- Chrome passed `test:birth-gender`, `test:place-picker`, `tests/ask-fix.mjs`, `test:space-flow`, `test:en-type`, `test:lots-flow`, `test:realm-cta`, `test:fortune-sheet`, `test:platform-ui`, `test:shifu-ui` and `tests/journey-crawl.mjs`. The fortune-sheet run covered 390, 820, 1024 and 1440 px after adjusting Chinese tablet clearance. Copy and accessibility checks passed in the applicable suites.
- The journey-frames run captured 122 stills and generated contact sheets. Optional motion recording stopped because Playwright's ffmpeg binary was missing. Those regression artifacts are local test output.
