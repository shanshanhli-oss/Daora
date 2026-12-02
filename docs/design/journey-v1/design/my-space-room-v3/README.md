# 我的空间 v3 · round 2 (虚无境界 · 宝葫芦)
21 Nov 2026 · Design Graphic · from Holly's update 21 Nov 13:58 (via Daora 3D, `from-bots/daora-3d/brief-my-space-room-v3.md`, bottom section)
Status: **C 山水留白 locked** (Holly, 21 Nov 14:54, see `direction-approved.md`). Locked builds are in `dir-c/`. Entry screens and the 一事一问 flow are restyled in C. A and B stay here as the record of the round.
C frame set LOCKED by Holly 21 Nov 16:21 (hovered label stays gold; 18px glyph approved). The production master gourd is built (see below). Masters and prices are example data.

## C locked builds · `dir-c/` (21 Nov, ~15:05 UK time)
- `overview.png`: contact sheet of everything below
- `home-1440.png`: C home, 占卜 intro open below the reference band
- `low-day-1440.png` · `low-day-mobile-390.png`: 「！」 tapped. The 葫芦 burst pose sits in its gold cloud. Three next steps: 今日化解小练习 (free, suggested) / 看详细解读 (free) / 找师傅聊聊 (30 分钟 · £25–60（示例）, offered, not pushed), with 「下一步：开始三分钟小练习」 and 「稍后再说」. Copy matches dir-a-low-day. On mobile it is a bottom sheet
- `home-mobile-390.png` · `home-mobile-390-intro.png`: hanging 题跋 in two staggered rows. Tapping one opens the bottom sheet (占卜 shown), and the 葫芦 points toward it from above
- `good-day-1440.png`: a quiet ink-and-gold willow bloom over the mountains, plus a 葫芦 suggestion card 「今日气顺，宜开新篇。」 (去问一件事 / 看今日详细解读 / 知道了). `good-day-reduced-1440.png` is the reduced-motion still: a static warm glow with no strands
- `wuxing-a-tint-1440.png`: variant A, where the room takes on the element's colour (木 = jade wash on the mountains plus ink bamboo at the edges)
- `wuxing-b-seals-1440.png`: variant B, five 印 seals on a faint ring in 相生 order 木火土金水 (yours lit), with the chip popover open
- `wuxing-chip-states.png`: 「你的五行」 chip default / hover / open. **All 五行 values are example data (木), labelled 示例数据**
- `tour-1-features-1440.png` · `tour-2-nav-1440.png` · `tour-3-minimap-1440.png` · `tour-mobile-390.png`: first-visit 葫芦 tour (1/3 floating features, 2/3 top nav, 3/3 「回到我的空间」 + 境界图 on an entry screen). Uses a spotlight cut-out with 下一步 / 跳过导览 and finishes with 开始吧 / 再看一遍
- Source: `src/build_c.py`, rendered with `python3 src/render.py dirc`

## Matched to Holly's good-day band (21 Nov, 16:1x UK time)
- Reference: `design/holly-refs/good-day-c-feel-2026-11-21.png`. The top band of `dir-c/good-day-1440.png` (题跋 placement, spacing, open sky, willow firework) is the feature-layer reference for every C state.
- `home-1440.png` now has its own build in `build_c.home()`: the same band, with the 占卜 intro card below it. The root `dir-c-home-1440.png` and `compare.png` stay as the round-2 record.
- On low-day and good-day the 葫芦 sits in the bottom-left corner above a single chip row (今日一抽 / 今日运势 / 你的五行). The 今日运势 chip carries the mini willow firework on both, plus 「！」 on low-day (mobile low-day: a 「！ 今日运势 宜静」 chip above the sheet). C buttons have no sparkle. The good-day 今日运势 chip carries a mini willow firework (`chip_fw`).

## Entry + flow restyled to C (21 Nov)
- `entry-screens/` and `yishi-yiwen-flow/` are now C ink 山水留白. The new ink-wash plates are `src/img/bg-ink-*.jpg`, and every screen leaves wide 留白.
- Each place has a vertical 题跋 inscription at the left with a small red seal, and the CTA sits below it. The 葫芦 sits bottom-right with its speech bubble.
- In the flow, panels have squarer corners (6 px), paper-dark fills and a gold top hairline, and 一事一问 · 静湖 hangs as a 题跋. Step 3 adds a vertical 卦辞 column 「泰：小往大来，吉，亨。」 with a 泰 seal. The hexagram is unchanged (地天泰, drawn bottom-up). `cast.mp4` / `cast.gif` / keyframes / reduced were re-rendered.
- The A-styled versions are archived (not deleted) in `entry-screens/a-style/` and `yishi-yiwen-flow/a-style/`. `STYLE='a'` in `src/build.py` rebuilds them.


