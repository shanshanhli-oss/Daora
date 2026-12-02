# -*- coding: utf-8 -*-
"""一事一问 step 5 · 找真人解卦 redesign (C 山水留白, 21 Nov 2026).
3 recommended masters -> 「查看全部师傅」 -> directory with filters + sort. All masters, years, ratings and prices are
PLACEHOLDERS (示例) from ../../../research/master-profiles-placeholder.md; prices follow Holly: fixed 「30 分钟 · £xx」, £25–60.
Ratings hide under 5 reviews. No 准确率 claims. Painted avatars: img/masters/avatar-*.jpg (generated, not real people).
Run: python3 step5_masters.py   (writes only the step-5 / directory frames + flow-overview.png)"""
import os, sys, shutil
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
sys.path.insert(0, HERE)
import build as B
from build import hulu, flow_chrome, steps, nav, IMG
from render import job

FLOW = 'yishi-yiwen-flow/'
AV = 'file://' + os.path.join(HERE, 'img', 'masters') + '/'

# name, pinyin, avatar, skills(<=3), line, years, lineage, langs, forms, price, avail, reply, rating, reviews, verified, video
M = [
    ('清岚', 'Qing Lan', 1, ['六爻', '事业', '抉择'], '一事一问，先把问题说清楚，再看卦。', 12, '自学加师友切磋', '中文', '文字 / 语音', 35, '本周可约', '通常 12 小时内回复', 4.8, 26, True, True),
    ('梅溪', 'Mei Xi', 2, ['梅花易数', '事业', '感情'], '随手一景，也是一卦。', 8, '《梅花易数》研读', '中文 / English', '文字 / 视频', 30, '今日可约', '通常 2 小时内回复', None, 3, False, True),
    ('守拙', 'Shou Zhuo', 3, ['八字命盘', '事业', '大运'], '看清自己的节奏，而不是被命盘吓住。', 15, '子平法研习', '中文 / 粤语 / English', '语音 / 视频', 55, '预约制 · 3 天内', '通常 24 小时内回复', 4.9, 41, True, False),
    ('星枢', 'Xing Shu', 4, ['紫微斗数', '事业', '流年'], '十二宫里，看今年适合做什么。', 10, '北派紫微研习', '中文 / English', '视频', 45, '本周可约', '通常 12 小时内回复', 4.7, 12, True, True),
    ('林泉', 'Lin Quan', 5, ['风水', '阳宅布局'], '居所有光、通风、安静，就是好风水。', 18, '形势派与理气派并学', '中文 / English', '视频', 58, '预约制 · 1 周内', '通常 24 小时内回复', None, 2, False, False),
    ('吉辰', 'Ji Chen', 6, ['择日', '搬迁', '开业'], '为搬家、开业、出行挑一个舒服的日子。', 9, '《协纪辨方书》研习', '中文 / English', '文字 / 语音', 28, '今日可约', '通常 4 小时内回复', 4.6, 9, False, False),
]

