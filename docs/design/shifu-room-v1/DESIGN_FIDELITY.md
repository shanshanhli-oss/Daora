# 师傅连线中枢 v1 · Design fidelity brief (strict)

**For:** any builder (human or agent) working on `preview/shifu-room-v1` (draft PR #6, stacked on PR #5).
**Status of the design:** approved and final by Holly. Do not redesign. Match it.
**Source of truth:** the 28 PNG frames in this folder, plus `README.md`, `assets/` and the mock HTML in `src/html/` (open those in Chrome to read exact CSS values, sizes and spacing; `src/common.py` and `src/parts.py` hold the tokens and the chart/annotation geometry).
**Current build captures to compare against:** `docs/preview-screenshots/shifu-room-v1/` (same filenames; room frames are `room-client-*` / `room-shifu-*` there vs `room-desktop-*` / `room-mobile-*` here).

## The instruction

1. Match every frame **pixel-close at 1440 × 900 and 390 × 844**: layout, sizes, spacing, type weights, letter-spacing, colours, borders, backgrounds, icons, tags and states. When you are unsure of a value, open the matching `src/html/<frame>.html` and copy it.
2. Reuse the design tokens and assets, not new ones:
   - Palette: ink `#0A0A0C`, gold `#D4AF6E`, paper `#F2E8D5`, jade `#469577` (client annotation jade lifted to `#5FB394`, 师傅 annotation gold `#D4AF6E`).
   - 五行 colours (from `ui_tokens`): 木 `#6DBE8F`, 火 `#E8806A`, 土 `#BE8A5C`, 金 `#F5A623`, 水 `#7FA8DC`.
   - Fonts: Noto Serif CJK SC (CJK) and EB Garamond (Latin captions). Weights **400/500 only**; headings 500 with wide letter-spacing (h1 40px / .14em, h2 24px / .12em, h3 18px / .1em). No browser-default bold, no 600/700.
   - Backgrounds: `assets/bg/bg-ink-stars.jpg`, `bg-inkpeaks.jpg`, `bg-void.jpg`. 葫芦: `assets/hulu/hulu-idle.png` (+ point/speak/burst/glyph variants).
3. **Do not change approved functionality** (billing state machine, two-tab sync, consent, refunds, reports, routes, tests). This is a visual pass plus the two fixes below.
4. Keep the copy rules: gentle 正见 wording, no fear words, no accuracy claims, no 能量 / "energy" (use 气), no % / ％, only the sample people 示例·林小姐 / 示例·陈先生 / 示例·周师傅 / 示例·何师傅, authentic Chinese motifs only (no Japanese motifs). Never use any real person's birth data.
5. Never push or merge to `main`, never merge a PR. Commit to `preview/shifu-room-v1` only.
6. When done, re-capture all 28 frames with `SHIFU_SCREENSHOTS=docs/preview-screenshots/shifu-room-v1 npm run test:shifu-ui` and put each capture next to its approved frame (side-by-side contact sheet) in the PR description.

## Two required fixes

- **Consent status line bug.** On 设置 › 隐私 (`#consent`), turning the switch ON flips the switch but the line under it still says 「当前：关闭（默认）」. Cause: in `src/shifu/main.js` the `change` handler sets `state.privacy = store.dispatch(...)` but does not re-render (`draw()` is only called from the `storage` event, which does not fire in the same tab). Re-render (or update the line) after the dispatch so it reads 「当前：开启 · On」, and back to 「当前：关闭（默认）」 on withdraw. Same for the hub privacy strip 「当前：关闭/开启」 and the pre-call consent switch. Add a test.
- **390px chart pillars too tight.** At 390 the four pillar columns crowd each other and the name tags sit on the characters. Match `room-mobile-client-390.png`: 十神/天干/地支/藏干 row-label gutter ~46px, four equal columns over the rest, pillar characters ~30px, 藏干 ~12px, tags placed beside (not over) the characters.

## Differences, frame by frame

### hub-client-1440 (and -390)
- **Missing the main DAORA top nav.** Design: `道 DAORA` left, right side 我的空间 · 一事一问 · 命盘 · 占卜 · 通灵 · 今日仪式 · **我的** (gold-boxed, current) · `EN` pill. Build shows a slim room-style header (`道 DAORA | 师傅连线中枢 Master Connect`, 示例 / 返回 / EN). Use the Platform v1 main nav on the hub (rule 8: no new nav item; 我的 is current).
- **Missing the 葫芦 guide** fixed bottom-left with the bubble 「约之前可以先测一下线路，不计费。」. Build has no visible guide on the hub (the `guideRoom()` markup is not styled/placed like the frame and has different text).
- **Type is heavier and blockier.** Design headings are 500 weight with wide letter-spacing; build headings/labels look semi-bold with no tracking. Body copy in design is lighter (opacity ~.9, secondary ~.66).
- **Left 题跋 column:** design has a small gold 「中枢」 kicker above a hairline, then 师傅连线 vertical and the red 连 seal; build drops the kicker and the hairline position differs.
- **Breadcrumb** design: 「我的 › 师傅连线中枢 Me › Master Connect」 (bilingual, small). Build is Chinese only.
- **Upcoming card:** design card has a gold hairline border with soft glow, monogram 周 in a gold ring, eyebrow 「即将开始 · UPCOMING」 tracked caps, right block 「今天 19:30 英国时间」 / 「30 分钟 · £45 [示例 chip] · 已预付」 / 「咨询室 19:20 开放 · Room opens 19:20」. Buttons: gold pill 「先做 30 秒免费测试」 with wifi icon, outline pill 「进入咨询室」, then 「测试不计费 · The check is free」. Build: bolder text, plain-text 示例 instead of the grey 示例 chip, no wifi icon, an extra line 「师傅提前结束时，未用时间按比例退款。」 that is not in this frame (move to where the design shows price rules, or keep it out of this card).
- **你带去的资料 cards:** design has small gold eyebrows (命盘 / 你带的事 / 语言), a 「编辑 · Edit」 / 「更改 · Change」 link, and a jade **switch** 「本次与师傅共享 · Shared for this session」 on the chart card. Build has large titles, no eyebrows, no switch, no edit/change links, and different card heights.
- **Privacy strip:** design is one single-line strip: shield icon, 「帮助改进 DAORA（可选）· 当前：关闭」 + small sub-line, switch and 「隐私设置 →」 on the right. Build is a tall multi-line card.
- **过往咨询 rows:** design row = date (11月12日) · 示例·周师傅 · tool (八字 / 六爻) · duration · outlined pills 「⤓ 记录」 and 「反馈已处理」 (jade outline) / 「留下反馈」. Build reorders columns, uses ▶ text links and underlines.
- **找师傅:** design is a quiet one-line link at the bottom: 「找师傅 想换一位师傅，或换一种看法？ → 八字 · 紫微 · 奇门 · 六爻」. Build uses a full card with a disclosure.
- **3D avatar slot:** design is a diagonal-hatched dashed panel with cube icon, 「3D 数字人咨询 · 3D avatar mode」 and the grey 「即将推出 · Coming later」 chip on one line. Build is larger, two lines, with a big pill.
- **Footer:** design 「本页人物、时间和价格均为示例。命盘是认识自己的一个传统视角，不是定论。」. Build shows only the second half.
- **Background:** design has the ink-peak mountains faint behind the upcoming card; build places the mountains lower and stronger behind the materials row.

### room-desktop-client-1440 (build: room-client-1440)
- **Atmosphere:** design uses the star/ink background (`bg-ink-stars.jpg` + faint `bg-inkpeaks.jpg` behind the chart) with gold-hairline panels and soft inner glow. Build panels are flat dark boxes with grey borders.
- **Header:** design `道 DAORA | 师傅连线中枢 | 示例·周师傅 | [八字 · Four Pillars pill]`, right: 「● 线路良好 · Good line」, timer pill 「计费中 **12:08** / 30:00」 (large EB Garamond gold numerals) and a round 「⋯」 button. Build adds 19:30, 返回, EN in the header and the timer pill is tiny.
- **Chart panel header:** design 「共享命盘 Shared chart」 + jade 「● 已同步 · Synced」 + legend 周师傅 / 林小姐（我）. Build shows 「等待对方加入 · Waiting」 in the capture state (fine as a state, but style the pill as the design's sync chip).
- **Chart grid:** design has no table border; pillar headers 年柱/月柱/日柱/时柱 (build uses 年/月/日/时 with an extra 四柱 header cell); the day column is a rounded gold-hairline highlight box. Build draws a bordered table with a big empty area under the 大运 strip.
- **Pillar characters:** design 天干/地支 ~52px, weight 500, **each coloured by its 五行** (庚 金 orange-gold, 壬 水 blue, 辛 gold, 癸 blue; 午 火 red, 亥 水 blue, 巳 火 red). Build 天干 are pale beige and smaller.
- **藏干 coloured by 五行** in design (丁 red, 己 earth, 壬 blue, 甲 green, 丙 red, 庚/戊 ...) at ~15px, spaced 「丁己」 without dots. Build is plain grey 「丁 · 己」.
- **Annotations (biggest drift):**
  - 辛 (day stem): design = a **jade double ring** (tap ripple: inner 22px, outer 34px) centred on 辛, with the jade tag 「林小姐 点了「辛」」 to the upper right. Build has nothing on 辛.
  - 午 (month branch): design = a **gold hand-drawn scalloped/cloud ring** tightly around 午, a gold cursor tag 「周师傅 圈画中」 upper-left, and a small dark sticky note with gold border 「周师傅 午火 · 所处环境」 lower-right. Build = a large freehand ellipse spanning 壬 and 午 with a 「周师傅」 pill sitting on 壬.
  - 大运 戊寅: design = a **jade hand underline** under the 戊寅 card and a jade-bordered note 「林小姐 · 文字 / 我现在是在这步运吗？」. Build = a stray jade line and 「林小姐」 pill overlapping 亥 / 藏干.
  - Tags must never cover a character or the row-label gutter.
- **大运 strip:** design cards are taller (74px) with 22px 干支 and the current 戊寅 card gold-bordered with a gradient. Build cards are shorter, text bolder.
- **Footer chips:** design 「流年 2026 丙午」 「日主 辛金 · 身偏弱」 as outlined pills, and 「命盘是认识自己的一个传统视角，不是定论。」 right-aligned. Build puts the copy inline left and outside the chart panel.
- **Annotation toolbar:** design is a compact pill bar at the panel bottom-left with **icon-over-label** buttons 点选 · 圈画 (active jade filled) · 手写 · 文字 · 擦除 · 撤销 · 我的颜色 (jade dot swatch), and 「双方都能标注 / Either side can mark」 right-aligned. Build uses icon-beside-label buttons, 点选 active, and the caption on the left below the bar.
- **Video column:** design tiles have the 「示例画面」 caption top-left as plain small text, the 周师傅 tile with the gold **speaking glow** rim and mic icon in the label, and the 林小姐 tile with a 「我」 chip. Desk camera slot: hatched panel, desk icon, 「师傅案头 · Desk camera」, 「即将推出 · Coming later」 chip, 「第二路画面：水晶、香与法器」. Build tiles have pill captions and the desk slot is plain dashed.
- **Chat:** design header 「对话 Chat · Only my language」 + 「⤓ 下载」, segmented toggle 只看我的语言 (gold filled) / 双语对照, system line with lock 「计费自 19:30:24 开始 · 对话为双方私密」, bubbles with meta 「周师傅 · 19:32 · 已翻译 · Translated」, own bubbles gold-tinted right. Input 「Type a message · 自动翻译成中文」 with mic, then 「机器翻译，可能有出入；点任一条可看原文。」. Build is close in structure but heading bolder/larger, extra send button, and the bubble fills/widths differ.
- **Control bar:** design floats on the background with round icon buttons (麦克风, 摄像头), the media segment 「视频 Video | 语音 Audio | 头像 Photo | 3D 数字人 [即将推出]」 with 「我的画面 · My media」 under it, then 对话 · 设置 · 帮助 and a red 「结束咨询」 round button. Build wraps the bar in a bordered box, the 3D option is a two-line pill, and a 「示例 · 演示控制」 row shows under it (keep demo controls collapsed/out of the frame area).

### room-desktop-shifu-1440 (build: room-shifu-1440)
- All room differences above, plus:
- **Tool switcher row:** design 「工具」 label, segmented pills 八字 BaZi (gold active) · 紫微 Zi Wei · 奇门 Qi Men · 六爻 Liu Yao with Latin sub-labels, the caption 「切换后客户屏幕同步显示 · Switching updates the client's screen too」 and a right-aligned outlined 「📄 私人笔记 · 仅我可见」 pill. Build has bold boxed buttons without Latin sub-labels and 「私人笔记」 as a big button next to the caption.
- **Header:** design shows 「示例·林小姐 | 客户 · Client pill | 英文 ⇄ 中文 · 自动翻译 pill」.
- **Client tile (audio only):** design: large 林 monogram in a gold ring, gold voice bars, label 「示例·林小姐 · 仅语音」 with mic, gold speaking rim on the whole tile. Build: small monogram, label 「语音」.
- **Desk camera slot:** design has a disabled pill button 「添加镜头」 with camera icon centred and the caption 「接第二个摄像头，给客户看香案与法器」. Build shows a wide wrapped pill 「添加镜头 · 即将推出 · Coming later」.
- **Chat in 双语对照:** design own bubble shows the Chinese first and a dashed divider before 「EN translation …」; incoming shows 「Original · EN …」 under the Chinese. Build shows the translation without the 「Original」/「EN translation」 gold labels.
- **Control bar** includes 「安全 · 举报」 flag icon (build present, style per frame).

### room-mobile-client-390 (build: room-client-390)
- **Header:** design is a compact app bar: ‹ back, 「示例·周师傅」 with sub-line 「八字 · 线路良好」, jade 「● 已同步」, and the timer pill 「**12:08** /30:00」. Build stacks the desktop header into three lines (DAORA brand, 师傅连线中枢, 示例·周师傅·八字·19:30, 八字 pill, 线路良好, 计费中, 返回, EN, ⋯). Use the design's single bar.
- **Video:** design 周师傅 tile with self PiP top-right (「示例画面」, 「我」) and the pill 「师傅案头 [即将推出]」 bottom-right. Build PiP is cut off and the desk pill text is long.
- **Chart:** design card 「共享命盘 Shared」 with dot legend 「● 周 ● 林」, labels 十神/天干/地支/藏干 left, 年柱/月柱/日柱/时柱, day column highlight, five-element colours, 30px characters with generous spacing, jade ring on 辛, gold scalloped ring on 午 with a 「周师傅」 tag below-right, 大运 strip with 戊寅 current + jade underline + 「林小姐 · 文字 1」 tag. Build: tight columns, tags overlapping 壬 and 亥, bordered table, extra rows of meta/legend text, 「等待对方加入」 pill.
- **Toolbar:** design is an icon-only pill row (点选, 圈画 active jade, 手写, 文字, 擦除, 撤销, colour swatch). Build shows icon + labels with 「我的颜色」 text and a caption line.
- **Chat peek:** design 「💬 对话 [2 条新]」 with the toggle 我的语言 / 双语 and one message. Build is a bigger card with the long toggle labels and the 「机器翻译…」 line.
- **Controls:** design: round mic, the media segment 视频 / 语音 / 头像 / greyed 3D cube icon, round 「⋯」, red end button. No labels under the buttons. Build has labels, a 设置 button and a long 3D pill.

### room-mobile-shifu-390
- As the client mobile frame, plus the four-tool switcher under the header and the client shown audio-only. Compare against `docs/preview-screenshots/shifu-room-v1/room-shifu-390.png` and apply the same fixes.

### precall-2-ready-billing-1440 (and -390)
- **Header:** design 「道 DAORA | 咨询前测试 Pre-call check | 示例·周师傅 · 八字 · 19:30」 and a right timer pill 「计费中 **0:06** / 30:00」 (large gold numerals). Build adds 返回 / EN / ⋯ and the timer is tiny.
- **Title:** design 「都准备好了，咨询开始」 is lighter and smaller (h2-ish, tracked). Build is a large heavy title.
- **Preview tile:** design label 「我 · 预览 [我]」; build 「林小姐 · 我」.
- **Media segment:** design 「视频 | 仅语音 | 头像 | 3D 即将推出 (greyed)」 one line; build 「视频 Video | 语音 Audio | 头像 Photo | 3D 数字人 two-line pill」. Use the design labels here (仅语音).
- **Mic row:** design small mic icon + 「麦克风」 + jade level bars; build is a big outlined 「麦克风」 button.
- **Checks list:** design plain rows with line icons; build puts icons inside circles and adds 「机器翻译，可能有出入…」 under the list (not in this frame).
- **Countdown ring:** design is a large gold ring (~110px radius) with 「计费中 / **0:06** / / 30:00」 in EB Garamond; build ring is thinner and smaller.
- **Both sides:** design 「双方状态 · Both sides」 with 林 / 周 monograms in gold rings, 「你 · 林小姐」 / 「示例·周师傅」 and jade 「● 已就绪 · Ready」. Build is smaller and the status text tiny.
- **Button:** design 「正在进入咨询室…」 gold pill (auto-entering state); build 「进入咨询室」 full-width bar. Below: 「30 分钟 · £45 [示例 chip] · 已预付」.
- **Billing marker:** design jade line 「免费测试 0:00–0:24」, red square 「计」 seal with 「19:30:24 计费开始 · Billing begins」 in gold above-right, gold line after, 「计费中 · 0:06」 right. Build is close but smaller and the caption is centred.
- **Footnote:** design is a single small line 「双方都点「已就绪」后才开始计费；测试没通过不收费。 Billing starts only when you both confirm…」. Build is a large two-line bold block.
- Build shows 「示例 · 演示控制」 under the card; keep demo controls out of the frame area or collapsed and quiet.

### report-1-form-shifu-1440 (and -390)
- **Background:** design blurs and darkens the whole room *including the header*; the header is not visible. Build keeps a sharp header 「道 DAORA | 举报这位用户」.
- **Sheet width & title:** design sheet ~600px from the right edge, title 「⚑ 举报这位用户 Report this user」 on one line (h2 size, gold flag icon) with a close ✕, sub-line 「示例·陈先生 · 六爻 · 今天 21:00 · 平台会单独处理，你不需要和用户争执。」. Build: narrower sheet, very large two-line title, no ✕, different sub-copy.
- **Reasons:** design is a 3-column row of **checkbox** cards (multi-select, 「可多选」): 辱骂 Swearing ☑, 人身攻击 Personal attacks ☐, 不尊重 Disrespect ☑ (checked cards gold-bordered). Build uses a vertical list of **radio** buttons (single select) with different English (Abusive language / Personal attack). Rule from the frame: multi-select checkboxes.
- **Attached chat:** design heading 「已自动附上的对话」 with a jade chip 「✓ 3 条 · 含原文」, then three rows 「21:07 陈先生：［不当用语，已遮挡］」 etc. and the note 「前后各 2 分钟的对话也一并附上，只有平台审核同事能看到。」. Build: large heading, rows without the masked descriptions, no jade chip, no note.
- **Note field:** design 「补充说明（可选）」 with placeholder 「想补充的情况……」; build 「补充一句（可选）」 empty.
- **End session toggle:** design jade switch on the **left** of 「同时结束本次咨询 / End this session now · 已进行的时长照常结算 [示例]」; build switch on the right, copy split across lines.
- **Buttons:** design gold pill 「提交举报 · Submit」 + outlined pill 「取消」; build gold pill with faint second half and an underlined text 「取消」.

### All other approved frames
Apply the same rules to the frames not captured above: `hub-shifu-1440/390`, `precall-1-testing-1440/390`, `precall-2-ready-billing-390`, `precall-3-failed-1440/390`, `media-switcher-1440`, `annotation-sync-1440`, `translation-toggle-1440`, `translation-mine-390`, `translation-both-390`, `feedback-1-form-1440/390`, `feedback-2-statuses-1440`, `report-1-form-shifu-390`, `report-2-statuses-1440`, `report-3-user-notice-390`, `consent-settings-1440/390`. The same systemic drifts are expected on each: missing main nav on hub-level pages, missing 葫芦 bubble on scrolling mobile pages (hub, pre-call, feedback, consent; never in the live room), heavier type, missing ink/star background and gold hairlines, oversized timer/titles, and demo controls in the frame area. Check each one side by side and list what you changed in the PR.

## Acceptance

- Every one of the 28 captures sits next to its approved frame and a reviewer cannot point to a layout, colour, weight or spacing difference at normal zoom.
- `npm test`, `npm run lint`, `npm run build:all`, `npm run test:platform-ui` and `npm run test:shifu-ui` still pass; axe has 0 serious/critical.
- The consent line updates on toggle in the same tab; the 390 chart pillars have clear spacing with no tag overlapping a character.
- The copy scan (能量, energy, %, ％, 准确, 精准, 灵验, accuracy, guarantee, 保证, 一定会, 厄运, 灾, Japanese motif words) finds nothing.