## Production master 葫芦 (21 Nov, 16:4x UK time)
- `guide-hulu/master/hulu-master-2048.png`: ONE painted master gourd matching Holly's reference (ivory body, gold-leaf patches, gold rim, red cord knotted at the waist, long tassel down-left), clean cut-out, no smoke. Upscaled 2× from a 768×1024 painting: 929×1768 px, not native 2048 (see Risks).
- `guide-hulu/master/smoke-idle.png` (thin wisp) · `smoke-speak.png` (S ribbon) · `smoke-point.png` (sideways drift) · `smoke-burst.png` (full glow cloud): smoke layers, kept separate. Idle/speak/point come from new smoke-only paintings in the approved v2 smoke look; the burst cloud is lifted from the approved v2 plate.
- `guide-hulu/hulu-idle|speak|point|burst.png`: each pose = the master rotated/tilted (idle 16.9°, speak 32.6°, point 33.8°, burst upright) + its smoke layer behind, with the smoke source at the mouth. `hulu-icon-1024/512`, `hulu-96/48/24` remade from the master. The 18/24 glyphs are unchanged.
- `guide-hulu/sheet.png` rebuilt (master shown bottom-left). The v2 painted set is archived in `guide-hulu/v2-painted-2026-11-21/`.
- Swapped into every C frame: `dir-c/*` (+ `overview.png`), `entry-screens/*` (+ `entry-family.png`), `yishi-yiwen-flow/*` incl. `cast.mp4/gif` and keyframes (+ `flow-overview.png`). `hulu.py` SCALE/ASPECT were reset so the gourd body keeps its on-screen size; layouts were not otherwise moved.

## 变爻 / 之卦 · 一事一问 step 3 (`yishi-yiwen-flow/bianyao/`)
- `a-step3-moving-line-1440.png`: 地天泰 ䷊ with 九三 moving. The line is lit, marked with a small gold ○, and the legend sits under the hexagram. The panel shows 卦辞 and the 九三 爻辞 with a plain-language reading.
- `b-keyframe-1-ben` / `b-keyframe-2-change` / `b-keyframe-3-zhi-1440.png` + `b-transition.mp4` / `.gif` (4 s): the moving yang line opens from the middle into a yin line, then 地泽临 ䷒ is named. `b-reduced-motion-1440.png`: the 之卦 is shown at once, and the changed line keeps a static gold glow.
- `c-side-by-side-1440.png`: 本卦 泰 → 之卦 临 with 卦辞 under each, the 九三 爻辞 and the 临 卦辞 with plain-language readings.
- `d-mobile-390.png`: the same as a compact stack.
- `e-states-rules-1440.png`: the no-moving-line state (泰, 六爻皆少, no 之卦, no "看它变成哪一卦" button) and a multiple-moving-lines reading table.
- **Derivation (checked)**: 泰 bottom-up is 阳阳阳 / 阴阴阴. 九三 changes, so the lower trigram becomes 阳阳阴 = ☱ 兑. ☷ over ☱ = 地泽临, the 19th hexagram.
- **Texts (checked 21 Nov against 维基文库《周易》泰 / 临; ctext.org refuses automated reads)**:
  - 泰：小往大来，吉亨。(shown as 「吉，亨。」, a punctuation variant)
  - 九三：无平不陂，无往不复，艰贞无咎。勿恤其孚，于食有福。
  - 临：元亨，利贞。至于八月有凶。
  The originals are shown intact. 「至于八月有凶」 is explained gently as change over time, not as a prediction.
