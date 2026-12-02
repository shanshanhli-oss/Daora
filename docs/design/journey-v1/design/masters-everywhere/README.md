# 找师傅 · masters everywhere (21 Nov 2026, ~17:45 UK time)

Holly's rule (21 Nov): connecting to a real master must be possible from **every** part of DAORA, because it is the main revenue. Every frame here uses the locked C 山水留白 style and the master 葫芦. **All masters, ratings, prices, dates and records are example data (示例).**

Code: `src/me.py` (`python3 src/me.py [name-filter…]`). It imports layouts from `../my-space-room-v3/src` (`build.py`, `build_c.py`, `step5_masters.py`) **read-only**: nothing there was edited, and HTML is written to `src/html/`. 命盘 itself is designed in `design/mingpan-v1/` by another worker; nothing was written there.

## Frames
| File | What |
|---|---|
| `2-zhanbu-result-1440.png` · `2-zhanbu-result-mobile-390.png` | 占卜 result (梅花易数 · 地山谦) |
| `3-tongling-after-1440.png` | 通灵: after a 静心 session and its reflection |
| `4-jinri-yishi-done-1440.png` | 今日仪式 completed |
| `5a-home-draw-result-1440.png` | 我的空间: 今日一抽 result |
| `5b-home-fortune-panel-1440.png` | 我的空间: 今日运势 panel expanded |
| `6-story-butterfly-1440.png` | New-world story card: 庄周梦蝶 |
| `7-wode-history-1440.png` · `7-wode-history-mobile-390.png` | 我的: history + 我的师傅 / 预约 |
| `8a-nav-home-1440.png` · `8b-nav-inner-1440.png` · `8c-nav-mobile-390.png` | Persistent 「师傅」 nav entry |
| `directory-prefiltered-1440.png` | The shared directory, arriving from 命盘 · 大运 |
| `entry-map.png` | All entries → one directory, with the parameters each one passes |
| `overview.png` | Contact sheet |

## The one link format
`/masters?shushu=<术数>&topic=<话题>&from=<来源>&ref=<记录 ID>` (every parameter is optional).

How the shared directory handles it (see `directory-prefiltered-1440.png`):
- **shushu**: preselects that 术数 chip in the filter rail. Masters who match sort first; **every other master is still listed** in the normal 推荐 order. Nothing is hidden.
- **topic**: shows one clearable context chip at the top, e.g. 「来自命盘 · 大运 ✕」, and gently weights the ranking. For 命盘 it also preselects the 命盘话题 group (四柱 / 日主 / 五行 / 大运 / 神煞).
- **from**: sets the back link (「← 回到命盘 · 大运」) and is used for analytics.
- **ref**: the record is attached to a booking only after the user confirms. Masters never see it before then.
- ✕ on the context chip clears the source and the preselection and returns to the default sort. Unknown values are ignored.
- When the user is in the directory, the nav lights 「师傅」, not the page they came from.
- Matching cards carry 「匹配 · 八字命盘」; adjacent ones (e.g. 紫微斗数 for a 命盘 question) carry 「相近 · 命理」.
- New filter values needed in the directory: 术数 **静心** (for 通灵 / 仪式 / 故事), and the 命盘话题 group.

## Entries
Each entry is offered **only after value is given**. It is a single gold text link with a red 「师」 mark, never a button, pop-up or banner. It always sits beside a free alternative. Where a price is shown it reads 「30 分钟 · £25–60（示例）」, never per minute.

