# 一事一问 step 5 · 找真人解卦 (redesign, 21 Nov 2026, ~17:00 UK time)

Direction C 山水留白, ivory master 葫芦. Built by `src/step5_masters.py` (`python3 src/step5_masters.py`). That command writes only the files listed below.

**All masters, years, ratings, reviews and prices are example data (示例).** The avatars are generated ink paintings, not real people. Each card is tagged 「示例 · 非真实师傅」.

## Frames
- `step-5-masters-1440.png`: the handoff from the AI reading (「想听听真人怎么说？」 plus a calm, no-pressure line). Shows **3 recommended masters**, chosen for 地天泰 and a 事业 question, each with a full card. Under them sit the ghost button 「查看全部师傅（6 位 · 示例）→」 and 「先不用，回到我的解卦」. A footer covers the fixed 30-minute price (£25–60), separate confirmation before paying, no per-minute billing, no auto-charge and no promised results. The idle 葫芦 sits bottom-left.
  - The previous version is archived as `old/step-5-masters-1440-pricing.png`.
- `step-5-masters-mobile-390.png`: the same flow as a stack. Two cards are visible and the rest scroll. A sticky 「查看全部师傅（6）→」 and 「先不用」 sit above the tab bar.
- `masters-directory-1440.png`: 全部师傅.
  - Filter rail on the left: 术数, 问题类型, 语言, **价格 · 每 30 分钟: £25–35 · £35–45 · £45–60**, 形式, plus the toggles 今日可约 and 有介绍视频.
  - Sort options: 推荐 · 价格低到高 · 评价 · 可约时间.
  - A summary of the active filters, and a 3 × 2 grid of compact cards.
  - Note: 「同等匹配每日轮换，不按名气排序」.
  - A bottom fade shows the list scrolls.
- `masters-directory-mobile-390.png`: sort chips plus 「筛选 · 4」. The filter bottom sheet is open with the same groups and price bands, a 「将显示 3 位」 count and 「查看结果」.
- `master-card-closeup.png`: one full card with 12 numbered fields and a legend. Also shows a second card in the **fewer than 5 reviews** state.
- `flow-overview.png`: steps 1–5 plus ⑤′ the directory.

## Card fields (from `research/masters-benchmark-2026-11-21.md`)
1. Painted avatar
2. Display name + pinyin
3. 示例 tag
4. 实名认证 red seal (only when verified, otherwise 「认证中 · 资料待补」)
5. One-line intro written by the master
6. Up to 3 skills, the first being the main 术数
7. Years in practice (self-reported) + lineage
8. Languages · format (文字 / 语音 / 视频)
9. **「30 分钟 · £xx」**, a fixed price inside £25–60
10. Rating, shown only at **5 or more reviews**. Below that the card reads 「新入驻 · 评价少于 5 条，暂不显示评分」.
11. Optional intro video
12. 「看看介绍」 / 「预约这位师傅」, both ghost buttons

The compact directory and mobile cards drop the lineage, reply time and video lines.

## Rules kept
- No 准确率 or success claims.
- No per-minute pricing.
- No 化解 / 改运 upsells.
- The price shows in full before booking, and payment needs its own confirmation.
- 「先不用」 is always visible.
- Gold is only for prices, the main skill and the active filter.

## Example data
| 师傅 | 主术数 | 30 分钟 | 评分 |
|---|---|---|---|
| 清岚 | 六爻 | £35 | 4.8 · 26 |
| 梅溪 | 梅花易数 | £30 | hidden (3) |
| 守拙 | 八字命盘 | £55 | 4.9 · 41 |
| 星枢 | 紫微斗数 | £45 | 4.7 · 12 |
| 林泉 | 风水 | £58 | hidden (2) |
| 吉辰 | 择日 | £28 | 4.6 · 9 |

Avatars: `src/img/masters/avatar-1…6.jpg` (cropped from `raw-avatars.jpg`).

## Not changed
`README.md`, `motion-note.md` and the other flow frames were not edited for this pass. README's step 5 lines (silhouettes, £28/£38/£55, "no directory yet") predate this redesign, so read this file for step 5.
