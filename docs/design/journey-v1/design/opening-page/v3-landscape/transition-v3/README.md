# DAORA · Enter-space transition v3 (fresh calm morning)

S1 罗浮山 opening (v2d ring) → dreamlike ink-wash dissolve → **fresh morning 山居** → Welcome stub.

**Supersedes `../transition-v2/` for preview.**  
v2 kept as archive (Holly: settle looked like a “ghost place”).

HTML/CSS/canvas/SVG only — `transition.mp4` / `transition.gif` are review exports.

## Open

```bash
cd ../../../opening-page/v3-landscape
python3 -m http.server 8771
# http://127.0.0.1:8771/transition-v3/?lang=zh&playTransition=1
# Capture still: ?capturePhase=open|dissolve|light|settle|line|welcome|idle
```

Default landscape: **S1 locked**. Scene switcher hidden.

## Story (≈ 5–7 s)

1. **八卦 opens as a portal** — trigrams drift outward slowly; taiji glows; soft bloom  
2. **Dissolve** — clouds/mountains melt into **水墨** (lightened vs v2)  
3. **Light** — soft golden bloom + starry space; petals & motes float past  
4. **Settle** — **fresh calm morning** 山居·竹林 (白墙黛瓦, bamboo, clear water, cream/gold sky)  
5. Line: **「这里，什么都可以说」** / EN: **「Here, you can say anything.」** (soft dark pill scrim for contrast on bright scene)  
6. Fade to **Welcome stub** (称呼 + 生日 → 继续)

## Vs transition-v2

| | v2 | **v3** |
|--|----|--------|
| Settle mood | Dark / eerie “ghost place” | Fresh calm morning, soft daylight |
| Settle art | `bg/s3-shanju.png` darkened | `bg/s3-shanju-morning.png` bright |
| Middle phases | Heavy dark dissolve/light | Lightened ink + cream-gold bloom |
| Line contrast | Cream text + heavy dark scrim | Soft dark pill behind line |
| Flag | `daora-enter-seen-v2` | **`daora-enter-seen-v3`** (re-demos) |

## Behaviour

| Rule | Detail |
|------|--------|
| Skip | 「跳过」 / Skip during transition |
| First visit | Full play when `localStorage['daora-enter-seen-v3']` unset |
| Later visits | Short fade to Welcome |
| `?playTransition=1` | Clears flag → full play again |
| `prefers-reduced-motion` | Simple fade to Welcome |
| Tab hidden | Opening + motes pause |

## 先天八卦 (mandatory)

Clockwise from top (南 top, 东 left): **乾 → 巽 → 坎 → 艮 → 坤 → 震 → 离 → 兑**.  
初爻 faces centre. Do not mirror (离 must not sit on the right).

## Files

| File | Notes |
|------|--------|
| `index.html` | Opening + dream transition + Welcome |
| `../bg/s3-shanju-morning.png` | Fresh morning settle art |
| `transition.mp4` | Review clip (~6.5 s) |
| `transition.gif` | Review gif |
| `still-*.png` | idle / open / dissolve / light / settle / line / welcome |

## Port notes (Web Bot)

- CTA → `runTransition(false)`  
- Layers: `.tx-layer.l-s1` → `.l-ink` → `.l-gold`/`.l-stars` → `.l-settle` (morning)  
- Flag: `localStorage['daora-enter-seen-v3']`  
- Chinese authenticity; no Japanese motifs
