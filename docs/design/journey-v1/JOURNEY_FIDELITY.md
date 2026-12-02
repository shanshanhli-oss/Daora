# DAORA client journey v1 · design fidelity brief (strict)

Branch: `preview/daora-journey-v1` (from `preview/shifu-room-v1`, which contains Platform v1 / PR #5 + the Shifu room / PR #6).
Status of every design here: **locked by Holly**. Do not redesign. Match the frames.
Design pack: `docs/design/journey-v1/design/` mirrors Holly's design folder (same relative paths). Mock HTML/CSS files sit next to their frames (`*.html`, `src/html/*.html`, `src/*.py` hold tokens, geometry and exact copy). Motion references: `docs/design/journey-v1/design/motion-refs/`. What the client sees today: `docs/design/journey-v1/current-state/`.

## Why this exists
The 我的空间 v3 · C 山水留白 frames (locked 21 Nov 14:54 / 16:21) and the other locked screens never went into the repo. Platform v1 built the routes from written notes, so `#/space` is a plain button grid, the welcome page lacks the S1 罗浮山 art and motion, and the live site still shows the old black-gold landing from main. This pass makes the whole client journey match the locked frames and connects it end to end.

## The journey (one connected flow, one shared nav, one style)
| # | Screen | Route (platform.html) | Locked frames to match |
|---|---|---|---|
| 1 | **Welcome page** (S1 罗浮山 dawn + v2d 八卦 ring, chips, select-then-CTA) | `#/` | `opening-page/v3-landscape/s1-desktop-zh.jpg`, `s1-mobile-zh.png`, UI `opening-page/v2d-bagua/` (index.html + v2d-*.png), bg `opening-page/v3-landscape/bg/s1-luofu-dawn.png`, `LOCKED-S1.md`, motion `motion-refs/s1-motion.gif`, `v2d-hover.gif/mp4` |
| 2 | Enter transition v3 (dreamlike dissolve → fresh morning) | `#/transition` | `opening-page/v3-landscape/transition-v3/` (index.html, still-open/dissolve/light/settle/line/welcome/idle), `motion-refs/transition.mp4` |
| 3 | **Message page** (Welcome A · morning settle: statement typing → details fade → CTA 进入我的空间) | `#/welcome` | `welcome/refined-a/` (index.html, README with the exact locked ZH statement, stills desktop/mobile zh statement/empty/filled/error/unknown-time + en), bg `welcome/refined-a/bg/s3-shanju-morning.png` |
| 4 | New world (rotating scenes 函谷关 · 庄周梦蝶 · 葛洪罗浮山, story card + quiet practice) | `#/world` | `new-world/stills/*`, `new-world/scenes/*`, `new-world/src/*.html`, `new-world/README.md`, `story-sources.md`, `motion-note.md`. Guide is the 葫芦 (C4 祥云 retired 21 Nov) |
| 5 | **我的空间 v3 · C 山水留白 = client main page** | `#/space` | `my-space-room-v3/dir-c/` all frames: home-1440 (占卜 intro open), low-day-1440, good-day-1440, good-day-reduced-1440, wuxing-a-tint-1440, wuxing-b-seals-1440, wuxing-chip-states, tour-1/2/3, home-mobile-390, home-mobile-390-intro, low-day-mobile-390, tour-mobile-390. Exact mock HTML: `my-space-room-v3/src/html/c-*.html` (render 1:1 with the PNGs). `README.md`, `direction-approved.md`, `motion-note.md` |
| 6 | Tools (entry screen each, own 意境) | `#/ask` `#/chart` `#/divination` `#/tongling` `#/ritual` | `my-space-room-v3/entry-screens/entry-1..5-*.jpg` + `src/html/entry-*.html` |
| 6a | 一事一问 5 steps (question → 摇卦 cast → hexagram + 卦意 → AI reading → 3 masters) + 变爻/之卦 | `#/ask…` | `my-space-room-v3/yishi-yiwen-flow/step-1..5`, `cast-keyframe-1..4`, `cast-reduced`, `bianyao/*`, `src/html/flow*.html`, `motion-refs/cast.gif` |
| 6b | 命盘 v2.5 | `#/chart` | `mingpan-v2/mingpan-v2-chart-1440/390`, `-readings-*`, `-flow-*`, `-nearjie-*`, `-clockchange-*`, `-ukclock-*`, `-nohour-*`, README (keep the computed engine already in the app) |
| 6c | 占卜 result · 通灵 after · 今日仪式 done · home draw result · 今日运势 panel · story card · 我的 history · 师傅 nav entry | various | `masters-everywhere/*` |
| 7 | 师傅 list / booking (one shared directory, `/masters?shushu=&topic=&from=&ref=`) | `#/masters` | `my-space-room-v3/yishi-yiwen-flow/masters-directory-1440/390`, `step-5-masters-*`, `master-card-closeup`, `masters-everywhere/directory-prefiltered-1440`, `entry-map` |
| 8 | 师傅 hub + consultation room (client), 师傅 side via role=shifu, both sides sync | `shifu.html?role=client…#hub` / `role=shifu` | `docs/design/shifu-room-v1/` (already built; keep) |

Booking: a sample 30-minute booking with a placeholder 师傅 and placeholder price (示例) moves the client into `shifu.html?role=client&lang=zh-Hans&room=demo#hub`. Nothing is paid. The 师傅 side is reachable at `role=shifu`.

## Shared across every screen
- **葫芦 guide**: the ivory, gold-leaf production master gourd (`my-space-room-v3/guide-hulu/` hulu-idle/speak/point/burst + `master/`) sits bottom-left with gold 灵光 on EVERY screen of the journey (welcome page, message page, new world, home, tools, booking, shifu hub/room where the frame allows it). It has hover/tap help bubbles as in the dir-c frames. Never cover content.
- **One nav**: gold-pill top nav 我的空间 · 一事一问 · 命盘 · 占卜 · 通灵 · 今日仪式 · 我的 (+ 师傅 entry per masters-everywhere 8a/8b/8c), current place highlighted; mobile bottom tab bar per home-mobile-390. Every inner screen has 「回到我的空间」 + 境界图 (tour-3). No dead ends: every screen links forward and back.
- Palette ink `#0A0A0C`, gold `#D4AF6E`, paper `#F2E8D5`, jade `#469577`. Fonts: Noto Serif SC 400 for CJK (the frames' 500 rendered as Regular; use the Regular face for both), EB Garamond for Latin. Vertical 题跋 labels with small red seals.

## Motion (required) · reduced-motion fallback for all
- Welcome page: the 八卦 ring rotates slowly at idle and speeds up / eases on hover (match `v2d-hover.mp4`); stars twinkle and drift; clouds and mist drift; pine and petals move subtly (match `s1-motion.gif`). Trigrams clockwise from top **乾 → 巽 → 坎 → 艮 → 坤 → 震 → 离 → 兑**, 初爻 toward the centre. Do not change.
- Enter plays the transition-v3 dissolve to the message page. Message page: statement typing, details fade, Skip, reduced motion.
- Home: features float slowly; hovered feature name lights gold; good-day willow firework (soft, as locked), reduced = static warm glow (good-day-reduced); low-day 「！」 → 葫芦 burst + gold cloud card.
- `prefers-reduced-motion` and an in-app reduced-motion toggle → static stills.

## Rules
Authentic Chinese motifs only, no Japanese. Gentle 正见 copy: no fear words, no accuracy claims, no 能量/energy (use 气), no % or ％. Only the sample people 示例·林小姐 / 陈先生 / 周师傅 / 何师傅; never any real person's birth data. 五行 is sample data (木), labelled 示例数据. 师傅 and prices are placeholders (示例). Keep all existing functionality and tests (chart engine, divination engine, shifu room). Vite base stays relative. Never push or merge to main; never touch `.github/workflows/pages.yml`.