CSS = B.FLOW_CSS + '''
.ms{position:relative;border-radius:6px;background:linear-gradient(180deg,rgba(16,15,14,.86),rgba(10,10,12,.82));
 box-shadow:inset 0 0 0 1px rgba(242,232,213,.14),inset 0 1px 0 rgba(212,175,110,.5),0 24px 60px rgba(0,0,0,.45);padding:18px 18px 16px}
.ms .av{width:64px;height:64px;border-radius:50%;background-size:cover;background-position:center 30%;flex:none;box-shadow:0 0 0 1.5px rgba(212,175,110,.7),0 0 18px rgba(212,175,110,.18)}
.ms .nm{font-size:20px;letter-spacing:.14em}.ms .py{font-size:12px;opacity:.72;letter-spacing:.06em;margin-left:6px}
.ex{font-size:12px;letter-spacing:.04em;color:#D4AF6E;padding:1px 7px;border-radius:8px;box-shadow:inset 0 0 0 1px rgba(212,175,110,.6)}
.vr{display:inline-flex;align-items:center;gap:4px;font-size:12px;color:#F2E8D5;opacity:.92}
.vr i{font-style:normal;width:18px;height:18px;border-radius:3px;background:#9E2A22;color:#F6E7C4;font-size:11px;display:inline-flex;align-items:center;justify-content:center}
.sk{font-size:12.5px;letter-spacing:.06em;padding:2px 9px;border-radius:9px;box-shadow:inset 0 0 0 1px rgba(242,232,213,.28)}
.sk.k{color:#D4AF6E;box-shadow:inset 0 0 0 1px rgba(212,175,110,.55)}
.ln{font-size:14.5px;line-height:1.7;opacity:.94}
.mt{font-size:12.5px;line-height:1.75;opacity:.86}
.pr{font-size:15px;color:#D4AF6E;letter-spacing:.06em}
.rt{font-size:12.5px;opacity:.9}.rt b{color:#D4AF6E;font-weight:500}
.hr{height:1px;background:rgba(242,232,213,.12);margin:10px 0}
.fl{border-radius:6px;background:rgba(12,12,14,.82);box-shadow:inset 0 0 0 1px rgba(242,232,213,.13),inset 0 1px 0 rgba(212,175,110,.5);padding:18px 18px}
.fl h4{font-size:13px;font-weight:400;letter-spacing:.24em;color:#D4AF6E;margin:14px 0 8px}
.op{display:inline-block;font-size:13px;letter-spacing:.06em;padding:4px 11px;border-radius:12px;margin:0 6px 7px 0;box-shadow:inset 0 0 0 1px rgba(242,232,213,.24)}
.op.on{color:#0A0A0C;background:#D4AF6E;box-shadow:none}
.tg{display:flex;justify-content:space-between;align-items:center;font-size:13.5px;margin-top:10px}
.tg s{display:inline-block;width:34px;height:18px;border-radius:9px;background:rgba(242,232,213,.18);position:relative;text-decoration:none}
.tg s::after{content:"";position:absolute;left:2px;top:2px;width:14px;height:14px;border-radius:50%;background:#F2E8D5}
.tg s.on{background:#469577}.tg s.on::after{left:18px}
.so{font-size:13.5px;letter-spacing:.08em;padding:5px 13px;border-radius:14px;box-shadow:inset 0 0 0 1px rgba(242,232,213,.2);opacity:.9}
.so.on{color:#D4AF6E;box-shadow:inset 0 0 0 1px #D4AF6E;opacity:1}
.n{display:inline-flex;width:18px;height:18px;border-radius:50%;background:#D4AF6E;color:#0A0A0C;font-size:11px;align-items:center;justify-content:center;font-family:sans-serif;margin-right:6px;flex:none}
'''
MCSS = B.M_CSS.replace('.seal', '.unused') + CSS

def rating(m, small=False):
    r, n = m[12], m[13]
    if n < 5 or r is None:
        return f'<span class="rt">新入驻 · 评价少于 5 条，暂不显示评分 <span class="ex">示例</span></span>'
    return f'<span class="rt"><b>★ {r}</b> · {n} 条评价 <span class="ex">示例</span></span>'

def price(m):
    return f'<span class="pr">30 分钟 · £{m[9]}</span> <span class="ex">示例</span>'

