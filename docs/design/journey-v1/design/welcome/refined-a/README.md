# DAORA · Welcome · Direction A refined (Morning settle)

**Status:** Ready for Holly to lock via Daora 3D  
**Approved direction:** A · Morning settle — Holly: “this is nice” (19 Nov 2026, 21:39 Europe/London)  
**Folder:** `design/welcome/refined-a/`

## What to review to lock

1. **Interactive sequence** — open `index.html` (see below). Confirm:
   - Statement types calmly (ink / soft gold), not like a terminal
   - Skip / tap shows full text; reduced motion or `?instant=1` shows it immediately
   - ~800ms pause → details card fades in
   - Empty → filled → CTA enables; invalid place shows a calm error; CTA stays soft/disabled
   - 「不清楚时辰」 disables time and greys the hour pillar
2. **Stills** — ZH + EN, desktop 1440×900 and mobile 390×844 (see list)
3. **EN statement wording** — UK draft below; Holly has not commented yet — keep as-is until she does

## How to open

```bash
cd design/welcome/refined-a
python3 -m http.server 8765
# then http://127.0.0.1:8765/index.html
```

Or open `index.html` as `file://` (background uses relative `bg/`).

### Query params

| Param | Values | Effect |
|---|---|---|
| `lang` | `zh` · `en` | Language (also stored in `localStorage` key `daora-welcome-lang`; UI toggle top-right) |
| `state` | `statement` · `empty` · `filled` · `error` · `unknown` | Jump to artboard state (skips live typing) |
| `instant=1` | — | Full statement immediately (also respects `prefers-reduced-motion`) |
| `capture=1` & `vp=desktop\|mobile` | — | Fixed artboard size for screenshots |

Examples:

- ZH filled desktop: `?lang=zh&state=filled&instant=1`
- EN statement: `?lang=en&state=statement&instant=1`
- Live typing: `index.html` or `?lang=zh`

Animations pause while the tab is hidden (`document.hidden`).

## Locked look

- Full-bleed soft morning 山居 (`bg/s3-shanju-morning.png`) + centred dark translucent card
- Palette: `--bg #0A0A0C` · `--gold #D4AF6E` · `--gold-deep #B8954E` · `--cream #F2E8D5` · `--jade #469577`
- Fonts: Noto Serif CJK SC + Noto Sans CJK SC (Latin serif fallback for EN)
- Authentic Chinese only; no Japanese motifs
- Body contrast ≥4.5:1 (cream/gold on near-black checked)

## Statement copy

### ZH (locked — do not edit)

> 你出生的那一刻，星辰的位置、大地的湿度、风的走向、你的第一声啼哭，都在天地之间留下了一张唯一的签名。这张签名，叫八字。它不是锁，不是镣铐，不是判决书，它是你的出场设置，是你在这个世界上只能是你而不能是别人的那个东西，接受这件事情，比改变任何事情都更需要勇气。

### EN draft (UK — pending Holly)

> The moment you were born, the place of the stars, the dampness of the earth, the way of the wind, and your first cry left a single signature between heaven and earth. That signature is called Ba Zi — the Four Pillars. It is not a lock, not a chain, not a verdict. It is your opening setting: the thing that means, in this world, you can only be yourself and not someone else. Accepting that takes more courage than changing anything else.

## Stills

Paths under `stills/` (also symlinked at folder root):

| File | Notes |
|---|---|
| `desktop-zh-statement.png` | Statement complete |
| `desktop-zh-empty.png` | Details empty |
| `desktop-zh-filled.png` | 阿山 / 1990-08-16 / 卯时 / 惠州 / 四柱 |
| `desktop-zh-error.png` | Invalid place + calm error |
| `desktop-zh-unknown-time.png` | 「不清楚时辰」 on; hour pillar muted |
| `desktop-en-filled.png` | Strong EN desktop filled |
| `desktop-en-statement.png` | EN statement |
| `desktop-en-error.png` | EN error |
| `mobile-zh-statement.png` | 390×844 |
| `mobile-zh-filled.png` | |
| `mobile-zh-error.png` | |
| `mobile-zh-empty.png` | |
| `mobile-en-filled.png` | |
| `compare-strip.png` | statement → empty → filled → error → unknown |

## Files

- `index.html` — interactive prototype (portable; no Three.js)
- `bg/s3-shanju-morning.png` — local copy of opening S3 morning
- `stills/*.png` — capture set
- This `README.md`

## Out of scope

我的空间 — next after Welcome lock. No production app code here.
