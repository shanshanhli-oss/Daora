# 命盘 v2 · design (C 山水留白)

**Status:** design only. Holly approves before any code is written.
**Built:** 25 Nov 2026, Design Graphic.
**Sources:**
- `from-bots/daora-3d/mingpan-v2-design-brief.md` (the master spec)
- `research/mingpan-v2-ia-wireframe-v2.png`
- `research/mingpan-vs-cece-analysis-2026-11-24.md` §7
- `from-bots/wendao-luofu/mingpan-v2-rule-check-2026-11-25.md` (问道罗浮's rule check, which overrides the brief's placeholders)

**Data:** only 示例 · 林小姐 (1990-06-15 clock time 10:30, female, Beijing; summer time UTC+9 deducted → standard time 09:30 UTC+8 · 庚午 壬午 辛亥 癸巳, unchanged). Every placeholder is marked 示例.

**PROTOTYPES, NOT THE ENGINE (v2.2 Codex H3; v2.4 Codex final check):** `src/compute.py`, `src/compute_v2.py`, `src/dayun_curve_v2.py` and `src/timeconv.py` are labelled PROTOTYPE in their file headers. The first three are hand-written fixtures for this one chart. Many values are hard-coded (relations, 格局, 神煞 picks, copy). They are **not engine code** and must not be ported as the engine; the engine has to compute everything generically and convert historical time zones / summer time.

`design/mingpan-v1/` was not touched. Its 38 files were sha256-checked before and after and are byte-identical.

## Frames

