# DAORA · Opening page V3 — Chinese landscape (S1 locked)

Painterly Chinese landscape behind the **v2d bagua ring** UI.

**Locked (2026-11-19):** Holly chose **S1 罗浮山 dawn**. See `LOCKED-S1.md`.

Mood only from Holly's painterly refs (soft light, drifting petals, quiet focal point).  
**Authentically Chinese** — no torii, Japanese shrines/houses, katana, maple-shrine motifs, shimenawa.

## Preview baseline

| Layer | Path |
|-------|------|
| UI | `../v2d-bagua/` |
| Background | `bg/s1-luofu-dawn.png` · interactive `s1/` |
| Enter transition | **`transition-v3/`** (dreamlike → fresh morning; supersedes transition-v2) |

S2 / S3 and `transition/` (v1 fly-through) are **exploratory archives** only.

## Scenes

| ID | Scene | Status |
|----|-------|--------|
| **S1** | 罗浮山 dawn — sea of clouds, old pine, 道观 (灰瓦红柱) | **Locked** |
| S2 | Stone stele — 石碑 **道**, 桃木剑, red ribbon | Archive |
| S3 | 山居 courtyard — 白墙黛瓦, stream, waterfall | Archive · settle art evolved in transition-v3 morning |

## Open

```bash
cd ../../opening-page/v3-landscape
python3 -m http.server 8771
# Opening: http://127.0.0.1:8771/s1/?lang=zh
# Dream transition: http://127.0.0.1:8771/transition-v3/?lang=zh&playTransition=1
```

## Files

| Path | Notes |
|------|--------|
| `LOCKED-S1.md` | Lock note |
| `bg/s1-luofu-dawn.png` | Locked art 1440×900 |
| `bg/s2-stele.png` / `bg/s3-shanju.png` | Archive art |
| `s1/` `s2/` `s3/` | Interactive HTML |
| `s*-desktop-zh.png` / `s*-mobile-zh.png` | Stills |
| `compare.png` | Three desktop ZH (archive compare) |
| `transition/` | v1 fly-through (archive) |
| `transition-v2/` | Dreamlike enter (archive — dark settle) |
| `transition-v3/` | **Current** dreamlike enter → fresh calm morning |
| `bg/s3-shanju-morning.png` | Fresh morning settle for transition-v3 |

## Kept from v2d

- Gold 八卦 + **small taiji** centre; hover/tap rotate; stars drift
- Five options + Phase 1 chips (先了解 / 基础免费 / 今日免费 1 次 / 先了解 / 免费)
- Gold CTA 进入我的空间; select-then-CTA; EN/ZH; pause when hidden; `prefers-reduced-motion`

## Motion (calm, opening)

- Soft light breathing on scrim/glow
- Parallax: far landscape, mid mist, near petals
- Petals drift; bagua slow turn
- Reduced motion → static/minimal

## Contrast

Dark radial + vertical scrim over landscape so cream/gold text and ring stay readable (target WCAG ≥4.5:1).

## Port notes (Web Bot)

- Background: CSS `background-image` + `.landscape-scrim` — default **S1 only**
- Transition: `transition-v3/index.html` (HTML/CSS/canvas/SVG — no video dependency)
- Flag: `localStorage['daora-enter-seen-v3']`
- Trigrams: 先天 clockwise 乾→巽→坎→艮→坤→震→离→兑 (南 top; 离 on left/东)


## Trigrams (mandatory)

Clockwise from top (南 top, 东 left): **乾 → 巽 → 坎 → 艮 → 坤 → 震 → 离 → 兑**.  
初爻 faces centre. Do not mirror. Stills re-rendered 2026-11-19 after Engineer HTML fix.
