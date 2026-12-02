# Trigram check · 19 Nov 2026, 21:55 Europe/London

Holly’s screenshot `design/holly-refs/opening-ring-2026-11-19.png` was reported as clockwise **乾兑离震坤艮坎巽** (mirrored). Locked order is **乾巽坎艮坤震离兑** (巽 top-right, 兑 top-left), 初爻 toward centre.

## Findings
| Source | Status |
|--------|--------|
| `design/opening-page/v2d-bagua/index.html` | OK — TRIGRAMS + angle math place 巽 top-right |
| `v3-landscape/src/index.html`, `s1/`–`s3/` | OK — same as v2d |
| `v3-landscape/s1-desktop-zh.png` (re-rendered after Engineer fix) | OK — matches locked order |
| `app/local-prototype-v1.2/src/bagua.js` | **WAS WRONG** — names were 乾兑离震… (mirror). **Fixed** 19 Nov 21:55: names 乾巽坎艮坤震离兑 + draw uses `binaries[2-line]` so 初爻 faces centre. Backup: `bagua.js.bak-pre-xiantian-2026-11-19` |

Holly’s PNG is a browser/UI capture (S1/S2/S3 chrome in the full frame). Design HTML stills are already in locked order; the 3D prototype texture was the broken build source. Live GitHub Pages / any older stills from before Engineer’s HTML fix should be treated as suspect until re-checked.

## Do not revert
Clockwise from top: 乾 → 巽 → 坎 → 艮 → 坤 → 震 → 离 → 兑.
