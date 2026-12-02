# DAORA · New world (进入另一个世界) — scene system

**Status:** First design pass for Holly (via Daora 3D) · 19 Nov 2026  
**Purpose:** Inner peace (静心). After Welcome A, the visitor **crosses into another world**. Layout/controls stay the same; **the scene changes each visit** around a real classical story.

Palette locked: `#0A0A0C` · `#D4AF6E` · `#F2E8D5`. Authentic Chinese only. Guide: **C4 祥云** (`design/guide/c4-xiangyun/refined/`). Welcome A / opening-page sources **not** modified.

## What to review first

1. **`compare.png`** — three example scenes in the **same UI frame**
2. Arrival stills (1440×810):
   - `scene-hangu-arrival.png` — 函谷关 · 紫气东来
   - `scene-butterfly-arrival.png` — 庄周梦蝶
   - `scene-luofu-arrival.png` — 葛洪 · 罗浮山
3. Mobile: `stills/scene-luofu-arrival-mobile.png` (390)
4. Motion idea: `motion-hangu-sketch.png` (+ notes in `directions.md`)
5. Optional crossing moods (secondary): `dir-a-crossing.png` · `dir-b-crossing.png` · `dir-c-crossing-wood.png`

## Shared UI frame (constant every visit)

| Element | Role |
|---|---|
| **祥云 guide** | Leads; pointing on arrival / idle when listening |
| **静 / 看 / 养 / 人** | **Places in the world** (path sites), not a menu |
| **进入我的空间** | Entry into the visitor’s pavilion inside this world |
| **Story card** | 3–5 lines ZH + one UK EN line + **cited classical source** + one quiet practice |
| DAORA · EN | Chrome |

## Three example scenes

| Scene | Story spine | Source (checked) | Quiet practice |
|---|---|---|---|
| **函谷关 · 紫气东来** | Yin Xi sees purple qi; Laozi on a green ox; five thousand words | 《列仙传》（《史记·老子韩非列传》索隐引）；《史记·老子韩非列传》 | 迎气一息 — face east, 1 min |
| **庄周梦蝶** | Dream / waking / 物化 | 《庄子·齐物论》 | 放下一息 — soft inhale, longer exhale, 1 min |
| **葛洪 · 罗浮山** | Stays at Luofu to refine elixir (ties 问道罗浮 / Holly) | 《晋书》卷七十二《葛洪传》；自号抱朴子 | 抱朴一息 — sit as if tending a quiet fire, 1 min |

Full quote lines: `story-sources.md`. Full story library later → 问道罗浮 Daoist Knowledge; Holly approves the list.

## Crossing (secondary)

Directions A/B/C remain useful as the **moment of crossing** before today’s scene settles:

- **A 洞天福地** — moon gate into hidden valley (recommended default bridge)
- **B 星河** — morning → personal star river
- **C 五行** — same layout tinted by dominant element (**木** bamboo shown); other elements noted in `directions.md`

## Reduced motion · mobile

- `prefers-reduced-motion: reduce` → skip float/breath; show **arrival frame** immediately (story card + idle 祥云). No gate animation.
- Mobile 390: stack story card above CTA; shrink guide; keep place markers reachable (≥44px hit later).

## HTML artboards (design only)

`src/scene-hangu.html` · `src/scene-butterfly.html` · `src/scene-luofu.html` · `src/scene-luofu-mobile.html` · `src/frame.css`  
Open via a local server from this folder. Not production code.

## Folder map

```
design/new-world/
  README.md · directions.md · story-sources.md
  compare.png · motion-hangu-sketch.png
  scene-*-arrival.png · dir-*-crossing*.png   (top-level aliases)
  bg/          scene backgrounds + guide overlays
  stills/      arrival captures
  crossing/    A/B/C crossing stills
  scenes/      copies of arrivals
  src/         HTML artboards
```
