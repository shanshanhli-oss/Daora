# DAORA · Opening page V2d (Bagua)

Interactive opening-page preview.  
**v2d supersedes v2c** — small taiji restored in the bagua centre; all other v2c decisions kept.

This is the **opening page** (gate), not the in-app home. A separate home comes later.

## Open

```bash
xdg-open ../../opening-page/v2d-bagua/index.html

# or
cd ../../opening-page/v2d-bagua
python3 -m http.server 8767
# http://127.0.0.1:8767/?lang=zh
# http://127.0.0.1:8767/?lang=en
```

Single file: **`index.html`**. No build step.  
Query: `?lang=zh` | `?lang=en` (also stored in `sessionStorage` key `daora-lang`).

## Files

| File | Notes |
|------|--------|
| `index.html` | Interactive prototype (desktop + mobile) |
| `v2d-desktop-zh.png` | 1440×900 Chinese |
| `v2d-desktop-en.png` | 1440×900 English |
| `v2d-mobile-zh.png` | 390×844 Chinese |
| `v2d-mobile-en.png` | 390×844 English |
| `v2d-hover.gif` | ~3s loop — hover spin + stars |
| `v2d-hover.mp4` | Same clip, higher res |

## Change from v2c

- **Centre:** gold **道** seal removed; **small taiji (yin-yang)** restored inside the 八卦 (same gold/black SVG as v2b).
- Everything else unchanged from v2c.

## Kept from v2c (Holly decisions)

1. **Phase 1 — no payments** — No paid / cinnabar chips.  
   - 一事一问 / Live reading → **先了解** / Learn more (neutral cream-gold)  
   - 命盘 → 基础免费 / Basic free (jade)  
   - 占卜 → 今日免费 1 次 / 1 free today (jade)  
   - 今日仪式 → 免费 / Free (jade)
2. **Full EN + ZH** — 中/EN swaps all copy. UK English, short, no hype. Logo stays DAORA.
3. **Opening ≠ in-app home** — CTA 进入我的空间 / Enter my space. Birthday + nickname after enter.
4. Select-then-CTA; pause bagua/stars when tab hidden; bagua rotates on hover/tap; moving stars; `prefers-reduced-motion`.

## i18n strings

| Key | ZH | EN |
|-----|----|----|
| eyebrow | 东方玄学 · ORIENTAL METAPHYSICS | ORIENTAL METAPHYSICS |
| headline | 今天想看见什么？ | What do you want to see today? |
| lead | 环绕八卦，五门并陈。点一处，或先进入我的空间。 | Five paths around the bagua. Choose one, or enter your space first. |
| opt1 | 一事一问 · 一个问题，一层看见 · 先了解 | One question · One clear look at one matter · Learn more |
| opt2 | 命盘 · 八字 · 紫微 · 先看基础盘 · 基础免费 | Birth chart · BaZi · Zi Wei · start with the basic chart · Basic free |
| opt3 | 占卜 · 一事一卦 · 今日免费 1 次 | Divination · One cast, one hexagram · visible today · 1 free today |
| opt4 | 通灵 · 真人连线 · 先了解再预约 · 先了解 | Live reading · Learn first, then book a person · Learn more |
| opt5 | 今日仪式 · 冥想 3 分钟 · 一段书 · 今日能量 · 免费 | Today's ritual · 3-min stillness · a short passage · today's energy · Free |
| cta | 进入我的空间 | Enter my space |
| hint | 生日与称呼，进入后轻轻填写 | Birthday and nickname come after you enter |

## Behaviour

| Input | Effect |
|-------|--------|
| Idle | Slow bagua spin (~1 turn / 75s); gentle star drift + twinkle |
| Hover / press bagua | Spin eases up; stars ~2.4× faster; eases down on leave |
| Option tap | **Select** only (gold highlight, one at a time) — does not navigate |
| CTA | Enter stub (prototype); birthday/nickname after real enter |
| Tab hidden | Bagua + stars **pause** (`visibilityState === 'hidden'`); resume when visible |
| `prefers-reduced-motion` | No idle spin / continuous drift; short nudge on hover/keyboard only |

## Bagua (先天方位)

Clockwise from **top = 乾 (南)**: 乾 → 兑 → 离 → 震 → 坤 → 艮 → 坎 → 巽.  
Centre: **small gold/black taiji** (not 道 seal).

## Palette

| Token | Hex | Role |
|-------|-----|------|
| Near-black | `#0A0A0C` | Background |
| Gold | `#D4AF6E` | Brand, bagua, CTA, neutral chips |
| Cream | `#F2E8D5` | Primary text |
| Jade | `#469577` | Free chips |
| Cinnabar | `#D46657` | Kept in CSS vars; **unused** in Phase 1 UI |

## Limitations

- Tool select + CTA are **prototype stubs**; no real product routes yet.
- Opening page is not the in-app home.
- `v2d-hover.gif` may be downscaled; use `.mp4` for full-res review.

## Media re-render (2026-11-19)

Desktop/mobile ZH+EN PNGs and hover gif/mp4 refreshed after Engineer’s 先天八卦 HTML fix.  
Order (clockwise from top): 乾 → 巽 → 坎 → 艮 → 坤 → 震 → 离 → 兑 (离 on left/东). Do not revert.
