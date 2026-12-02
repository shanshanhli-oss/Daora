# DAORA · Opening page variants (for Holly review)

Black-gold opening screens: **all five tools visible at once**, one CTA **进入我的空间**.  
Birthday + nickname happen *after* this tap — not on these screens.

Live reference: `app/screenshots/v2-live/v2-landing.png` · https://shanshanhli-oss.github.io/Daora/

## Files

| File | Size | Variant |
|------|------|---------|
| `v1-grid-desktop.png` | 1440×900 | V1 — five cards in a row |
| `v1-grid-mobile.png` | 390×844 | V1 — 2×2 + ritual full width |
| `v2-ring-desktop.png` | 1440×900 | V2 — options as nodes around taiji |
| `v2-ring-mobile.png` | 390×844 | V2 — compact ring |
| `v3-list-desktop.png` | 1440×900 | V3 — minimal vertical list |
| `v3-list-mobile.png` | 390×844 | V3 — mobile list |
| `compare.png` | overview | Desktop 3-up + mobile thumbs |
| `src/*.html` | sources | Editable HTML artboards |
| `src/sphere-*.png` | assets | Cropped live taiji sphere |
| `src/common.css` | shared | Palette + type |

## Palette (black-gold first)

| Token | Hex | Role |
|-------|-----|------|
| Near-black | `#0A0A0C` | Background / star sea |
| Gold | `#D4AF6E` | Brand, primary CTA |
| Cream | `#F2E8D5` | Body text (≥4.5:1 on black) |
| Jade | `#469577` | Free / confirm hints only |
| Cinnabar | `#D46657` | Paid hints only |

Contrast (text on `#0A0A0C`): cream ~16:1 · gold ~9.6:1 · jade ~5.5:1 · cinnabar ~5.5:1.

## Copy (shared)

**V1 / V2 headline:** 今天想看见什么？  
**V3 headline:** 观天之道  

**Options**

1. **一事一问** — 一个问题，一层看见 · 免费试用 / 深度付费  
2. **命盘** — 八字 · 紫微 · 先看基础盘 · 基础免费  
3. **占卜** — 一事一卦 · 今日免费 1 次  
4. **通灵** — 真人连线 · 先了解再预约 · 付费  
5. **今日仪式** — 冥想 3 分钟 · 一段书 · 今日能量 · 免费  

**Main CTA:** 进入我的空间  
**Hint:** 生日与称呼，进入后轻轻填写

## Variant notes

- **V1 Grid** — Clearest scan path; five equal cards under the headline; live sphere as side atmosphere. Best when Holly wants “options as products.”
- **V2 Ring** — Brand-forward; tools orbit the gold taiji. Strongest continuity with the live landing identity.
- **V3 List** — Quiet luxury / maximum whitespace; small taiji on top; editorial vertical list. Best when she wants “simple and direct” first.

Nav is minimal: logo + 中/EN only. No four-school menu, no second hero CTA, no scroll marketing sections.

## Method

HTML artboards → Chrome headless screenshots. Sphere composited from live `v2-landing.png` crop (card UI removed). Fonts: Noto Serif CJK SC (headlines) + Noto Sans CJK SC (body).

## Decision (2026-11-19)

Holly picked **V2 Ring**. Interactive follow-up with bagua centre:

→ **`v2b-bagua/`** — `index.html` (hover/tap rotates 先天八卦 + moving stars), plus `v2b-desktop.png`, `v2b-mobile.png`, `v2b-hover.gif` / `.mp4`. See that folder’s README.


## Preview brief (2026-11-19 evening)

**`v2d-bagua/` is the current preview source** (supersedes `v2c-bagua/` and `v2b-bagua/`).

- **v2d change:** small **taiji** restored in the bagua centre (道 seal removed).
- Kept from v2c: Phase 1 free/neutral chips only (no paid), full EN+ZH toggle, select-then-CTA, pause when tab hidden. Opening page ≠ in-app home.

See `v2d-bagua/README.md`.

## Locked opening (2026-11-19 evening)

Holly locked **S1 罗浮山 dawn** behind the **v2d** ring UI.

**Preview baseline:** `v2d-bagua/` UI + `v3-landscape/bg/s1-luofu-dawn.png` + dreamlike enter transition **`v3-landscape/transition-v3/`** (fresh calm morning ending; supersedes transition-v2).

See `v3-landscape/LOCKED-S1.md`. S2/S3, `transition/` (v1), and `transition-v2/` remain exploratory archives only.

### Trigram correction (2026-11-19) — mandatory

Engineer fixed 先天八卦 order in all opening-page HTML. Clockwise from top (南 top, 东 left): **乾 → 巽 → 坎 → 艮 → 坤 → 震 → 离 → 兑**. 初爻 faces centre. **Do not revert.** PNGs/GIF/MP4 re-rendered from corrected HTML.

