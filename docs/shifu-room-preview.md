# DAORA 师傅连线中枢 · Phase 1 preview

The preview includes a client hub and practitioner desk, free connection checks, a two-sided consultation room, shared annotated BaZi chart, bilingual chat, feedback and report flows, a reported-user notice and consent settings. All appointments, people, amounts and outcomes are examples. Camera and microphone access is opt-in and used for local preview only.

## Architecture

`shifu.html` is a separate Vite multi-page entry. Its hash routes and UI live under `src/shifu/`. It uses Platform v1 language selection, the compact variant of the existing 命盘 pillar component, the existing 林小姐 preset and the same chart engine. The My space and Me screens and the existing practitioner directory link into the hub. The main navigation has the same entries. `build:all` builds the multi-page preview and the existing sanctuary standalone. The Shifu entry is served from Vite or another HTTP origin so two tabs can share an origin.

Pure modules hold billing, policy, refunds, reports and consent. The room controller owns the tab’s transient session state and defers HTML to the views. The styling and approved artwork are served locally.

| Rule | Phase 1 behavior |
| --- | --- |
| Price | Example prepaid flat fee, 30 minutes and £45. A practitioner early end returns the unused portion. |
| Consent visibility | Client-only state. The practitioner view and wire messages omit it. |
| Retention | The policy preview says example chat retention of 90 days. Audio is never stored. |
| Review evidence | Connection log and chat text. The report preview shows a masked three-line excerpt with the sample review window. |
| Refunds | Platform line drop automatically returns the example fee. The copy sets an example reply time of three working days for other complaints. |
| Reporting | Received, reminder, example seven-day booking pause, then account closed. An accompanying practitioner end pays the time used. |
| Withdrawal | One switch action. The draft policy deletes records still unused for training and sends already-used records to legal review. |
| Navigation | Open via My space, Me, or the practitioner directory. |
| Failed test | Free check fails without a charge. The example wait expires after ten minutes. |

## Two-tab demo

Run `npm run dev` and open both URLs in the same browser profile.

- Client [http://localhost:5173/shifu.html?role=client&lang=zh-Hans&room=demo#hub](http://localhost:5173/shifu.html?role=client&lang=zh-Hans&room=demo#hub)
- Practitioner [http://localhost:5173/shifu.html?role=shifu&lang=zh-Hans&room=demo#hub](http://localhost:5173/shifu.html?role=shifu&lang=zh-Hans&room=demo#hub)

Open the free test in both tabs. Let the count finish or use **示例 · 演示控制 → 结束示例检查** on one side. Select **我已就绪** in both tabs, then enter the room on both sides. Switch tools on the practitioner tab, choose Circle or Ink and draw on the chart, send a sample line, or switch media. Use PDF in the record menu to print to PDF. The room demo controls can show a platform line drop. The Feedback progress and Safety progress screens let you advance their example statuses.

Direct preview fragments include `#precall` with `demo=testing|billing|failed`, `#room` with `demo=billing&marks=1`, `#media`, `#annotation` with `marks=1`, `#translation` with `both=0|1`, `#translation-preview`, `#feedback`, `#feedback-status`, `#report`, `#report-status`, `#notice` and `#consent`. Report routes use `role=shifu`; notice and consent use the client role. Change `lang=en` for English. Seeded demo states are local to the tab.

## Adapter boundaries

- **Realtime.** `realtime().connect(roomId, role)` opens a same-origin BroadcastChannel, with storage events as fallback. `send(type, payload)` posts an allowlisted envelope. `on(type, (payload, role) => ...)` returns an unsubscribe callback. `status` reports `waiting` until an opposite-role tab responds, `synced` while peer traffic is current and `disconnected` after 20 seconds without peer traffic. The annotation overview also illustrates the transient `syncing` treatment. Use the same surface for a future provider with server-authenticated roles, authoritative billing timestamps and reconnect/replay. Keep private consent and practitioner notes outside shared state. Annotation points use a normalized 500 × 400 coordinate plane.
- **Translation.** `translate(text, language)` returns paired `{ zh, en }` text. The mock translates the approved sample lines in both directions and marks other lines as lacking a sample translation. A live provider would need an asynchronous wrapper at the send boundary and review of its retention and data processing terms.
- **Media.** Mode changes are metadata. The device stream attaches to the local muted self tile. The preview has no remote media transport, recording or upload.

## Verification and visual review

- `npm test` checks the engines, rules, mock adapters and source copy.
- `npm run test:all` checks the existing engines, journey, sanctuary, standalone and landing.
- `npm run build:all` and `npm run lint` verify the preview and existing build.
- `npm run test:platform-ui` checks Platform v1.
- `npm run test:shifu-ui` checks both languages, 1440×900 and 390×844, both motion preferences, rendered copy, accessibility and interaction across two tabs. Set `SHIFU_URL` and `PLATFORM_URL` when serving outside the default CI base. Set `SHIFU_SCREENSHOTS=docs/preview-screenshots/shifu-room-v1` to refresh the image set.

The screenshot directory contains 38 captures and a contact sheet. The 28 approved frames were paired with their matching app captures. The extra images cover alternate widths and annotations received over the same-origin transport.

- Live clocks follow the billing state machine. A seeded timing example starts at 0:06 in the pre-call check or 12:08 in the room. A sandbox tab with no peer shows **等待对方加入 · Waiting**. The live annotation captures show the connected state.
- The room uses the Platform pillar component and computed sample data. Annotation points remain normalized and tags sit above the stroke, clear of the row-label gutter. The approved stroke positions and illustrated strokes are approximate.
- Secondary captions prefer EB Garamond with local serif fallbacks. The repository does not bundle EB Garamond. Self and peer tiles use CSS silhouettes, sample initials and simulated speaking indicators.
- Content can scroll at both widths. Mobile keeps accessible demo links and adds clearance beneath the fixed controls. Mobile also retains quiet access to language, back, and settings controls. Comparison and status overviews stack on narrow screens.
- Feedback and safety statuses use interactive example transitions. The report form selects one reason and shows three masked sample lines. The reported-user notice offers a reply and appeal. Privacy withdrawal takes effect on one switch action and uses the shared browser store.
- The draft pre-call and privacy language reflects what the preview actually handles. The free-check duration is 30 seconds in the example state machine. The billing frame’s 24-second free segment is part of the seeded example display.

## Preview limitations and legal review

- The four tool choices sync. BaZi renders the actual sample chart. The other three choices display labelled sample shared views.
- Media check results are simulated. Report evidence and notice status use examples. Report/refund progression, chat and annotations live in tab memory. Refreshing can reset the example session, and two late-joining tabs do not replay earlier chat or annotations. Unrecognized translation input has a placeholder translation.
- **待法务审阅 · Needs legal review** covers consent wording, records already used for training, deletion, retention periods and use of chat text for review. Phase 1 stores the sample consent choice on the client’s browser and has no training or retention service.

### Local results

| Check | Result |
| --- | --- |
| Unit | 168 passed, including 11 Shifu tests |
| Existing regression suite | 41 focused unit checks and all journey, sanctuary, standalone and landing smoke checks passed with Chrome’s reduced-motion preference. Under default motion, the journey regression timed out on the return transition. |
| Platform UI | 156 route and interaction checks, 18 axe scans |
| Shifu UI | 144 route checks, 13 interaction checks, 144 axe scans |
| Lighthouse mobile | Prior pass measured 100 performance and 100 accessibility on both hub and room. Fidelity pass did not rerun Lighthouse. |
| Builds and lint | Passed |