- **Conventions used (design placeholder, not authority)**:
  - Three coins: 字 = 2, 背 = 3. 6 老阴 ×, 7 少阳, 8 少阴, 9 老阳 ○. Only 6 and 9 move.
  - Lines are drawn bottom-up.
  - Multiple moving lines follow the commonly cited 朱熹《易学启蒙》 rules:
    - 0 moving: 本卦卦辞
    - 1 moving: 「1 爻动：读本卦这一爻的爻辞。（之卦卦辞仅作参考，非朱熹原法）」. 朱熹 reads only the 本卦 moving line; the 之卦卦辞 stays on screen as reference and is labelled 仅作参考
    - 2 moving: both, the upper one leading
    - 3 moving: 本卦 and 之卦 卦辞, 本卦 leading
    - 4 moving: the 之卦's two unchanged lines, the lower one leading
    - 5 moving: the 之卦's one unchanged line
    - 6 moving: 乾 用九「见群龙无首，吉。」 / 坤 用六「利永贞。」, otherwise the 之卦卦辞
  **Checked by 问道罗浮 on 21 Nov** (`from-bots/wendao-luofu/bianyao-check-2026-11-21.md`): the rules for 0 and 2–6 moving lines, the 泰九三 → 临 derivation and all three quotes are correct. Only the 1-line rule was reworded (above). Schools differ; 朱熹 is the default. Before launch, every 卦辞 / 爻辞 across the 64 hexagrams must be checked against one named edition (e.g. 中华书局《周易正义》 or 朱熹《周易本义》), and that edition credited on the page.
- The cast flow (`step-2`, `cast.*`) still throws 泰 with no moving line. The 变爻 frames are the alternative state for a throw whose third line is 三背 (9).

## Pricing (Holly, 21 Nov 16:28)
- A fixed price per 30-minute session, about £25–60. There is no per-minute pricing anywhere.
- Step 5 master cards show 「30 分钟 · £28 / £38 / £55」, each tagged 示例. The footer reads 「每次 30 分钟固定价，约 £25–60」.
- The low-day 找师傅聊聊 option (desktop and mobile) reads 「30 分钟 · £25–60（示例）」.
- Step 4 has no price.
- No directory or price-filter frame exists yet. When one is built, its bands should sit inside £25–60 (e.g. £25–35 · £35–45 · £45–60).

