# 师傅连线中枢 v1 · Master Connect hub and two-sided consultation room

**Status:** design only. No production code. Holly approves before anything is built.
**Built:** 28 Nov 2026, Design Graphic, from Daora 3D's brief (Holly locked the MVP scope).
**Visual language:** 命盘 v2.5 / Platform v1. The base CSS, nav, buttons, `示例` chips, seals, 题跋 column, `askm` 找师傅 link and 葫芦 are imported from `design/mingpan-v2/src/build_mingpan.py`. The palette is #0A0A0C, #D4AF6E, #F2E8D5 and #469577, and the 五行 colours come from `example-chart-v2.json` `ui_tokens`. Fonts are Noto Serif CJK SC and EB Garamond. The backgrounds and 葫芦 art are copied into `assets/`.
**People:** only 示例 · 林小姐 (庚午 壬午 辛亥 癸巳, from `design/mingpan-v2/data/example-chart-v2.json`), 示例 · 陈先生 (the reported user, no birth data shown), and 示例 · 周师傅 / 示例 · 何师傅. All times, prices and durations are 示例.

## Frames

| File | What |
|---|---|
| `hub-client-1440.png`, `hub-client-390.png` | Client hub, reached from 我的 › 师傅连线中枢 and the 找师傅 links. It shows the upcoming session card (free 30-second test as the first button), what you're bringing (命盘 shared for this session only, your question, your language), a privacy strip (training off), past sessions with record download and feedback status, a quiet 找师傅 link last, and a Phase 2 3D avatar slot |
| `hub-shifu-1440.png`, `hub-shifu-390.png` | 师傅 desk: the **tool switcher 八字 / 紫微 / 奇门 / 六爻 across the top**, an Available switch, today's sessions, the client brief (chart and question), safety and conduct, and a Phase 2 desk camera slot |
| `precall-1-testing-1440.png` / `-390` | Free 30-second test in progress. A jade countdown ring reads 0:18 with 「免费测试 · 不计费」. Four checks are shown: 网络 / 声音 / 画面 / 翻译 (live translation sample). Each side has its own ready state (you: checking; 周师傅: ready). The 「我已就绪」 button stays disabled until the checks pass, and the consent switch (off) sits below |
| `precall-2-ready-billing-1440.png` / `-390` | Both sides are ready. A calm billing marker shows a jade line for the free test, a red 「计」 seal at **19:30:24 计费开始 · Billing begins**, then a gold line. The running timer reads 0:06 / 30:00, and the header pill changes from jade 「免费」 to gold 「计费中」 |
| `precall-3-failed-1440.png` / `-390` | Test failed. It reads 「这次线路没连稳，不着急」 and **未计费 · No charge**, with three options: 再试一次 / 改用仅语音 / 换个时间 (no fee). It gives three plain tips and says 「师傅已就绪，会等你 10 分钟 示例」 |
| `room-desktop-client-1440.png` | Live room, client side. Left: 周师傅 video (speaking glow), your own video, and a Phase 2 desk camera slot. Centre: the shared 林小姐 命盘 with live marks. Right: chat in 「只看我的语言」. Bottom: control bar with the media switcher 视频 / 语音 / 头像 and a greyed **3D 数字人 · 即将推出** |
| `room-desktop-shifu-1440.png` | Live room, 师傅 side. The tool switcher runs across the top, with 「切换后客户屏幕同步显示」 and a private notes pill. The client is on audio only, which shows the media switch from the other side. The desk camera Phase 2 slot has a disabled 添加镜头 button. Chat is in 「双语对照」, and the control bar has 安全 · 举报 |
| `room-mobile-client-390.png`, `room-mobile-shifu-390.png` | Mobile room: 师傅 video with a self PiP (the 师傅 sees the client audio-only), a Phase 2 pill, the shared 命盘 with marks, a compact annotation toolbar, a chat peek with the language toggle, and controls (mic, media switch with greyed 3D, end). The 师傅 version has the 四 tool switcher under the header |
| `media-switcher-1440.png` | The three media states plus the 3D slot, the control bar with audio selected, the desk camera slot, rules, and motion with its reduced-motion version |
| `annotation-sync-1440.png` | Shared tool: colour per person (师傅 gold #D4AF6E, client jade lifted to #5FB394, each with a name tag), the six tools (点选 / 圈画 / 手写 / 文字 / 擦除 / 撤销), three sync states (已同步 / 同步中 / 暂时断开), the 师傅 tool-switch banner, and motion with its reduced-motion version |
| `translation-toggle-1440.png` | Four chat panels: client 只看我的语言, client 双语对照, 师傅 只看我的语言, and the download menu (PDF / TXT, 「这是你自己的记录」) |
| `translation-mine-390.png`, `translation-both-390.png` | Mobile full chat, in both states |
| `feedback-1-form-1440.png` / `-390` | After the call: a rating (five gold discs, gentle words), the four reasons (线路不佳 / 所问非所答 / 未能沟通·解决 / 翻译不佳, tick any or none), an optional note, 「请平台看看能否退还本次费用」, and the record download |
| `feedback-2-statuses-1440.png` | 已提交 → 审核中 → 已退款 / 未退款. Each card has a gentle ZH + EN message, and a 我的咨询 list shows the status chips |
| `report-1-form-shifu-1440.png` / `-390` | 师傅 report sheet over a blurred room: 辱骂 / 人身攻击 / 不尊重. **Evidence is auto-attached** (3 lines plus 2 minutes either side, with the abuse masked as ［已遮挡］). There's an optional note and 「同时结束本次咨询」 (time so far still paid, 示例) |
| `report-2-statuses-1440.png` | What the 师傅 sees: 已收到 → 已发出提醒 / 账号受限 / 已停用. Below it, what the reported user (示例 · 陈先生) sees: three calm notices (reminder / bookings paused 7 days 示例 / account closed), each with 「说明情况 / 申诉」 |
| `report-3-user-notice-390.png` | The calm reminder on mobile |
| `consent-settings-1440.png` / `-390` | 设置 › 隐私: the consent switch (**off by default**), the full plain-language explanation ZH + EN, a **待法务审阅 · Needs legal review** tag, the withdraw confirmation (one step, no persuasion), record retention (90 days 示例) and download or delete my data. The same switch appears in the pre-call frames and on the hub |
| `overview.png` | Contact sheet |

## Key copy decisions

- **The billing moment is explicit.** 「双方都点「已就绪」后才开始计费；测试没通过不收费。」 appears on every pre-call frame. The timer changes colour from jade (free) to gold (billing), and a seal marks the exact second. A failed test always says 未计费 · No charge.
- **Paid help is never pushed.** The hub opens with 「想好了再约，不约也完全没关系」. The 找师傅 link sits at the bottom, after the useful parts. Feedback says 「反馈不会影响你以后预约任何师傅」.
- **正见 throughout.** The 师傅's sample lines model it: 「命盘是一个视角，决定还在你自己」, and 午火 「传统上看作你所处的环境」. The chart footer reads 「命盘是认识自己的一个传统视角，不是定论」. There are no accuracy claims, no fear words, no 能量 / energy and no % signs (checked by script on every frame).
- **Translation is honest.** Every page says 「机器翻译，可能有出入」, translated bubbles carry 「已翻译 · Translated」, and chart terms (戊寅, 午火) keep their characters. The client defaults to 只看我的语言 and the 师傅 to 双语对照, so the 师傅 can check terms.
- **The download is the client's own record.** The PDF has both languages, timestamps and the marked-up chart; the TXT is plain text.
- **The refund outcome is gentle either way.** Each status says what we looked at (connection log and chat text), what we decided and why, and leaves a way to reply.
- **Safety notices to the reported user** never name the 师傅, never repeat the words and avoid heavy words (违规, 处罚). They say what happened, where things stand now, and what you can do.
- **Consent (draft, needs legal review):** 「用我的对话帮助改进 DAORA（可选）」. Four short parts: 这是什么 / 怎么保护你 / 不打开也没关系 / 随时可以收回. Off by default, withdrawn in one step.

## Motion and reduced motion

| Motion | Default | Reduced motion |
|---|---|---|
| Countdown ring | 30 s linear arc | numbers only, arc static at its current length |
| Billing marker | gold line draws from the seal, 600 ms; seal fades in | appears at once |
| Speaking glow | gold rim breathes once every 1.6 s | steady rim |
| Media switch | 240 ms cross-fade; a toast for the other side fades after 3 s | instant swap; the toast stays 3 s with no fade |
| Ink strokes | brush-like draw (stroke-dashoffset 300 ms) | stroke appears whole |
| Tap ripple | two rings fade over 600 ms | one thin static ring, gone after 2 s |
| Chat bubbles | rise 6 px and fade in, 200 ms | appear in place |

The 葫芦 sits in the 260 px bottom room on scrolling mobile pages (hub, pre-call, feedback, consent). It stays out of the live room on both sides so it never covers the chart or the controls.

## Phase 2 (placeholders only)

- **3D 数字人 · 3D avatar mode:** a greyed fourth option in every media switcher, plus a slot on the client hub.
- **师傅案头镜头 · Desk camera** (second camera showing crystals, incense and ritual objects): a greyed slot in the left column on both desktop rooms, a pill on the mobile video, and slots on the 师傅 hub. Its 添加镜头 button is disabled.

## Open questions for Holly

1. **Price display:** fixed session price (shown: 30 分钟 · £45 示例, prepaid) or per minute? If the call ends early, is the unused time refunded?
2. **Can the 师傅 see the client's training consent?** Not shown in v1. We suggest no.
3. **Chat log retention:** 90 days is a placeholder. How long, and is the audio kept or only the transcript?
4. **What can the platform review for refunds and reports:** connection log and chat text only, or recordings too? (This affects the consent and privacy wording.)
5. **Refund rules:** automatic for a dropped line, or always reviewed? What is the reply time (3 working days 示例)?
6. **Report outcomes:** the steps (reminder → 7 days paused → closed), and whether the 师傅 is paid for the time so far when they end a session after a report.
7. **Withdrawing consent:** can records already used for training be removed? This needs legal review. The draft only promises 「还没用于训练的记录会删除」.
8. **Does the 师傅 hub replace or join the main nav?** v1 keeps the main DAORA nav unchanged and reaches the client hub through 我的 and the 找师傅 links.
9. **Waiting time** when one side fails the test (10 minutes 示例).

## Checks

Every PNG was rendered with Playwright and opened by eye. `src/check.js` flags elements past the frame edge, clipped boxes and wrapped buttons, chips or pills. `src/shoot.py` scans all visible text for 能量, energy, %, ％, 准确, 精准, 灵验, accuracy, guarantee, 保证, 一定会, 厄运, 灾 and Japanese motif words. All 28 frames pass.

## Rebuild

```
cd src && python3 build.py          # all frames (or: python3 build.py room precall …)
python3 overview.py                 # contact sheet
```
The renderer is Playwright with `/usr/bin/google-chrome`. `common.py` holds the tokens, `parts.py` the tiles, chart and chat, and `frames_*.py` the pages. This is mock HTML only, not app code.