def card(m, w=330, full=True, nums=False):
    nm, py, av, sk, line, yrs, lin, lang, forms, pr, avail, reply, r, n, ver, vid = m
    N = (lambda k: f'<span class="n">{k}</span>') if nums else (lambda k: '')
    skills = ''.join(f'<span class="sk{" k" if i == 0 else ""}">{s}</span>' for i, s in enumerate(sk[:3]))
    ver_h = f'<span class="vr">{N(4)}<i>实</i>实名认证 <span class="ex">示例</span></span>' if ver else f'<span class="vr" style="opacity:.75">{N(4)}认证中 · 资料待补 <span class="ex">示例</span></span>'
    vid_h = f'<span class="mt">{N(11)}▶ 介绍视频 · 45 秒 <span class="ex">示例</span></span>' if vid else ''
    big = full or nums
    exrow = f'<div style="display:flex;gap:8px;align-items:center;margin-top:6px"><span class="ex">{N(3)}示例 · 非真实师傅</span></div>' if big else ''
    exin = '' if big else ' <span class="ex" style="margin-left:6px">示例</span>'
    out = (f'<div class="ms" style="width:{w}px">'
           f'<div style="display:flex;gap:14px;align-items:center">{N(1)}<div class="av" style="background-image:url({AV}avatar-{av}.jpg)"></div>'
           f'<div style="min-width:0"><div>{N(2)}<span class="nm">{nm}</span><span class="py sans">{py}</span>{exin}</div>'
           f'{exrow}'
           f'<div style="margin-top:6px">{ver_h}</div></div></div>'
           f'<div class="ln" style="margin-top:12px">{N(5)}「{line}」</div>'
           f'<div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:10px">{N(6)}{skills}</div>')
    if full:
        out += (f'<div class="mt sans" style="margin-top:10px">{N(7)}自述从业 {yrs} 年 · 师承：{lin} <span class="ex">示例</span><br>'
                f'{N(8)}语言：{lang} · 形式：{forms}</div>')
    else:
        out += f'<div class="mt sans" style="margin-top:8px">自述从业 {yrs} 年 · {lang} · {forms}</div>'
    out += (f'<div class="hr"></div><div style="display:flex;justify-content:space-between;align-items:center">'
            f'<span>{N(9)}{price(m)}</span><span class="mt sans">{avail}</span></div>'
            f'<div class="mt sans" style="margin-top:4px;display:flex;justify-content:space-between"><span>{N(10)}{rating(m)}</span></div>')
    if full:
        out += f'<div class="mt sans" style="margin-top:2px;opacity:.78">{reply}</div>' + (f'<div style="margin-top:4px">{vid_h}</div>' if vid else '')
    out += (f'<div style="display:flex;gap:10px;margin-top:12px;align-items:center">{N(12)}<span class="btn ghost" style="padding:8px 14px;font-size:13.5px">看看介绍</span>'
            '<span class="btn ghost" style="padding:8px 14px;font-size:13.5px;color:#D4AF6E">预约这位师傅</span></div></div>')
    return out

HANDOFF = '这是根据你的问题和卦象做的参考解读。如果你想有人陪你把这件事再想清楚，可以看看下面几位师傅。不急，也可以先留着，以后再来。'
FOOT = '付费咨询为自愿选择 · 每次 30 分钟固定价（约 £25–60），预约前清楚显示，单独确认后才付款 · 不按分钟计费、不自动扣费 · 师傅不承诺结果 · 资料、评分与价格均为示例'

def step5():
    b = flow_chrome(4)
    b += ('<div style="position:absolute;left:230px;right:150px;top:136px;z-index:32">'
          '<div style="font-size:28px;letter-spacing:.16em">想听听真人怎么说？</div>'
          f'<div style="font-size:14.5px;line-height:1.7;opacity:.9;margin-top:8px;max-width:1040px">{HANDOFF}</div>'
          '<div class="sans" style="font-size:13px;color:#D4AF6E;margin-top:10px;letter-spacing:.1em">为你推荐 3 位 · 依据：地天泰 · 事业类问题 <span class="ex">示例</span></div></div>')
    b += '<div style="position:absolute;left:230px;top:282px;display:flex;gap:22px;z-index:32">' + ''.join(card(m, 340) for m in M[:3]) + '</div>'
    b += ('<div style="position:absolute;left:230px;width:1064px;top:772px;z-index:32;display:flex;align-items:center;justify-content:space-between">'
          '<span class="btn ghost" style="padding:9px 20px">查看全部师傅（6 位 · 示例） →</span><span class="link">先不用，回到我的解卦</span></div>'
          f'<div class="sans" style="position:absolute;left:230px;width:1064px;top:830px;z-index:32;font-size:12.5px;opacity:.8;line-height:1.6">{FOOT}</div>')
    b += f'<div style="position:absolute;left:50px;top:690px;z-index:35">{hulu("idle", 64)}</div>'
    return b

