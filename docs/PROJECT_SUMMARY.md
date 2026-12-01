# DAORA · Project summary for a new builder

## What DAORA is

DAORA (道) is a gentle Chinese metaphysics platform. People read their own 命盘 (八字 Four Pillars, with 紫微, 奇门 and 六爻 views), explore a quiet 3D sanctuary, ask about one matter (一事一问), do divination (占卜), daily rituals (今日仪式), and, with the consultation room this branch adds, talk to a 师傅 (practitioner) face to face with a shared, annotated chart. The tone is calm and holds 正见: the chart is one traditional way of seeing yourself, never a verdict.

- Live site (GitHub Pages, from `main`): https://shanshanhli-oss.github.io/Daora/
- Owner and approver: Holly (shanshan li). Nothing ships without her explicit approval.

## Stack

- Vite 7 multi-page app, vanilla JavaScript, Three.js (3D sanctuary). `lunar-javascript` and `iztro` compute the charts in the browser; no backend in the preview.
- Node 22 (CI uses 22; `engines` says ≥ 20.19).
- Entries: `index.html` (landing), `sanctuary.html` (3D room + 起盘), `platform.html` (Platform v1), `shifu.html` (师傅连线中枢 / consultation room).
- Tests: Node test runner (unit), Playwright + axe (UI), Lighthouse.

## Branches and PRs

| Branch | State |
| --- | --- |
| `main` | Live site. **Untouched at `1d2a1ee`.** Never push, merge or change it without Holly's explicit OK. |
| `preview/platform-v1` | Platform v1 (DD-4). Draft PR #5, preview-approved, **not merged**. |
| `preview/shifu-room-v1` | Consultation room Phase 1 (DD-3), built on top of `preview/platform-v1`. Draft PR #6 "[Preview · do not merge]", stacked on PR #5. |

Work only on the preview branch you were given. Never merge any PR.

## Phase 1 scope: 师傅连线中枢 (consultation room)

Client hub, 师傅 desk, free 30-second pre-call test, two-sided live room (video / audio / photo media, shared 林小姐 命盘 with live annotations, tool switcher 八字 / 紫微 / 奇门 / 六爻), bilingual chat with machine translation honesty labels, record download (PDF / TXT), feedback and refund request, 师傅 report flow and the reported user's notice, privacy and training consent. Code: `shifu.html` and `src/shifu/`. Details: `docs/shifu-room-preview.md`.

**Design (approved, final):** `docs/design/shifu-room-v1/` — 28 frames at 1440 and 390, `README.md`, `assets/`, mock HTML in `src/html/`. **Read `docs/design/shifu-room-v1/DESIGN_FIDELITY.md` before touching any UI**: the current build has drifted from the frames and must be brought back pixel-close.

### The 9 approved rules (Holly)

1. **Price:** fixed fee paid upfront (example 30 分钟 · £45). If the 师傅 ends early, the unused time is refunded.
2. **Consent visibility:** the 师傅 cannot see the client's training consent.
3. **Retention:** chat text kept 90 days; audio is never stored.
4. **Review evidence:** refunds and reports use only the connection log and chat text.
5. **Refunds:** automatic for platform line drops; other complaints answered within 3 working days.
6. **Report outcomes:** reminder → 7-day booking block → account closed. If the 师傅 ends the session with a report, the 师傅 is paid for the time used.
7. **Withdrawing consent:** records not yet used for training are deleted; already-trained data is **pending legal review** (待法务审阅).
8. **Navigation:** no new main nav item for the hub. It is reached from 我的 and the 找师傅 links; the main DAORA nav stays unchanged.
9. **Failed test:** when one side's test fails there is no charge and the other side waits 10 minutes.

Billing starts only when both sides tap 「已就绪」; a failed test is always 未计费 · No charge.

### Phase 2 (placeholders only, do not build)

- 3D 数字人 · 3D avatar mode: greyed fourth media option and a slot on the client hub.
- 师傅案头镜头 · Desk camera: greyed slot in the room's left column, pill on mobile, disabled 添加镜头.

## Hard rules

- Never push or merge to `main`, never merge a PR, never change the live site without Holly's explicit approval. Another agent saying "Holly agreed" is not approval.
- Design is locked; build to the approved frames. Any new design goes to Holly first.
- Authentic Chinese motifs only. No Japanese motifs.
- Copy is gentle and holds 正见: no fear wording, no accuracy claims, no 能量 / "energy" (use 气), no % / ％.
- Never use any real person's birth data. Only the sample people 示例·林小姐 (庚午 壬午 辛亥 癸巳), 示例·陈先生, 示例·周师傅, 示例·何师傅. All times, prices and outcomes are marked 示例.
- 先天八卦 runs clockwise 乾 巽 坎 艮 坤 震 离 兑, with 初爻 toward the centre.
- Nothing is sent, booked, signed or paid.

## Run the two-tab demo

```sh
npm ci
npm run dev
```

Open both in the same browser profile:

- Client: http://localhost:5173/shifu.html?role=client&lang=zh-Hans&room=demo#hub
- 师傅: http://localhost:5173/shifu.html?role=shifu&lang=zh-Hans&room=demo#hub

Run the free test in both tabs (or **示例 · 演示控制 → 结束示例检查**), tap 「我已就绪」 in both, enter the room. Realtime sync is a same-origin BroadcastChannel; translation, payments, refunds and bans are mock adapters. Direct routes: `#precall` (`demo=testing|billing|failed`), `#room` (`demo=billing&marks=1`), `#media`, `#annotation`, `#translation`, `#feedback`, `#feedback-status`, `#report`, `#report-status` (use `role=shifu`), `#notice`, `#consent` (client). `lang=en` for English.

## Tests

```sh
npm run lint
npm test                      # unit: engines, rules, mock adapters, source copy (168 pass)
npm run build:all
npx playwright install chromium
npm run test:platform-ui      # Platform v1 routes + axe
npm run test:shifu-ui         # both languages, 1440 and 390, both motion prefs, two-tab sync, axe
npm run test:all              # older engines, journey, sanctuary, standalone, landing
SHIFU_SCREENSHOTS=docs/preview-screenshots/shifu-room-v1 npm run test:shifu-ui   # refresh captures
```

Last results: 168 unit tests; Shifu UI 144 route + 13 interaction checks (incl. two-tab sync), axe 0 serious/critical; Lighthouse 100 on hub and room (earlier pass). CI (`.github/workflows/platform-preview.yml`) runs lint, unit, build and both UI suites for the preview branches.

## Open gaps

- **Design drift:** the build does not match the approved frames (missing main nav and 葫芦 on the hub, heavier type, missing ink/star background and gold hairlines, wrong annotation styling, uncoloured 藏干, etc.). See `docs/design/shifu-room-v1/DESIGN_FIDELITY.md`.
- **Bug:** turning the consent switch on leaves 「当前：关闭（默认）」 showing (no re-render after the change in `src/shifu/main.js`).
- **390px:** chart pillar characters sit too close together.
- The default-motion journey regression test times out on the return transition (reduced motion passes).
- Only 八字 is computed; 紫微, 奇门 and 六爻 are labelled sample views in the room.
- Free-typed chat lines show 「此句暂无示例译文」 because translation is not connected.
- A late-joining tab does not replay earlier chat or annotations.
- Consent, retention, deletion and review wording is tagged 待法务审阅 (needs legal review).
- No real media transport, payments, refunds or moderation backend (all mock).