| File | What |
|---|---|
| `mingpan-v2-chart-1440.png` · `-fold` | 命盘 tab (tall + first screen) |
| `mingpan-v2-chart-params-open-1440.png` | 命盘 tab with 参数 open at the bottom |
| `mingpan-v2-flow-1440.png` | 流盘 tab: 8-column 本命 + 运势 table, 大运 curve strip, 流年 / 流月 / 今日 |
| `mingpan-v2-readings-L2-1440.png` | 解读 tab, ② 八字解读 selected |
| `mingpan-v2-readings-L3-1440.png` | 解读 tab, ③ AI 深度解读 selected |
| `mingpan-v2-chart-390.png` · `-fold` | mobile 命盘 |
| `mingpan-v2-flow-390.png` · `-fold` | mobile 流盘 (本命 4 ⇄ 运势 4 toggle) |
| `mingpan-v2-readings-390.png` · `-fold` | mobile 解读 |
| `mingpan-v2-chart-en-1440.png`, `mingpan-v2-readings-en-1440.png` | English (UK) versions |
| `wangshuai-popover.png` | 旺衰 gentle word → popover with the classical name (金 · 气敛 · 古称「死」) |
| `relations-detail.png` | 干支关系: main layer, 专业 layer, 2026 flow overlay, line language |
| `dayun-curve-detail.png` | 大运 curve, poetic labels, method, motion |
| `mingpan-v2-nohour-1440.png`, `mingpan-v2-nohour-390.png` | v2.2: 时辰不详 path — three-pillar chart, 时柱 greyed, what is hidden / softened |
| `mingpan-v2-nearjie-1440.png` · `-expanded`, `mingpan-v2-nearjie-390.png` · `-expanded` | v2.4: birth near a 节 (示例 · 陈先生, 6 min after 立春) — grey line above the 生辰表, 「看另一种排法」 expanded |
| `mingpan-v2-nearjie-en-1440.png` · `-expanded`, `mingpan-v2-nearjie-en-390.png` · `-expanded` | v2.5 addendum: the same near-节 page in English (UK), collapsed and with 「See the other chart」 expanded |
| `mingpan-v2-clockchange-1440.png`, `mingpan-v2-clockchange-390-twice.png`, `mingpan-v2-clockchange-390-missing.png` | v2.4 (Codex F2): clock time that happened twice / never appeared — gentle prompt under the time field, CN + EN |
| `mingpan-v2-ukclock-1440.png`, `mingpan-v2-ukclock-390.png` | v2.5: grey birth-details note for UK 1968–71 (UTC+1 all year) and double summer time (UTC+2), CN + EN |
| `colour-system.png` | palette, WCAG contrast, shape icons, monochrome mode, 土 v2 → v2.1 (#C9A16B → #BE8A5C) |
| `settings-drawer.png` | ⚙ drawer: 真太阳时, place / time zone / DST, 子时 rule, 虚岁 / 周岁, language, 拼音, monochrome, reduced motion |
| `masters-entries-v2.png` | 找师傅 in 11 topics + the directory pre-filter chips |
| `params-open-closed.png` | 参数 collapsed (default) vs open |
| `overview.png` | contact sheet of everything |
| `glossary.json` | 144 entries (v2.2): v1's 76 + 68 new, flagged `"v2": true`. Gentle words carry `old`, `pop_zh` and `pop_en`. |
| `data/example-chart-v2.json` | all v2 data: 自坐, 星运, 空亡, relations, 十神占比, 格局, 小运, 10 大运 with labels, 流年, 流月, today, params, 六亲, cross-check |

**Code** is in `src/`:
- `timeconv.py` converts clock → standard time (full datetime) and casts pillars; `test_timeconv.py` holds the golden tests (v2.3).
- `compute_v2.py` writes the data.
- `glossary_v2.py` writes the glossary.
- `build_v2.py` holds the components.
- `render_v2.py` renders the frames. Run `python3 render_v2.py` (jobs: chart params flow readings mobile en nohour boards).
- `overview_v2.py` builds the contact sheet.

`build_v2.py` imports a copy of the v1 builder (`src/build_mingpan.py`), so v1's nav, tiba, 白话 cards, askm and closing are reused unchanged.

## What carried over from v1

- C 山水留白: ink mountains, the star field, a vertical title column with seals, and gold hairlines.
- The dotted-underline glossary, with a popover on desktop and a bottom sheet on mobile, and the 葫芦 「点任何术语，我来解释。」.
- The 白话 reading after every section, followed by its 找师傅 line (`/masters?shushu=八字命盘&topic=…&from=mingpan`, 「30 分钟 · £25–60 示例」).
- v1's data and the 问道罗浮 v1 fixes:
  - 起运 wording
  - 五行 by 旺相休囚死: 木 4 · 火 31 · 土 10 · 金 24 · 水 31; support ratio in the data only → 身偏弱 (no % on the page)
  - 周岁 in EN
- The 下一步 close (一事一问 · 请师傅细看).
- The mobile bottom tab bar.

## What changed (the 8 locked decisions + 问道罗浮)

1. **Three tabs: 命盘 / 流盘 / 解读.** On desktop they sit in a sticky segmented pill under the hero; on mobile they are a sticky 3-segment control under the nav.
2. **命盘 tab, in order:**
   - ① 一眼看懂
   - 生辰表 (干神 / 天干 / 地支 / 藏干 / 支神 / 纳音, then 「展开专业行」 for 空亡 / 星运 / 自坐 / 神煞)
   - 干支关系
   - 五行 (pentagon with 生 arrows and a grey dashed 克 star + gentle 旺衰 words; no % and no meter since v2.1)
   - 十神占比 (10 bars in 5 groups, words only)
   - 格局喜用 (with 「一种看法 · 流派不一」)
   - 神煞 (grouped 贵人 / 才艺 / 行动 / 提醒)
   - 六亲
   - 参数, collapsed at the very bottom
3. **⚙ 设置 chip** next to the name opens a right-hand drawer (mobile: ⚙ at top right).
4. **Colour:**
   - 金 is now 橙金 #F5A623.
   - ② layer = 青瓷 #9FD0C8, used only on the card's left rule and the 「八字」 seal label.
   - ① = #E9DFCB, ③ = #B49AE0.
   - 土 is #BE8A5C from v2.1 (was #C9A16B) and always comes with its character + □.
   - Every element has a shape: 木 line, 火 triangle, 土 square, 金 circle, 水 wave.
5. **Three reading layers, all free.** No locks, no 解锁, no prices except the masters' 「£25–60 示例」.
6. **No scores on 大运.** A smooth curve with two-line poetic labels (from the stem's 十神, per 问道罗浮) scrolls with the cards. There is no y-axis and there are no numbers.
7. **流盘 goes down to 流月 + 今日** (示例日期 2026-11-25 · 癸卯日). It includes 小运 (壬辰 辛卯 庚寅, 1990–1992). No 合盘, no community.
8. **找师傅 in every section,** always after the value has been given. There are 11 topics, and the AI reading cards use their own line 「AI 是参考，真人师傅能陪你细聊」 (`from=mingpan-ai`).

**From 问道罗浮 (overrides the brief):**
- **Relations.**
  - Main layer: 巳亥冲 「相对，变动多」, 午午自刑 「自我较劲」, and 午亥暗合 「暗中相连」 (丁壬 + 甲己; the year-午 arc is thinner and fainter, 「隔柱，力较弱」) — v2.2 wording per 问道罗浮's 正见 rulings.
  - 专业 layer: 巳午半会 (缺未) and the in-pillar combinations 壬午 (丁壬) and 癸巳 (戊癸).
  - 流盘 2026: 丙辛合, 丙壬冲 (v2.2), 三午自刑, 午亥暗合加重. 大运 戊寅 × 本命 is listed separately (v2.2).
  - The page says 三合 / 六合 / 六害 / 破 are absent (「无」).
- **格局.** 七杀格 · 身偏弱 · 用神 土 (己土 best) · 喜 金 · 忌 火 and 木 · 水 is a 闲神. 正格 七杀格, 外格 does not form, 调候 己土 and 壬水.
- **Two separately named rows.**
  - 自坐: 沐浴 / 胎 / 沐浴 / 胎.
  - 星运: 气弱 / 气弱 / 沐浴 / 静歇 (古称 病 / 病 / 沐浴 / 死) — v2.2: 气弱 replaces v2.1's 渐缓.
- **Gentle words.**
  - 旺相休囚死 → 当令 / 得助 / 休养 / 受制 / 气敛; EN In season / Rising / At rest / Held back / Gathered in.
  - 死 → 静歇, 墓 → 入库, 绝 → 受气.
  - 羊刃 → 锋芒, 亡神 → 暗耗 / Quiet drains, 劫煞 → 突变 / Sudden turns (v2.2; 深谋 / 机变 withdrawn).
  - The classical name shows only inside the popover or in a small grey note.
- **十神占比.** 比劫 1.3 · 食伤 2.7 · 财 0.3 · 官杀 2.0 · 印 0.7 (total 7.0). The page shows only bar length and words: 食伤 偏重 · 官杀 较多 · 比劫 适中 · 印 少一些 · 财 气淡一些. Percentages (19 / 39 / 4 / 29 / 10) are in the json as `percent_readme_only` and are not displayed.
- **六亲** uses the plain wording from the file.
- **十神 shorthand.** The brief's single-character shorthand (杀, 枭) is not used. Cards show full names (七杀, 偏印) so nothing reads harsh.

## Conflicts and how they were resolved

| # | Between | Conflict | Resolution |
|---|---|---|---|
| 1 | Parent's line "no scores or percentages anywhere" vs brief + wireframe | Brief and wireframe keep 五行 % and the 34% strength meter | **Closed (v2.1): Holly's default — no % and no meter anywhere.** |
| 2 | Brief vs 问道罗浮 | Brief's 地势 row | Renamed **星运**, plus a separate **自坐** row (问道罗浮) |
| 3 | Brief vs 问道罗浮 | 休 = 平稳; EN Supported / Steady / Resting | 休 = **休养**; EN Rising / At rest / Gathered in (问道罗浮) |
| 4 | Brief vs 问道罗浮 | Brief wants 10 十神 bars; the file gives 5 group values | 10 bars, visually grouped into 5, with one word per group |
| 5 | Brief vs 问道罗浮 | Brief's 关系 and 格局 placeholders were 示例 | Replaced with the confirmed rules; 午亥暗合 added. 示例 tags removed from those, kept 「一种看法 · 流派不一」 |
| 6 | Wireframe vs brief | The wireframe shows ② / ③ as separate pages | One 解读 tab with ① on top and a segmented ② \| ③ control, as the brief describes |
| 7 | Brief vs 问道罗浮 | Only 死 / 墓 / 绝 get gentle names | **Closed (v2.2):** 病 → **气弱 / Weakened** (问道罗浮 正见 rulings Z5; v2.1's 渐缓 withdrawn). 衰 EN = Past peak. |

## Open placeholders (all marked on the page)

- 格局 mini cards: settled in v2.1 (问道罗浮 copy for 七杀格 · 身偏弱 · 用印).
- 命卦 艮卦 (西四命, 八宅 female formula) → shown in 参数, marked 示例 (v2.1, working below).
- 大运 curve shape: settled in v2.1 (问道罗浮 algorithm v2; see below).
- 丙辛合 copy: settled in v2.1 (「承诺与责任靠近」).
- 1990 China summer time: **closed in v2.2** — deducted automatically (tzdata), shown as 「夏令时已扣除 · 标准时 09:30」.
- The ③ AI texts are design copy written to the brief's length and tone, not model output.
- Share card: not made, by decision (v2.1).

## Component specs (desktop 1440 / mobile 390)

- **Tab bar:** pill 3 × 140 px, active = gold gradient, sticky under the nav. Mobile: full-width 3-segment control, sticky at top: 56 px.
- **Layer card:** `#17161B`, radius 4 / 12, 3 px inset left rule in the layer colour, label chip ① / ② / ③. Only ② uses 青瓷.
- **生辰表:** 150 px row labels + 4 columns. The 日柱 column has a gold frame. Specialist rows toggle under 「展开专业行」. Mobile: 44 px labels, 34 px glyphs.
- **Relations SVG:** branches at y 200, gold solid arcs above (合 / 暗合), coral dashed arcs below (冲 / 刑). Labels are always outside the arcs. Mobile: a mini SVG + a tappable list.
- **五行:** 440 px pentagon (nodes show the 十神 group, no %). Ink-brush bars + the gentle word with a dotted underline. No numbers (v2.1).
- **大运 strip:** 小运 card + 10 cards of 104 px with a 10 px gap. The curve SVG and the labels share the scroll container. Edge masks, ‹ › arrows, a gold scroll track. The current card is gold-framed with a 「当前大运」 tag.
- **流月:** 12 cells, current = gold frame + 「本月」. The 今日 card is tagged 示例日期.
- **解读 ②:** 2-column grid. Each card has a line icon + glyph + 十神 + position, then a grey definition box (30–60 字), a 白话 (80–150 字) and 「展开全文 (全文免费)」. Group cards in 5 columns follow.
- **解读 ③:** the first theme card is shown open (~620 字, 4 subheads, chart citations highlighted gold). Each card ends with the footer 「AI 生成 · 仅作参考 · 不替你做决定」 + `ask_ai`. A 问葫芦 input sits at the bottom. 作息与身心 explicitly gives no medical advice.
- **⚙ drawer:** 440 px, right side, the page dims to 45%.

## Data method and the three-library cross-check

> **PROTOTYPES, NOT THE ENGINE.** `src/compute.py`, `src/compute_v2.py`, `src/dayun_curve_v2.py` and `src/timeconv.py` only produce the design fixtures for these frames. The engine must be written from the rules below and pass `src/test_timeconv.py`-style golden tests of its own.

**Time rules (v2.4, Codex R1 / F1 / F2):** the clock time is read in its IANA zone (tzdata). **Year and month pillars and 起运** come from the absolute birth moment (UTC) compared with the 节 moments (lunar_python's 节 table is on the Beijing clock, so the moment is expressed as UTC+8 before casting). **Day and hour pillars** come from **UTC + the place's fixed meridian offset** (UK 0° = GMT, China 120°E = UTC+8; v2.5, 问道罗浮 v2.4 supplementary ruling), never from `utcoffset() − dst()` — tzdata reports only +1 h of 'dst' in UK double summer time and stores 1968-10-27 → 1971-10-31 London as standard +1 / dst 0. The date can change. True solar time, if switched on, changes only the day/hour path and is never used for 节 decisions. Clock times that never appeared or appeared twice are detected and the user is asked (see v2.4, F2).

**起运, counted to the minute (v2.4, Codex F7) — the method the engine must use:**
1. Distance = exact time from the birth moment (UTC) to the previous 节 (大运 backward: 阳年女 / 阴年男) or the next 节 (forward: 阳年男 / 阴年女), in seconds.
2. Traditional conversion: 3 days = 1 year · 1 day = 4 months · 1 时辰 (2 h) = 10 days, i.e. 1 hour = 5 days · 1 minute = 2 hours. Months are 30 days and years 360 days. Equivalently: **life offset = distance × 120**.
3. Split the offset into years, months (30 d), days, hours, minutes. Add years + months on the calendar to the local standard birth time (day clamped to month end), then add days, hours, minutes. The result is 交运, on local standard time.
4. Example chart (示例 · 林小姐, 女, 庚 = 阳年 → backward to 芒种 1990-06-06 06:46:18 Beijing): distance 9 d 2 h 43 m 42 s → ×120 → **3 y 0 m 13 d 15 h 24 min** → **交运 1993-06-29 about 00:54**. Display stays 「出生后约3年0个月13天起运（1993 · 06 · 29 交运）」. (lunar_python `getYun(gender, 2)` rounds differently: 13 d 16 h, 01:30; not used.)
5. Golden cases: London 2000-06-20 00:30 BST 女 → 4 y 10 m 12 d, 交运 2005-05-02; London 1985-01-10 12:00 女 → 1986-09-22 (both from the UTC moment).

- **lunar_python 1.4.9:** EightChar, Yun (女, 起运 1993-06-29 by the count above), getDaYun(11), getXiaoYun, getLiuNian, getLiuYue, TaiYuan / MingGong / ShenGong / TaiXi + 纳音.
- **自坐 and 星运:** the 12 长生 table, 阳干 counting forward and 阴干 backward (《三命通会》). 星运 is asserted equal to v1's dishi.
- **十神占比:** stems 1.0, hidden stems weighted by their main / middle / residual qi. Group totals are asserted against 问道罗浮's values.
- **Cross-check:** **sxtwl 2.0.7** and **lunar-javascript** (node) agree on the 大运, 小运, 流年, 流月 (2026 庚寅…辛丑), today (癸卯日 · 己亥月), 胎元 / 命宫 / 身宫 / 胎息, 星运 and 旬空. 自坐 and the 十神 groups match 问道罗浮 by hand. Details are under `cross_check_v2` in the json.

## Motion and reduced motion

| Element | Motion | `prefers-reduced-motion` |
|---|---|---|
| Tab switch | 220 ms crossfade + 8 px slide | Instant swap |
| Relations arcs | Drawn in sequence, 500 ms | Full arcs shown at once |
| 大运 curve | Drawn left → right in 600 ms, then scrolls to the current step (420 ms) | Static curve, positioned directly on the current step |
| Glossary / 旺衰 popover | 160 ms fade + 4 px rise | Appears with no movement |
| ⚙ drawer | Slides in 260 ms, the backdrop fades | Appears, no slide |
| 找师傅 hover | Brightens + arrow moves 3 px | Brightens only |
| 展开全文 / 专业行 | Height eases 240 ms | Instant |
| 看另一种排法 (near-节, v2.4) | Comparison panel opens with a 240 ms height ease; 整页切换 crossfades 220 ms | Instant open / swap |
| 调钟提示 (clock change, v2.4) | Opens under the time field: 200 ms fade + height ease | Appears at once, no movement |

## Open questions for Holly (v2) — all resolved in v2.1

See "v2.1 changes" below.

## v2.1 changes (25 Nov)

Holly approved the v2 design on 25 Nov 20:04 (UK time). These are her recommended defaults plus 问道罗浮's settled items (`from-bots/wendao-luofu/mingpan-v2-open-items-2026-11-25.md` and `dayun-curve-reference-2026-11-25.py`). `mingpan-v1` is still byte-identical.

1. **No percentages and no 34% meter, anywhere.**
   - Removed from the pentagon labels, the 旺衰 bars, the 强弱 meter, the 格局 chip, the mobile and EN frames, and the 旺衰 detail board.
   - The bars (length only), the gentle words and 「身偏弱」 stay. The 强弱 line now reads 「读作身偏弱：同类的金与生你的土，合起来比火、水、木少一些。」
   - The 设计示例 scoring note was removed, and 「各约三成」 became 「最多」.
   - The json still holds the numbers for the cloud agent; they are not displayed.
2. **病 → 渐缓 / Easing** (问道罗浮 open-items §4). This replaces my own earlier proposal (调息).
   - Pop-up text is used verbatim: 「「渐缓」古称「病」，是十二长生的第七步……和身体健康无关。」 / "Easing, classically called 病 …".
   - The 星运 row now reads 渐缓 / 渐缓 / 沐浴 / 静歇. **Checked against the data:** the json `xingyun` is 病 / 病 / 沐浴 / 死, and `stage_gentle` maps it to exactly that. No mismatch.
   - The 流盘 table also shows 流年 丙午 星运 = 渐缓.
   - 衰 stays as 衰.
3. **土 = #BE8A5C everywhere.**
   - Applies to the css tokens, every frame, `colour-system.png` (now titled v2.1, showing old vs new) and the json `ui_tokens.wuxing_colours`.
   - Contrast: **6.6:1 on #0A0A0C**, 6.0:1 on the #17161B card. Both pass AA at body size. The character + □ stay.
4. **命卦, 八宅 school, shown in 参数, marked 示例.**
   - Working for 示例 · 林小姐 (female, born 15 Jun 1990): 15 Jun is after 立春 (4 Feb 1990), so the solar year is **1990**.
   - Female formula (1900s): (last two digits − 4) mod 9 = (90 − 4) mod 9 = 86 mod 9 = **5**.
   - Cross-check with the digit-sum method: 9 + 0 = 9; 9 + 5 = 14; 1 + 4 = **5**.
   - Gua 5 is not a trigram; for women it is lodged at 艮 (Lo Shu 8).
   - Result: **艮卦 · 西四命**.
   - (For comparison, the male formula would give 10 − 9 = 1 → 坎, 东四命; not used.)
5. **No share card.** Decided; it will not be made.
6. **大运 curve redrawn with 问道罗浮's algorithm v2.**
   - Ported unchanged to `src/dayun_curve_v2.py`. `check()` asserts all 20 values against their table, and `compute_v2.py` stores `dayun10[i].curve = {s, b, y1, y2, mean, notes}`.
   - Weights: 土 +2 · 金 +1 · 水 0 · 火 −1 · 木 −1.5. Branches are split by hidden stems.
   - Interactions with the natal chart: 干合 ×0.5, 六合 ×0.7, 冲 ×0.7 plus 冲去 (clamped to ±1), and 成局.
   - Two points per step: 前五年 = .7s + .3b at year 2.5; 后五年 = .3s + .7b at year 7.5.
   - Fixed scale ±1.25 since the follow-up (was ±2), no auto-stretch; see item 9. Fritsch–Carlson monotone cubic. Card dots sit at each step's mean, with a faint dashed "level" line.
   - **Shape:** 庚辰 is the high point (highest step mean). 己卯 runs high then falls. The second half of 戊寅 dips slightly. 丁丑 recovers in its second half. 乙亥 is the lowest step.
   - **Note:** the single highest point is 己卯's first half (+0.95, just above 庚辰's +0.92), and the single lowest point is 甲戌's first half (−0.63). By step average, 庚辰 is highest and 乙亥 lowest, which is how the page reads.
   - Labels are unchanged and no numbers are shown. The method line on the page is their suggested wording.
7. **格局 cards** now use 问道罗浮's copy for 七杀格 · 身偏弱 · 用印, exactly (CN on the chart frame, EN on chart-en).
   - The 示例 · 待确认 tags were removed. 「一种看法 · 流派不一」 stays under the cards.
   - The EN card titles were mine. After the follow-up they read: Everyday tips / **Paths that may suit you** / People you feel at ease with (item 9).
8. **丙辛合** main-layer wording is now 「承诺与责任靠近」 / "Commitments come closer". The pop-up text is theirs, verbatim.
   - Updated in the 流盘 chips, the pop-up note under the chips, the 2026 reading, ① 一眼看懂 (CN + EN), the ③ 今年与这步大运 card, mobile 流盘 and `relations-detail.png`.

9. **Follow-up from 问道罗浮 (25 Nov, `from-bots/wendao-luofu/mingpan-v2.1-followup-2026-11-25.md`).**
   - **EN card title:** "Directions that may suit you" → **"Paths that may suit you"**. "Directions" could read as compass directions. The other two titles stay.
   - **Curve copy is judged on step averages.** 庚辰 is 最顺 and 乙亥 is 最平 (`compute_v2.py` asserts this). The half-step points only shape the line and are never called the highest or lowest. No numbers appear on the page.
   - **In-step line in each step's pop-up** (`dayun10[].curve.pop`, `pop_source`; logic in `dayun_curve_v2.pop_line`). Lines marked 罗 are 问道罗浮's wording; the rest are derived from the y1 → y2 halves in the same style:
     - 辛巳: 前五年顺，后五年稍缓。
     - 庚辰: 十年都顺，是十步里最顺的一步。
     - 己卯: 前五年顺，后五年转平。(罗)
     - 戊寅: 前五年较顺，后五年转平。
     - 丁丑: 前五年平稳，后五年转顺。
     - 丙子: 前五年平稳，后五年渐顺。
     - 乙亥: 十年都平一些，是十步里最平的一步。
     - 甲戌: 前五年平一些，后五年回升。(罗)
     - 癸酉: 前五年较顺，后五年更顺。
     - 壬申: 十年平稳偏顺。
   - How a half is worded: y ≥ 0.6 is 顺, 0.3–0.6 is 较顺, −0.3–0.3 is 平稳, and below −0.3 is 平一些. When the change is under 0.25, or the word stays the same, the line says 十年都…. 庚辰, 乙亥 and 壬申 were then hand-tuned.
   - `dayun-curve-detail.png` shows the 己卯 pop-up open. Its reason line is 「己土偏印透出，前五年得力；卯木伤土，后五年转平」, taken from their table note 「前好后平，卯木伤土」. The side table now lists every step's line. The expanded 戊寅 reading on flow (desktop and mobile) ends with 「步内：前五年较顺，后五年转平。」
   - **Scale:** fixed at ±1.25 for every chart (`dayun_curve_v2.SCALE`). y is clipped at ±1.25, and pixel offset = y / 1.25 × half-height (30 px). The example chart has no values beyond the range.
   - **Height check:** max |y| = 0.95 (己卯 前五年). I parsed the rendered SVG paths in `flow`, `m-flow` and `dayun-curve-detail`: the furthest point sits 22.8 px from the level line out of 30 px, which is **76.0%**. The old ±2 scale used 47.5%.

10. **Pop-up copy check from 问道罗浮 (25 Nov, `from-bots/wendao-luofu/dayun-popover-copy-check-2026-11-25.md`).** Applied exactly; this supersedes the matching lines in item 9.
   - 癸酉 → 「前五年平稳偏顺，后五年更顺。」 (+0.30 is weaker than 戊寅's +0.49, so 「较顺」 would make them read the same.)
   - 己卯 → 「前五年顺，后五年转平。」 (unchanged)
   - 甲戌 → 「前五年平一些，后五年回升转顺。」
   - The other seven lines stay. 癸酉, 己卯 and 甲戌 are now marked 罗 in `dayun_curve_v2.GIVEN`.
   - The 己卯 reason line is now 「运干己土是偏印，生扶日主，前五年得力；运支卯木是偏财，木克土，印受牵制，后五年转平。」 The old line misused 透出 for a 大运 stem; see below.
   - **透出 rule:** 透出 is used only for natal 藏干 that appear as 天干, never for 大运. I grepped the copy, the JSON and the glossary and made two fixes:
     - The 己卯 reason line above.
     - 六亲 reading (chart frames): 「时柱食神透出」 → 「时干癸水是食神」. 癸 isn't hidden in any natal branch (午 午 亥 巳), so it doesn't count as 透出.
   - The remaining uses are correct: 庚金透干 (庚 is hidden in 巳), 月干已透壬水 and 壬水伤官透出 (壬 is hidden in 亥), and 丁、己都不透 (about 午). `glossary.json` has none.
   - Every pop-up ends with 「一种看法 · 流派不一」. In the 己卯 pop-up it now sits alone on the last line. I also added it to the bottom of the expanded 戊寅 reading on flow (desktop and mobile).
   - There are no English versions of these lines (the EN frames have no 大运 strip), so there was nothing to update.
   - Re-rendered and checked with Read: `dayun-curve-detail.png`, `mingpan-v2-flow-1440.png`, `mingpan-v2-flow-390.png` (+ `-fold`). These were also re-rendered for the 透出 fix: `mingpan-v2-chart-1440.png` (+ `-fold`), `mingpan-v2-chart-params-open-1440.png`, `mingpan-v2-chart-390.png` (+ `-fold`). Plus `overview.png` (earlier reports called it `mingpan-v2-overview.png`; that file does not exist).

**Changed files (v2.1)**

Data and code:
- `data/example-chart-v2.json`: stage_gentle 病 → 渐缓; dayun10[].curve; 命卦_note / 命卦_school; geju.cards; flow_2026 丙辛合 gentle + pop; ui_tokens.
- `glossary.json`: 137 entries; 渐缓 added with old / pop_zh / pop_en.
- `src/compute_v2.py`, `src/glossary_v2.py`, `src/build_v2.py`
- `src/dayun_curve_v2.py` (new; follow-up: SCALE = 1.25, pop_line, extremes)
- Follow-up frames: `dayun-curve-detail.png`, `mingpan-v2-flow-1440.png`, `mingpan-v2-flow-390.png` (+ `-fold`), `mingpan-v2-chart-en-1440.png`, `overview.png`; data `data/example-chart-v2.json`

Frames (all re-rendered and checked with Read):
- `mingpan-v2-chart-1440.png`, `mingpan-v2-chart-1440-fold.png`, `mingpan-v2-chart-params-open-1440.png`
- `mingpan-v2-flow-1440.png`
- `mingpan-v2-readings-L2-1440.png`, `mingpan-v2-readings-L3-1440.png`
- `mingpan-v2-chart-390.png` (+ `-fold`), `mingpan-v2-flow-390.png` (+ `-fold`), `mingpan-v2-readings-390.png` (+ `-fold`)
- `mingpan-v2-chart-en-1440.png`, `mingpan-v2-readings-en-1440.png`
- `wangshuai-popover.png`, `relations-detail.png`, `colour-system.png`, `settings-drawer.png`, `masters-entries-v2.png`, `dayun-curve-detail.png`, `params-open-closed.png`
- `overview.png`
- `README.md`

## v2.2 changes (25 Nov)

Sources: Codex's review (`from-bots/codex/mingpan-v2-review-2026-11-25.md`) and 问道罗浮's 正见 rulings (`from-bots/wendao-luofu/zhengjian-rulings-codex-review-2026-11-25.md`, which win on any conflict; final CN/EN text applied exactly). `mingpan-v1` untouched.

### Codex bug / logic items

| ID | Fix |
|---|---|
| **H1** Summer time | `compute.py` converts with tzdata (`Asia/Shanghai`): 1990-06-15 10:30 is UTC+9 (DST) → **standard time 09:30 UTC+8**. Asserted in code. Pillars unchanged (09:30 is still 巳时): 庚午 壬午 辛亥 癸巳 — checked in lunar_python 1.4.9, sxtwl 2.0.7 and lunar-javascript. 旬空 戌亥 / 寅卯 unchanged; 起运 unchanged (3 y 0 m 20 d, 1993-07-05; 节 distance 9.16 → 9.11 days). json `person`: clock_time, standard_time, tz, utc_offset +9, dst, dst_note. Hero, ⚙ drawer and 参数 show 「夏令时已扣除 · 标准时 09:30（UTC+8）」. The old 示例 · 待确认 DST note is gone. |
| **H2** 时辰不详 | New frames `mingpan-v2-nohour-1440.png` / `-390.png`. ⚙ and the input have a 「时辰不详」 toggle. Three-pillar chart; 时柱 greyed with 「时辰不详」. Hidden: 小运, 命宫, 身宫, 时柱 十神 / 藏干, 六亲 · 晚年. Softened (marked 「按三柱估算」): 五行, 十神占比, 身强弱, 格局, 起运 (「约 3 岁起运（按当日正午估算）」), 大运 curve. Lost from relations: 巳亥冲, 巳午半会, 癸巳 柱内自合; 神煞 驿马. Line: 「补上出生时辰后，时柱和部分解读会更完整。」 Three-pillar 五行: 火 金 水 土 木, still 身偏弱. Data in json `no_hour`. |
| **H3** compute_v2 is a fixture | Docstrings in `compute.py`, `compute_v2.py`, `dayun_curve_v2.py` and this README say **example only, hard-coded, not engine code**. |
| **H4** Missing relations | 2026: **丙壬冲** added (流年丙 × 月干壬) with 问道罗浮's text 「直言与规矩之间要拿捏」. 大运 戊寅 × 本命 added everywhere (流盘 chips, expanded 戊寅 pop-up, relations board): **戊癸合** (时干), **寅亥合** (日支), **寅巳刑** and **寅巳害** (时支), **寅午半合火局** (年支 / 月支, and 大运寅 × 流年午). `dayun_curve_v2.links()` builds the list and `check_links()` asserts that the 「计入曲线」 set equals exactly what `step()` uses (干合, 六合, 冲, 成局). 刑, 害 and 半合 are shown but tagged 「不计入曲线」. **Flag:** if they were counted, values would change (e.g. 戊寅 寅午半合 adds 忌 fire). 问道罗浮's table was **not** changed — his call. |
| **M1** 空亡 | Both shown: day-based 寅卯 primary (「空 · 日查」), year-based 戌亥 secondary (「空 · 年查（辅）」). Natal row 「空亡 日查为主」; 流盘 table has a 空亡 row per column. Gentle line 「落空亡，传统上说这方面来得慢一些」. |
| **M2** 子时 | Drawer shows the effect: 晚子时不换日 (default) — 1990-06-15 23:30 → 辛亥日 · **庚子时** (not 戊子); 子时换日 → 壬子日 · 庚子时. json `zi_rule`. |
| **M3** True solar time | Drawer / 参数: longitude only (≈ 09:15 for Beijing), off by default; 均时差 is a later option. |
| **M4** 流月 | Labelled by 节 with start dates (寅月 立春 2/4 … 子月 大雪 12/7, 丑月 小寒 2027-01-05). Current month by 节 interval: 亥月 (立冬 11/7 起). |
| **M5** Southern hemisphere | Documented as a setting: 「南半球 · 月令对冲」, default off, labelled 少数流派 (json `notes_v22.southern_hemisphere`). |
| **M6** 节 precision | **Not changed** (not requested). 起运 stays on lunar_python sect 1 (1993-07-05); sect 2 would give 3 y 0 m 18 d 16 h. Open. |
| **M7** Stale README | Rewritten above: 土 #BE8A5C, no % / no meter, 星运 气弱, relations wording, curve 木 −1.5 two points ±1.25, 格局 cards and 丙辛合 filled, 144 entries, DST closed, overview filename. |
| **M8** 巳 藏干 | One table everywhere: **丙 0.6 · 庚 0.3 · 戊 0.1** (问道罗浮). Curve re-run: **only 辛巳 changed**, +0.72 / +0.35 → **+0.68 / +0.25** (0.679 / 0.251). Other nine steps identical; extremes still 庚辰 (most smooth) and 乙亥 (flattest). 五行 / 十神 unchanged (they already used 丙庚戊). 辛巳 pop-up 「前五年顺，后五年稍缓。」 kept (pinned). |
| **M9** Glossary | 病 entry and 渐缓 removed; 气弱 added; 衰 EN Past peak; all 12 长生 EN labels unique; 十二长生 text says four gentle names. 旺相休囚死 EN list: **held** (tied to Z9). |
| **L4** Lock wording | Removed: 「三层全部免费，全文直接展开。」 / "All three layers are free to read in full." |
| L1, L2, L3, L5, L6 | Not requested; unchanged (L5: provenance line in the 暗合 pop-up is still there). |

### 正见 items (问道罗浮's rulings)

| ID | Fix |
|---|---|
| **Z1** 劫财 | Back to 竞争 / 资源被分走: definition 「…代表同辈与竞争。与人并肩，也与人相争的力气。」, reading copy about 竞争与界限. (The 大运 劫财 label 「并肩竞逐 · 分享共成」 is unchanged — flagged.) |
| **Z2** 冲 | Neutral. 巳亥冲 main layer 「相对，变动多」 / "Opposed, more change"; glossary pop-up as ruled. |
| **Z3** 刑 | Four types (恃势 / 无恩 / 无礼 / 自刑). 午午自刑 「自我较劲」 / "Inner friction"; 寅巳刑 「势强相争」. |
| **Z4** 亡神 / 劫煞 | 亡神 → 暗耗 / Quiet drains; 劫煞 → 突变 / Sudden turns. 羊刃 → 锋芒 stays. |
| **Z5** 病 | 气弱 / Weakened (replaces 渐缓); 星运 row 气弱 / 气弱 / 沐浴 / 静歇; 衰 EN Past peak; no duplicate EN. |
| **Z7** 伤官 | 伤官克正官 added (伤官见官 entry, women's-chart line about the partner star). |
| **Z8** 偏印 | 枭神夺食 added: glossary entry, and the 十神占比 summary in the ② readings tab (「偏多时传统上会压住食神（枭神夺食），本盘印少，不算明显」). Not in the 格局 line on the chart (corrected in v2.3, Codex R8). |
| **Z10** zodiac | EN "animal sign(s)" everywhere. |
| **Z11** energy / 能量 | EN 气 / reserves; 能量 removed. |
| **Z12** Personality | EN card title "Temperament & strengths"; CN 性情与所长. |
| **Z16** 用神 | Labelled 「用神（扶抑取用）」 / "Useful element (balancing method)" on chart, mobile, EN, readings and 大运 copy. |
| **Z17** 午亥暗合 | Rationale 丁壬合 + 甲己合; year-午 arc thinner and fainter with 「隔柱，力较弱」. |
| **Z18** 六亲 ages | Main layer shows only 早年 / 青年 / 中年 / 晚年. Pop-up: 「约 1–16 / 17–32 / 33–48 / 49 岁以后（每柱约十六年，流派不一）」. |
| **Z19** 身宫 | Marked 「一说」 in 参数 and glossary. |
| 2026 丙壬冲 | 「直言与规矩之间要拿捏」 + ruled pop-up text. |
| **Held (not in the rulings)** | Z6 (harsh EN names 七杀 / 伤官 / 劫财), Z9 (受制 / 囚 mechanism and the 旺相休囚死 EN list), Z13 (五常), Z14 (申时 傍晚 wording), Z15 (「深情」 in the 暗合 pop-up). Unchanged. |

**My own wording, not ruled** (专业层 only, for 问道罗浮 to check): 戊癸合 / 寅亥合 「相连 · 牵住」, 寅巳害 「需要留意的牵动」, 寅午半合火局 「火势更旺」, 无恩 「恩义需经营」, 无礼 「礼数需留意」.

**Changed files (v2.2)**

Data and code: `src/compute.py`, `src/compute_v2.py`, `src/dayun_curve_v2.py`, `src/glossary_v2.py`, `src/build_v2.py`, `src/render_v2.py`, `src/overview_v2.py`, `data/example-chart.json` (person, yun.jie.days), `data/example-chart-v2.json`, `glossary.json` (144 entries).

Frames (all re-rendered, checked with Read): `mingpan-v2-chart-1440.png` (+ `-fold`), `mingpan-v2-chart-params-open-1440.png`, `mingpan-v2-flow-1440.png`, `mingpan-v2-readings-L2-1440.png`, `mingpan-v2-readings-L3-1440.png`, `mingpan-v2-chart-390.png` (+ `-fold`), `mingpan-v2-flow-390.png` (+ `-fold`), `mingpan-v2-readings-390.png` (+ `-fold`), `mingpan-v2-chart-en-1440.png`, `mingpan-v2-readings-en-1440.png`, **new** `mingpan-v2-nohour-1440.png`, `mingpan-v2-nohour-390.png`, `wangshuai-popover.png`, `relations-detail.png`, `settings-drawer.png`, `params-open-closed.png`, `dayun-curve-detail.png`, `colour-system.png`, `masters-entries-v2.png`, `overview.png`, and this `README.md`.

## v2.3 changes (25 Nov)

Sources: 问道罗浮's v2.2 rulings (`from-bots/wendao-luofu/mingpan-v2.2-rulings-2026-11-25.md`, final CN/EN text used exactly; wins on any conflict) and the "Re-check v2.2" section of Codex's review. Where Codex's Z1, Z6, Z9, Z13–Z15 overlap the rulings, the rulings were applied. `mingpan-v1` untouched.

### 问道罗浮's v2.2 rulings

| Item | Fix |
|---|---|
| §1 Curve | 刑, 害 and 半合 stay out of the curve (only a full 三会 / 三合 would count). Tag 「不计入曲线」 → **「仅作提示」** everywhere (json `tag`, 流盘 chips, expanded 戊寅 card, relations board). Curve values unchanged (checked: all ten steps identical to v2.2). |
| §2 戊癸合 / 寅亥合 | 「相合 · 彼此牵住」 / "Bound together". Glossary 合 updated to match. |
| §2 寅巳害 | 「彼此相妨」 / "Quietly at odds" (new glossary entry). Because 寅巳 is also a 刑, every screen shows them as one row: **「刑害同见：势强相争，彼此相妨」** (json `dayun_links_display`; raw `dayun_links_current` keeps both). |
| §2 寅午半合火局 | 「火势更旺」 / "Fire gathers" kept; pop-up line 「缺戌，未成全局」 added (chips, board, glossary). |
| §2 无恩 / 无礼之刑 | Unchanged (「恩义需经营」 Ties need tending, 「礼数需留意」 Mind the courtesies). |
| Z6 EN names | 七杀 `Qī Shā · the Challenger (classically "Seven Killings")`, 伤官 `Shāng Guān · the Free Voice (classically "Hurting Officer")`, 劫财 `Jié Cái · the Rival Peer (classically "Rob Wealth")`, 格局 `Qī Shā structure · the Challenger`. Applied to glossary (incl. 七杀格, 比劫, 食伤, 官杀, 十神, 伤官见官), EN chart (格局 chips + text) and EN readings (card definitions + text), and the 丙壬冲 EN pop-up. CN names unchanged. |
| Z9 旺相休囚死 | 当令 / 得助 / 休养 / 受制 / 气敛 definitions and pop-ups replaced with his table, zh and EN. Umbrella entry: 「当令者旺，令生者相，生令者休，克令者囚，令克者死」; EN list In season / Rising / At rest / Held back / Gathered in. **Closes the open part of M9.** |
| Z13 五常 | 金 「收敛、清晰、决断与义」 / "…and a sense of right"; 火 「热情、光亮、表达与礼」 / "…and courtesy". (木仁、土信、水智 already there.) |
| Z14 申时 | ③ 作息 card: 「下午申时（15–17 点）属金，传统上认为这时金气渐起，可以留给需要专注的事。」 (no EN version of this card exists). |
| Z15 暗合 | 「深情」 removed. Card text: 「表面看不出的牵连与默契，变化里依然有一条暗线连着。」; EN "A tie beneath the surface: an unspoken link that holds through change." in the glossary. The same reading was applied to 「牵挂」 in the 暗合 lines of the 关系 白话, 六亲 and 2026 text (→ 牵连 / 暗线). |
| Z15 + L5 credits | Source / credit notes removed from the page: 暗合 pop-up, 关系 note, 格局 note (now cites 《子平真诠》＋《穷通宝鉴》 only), 格局 cards note, 六亲 note, 十神 method note, 参数 method text, EN "Checked by 问道罗浮". Credits stay in dev notes only (json `source` fields, board annotations, this README). |
| §4 劫财 大运 label | 「并肩竞逐 · 守界共成」 / "Side by side, in competition · Building within clear lines" on the 庚辰 card (desktop + mobile 流盘) and in the label table (`dayun-curve-detail.png`, EN shown under it; json `label_en`). Other nine labels unchanged. |

### Codex re-check of v2.2

| ID | Fix |
|---|---|
| **R1** DST date (High) | New `src/timeconv.py`: clock time is read in its IANA zone, summer time removed as a **full datetime**, so the date can change. `compute.py` casts every pillar, the 节 distance and the sxtwl cross-check from that standard date + time (`person.standard_date` added); `compute_v2.py` reads `standard_date` too. Tests in `src/test_timeconv.py`, cross-checked in lunar_python, sxtwl and lunar-javascript — **4/4 pass** (results below). Rule for non-China zones (London): day / hour from local standard time (BST removed). For a birth abroad within minutes of a 节, the engine must compare the absolute instant with the 节 table; not needed for these cases. |
| **L1** 起运 text | Display now 「出生后约3年0个月13天起运（1993 · 06 · 29 交运）」; the stray 「约 9.1 天」 removed (text: 「按分钟精度推算，三天折一年」). |
| **M6** 节 precision | **Decision: 起运 is computed to the minute** (lunar_python / lunar-javascript `getYun(gender, 2)`): 3 y 0 m 13 d 16 h → 1993-06-29. Was sect 1 (3 y 0 m 20 d, 1993-07-05). 大运 start years, ages and the curve are unchanged. No-hour noon estimate also uses sect 2 (still 「约 3 岁」). Not added: the 「出生时间接近节气交接」 soft note for births within ~10 min of a 节 (engine item). |
| **R2** No-hour 格局 note | 「七杀格（主要看月令，时辰不详时仅供参考）」 desktop; mobile adds the line 「格局主要看月令，时辰不详时仅供参考。」 |
| **R3** No-hour markup | The 时柱 column of the no-hour table renders empty cells with `aria-label="时辰不详"`; no 食神 / 癸 / 巳 / 藏干 in `nohour.html`'s table. (The "what changes" list still names the lost relations, by design.) |
| **R4** Mobile no-hour | 150 px bottom room so the 葫芦 tip no longer covers text; 「关系与神煞」 row added to 少了时柱: 「关系也少了几条：巳亥冲（时支巳）、巳午半会、柱内自合 癸巳。神煞少了驿马（时支巳）。」 |
| **R5** Southern-hemisphere toggle | Row text wraps with right padding; toggle fully visible, labelled 「关 · 默认」. |
| **R6** "v2" in user text | Glossary 真太阳时 「目前只按经度校正；均时差将作为可选项」 / "Currently corrected for longitude only; the equation of time will be an option."; same in drawer, 参数 and json. 「算法 v2」 → 「曲线算法」. Version labels remain only in design boards' headers / annotations (colour board, curve board, masters board) and filenames. |
| **R7** Unruled wording | Covered by 问道罗浮's §2 above. Still unruled: the EN pop-ups of the four 刑 types. |
| **R8** 枭神夺食 | README corrected (it is in the ② readings 十神占比 summary, not the 格局 line). |

**Test results (`python3 src/test_timeconv.py`):**

```
PASS China summer time, example chart | 1990-06-15 10:30 Asia/Shanghai UTC+9 → standard 1990-06-15 09:30 | 不换日 庚午 壬午 辛亥 癸巳 | 换日 庚午 壬午 辛亥 癸巳 | sxtwl ✓ | lunar-js ✓
PASS China summer time, 11:30 stays 巳时 | 1990-06-15 11:30 → standard 1990-06-15 10:30 | 庚午 壬午 辛亥 癸巳 | sxtwl ✓ | lunar-js ✓
PASS China summer time crosses midnight | 1990-06-16 00:30 UTC+9 → standard 1990-06-15 23:30 | 不换日 庚午 壬午 辛亥 庚子 | 换日 庚午 壬午 壬子 庚子 | sxtwl ✓ | lunar-js ✓
PASS London BST crosses midnight | 2000-06-20 00:30 Europe/London UTC+1 → standard 2000-06-19 23:30 | 不换日 庚辰 壬午 戊申 甲子 | 换日 庚辰 壬午 己酉 甲子 | sxtwl ✓ | lunar-js ✓
4/4 passed
```

**My own wording, not ruled:** EN for 「刑害同见」 ("Punishment and harm together: strength meets strength, quietly at odds"); EN pop-up 「缺戌，未成全局」 ("戌 is missing, so the full frame does not form"); 关系 legend 「需要留意（冲 · 刑 · 害 · 破）」 (was 「需要留意的牵动」, changed because 问道罗浮 said 牵动 blurs into 合); 「牵挂」 → 牵连 in 暗合 lines; 「关 · 默认」.

**Still open:** L2, L3, L6 (not requested); EN pop-ups of the four 刑 types (R7); 节-boundary soft note (M6 tail).

**Changed files (v2.3)**

Code and data: `src/timeconv.py` (new), `src/test_timeconv.py` (new), `src/compute.py`, `src/compute_v2.py`, `src/glossary_v2.py`, `src/build_v2.py`, `data/example-chart.json`, `data/example-chart-v2.json`, `glossary.json` (147 entries).

Frames (re-rendered, checked with Read): `mingpan-v2-chart-1440.png` (+ `-fold`), `mingpan-v2-chart-params-open-1440.png`, `mingpan-v2-flow-1440.png`, `mingpan-v2-readings-L2-1440.png`, `mingpan-v2-readings-L3-1440.png`, `mingpan-v2-chart-390.png` (+ `-fold`), `mingpan-v2-flow-390.png` (+ `-fold`), `mingpan-v2-readings-390.png` (+ `-fold`), `mingpan-v2-chart-en-1440.png`, `mingpan-v2-readings-en-1440.png`, `mingpan-v2-nohour-1440.png`, `mingpan-v2-nohour-390.png`, `wangshuai-popover.png`, `relations-detail.png`, `settings-drawer.png`, `params-open-closed.png`, `dayun-curve-detail.png`, `colour-system.png`, `masters-entries-v2.png`, `overview.png`, `README.md`.

## v2.4 changes (25 Nov)

Sources: `from-bots/wendao-luofu/mingpan-v2.3-rulings-2026-11-25.md` (问道罗浮's v2.3 rulings, text used exactly) and Codex's "Final check v2.3" in `from-bots/codex/mingpan-v2-review-2026-11-25.md` (SHIP WITH CONDITIONS).

### 问道罗浮's v2.3 rulings

| # | Ruling | Where |
|---|---|---|
| 1 | 刑害同见 EN = "Strength meets strength, quietly at odds"; pop-up keeps the classical terms: "classically 刑 (punishment) and 害 (harm) together" | glossary (OVR4), json `cur_links_display`, chart / EN / relations board pop-ups |
| 2 | 「缺戌，未成全局」 and 牵连 kept | 寅午半合 pop-up, glossary |
| 3 | Legend 「相对与摩擦（冲 · 刑 · 害 · 破）」 / "Opposition and friction"; 「相连（合 · 暗合 · 会）」 / "Ties" | relations legend (all frames), line-language board, EN lede |
| 4 | Southern hemisphere: 「关 · 默认」 + 「月令按节气，不随南北半球对调（主流做法）」 / "Months follow the solar terms in both hemispheres (mainstream practice)." | settings drawer, glossary |
| 5 | R7: EN pop-ups for the four 刑 types (自我较劲, 自刑, 势强相争, 恩义需经营 / 礼数需留意) | glossary OVR4 `pop_en` |
| 6 | Births within ~10 min of a 节 | below |

**Near-节 births (ruling 6).** Compared as UTC instants to the minute; true solar time is never an input. The main chart stays by the minute. The other chart swaps the 月柱 (and the 年柱 at 立春) and recomputes 起运 and 大运; it opens from a grey line above the 生辰表 with 「看另一种排法」. Code: `src/timeconv.py` `near_jie()`, `src/compute_nearjie.py` → `data/example-nearjie.json`, frames from `src/nearjie_v2.py`.

Example (示例 · 陈先生, **not** 林小姐): male, 1995-02-04 15:19, 上海 (no summer time in 1995). 立春 1995-02-04 15:12:51 Beijing (07:12:51 UTC; lunar_python, sxtwl 07:12:51, JPL DE440s 07:12:50) → born **6.2 min after 立春**.

| | Pillars | 起运 (traditional count) | 大运 |
|---|---|---|---|
| Main (by the minute) | 乙亥 戊寅 丙寅 丙申 | 不到 1 天（约 12 小时）· 交运 1995-02-05 03:37 | 阴年男 → backward: 丁丑 丙子 乙亥 甲戌 (2025–2034, current) 癸酉 … |
| Other (if born ~6 min earlier) | **甲戌 丁丑** 丙寅 丙申 | 不到 1 天（约 12 小时）· 交运 1995-02-05 03:37 | 阳年男 → forward: 戊寅 己卯 庚辰 辛巳 (current) 壬午 … |

Lunar date 乙亥年正月初五, 生肖猪 (by 立春). Both charts are cross-checked with lunar-javascript at both moments.

### Codex final check of v2.3

| ID | Fix |
|---|---|
| **F1** (High) | `timeconv.py` now has two paths: `year_month(utc)` takes the absolute moment (as UTC+8, the 节 clock); `day_hour(std)` takes local standard time. `qiyun()` measures from the UTC moment. **Before → after:** London 2000-06-05 12:00 BST month **辛巳 → 壬午** (庚辰 壬午 甲午 庚午). London 2000-06-20 00:30 BST 女: pillars unchanged (庚辰 壬午 戊申 甲子), 起运 **4 y 9 m 2 d / 2005-03-22 → 4 y 10 m 12 d / 2005-05-02**. London 1985-01-10 12:00 女: 交运 **1986-08-12 → 1986-09-22** (1 y 8 m 12 d; the male reading would be 8 y 1 m 15 d, so the golden case is female). Beijing charts unchanged. |
| **F2** | `resolve()` detects clock times that never appeared (spring forward) or appeared twice (fall back) and returns every reading. New frames `mingpan-v2-clockchange-1440.png` (CN + EN, both cases) and `-390-twice.png` / `-390-missing.png`. 「不确定」 uses the first reading and leaves a small 「按第一次读法排 · 可改」 by the birth details. |
| **F3** | `src/test_timeconv.py` rewritten: Codex's 17 cases (A–I4, which include our original 4), 3 起运 golden cases, 3 near-节 cases (立春, 惊蛰 Shanghai, 惊蛰 London), 1 not-near case and 1 rule check = **25 checks, 25/25 pass**. Expected values are hand-typed constants. Every case is checked against lunar_python, **lunar-javascript 1.7.8 (vendored: `src/vendor/node_modules/lunar-javascript`)** and sxtwl; 节 moments also against **JPL DE440s (vendored: `src/vendor/de440s.bsp`, via skyfield)**. A missing library **fails** (exit 2), never skips; no path outside `design/mingpan-v2/`. Covers near-节 births, changeover days (I1–I4) and years without summer time (H1, H2). |
| **F4** | Mobile bottom room moved into `m_wrap` (260 px) for every 390 frame, so the 葫芦 tip no longer covers the last 找师傅 link (chart / flow / readings / nohour / nearjie 390 checked). |
| **F5** | = 问道罗浮's v2.3 rulings above; affected frames re-rendered. |
| **F6** | 七杀格 chip: the chip rule is now `.chips > span`, so the inner glossary span no longer draws a second outline (nohour-390 and chart-390). |
| **F7** | Traditional 起运 count to the minute written into "Data method" above and implemented in `qiyun()`: 3 y 0 m 13 d 15 h, 交运 1993-06-29 about 00:54. Display text unchanged. |
| Labels | `compute.py`, `compute_v2.py`, `dayun_curve_v2.py`, `timeconv.py` headers say **PROTOTYPE — NOT THE ENGINE**; README top and Data method say the same. |

**Still open (carried to development):** **L2** 大运 year spans / 小运 until 交运 · **L3** pentagon polygon overshoot · **L6** 命卦 formula for births from 2000 / 立春 year · **M3** equation-of-time option for true solar time (longitude-only now, documented).

**My own wording, for 问道罗浮's check:** the EN 立春 variant of the near-节 line ("…your year and month pillars may both be different."); the comparison-panel texts (金框的两柱不同…, 整页切换到另一种排法, 怎么算的…); 「出生后不到 1 天起运（约 12 小时）」; the hero note 「另一种排法见生辰表上方」; the F2 prompt copy (CN + EN, in `src/clockchange_v2.py`); the EN of 「缺戌」.

**Motion:** 看另一种排法 opens in 240 ms (instant with reduced motion); the clock-change prompt fades in over 200 ms (appears at once with reduced motion). See the motion table.

Changed or new files: `src/timeconv.py`, `src/test_timeconv.py`, `src/compute.py`, `src/compute_v2.py`, `src/dayun_curve_v2.py`, `src/glossary_v2.py`, `src/build_v2.py`, `src/render_v2.py`, `src/overview_v2.py`, new `src/compute_nearjie.py`, `src/nearjie_v2.py`, `src/clockchange_v2.py`, `src/vendor/` (lunar-javascript, de440s.bsp), `data/example-chart.json`, `data/example-chart-v2.json`, new `data/example-nearjie.json`, `glossary.json`; every frame re-rendered (new: nearjie ×4, clockchange ×3) and `overview.png`. `design/mingpan-v1/` untouched (0 of 38 files modified today).

## v2.5 changes (25 Nov)

Sources: `from-bots/wendao-luofu/mingpan-v2.4-rulings-2026-11-25.md` (问道罗浮's v2.4 rulings + the supplementary ruling on UK 1968–71; text used exactly) and Codex "Re-check v2.4" (CLEAN WITH NOTES, V1–V5) in `from-bots/codex/mingpan-v2-review-2026-11-25.md`.

### 问道罗浮's v2.4 rulings

| # | Ruling | Fix |
|---|---|---|
| 一处要补 | Other chart: 生肖 狗; 胎元, 命宫, 纳音 recomputed | `timeconv.palaces()` (generic: 生肖 by year branch, 胎元 = month +1/+3, 命宫 by the traditional count with 五虎遁 stem, 纳音 per pillar). 陈先生 other chart: **生肖 狗 · 胎元 戊辰 (大林木) · 命宫 壬申 (剑锋金) · 纳音 山头火 / 涧下水 / 炉中火 / 山下火** (main: 猪 · 己巳 · 癸未 · 山头火 / 城头土 / 炉中火 / 山下火). Shown under both mini charts, differences in gold. Cross-checked with lunar_python and lunar-javascript at the other chart's moment; sxtwl has no 胎元 / 命宫 (its 立春 moment is checked instead). Note: 甲戌 and 乙亥 share 山头火, and 戊辰 / 己巳 share 大林木, so those 纳音 do not change. |
| 1 | 立春 line CN 「…年柱、月柱和生肖都可能不同。」 / EN "…your year and month pillars, and your animal sign, may all be different." | `nearjie_copy.near_line()` |
| 2 | Comparison line per case (立春 version vs other-节 version, his text); 「协调世界时（UTC）」 | `nearjie_copy.diff_line()` picks by whether the year pillar changed; `how_line()` |
| 3 | Reason line for the very short 起运 (CN + EN) | `nearjie_copy.qiyun_pop()`; shown as an open pop-up under the main chart's 起运 (1440 + 390 expanded) |
| 4 | Hero 「出生时间接近立春 · 另一种排法见生辰表上方」 / EN "Born close to 立春 (start of spring) · the other chart is above the pillars table" | `hero_note()`; 1440 + 390 hero |
| 5 | Clock-change footers per case; 「可能」 / "standard time"; reassurance 「两种理解都落在丑时，时柱不变」 per case | `clockchange_v2.twice_footer()`, `missing_reassure()`; `resolve()` now returns the second understanding (`other_reading`) for a time that never appeared |
| 6 | 缺戌 EN: "yín and wǔ half-combine towards fire: fire gathers. Without 戌 (xū), the full fire combination does not form." | glossary 火势更旺, json `pop_en` |
| Supplementary | UK 1968–71: read the clock at UTC+1 → UTC (节, year, month, 起运); day / hour from UTC + meridian (GMT). Same for summer and double summer time. Grey note CN + EN | `timeconv.MERIDIAN`, `resolve()`, `clock_note()`; frames `mingpan-v2-ukclock-1440.png` / `-390.png` |

### Codex re-check of v2.4

| ID | Fix |
|---|---|
| **V1** UK double summer time | Folded into the meridian rule above: tzdata's full UTC offset is right (+2), only its `dst()` is wrong, so the day / hour path no longer uses `dst()` at all; no date table needed. Nonexistent times now use the clock in force just before the gap (1947-04-13 02:30 → UTC 01:30). Tests: 1944-06-15 12:00 → 10:00 GMT 巳时 (辛巳); 1947-08-10 01:30 → 9 Aug 23:30; 1947-04-13 02:30. 1968–71: **ruled** by 问道罗浮 (GMT for day / hour), no longer open. |
| **V2** | = ruling 5 (footer per case, 「可能」). |
| **V3** | 彼此相妨 `pop_en` now ends 'shown together as “Strength meets strength, quietly at odds”'. Southern-hemisphere EN line added to the glossary (new entry 南半球月令, 148 entries), the json (`params.southern_hemisphere_line`) and the settings drawer frame. |
| **V4** | EN near-节 line takes the 节 name and its pinyin from a table (`JIE_PY`); tested with 惊蛰 jīng zhé. |
| **V5** | **Mirror-moment convention:** the other chart is cast at the moment as far on the other side of the 节 as the birth is from it (`jie + (jie − birth)`); its 起运 is counted from that moment, so both charts measure the same 节 and get the same 起运 length. Day and hour pillars stay those of the real birth. 生肖 change shown in the comparison panel (palace line, gold) and in the comparison sentence 「生肖随年柱变（猪 ↔ 狗）」. When the whole page switches, the hero would read 生肖狗（按立春）. |

**Tests: 47/47 pass** (`python3 src/test_timeconv.py`; still exit 2 if lunar_python, sxtwl, skyfield, node, vendored lunar-javascript or vendored DE440s is missing). New: 5 UK cases in the cross-checked case table, 2 palace cases + a 600-moment random check of the generic 胎元 / 命宫 count, 4 copy-generator checks (立春 vs 惊蛰 comparison line, near line, 协调世界时 + 起运 reason), 4 footer cases (Shanghai hour only; Berlin 2000-10-29 02:30 four the same; São Paulo 2018-02-17 23:30 two pillars under 子时换日, hour only under 晚子时不换日), 2 reassurance cases (Shanghai yes, London 2000-03-26 no), the 可能 check, the 1969 one-时辰-earlier check, the grey-note check and the V4 惊蛰 check. **No existing expected value changed:** every earlier case is in Shanghai (meridian = UTC+8 = its standard time) or London outside 1941–47 / 1968–71 (GMT), so `standard` is identical under the new rule.

**My own wording, still to check:** the 起运 pop-up title 「起运 · 不到 1 天」; the palace line labels 「生肖 · 胎元 · 命宫 / 纳音：年 · 月 · 日 · 时」; the UK board / mobile labels (「格林尼治时间 … · 己卯日 · 丙子时」, 「示例 · 伦敦出生」) and its caption; the São Paulo / Berlin footers are his templates with N filled in. EN of the 惊蛰-type near line uses his template with pinyin.

**Still open (carried to development):** L2, L3, L6, M3. The prototype `MERIDIAN` table only lists the zones used in tests; the engine needs a meridian per place.

Changed or new files: `src/timeconv.py`, `src/test_timeconv.py`, new `src/nearjie_copy.py`, `src/nearjie_v2.py`, `src/compute_nearjie.py`, `src/clockchange_v2.py`, `src/compute_v2.py`, `src/glossary_v2.py`, `src/build_v2.py`, `src/render_v2.py`, `src/overview_v2.py`; `data/example-nearjie.json`, `data/example-chart-v2.json`, `glossary.json`; frames re-rendered (all), new `mingpan-v2-ukclock-1440.png`, `mingpan-v2-ukclock-390.png`; `overview.png`; this README. `design/mingpan-v1/` untouched.

### v2.5 addendum · EN near-节 frames (25 Nov)

New frames: `mingpan-v2-nearjie-en-1440.png`, `mingpan-v2-nearjie-en-1440-expanded.png`, `mingpan-v2-nearjie-en-390.png`, `mingpan-v2-nearjie-en-390-expanded.png` (示例 · 陈先生, same data and layout as the CN frames; code `src/nearjie_en.py`, render job `nearjie_en`). Added to `overview.png`.

**问道罗浮's exact EN used:** the near-节 line (generated from the 节 name + pinyin: "(立春 lì chūn)"), the button "See the other chart", the 找师傅 line "A master can help you check a chart this close to a change of term.", the hero note "Born close to 立春 (start of spring) · the other chart is above the pillars table", and the short-起运 reason "Birth was only minutes from the change of term; at three days to a year, that comes to less than a day."

**EN written by Design Graphic (his files give CN only), for his check:**
- The 立春 comparison line (`nearjie_copy.diff_line_en`, other-节 version too): "The two gold-framed pillars differ: year (乙亥 ↔ 甲戌) and month (戊寅 ↔ 丁丑). The day and hour pillars stay the same. The year stem changes between yin and yang, so the luck pillars change direction too (backward ↔ forward), and the start of the luck pillars is worked out again. 胎元 and 命宫 follow the month pillar; the animal sign follows the year pillar (Pig ↔ Dog). Annual and monthly pillars follow the calendar date and the solar terms, so they are the same in both charts."
- 怎么算的 (`how_line_en`): "How it’s worked out: the birth moment and the moment 立春 begins are both converted to Coordinated Universal Time (UTC) and compared to the minute (…). True solar time is never used to judge the solar term; it only sets the hour."
- 生肖 / palace line: "Animal sign Pig 猪 · 胎元 … · 命宫 … / 纳音: year … · month … · day … · hour …"; 起运 line "less than a day after birth (about 12 hours)"; pop-up title "起运 qǐ yùn · under a day".
- Buttons and panel: "Hide the other chart ⌃", "Worked out to the minute" / "Main", "The other chart" / "Other", "If born about 6 minutes earlier (before 立春)", "Switch the whole page to the other chart" + "After switching, the luck pillars, annual and monthly pillars and readings all update together. Both charts are saved with the record; the main one is the chart worked out to the minute."
- Hero: "Sample · Mr Chen", tags "Near a change of term", "Sample data, not a real person · not Ms Lin’s chart", birth / lunar lines, "丙 Yang Fire · worked out to the minute"; section titles "Pillars · The Four Pillars", "Luck Pillars · By the main chart"; the natal lede; the 大运 note "Luck pillars follow the main chart. The 2026 丙午 year and its months follow the solar terms as usual, whichever chart is used."; 大运 direction text "yin year, male: luck pillars run backward, counted back to the previous 节 (立春)"; card tag "Now", "age 31–40"; mobile tab labels "My Space · Ask · Chart · Divine · More".

**QA:** checked by eye at 1440 and 390 (both states). No EN overflows at 390 (EN section titles get tighter tracking so they stay on one line); the 葫芦 tip sits in the 260 px bottom room and covers nothing. Motion is the same as the CN frames (240 ms open, instant with reduced motion). Tests unchanged: **47/47**.