def filters(mobile=False):
    g = lambda title, opts, on=(): f'<h4>{title}</h4>' + ''.join(f'<span class="op{" on" if o in on else ""}">{o}</span>' for o in opts)
    return (g('术数', ['六爻', '梅花易数', '八字命盘', '紫微斗数', '风水', '择日'], ('六爻',))
            + g('问题类型', ['事业', '感情', '学业', '搬迁择日', '其他'], ('事业',))
            + g('语言', ['中文', '粤语', 'English'])
            + g('价格 · 每 30 分钟', ['£25–35', '£35–45', '£45–60'], ('£25–35', '£35–45'))
            + g('形式', ['文字', '语音', '视频'])
            + '<div class="tg"><span>今日可约</span><s></s></div><div class="tg"><span>有介绍视频</span><s class="on"></s></div>')

def sortbar():
    return ('<div style="display:flex;gap:8px;align-items:center"><span class="sans" style="font-size:13px;opacity:.8;margin-right:4px">排序</span>'
            + ''.join(f'<span class="so{" on" if i == 0 else ""}">{s}</span>' for i, s in enumerate(['推荐', '价格低到高', '评价', '可约时间'])) + '</div>')

def directory():
    # sub-page of step 5: same chrome minus the vertical 题跋 so the filter rail can sit at the left edge
    b = B.flow_bg() + nav('一事一问') + steps(4) + '<div class="chip" style="left:40px;top:80px;padding:7px 14px"><span style="color:#D4AF6E">←</span>回到推荐</div>'
    b += ('<div style="position:absolute;left:330px;top:126px;z-index:32;display:flex;align-items:baseline;gap:16px">'
          '<span style="font-size:26px;letter-spacing:.18em">全部师傅</span><span class="sans" style="font-size:13px;opacity:.85">6 位 <span class="ex">示例</span> · 同等匹配每日轮换，不按名气排序</span></div>')
    b += f'<div class="fl" style="position:absolute;left:40px;top:132px;width:250px;z-index:32;padding:14px 18px"><div style="font-size:15px;letter-spacing:.2em">筛选</div>{filters()}<div style="margin-top:14px"><span class="link">清除筛选</span></div></div>'
    b += f'<div style="position:absolute;left:330px;top:184px;z-index:32;width:1070px;display:flex;justify-content:space-between;align-items:center">{sortbar()}<span class="sans" style="font-size:12.5px;opacity:.8">已选：六爻 · 事业 · £25–45 · 有介绍视频 → 显示全部 6 位，匹配在前（示例）</span></div>'
    b += '<div style="position:absolute;left:330px;top:226px;z-index:32;display:grid;grid-template-columns:repeat(3,344px);gap:16px 19px">' + ''.join(card(m, 344, full=False) for m in M) + '</div>'
    b += ('<div style="position:absolute;left:310px;right:0;top:850px;bottom:0;z-index:36;background:linear-gradient(180deg,transparent,rgba(10,10,12,.92))"></div>'
          '<div class="sans" style="position:absolute;left:330px;top:876px;z-index:37;font-size:12px;opacity:.75">可向下滚动 · 每次 30 分钟固定价 £25–60，预约前清楚显示 · 资料、评分与价格均为示例</div>')
    return b

def mframe(inner, sheet='', cur='一事一问'):
    tabs = ''.join(f'<div class="{"on" if i == 1 else ""}"><span>{c}</span>{n}</div>' for i, (c, n) in enumerate(
        [('空', '我的空间'), ('问', '一事一问'), ('盘', '命盘'), ('卜', '占卜'), ('⋯', '更多')]))
    bg = (f'<div class="bg" style="background-image:url({IMG}bg-ink-lake.jpg);background-size:auto 100%;background-position:55% 50%"></div>'
          '<div class="veil" style="background:linear-gradient(180deg,rgba(10,10,12,.55),rgba(10,10,12,.35) 40%,rgba(10,10,12,.7))"></div><div class="grain"></div>')
    return (bg + f'<div class="mnav"><div class="brand"><i>道</i>DAORA</div><span class="cur">{cur}</span><div class="menu"><i></i><i></i><i></i></div></div>'
            + inner + sheet + f'<div class="tabs">{tabs}</div>')