| # | Where | When it appears | Copy (link · free alternative) | Pre-filter | Carrier |
|---|---|---|---|---|---|
| 1 | 命盘 (mingpan-v1) | After a section reading on 四柱 / 日主 / 五行 / 大运 / 神煞 | (owned by mingpan-v1) | `shushu=八字命盘&topic=四柱\|日主\|五行\|大运\|神煞&from=mingpan` | mingpan-v1 |
| 2 | 占卜 result | Below the 卦辞, 象 and 白话 plus one small suggestion | 「想请懂梅花易数的师傅，陪你把这一卦看得更细？」 · **看看梅花易数师傅 →** · 「先自己看看：收进我的记录」 · 「再起一卦」 | `shushu=梅花易数` (or 抽签 / 六爻, matching the method) `&topic=<问题类别>&from=zhanbu&ref=<占卜记录>` | Panel text; the 葫芦 stays silent |
| 3 | 通灵 | After the session is complete and the reflection is written | 「如果想有人陪你，把这份感受慢慢说开…」 · **看看静心师傅 →** · 「先自己看看：把这段感受存进我的」 · 「明天再来」 | `shushu=静心&topic=通灵&from=tongling&ref=<本次>` | Panel text; **no 葫芦** on this screen |
| 4 | 今日仪式 | After all three steps are ticked | 葫芦: 「今天做完了，很好。想和师傅聊聊今天的状态？」 · **看看师傅 →** · 「先不用，明天见」 | `shushu=静心&topic=今日状态&from=ritual` | **葫芦** (speak) |
| 5a | 我的空间 · 今日一抽 | At the bottom of the opened draw card, after the 卦辞 and plain reading | 「想细聊这一卦和你最近的事？」 · **找师傅聊聊 →** · 「先收进我的」 · 「明天再抽」 | `shushu=六爻` (钱) / `抽签` (签) / `梅花易数` (梅) `&topic=今日一抽&from=home-draw&ref=<今日一抽>` | Card text; the 葫芦 stays idle |
| 5b | 我的空间 · 今日运势 panel | After the panel is expanded (宜 / 缓 / 五行 tip) | 葫芦: 「今天平顺，按自己的节奏就好。想和师傅聊聊这周的安排？」 · **看看师傅 →** · 「先自己看看」 | `topic=今日运势&wx=木&from=home-fortune` | **葫芦** (speak) |
| 6 | New-world story | After the classical text and the one-minute practice | 「想把这个故事用到自己身上？」 · **找师傅聊聊 →** · 「先做一分钟「放下一息」」 (no price on story cards) | `shushu=静心&topic=故事:庄周梦蝶&from=story` | Card text |
| 7 | 我的 | On each history row; in 我的师傅 / 预约 | Rows: 「重看」 (free) · **找师傅细看**. Sessions: 「改期 / 取消」 · 「重看笔记」 · 「写评价」 · 「再约一次」 · 「查看全部师傅」 | Rows pass that record's `shushu` / `topic` + `from=me&ref=<记录 ID>`. 「再约一次」 opens the master's profile directly | Text links |
| 8 | Persistent nav | Every page, at the right end after 我的: red 「师」 seal + 师傅. Mobile: a 「师」 seal button in the top bar plus a row in the ≡ menu; the five tabs are unchanged | Hover: 「真人师傅一对一 · 30 分钟 · £25–60（示例）· 先看看介绍，想要时再约」 | `from=nav`, no preselection | Chrome, not a prompt |
| · | 一事一问 step 5 (existing) | After the AI reading | (see `my-space-room-v3/yishi-yiwen-flow/step5-README.md`) | `shushu=六爻&topic=<类别>&from=yishi&ref=<本次>` | Existing |

## Frequency rules
1. **At most one master prompt per screen.** The persistent nav item is chrome, not a prompt, and doesn't count. 我的 is the exception: it is the user's own archive, so every row may carry a small 「找师傅细看」.
2. The prompt appears only **after** the value (result, reading, practice, story) has been shown in full. Never on entry, never mid-cast, never on loading screens.
3. **The 葫芦 carries the offer on 2 surfaces only** (今日仪式 and 今日运势). Everywhere else it is silent or absent, so it never feels like it is selling.
4. The 葫芦 says the master line **at most once a day** across the whole platform. If it has already said it (for example on 今日运势), 今日仪式 falls back to a plain text link.
5. If the user taps 「先不用」 / 「先自己看看」 on an entry, hide **that entry** for 7 days. If they dismiss entries 3 times in 7 days, show only the nav item for 14 days.
6. Low days (「！」) keep the existing low-day card, where 找师傅聊聊 is the third, optional choice. There is no extra prompt, and no fear language.
7. Never: pop-ups, countdowns, 「名额有限」, 准确率, outcome promises, 化解 / 改运 upsells, or per-minute pricing.
8. A user with a session already booked sees 「你和清岚的咨询在 11 月 24 日」 in 我的 instead of more prompts (proposed; not drawn).

## Classical text used (all quoted intact)
- 地山谦 ䷎ (坤上艮下): 卦辞 「谦：亨，君子有终。」 象 「地中有山，谦；君子以裒多益寡，称物平施。」
- 风雷益 ䷩ (巽上震下): 卦辞 「益：利有攸往，利涉大川。」
- 《道德经》第十六章 「致虚极，守静笃。」 · 第八章 「上善若水。」
- 《庄子·齐物论》 庄周梦蝶 passage, as in `design/new-world/story-sources.md`.
- The 梅花易数 result is marked 「简版示意」 (本卦 only; no 体用 / 互卦 / 变卦). 宜 / 缓 and the 五行 tip are generic example copy, labelled 「非古籍原文」. 「抽签 · 第二十三签」 shows a title only, no 签文.

## Risks / open points
- **Revenue vs. trust**: entries on every surface could feel like selling. The frequency rules above are what keeps it gentle; they need product and analytics support (7-day dismiss memory, the once-a-day 葫芦 line).
- **Directory changes needed**: 术数 「静心」, the 命盘话题 group, the context chip and the 匹配 / 相近 badges. Holly approved the directory before these existed.
- **The new world uses the 葫芦**, but `design/new-world/` was designed around the 祥云 guide (19 Nov). Holly should confirm which guide lives there.
- **通灵 wording**: it is framed as 静心 / reflection. Masters in a 「静心 / 通灵」 category should not imply contact with spirits or outcomes; this needs a policy line.
- The 命盘 entry is drawn by mingpan-v1. Only its link format and the directory behaviour are defined here.
- Mobile frames exist only for 2, 7 and 8. Every other screen follows the same pattern as a stacked panel.
- Every master, rating, price, record and date is example data. The 梅花易数 / 签 copy needs 问道罗浮 review before launch.