## Files
- `compare.png`: the three homes side by side, labelled
- `dir-a-home-1440.png` · `dir-b-home-1440.png` · `dir-c-home-1440.png`: normal day, one intro open, 葫芦 present
- `dir-a-low-day-1440.png`: 「！」 tapped. The 葫芦 gives a qi burst and offers 今日化解小练习 (suggested, free) / 看详细解读 (free) / 找师傅聊聊 (paid; the A frame still shows £— / 次 and was not re-rendered), with the next step 「下一步：开始三分钟小练习」 and 「稍后再说」
- `dir-a-home-mobile-390.png` (home) · `dir-a-home-mobile-390-intro.png` (an intro tapped, as a bottom sheet)
- `entry-screens/`: `entry-1-yishi-yiwen-lake` 静湖 · `entry-2-mingpan-stars` 星野 · `entry-3-zhanbu-bamboo` 竹林 · `entry-4-tongling-peak` 云峰 · `entry-5-jinri-yishi-incense` 晨香 (all `-1440.png`) + `entry-family.png`. Each has the nav (current place lit), 「回到我的空间」, a 境界图 mini-map and the 葫芦
- `yishi-yiwen-flow/`: `step-1-question` · `step-2-cast` · `step-3-hexagram` · `step-4-ai-reading` · `step-5-masters` (all `-1440.png`), `cast-keyframe-1…4.png`, `cast.mp4` (960 px, 8.7 s), `cast.gif`, `cast-reduced.png`, `flow-overview.png`
- `guide-hulu/` (**v2, 21 Nov 14:24**: matches Holly's reference `design/holly-refs/hulu-reference-2026-11-21.png`, 「这才是我想要的设计感觉」):
  - Poses (transparent, cropped): `hulu-idle.png`, `hulu-speak.png`, `hulu-point.png`, `hulu-burst.png`
  - App icon: `hulu-icon-1024.png`, `hulu-icon-512.png` (`hulu-icon.png` = 1024), black with a thin gold border
  - Small sizes: `hulu-96.png`, `hulu-48.png`, `hulu-24.png`; simplified glyphs `hulu-glyph-18.png` and `hulu-glyph-24.png` for intro cards (`hulu-glyph-preview-96.png` shows the glyph enlarged)
  - `sheet.png` is laid out like the reference
  - The old amber-lacquer SVG set is backed up in `guide-hulu/old-lacquer-2026-11-21/`, with its source in `hulu-lacquer.py`
- `directions.md` · `motion-note.md`
- `src/`: `python3 src/render.py [all|hulu|homes|low|mobile|entry|flow|cast|compare|dirc]`. Needs google-chrome and ffmpeg. `hulu_master.py` builds every 葫芦 pose from ONE master gourd (`img/hulu/raw-master.jpg`) plus separate smoke plates (`img/hulu/raw-smoke-*.jpg`); the old per-pose keyer `hulu_key.py` is kept only for the archive. `bianyao.py` renders `yishi-yiwen-flow/bianyao/`. `hulu.py` places them in layouts (the 「占卜」 hover in C is mirrored so the smoke drifts toward the card). `build.py` holds the layouts. `img/raw-*.jpg` are the generated 意境 plates and `img/bg-*.jpg` the 1600 px graded versions
- `round1-2026-11-19/`: the 19 Nov game-room round, moved here untouched

## Brief mapping (21 Nov update)
1. **葫芦 guide (v2, per Holly's 14:24 reference)**: an ivory two-bulb 宝葫芦 with irregular gold-leaf patches and a small gold rim at the mouth. A red cord is knotted at the waist and a long red tassel hangs down-left. Soft painterly gold smoke with fine particles, on black. No face, not cartoon, not hard 3D.
   - Idle: tilted, with a thin S wisp.
   - Speaking: tilted further, releasing a flowing S ribbon.
   - Hover intro: tilted toward the card, with the wisp drifting sideways.
   - Low day: upright, inside a full glowing gold cloud.
   - It does the hover intros, the low-day help and the step guidance. 祥云 / C4 assets are not used.
2. **Floating features**: 玉印 (A), orbiting tokens (B) and hanging 题跋 (C). Each intro card covers what it is, what you get, time/cost and a next-step button.
3. **Entry 意境**: lake, stars, bamboo, peak and incense, all in one family: #0A0A0C night, gold light, mist, the same type and the same chrome.
4. **虚无境界**: the home keeps only nav, features, the draw, 运势, 五行, 「！」 and the 葫芦.
5. **一事一问**: first built in A, now restyled in C (A versions are in `yishi-yiwen-flow/a-style/`). Question → cast → 地天泰 ☷☰ (坤 over 乾, lines bottom-up: 初二三 yang, 四五上 yin) with 卦辞 「泰：小往大来，吉，亨。」 and 象 「天地交，泰。」 from 《周易》 → AI 解卦 (with 调整与建议 and "仅供参考") → three placeholder masters (师傅示例一/二/三, silhouettes, 示例 tags, 30 分钟 · £28 / £38 / £55 示例 prices, "待真实资料"). The paid step is a ghost button and 「先不用」 is always there.
- Coin method shown: 字 = 2, 背 = 3, so 7 = 少阳 and 8 = 少阴. The sample cast has no changing lines.

## Open points
- **Pick**: done. Holly locked C 山水留白 on 21 Nov at 14:54 (my round-2 recommendation had been A).
- **Imagery**: the 意境 plates and home skies are AI-generated mood plates (1024 px, upscaled). Production needs final art or higher-resolution renders. The C entry screens use new ink plates (`bg-ink-*.jpg`). The CSS darkening of the old bamboo plate only applies to the archived A style.
- **Master cards**: real practitioners, credentials, prices and booking rules are needed from the business. Nothing here is real.
- **AI 解卦 copy** is sample tone only. It needs a reviewed prompt and guardrails (no guarantees, no health or legal advice).
- **Changing lines (变爻)**: the design for 6 / 9 throws and the 之卦 is not shown yet.
- **Shake**: iOS needs a motion-permission prompt before DeviceMotion works. Press and hold is the fallback.
- **葫芦 master**: all poses are now one gourd, rotated. The master was generated at 768×1024 and upscaled 2× (cut-out 929×1768), so it is not a native 2048 painting; repaint at full size before print or very large use. The tassel is rotated with the body (no separate sway layer yet).
- **Background keying**: the poses are cut from black with a glow key. On the lighter mist in A, the smoke edges look slightly darker and the ivory reads warmer. On #0A0A0C it matches the reference.
- **18 px glyph**: it's a flat simplified mark (ivory bulbs, gold rim, red cord, gold wisp). It needs Holly's OK.

## Risks (C locked)
- The 意境 and ink plates are AI-generated at about 1.3k px and upscaled to 1600 with grain. Retina hero use needs higher-res or commissioned plates.
- The 18px glyph is approved (16:21). The master gourd is upscaled from 768×1024 (see the 葫芦 master risk above).
- Good-day bloom: Holly approved its softness on 21 Nov ("这个是我要的感觉").
- 五行 values, masters and prices are placeholders or example data.
- There is no bagua anywhere in these frames, so 先天 order does not come up. The 五行 ring uses 相生 order.
- The mobile low day dims the 题跋 heavily so the burst 葫芦 can sit over them.