def step5_mobile():
    inner = ('<div class="sans" style="position:absolute;left:16px;right:16px;top:64px;z-index:32;display:flex;justify-content:space-between;font-size:13px"><span>← 解卦</span><span style="color:#D4AF6E">⑤ 找真人解卦 · 5 / 5</span></div>'
             '<div style="position:absolute;left:16px;right:16px;top:96px;z-index:32"><div style="font-size:21px;letter-spacing:.14em">想听听真人怎么说？</div>'
             '<div style="font-size:14px;line-height:1.65;opacity:.9;margin-top:6px">如果你想有人陪你把这件事再想清楚，可以看看这几位师傅。不急，也可以先留着。</div>'
             '<div class="sans" style="font-size:12.5px;color:#D4AF6E;margin-top:8px">为你推荐 3 位 · 地天泰 · 事业 <span class="ex">示例</span></div></div>'
             '<div style="position:absolute;left:16px;right:16px;top:232px;z-index:32;display:flex;flex-direction:column;gap:12px">'
             + ''.join(card(m, 358, full=False) for m in M[:2]) + '</div>'
             '<div style="position:absolute;left:0;right:0;top:690px;bottom:0;z-index:40;background:linear-gradient(180deg,transparent,rgba(10,10,12,.96) 30%)"></div>'
             '<div style="position:absolute;left:16px;right:16px;top:716px;z-index:45;display:flex;align-items:center;justify-content:space-between">'
             '<span class="btn ghost" style="padding:9px 16px;font-size:14px">查看全部师傅（6） →</span><span class="link" style="font-size:13.5px">先不用</span></div>')
    return mframe(inner)

def directory_mobile():
    inner = ('<div class="sans" style="position:absolute;left:16px;right:16px;top:64px;z-index:32;display:flex;justify-content:space-between;font-size:13px"><span>← 推荐</span><span>全部师傅 · 6 位 <span class="ex">示例</span></span></div>'
             '<div style="position:absolute;left:16px;right:16px;top:96px;z-index:32;display:flex;gap:8px;align-items:center">'
             '<span class="so on">推荐</span><span class="so">价格</span><span class="so">评价</span><span class="so">可约</span><span class="so" style="margin-left:auto">筛选 · 4</span></div>'
             '<div style="position:absolute;left:16px;right:16px;top:144px;z-index:32;display:flex;flex-direction:column;gap:12px">' + card(M[0], 358, full=False) + '</div>')
    sheet = ('<div style="position:absolute;inset:0;z-index:60;background:rgba(10,10,12,.66)"></div>'
             '<div class="fl" style="position:absolute;left:0;right:0;bottom:0;top:196px;z-index:80;border-radius:18px 18px 0 0;background:#0F0E0D;padding:12px 18px 16px">'
             '<div style="width:40px;height:4px;border-radius:2px;background:rgba(242,232,213,.3);margin:0 auto 8px"></div>'
             '<div style="display:flex;justify-content:space-between;align-items:center"><span style="font-size:16px;letter-spacing:.2em">筛选</span><span class="link" style="font-size:13px">清除</span></div>'
             + filters(True) +
             '<div style="display:flex;justify-content:space-between;align-items:center;margin-top:14px"><span class="sans" style="font-size:12.5px;opacity:.85">将显示 3 位 <span class="ex">示例</span></span>'
             '<span class="btn" style="padding:9px 20px;font-size:14px">查看结果</span></div></div>')
    return mframe(inner, sheet)

LEGEND = [('画像头像', '水墨画像，非照片；真实师傅可换照片或画像'), ('名号', '展示名 + 拼音；真实姓名只用于认证，不公开'),
          ('示例标签', '每个占位资料都标「示例 · 非真实师傅」'), ('实名认证', '红印只在认证后出现；否则写「认证中」'),
          ('一句话', '师傅自写，20–30 字'), ('擅长', '最多 3 个；第一个为主术数'), ('从业与师承', '自述，标明「自述」'),
          ('语言 · 形式', '中文 / 粤语 / English；文字 / 语音 / 视频'), ('价格', '「30 分钟 · £xx」固定价，£25–60，不按分钟'),
          ('评分', '真实评价满 5 条才显示，否则写「暂不显示评分」'), ('介绍视频', '可选，30–60 秒'), ('操作', '「看看介绍」「预约这位师傅」，都用描边按钮，不催促')]

def closeup():
    leg = ''.join(f'<div style="display:flex;gap:10px;margin:0 0 11px"><span class="n" style="margin-top:3px">{i+1}</span><div><div style="font-size:15px;letter-spacing:.1em">{t}</div><div class="sans" style="font-size:13px;opacity:.85;line-height:1.55">{d}</div></div></div>' for i, (t, d) in enumerate(LEGEND))
    return (f'<div class="bg" style="background-image:url({IMG}bg-ink-lake.jpg);background-position:center 70%;opacity:.55"></div><div class="grain"></div>'
            '<div style="position:absolute;left:48px;top:34px;font-size:22px;letter-spacing:.2em">师傅卡片 · 字段说明 <span class="ex" style="font-size:12px">示例数据</span></div>'
            '<div class="sans" style="position:absolute;left:48px;top:72px;font-size:13px;opacity:.82">不显示「准确率」或任何结果承诺 · 不出现「化解 / 改运」加价 · 价格在预约前完整显示</div>'
            f'<div style="position:absolute;left:48px;top:120px;zoom:1.25">{card(M[0], 360, nums=True)}</div>'
            f'<div style="position:absolute;left:560px;top:122px;width:300px">{leg[:len(leg)//2 + leg[len(leg)//2:].find("<div style=\"display:flex;gap:10px")]}</div>'
            f'<div style="position:absolute;left:880px;top:122px;width:300px">{leg[len(leg)//2 + leg[len(leg)//2:].find("<div style=\"display:flex;gap:10px"):]}</div>'
            '<div style="position:absolute;left:560px;top:640px;width:620px"><div class="sans" style="font-size:13px;color:#D4AF6E;letter-spacing:.14em;margin-bottom:8px">评分少于 5 条时</div>'
            f'{card(M[1], 360, full=False)}</div>')

def overview():
    d = FLOW
    imgs = ['step-1-question', 'step-2-cast', 'step-3-hexagram', 'step-4-ai-reading', 'step-5-masters']
    cells = ''.join(f'<div style="display:flex;align-items:center;gap:10px"><div><img src="../../{d}{im}-1440.png" style="width:360px;display:block;border-radius:6px"><div style="font-size:14px;letter-spacing:.1em;margin-top:8px">{B.STEPS[i]}</div></div>{"<span style=\"color:#D4AF6E;font-size:22px\">→</span>" if i < 4 else ""}</div>' for i, im in enumerate(imgs))
    cells += f'<div style="display:flex;align-items:center;gap:10px"><span style="color:#D4AF6E;font-size:22px">→</span><div><img src="../../{d}masters-directory-1440.png" style="width:360px;display:block;border-radius:6px"><div style="font-size:14px;letter-spacing:.1em;margin-top:8px">⑤′ 全部师傅 · 筛选与排序</div></div></div>'
    body = ('<div style="padding:36px 40px"><div style="font-size:22px;letter-spacing:.2em">一事一问 · 五步</div>'
            '<div class="sans" style="font-size:13px;opacity:.8;margin:6px 0 22px">写下问题 → 摇卦 → 地天泰 · 卦辞 → AI 解卦 → 推荐三位师傅 → 查看全部（师傅、评分与价格均为示例）· C 山水留白 · 已定稿方向</div>'
            f'<div style="display:flex;gap:10px">{cells}</div></div>')
    job('s5-overview', d + 'flow-overview.png', 2420, 420, body)

def main():
    old = os.path.join(ROOT, FLOW, 'old'); os.makedirs(old, exist_ok=True)
    arch = os.path.join(old, 'step-5-masters-1440-pricing.png')
    if not os.path.exists(arch):
        shutil.copy2(os.path.join(ROOT, FLOW, 'step-5-masters-1440.png'), arch)
    job('s5-step5', FLOW + 'step-5-masters-1440.png', 1440, 900, step5(), CSS)
    job('s5-step5-m', FLOW + 'step-5-masters-mobile-390.png', 390, 844, step5_mobile(), MCSS)
    job('s5-dir', FLOW + 'masters-directory-1440.png', 1440, 900, directory(), CSS)
    job('s5-dir-m', FLOW + 'masters-directory-mobile-390.png', 390, 844, directory_mobile(), MCSS)
    job('s5-closeup', FLOW + 'master-card-closeup.png', 1240, 1080, closeup(), CSS)
    overview()

if __name__ == '__main__':
    main()
