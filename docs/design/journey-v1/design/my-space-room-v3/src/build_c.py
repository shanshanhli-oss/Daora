# -*- coding: utf-8 -*-
"""DAORA · 我的空间 v3 · direction C 山水留白 (locked 21 Nov 2026 14:54). States for ../dir-c/."""
import math, random
import build as B
from build import IMG, nav, hulu, tiba, intro_card, qi_svg, ico_draw, spark, low_card, mobile_frame, FEAT, entry_c, qi_thread

CSS = B.C_CSS + '''
.m .tiba .line{height:34px}.m .tiba .v{font-size:19px;letter-spacing:.34em;padding:8px 0 4px}.m .tiba .sub{font-size:12px;letter-spacing:.22em}
.m .tiba .yin{width:22px;height:22px;font-size:13px}
.pop{position:absolute;z-index:46;border-radius:8px;background:rgba(12,12,14,.92);box-shadow:inset 0 0 0 1px rgba(70,149,119,.6),inset 0 1px 0 rgba(212,175,110,.5),0 20px 60px rgba(0,0,0,.6);padding:18px 20px}
.ex{font-size:12px;letter-spacing:.06em;color:#0A0A0C;background:#F2E8D5;border-radius:8px;padding:1px 8px;opacity:.9}
.tourcard{position:absolute;z-index:62;width:430px;padding:22px 24px;border-radius:8px;background:rgba(12,12,14,.94);
 box-shadow:inset 0 0 0 1px rgba(212,175,110,.55),0 24px 70px rgba(0,0,0,.6)}
.tourcard .k{font-size:12px;letter-spacing:.2em;color:#D4AF6E;display:flex;justify-content:space-between;align-items:center}
.tourcard .dots i{display:inline-block;width:7px;height:7px;border-radius:50%;margin-left:6px;background:rgba(242,232,213,.3)}
.tourcard .dots i.on{background:#D4AF6E;box-shadow:0 0 8px #D4AF6E}
.tourcard h3{font-size:22px;font-weight:500;letter-spacing:.14em;margin:10px 0 8px}
.tourcard p{font-size:14.5px;line-height:1.8;opacity:.93}
'''
ALL_CSS = CSS + B.M_CSS.replace('.seal', '.unused')  # mobile nav/tabs only

FEATS = [('命盘', 220, 150), ('一事一问', 410, 220), ('占卜', 690, 160), ('通灵', 1200, 120), ('今日仪式', 1320, 250)]

def c_bg(tint=None):
    b = (f'<div class="bg" style="background-image:url({IMG}bg-inkpeaks.jpg);background-position:center 80%"></div>')
    if tint == '木':
        b += ('<div class="bg" style="background:linear-gradient(180deg,transparent 35%,rgba(70,149,119,.55) 75%,rgba(70,149,119,.35));mix-blend-mode:color"></div>'
              '<div class="bg" style="background:radial-gradient(60% 40% at 62% 64%,rgba(140,200,150,.18),transparent 70%);mix-blend-mode:screen"></div>'
              f'<div class="bg" style="background-image:url({IMG}bg-ink-bamboo.jpg);background-size:auto 100%;background-position:left center;mix-blend-mode:screen;opacity:.75;'
              '-webkit-mask-image:linear-gradient(90deg,#000 0,#000 9%,transparent 16%,transparent 84%,#000 91%)"></div>')
    b += ('<div class="veil" style="background:linear-gradient(180deg,rgba(10,10,12,.3),transparent 30%,transparent 70%,rgba(10,10,12,.6))"></div><div class="grain"></div>')
    return b

def c_feats(on=None):
    return ''.join(tiba(n, x, y, on=(n == on)) for n, x, y in FEATS)

def chip_fw(w=64, h=26, reduced=False, seed=5):
    """Tiny version of the good-day willow bloom for the 今日运势 chip."""
    rnd = random.Random(seed)
    cx, cy = w / 2, 9
    s = (f'<svg width="{w}" height="{h}" viewBox="0 0 {w} {h}" style="overflow:visible"><defs><radialGradient id="cfg"><stop offset="0" stop-color="#F6DDA0" stop-opacity=".6"/>'
         f'<stop offset="1" stop-color="#D4AF6E" stop-opacity="0"/></radialGradient></defs><circle cx="{cx}" cy="{cy}" r="11" fill="url(#cfg)" opacity=".7"/>')
    if not reduced:
        for i in range(12):
            a = i / 12 * 2 * math.pi + rnd.uniform(-.1, .1)
            L = rnd.uniform(7, 10)
            x1, y1 = cx + L * math.cos(a), cy + L * math.sin(a)
            x2, y2 = x1 + 1.2 * math.cos(a), y1 + L * .45
            op = rnd.uniform(.4, .8)
            s += (f'<path d="M{cx:.1f},{cy:.1f} Q{cx+L*.5*math.cos(a):.1f},{cy+L*.5*math.sin(a)-1:.1f} {x1:.1f},{y1:.1f} Q{x1+.9*math.cos(a):.1f},{y1+.8:.1f} {x2:.1f},{y2:.1f}" '
                  f'fill="none" stroke="#E6C68A" stroke-width=".7" stroke-linecap="round" opacity="{op:.2f}"/><circle cx="{x2:.1f}" cy="{y2:.1f}" r=".7" fill="#F6DDA0" opacity="{op:.2f}"/>')
    return s + f'<circle cx="{cx}" cy="{cy}" r="1.4" fill="#FFF0CC"/></svg>'

def c_chips(fortune='平顺', wx_glow=False, fw=False, reduced=False):
    g = ';box-shadow:inset 0 0 0 1px rgba(70,149,119,.8),0 0 22px rgba(70,149,119,.35)' if wx_glow else ''
    return (f'<div class="chip" style="left:40px;top:690px;flex-direction:column;align-items:flex-start;gap:4px;padding:12px 16px">{ico_draw()}<span>今日一抽</span><small>签 / 钱 / 梅，一日一次</small></div>'
            f'<div class="chip" style="left:40px;top:806px"><span>今日运势 <b>{fortune}</b></span>{chip_fw(reduced=reduced) if fw else spark()}<small>点开</small></div>'
            f'<div class="chip" style="left:290px;top:806px{g}"><span class="wxdot">木</span><span>你的五行 <b>木</b></span></div>')

def c_chips_row(fortune, reduced=False, bang=False, top=836):
    """Low-day / good-day: one row along the bottom so the 葫芦 can sit in the bottom-left corner above it.
    The 今日运势 chip carries the mini willow firework (static glow when reduced)."""
    bg = ';box-shadow:inset 0 0 0 1px rgba(212,175,110,.7),0 0 24px rgba(212,175,110,.3)' if bang else ''
    bm = '<span class="bang">！</span>' if bang else ''
    return (f'<div class="chip" style="left:40px;top:{top}px">{ico_draw()}<span>今日一抽</span><small>一日一次</small></div>'
            f'<div class="chip" style="left:262px;top:{top}px{bg}">{bm}<span>今日运势 <b>{fortune}</b></span>{chip_fw(reduced=reduced)}<small>点开</small></div>'
            f'<div class="chip" style="left:{560 if bang else 516}px;top:{top}px"><span class="wxdot">木</span><span>你的五行 <b>木</b></span></div>')

def dim(o=.58, z=38):
    return f'<div style="position:absolute;inset:0;z-index:{z};background:rgba(10,10,12,{o})"></div>'

def mini(t):
    return f'<div class="mini sans" style="right:40px;bottom:24px">{t}</div>'

# ---------- home ----------
def home():
    """Feature layer matches Holly's good-day reference band: same 题跋 placement, sky left open; intro card sits below the band."""
    b = c_bg() + nav() + c_feats(on='占卜') + c_chips()
    b += intro_card('占卜', 760, 430)
    b += f'<div style="position:absolute;left:1230px;top:640px;z-index:35">{hulu("point", 90, flip=True)}</div>'
    b += qi_thread(1131, 606, 1104, 590, -10)
    return b + mini('留白 · 我的空间')

# ---------- 1 low day ----------
def low_day():
    # card sits right of 占卜 and below 通灵 so every label in the band reads in full
    b = c_bg() + nav() + c_feats() + dim(.5) + f'<div style="position:relative;z-index:47">{c_chips_row("宜静", bang=True)}</div>'
    b += low_card('left:800px;top:372px;width:500px;padding:22px 24px')
    b += f'<div style="position:absolute;left:36px;top:612px;z-index:46">{hulu("burst", 150)}</div>'
    return b + mini('留白 · 我的空间 · 低日')

LOWM_TOP = 428   # top of the mobile low-day sheet

def low_card_m():
    opt = lambda t, d, on=False: (f'<div style="padding:12px 14px;border-radius:10px;{"background:rgba(212,175,110,.12);box-shadow:inset 0 0 0 1.5px #D4AF6E" if on else "box-shadow:inset 0 0 0 1px rgba(242,232,213,.22)"}">'
                                  f'<div style="font-size:16px;letter-spacing:.1em;{"color:#D4AF6E" if on else ""}">{t}</div><div style="font-size:13.5px;opacity:.9;margin-top:3px;line-height:1.5">{d}</div></div>')
    return (f'<div class="intro" style="left:0;right:0;width:auto;bottom:0;top:{LOWM_TOP}px;z-index:70;border-radius:18px 18px 0 0;padding:10px 20px 18px">'
            '<div style="width:40px;height:4px;border-radius:2px;background:rgba(242,232,213,.3);margin:0 auto 8px"></div>'
            '<div class="k">葫芦 · 今日提醒</div>'
            '<h3 style="font-size:19px;letter-spacing:.08em;margin:6px 0 4px">今日宜静不宜远行，出入多留心。</h3>'
            '<p style="font-size:14px">别担心，只是今天节奏偏静。我们一起看看怎么调整：</p>'
            '<div style="display:flex;flex-direction:column;gap:8px;margin-top:12px">'
            + opt('今日化解小练习 <span class="sans" style="font-size:12px;color:#0A0A0C;background:#D4AF6E;border-radius:8px;padding:1px 7px">建议先从这里开始</span>', '三分钟静心呼吸，配一句今日心诀 · 免费', True)
            + opt('看详细解读', '哪些事可以做、哪些可以缓一缓 · 免费')
            + opt('找师傅聊聊', '一对一聊聊今天的安排 · 30 分钟 · £25–60（示例），想要时再选')
            + '</div><div style="display:flex;align-items:center;justify-content:space-between;margin-top:14px">'
            f'<span class="btn" style="font-size:14px;padding:10px 16px">下一步：开始三分钟小练习 →{qi_svg()}</span><span class="link">稍后再说</span></div></div>')

M_FEATS = [('命盘', 22, 112), ('一事一问', 96, 150), ('占卜', 178, 116), ('通灵', 258, 96), ('今日仪式', 330, 168)]   # same rhythm as the desktop reference band

def m_bg():
    return (f'<div class="bg" style="background-image:url({IMG}bg-inkpeaks.jpg);background-size:auto 100%;background-position:58% 50%"></div>'
            '<div class="veil" style="background:linear-gradient(180deg,rgba(10,10,12,.35),transparent 30%,transparent 60%,rgba(10,10,12,.6))"></div><div class="grain"></div>')

def m_feats(on=None):
    return ''.join(tiba(n, x, y, on=(n == on)) for n, x, y in M_FEATS)

def m_chips(fortune='平顺', fw=False):
    return ('<div class="chip" style="left:16px;top:62px;padding:5px 12px 5px 6px;font-size:13px"><span class="wxdot" style="width:20px;height:20px;font-size:11px">木</span>你的五行 <b>木</b></div>'
            f'<div class="chip" style="left:16px;top:560px;right:16px;justify-content:space-between">{ico_draw()}<span>今日一抽</span><small>一日一次</small></div>'
            f'<div class="chip" style="left:16px;top:616px;right:16px;justify-content:space-between"><span>今日运势 <b>{fortune}</b></span>{chip_fw(56, 22) if fw else spark(56)}<small>点开</small></div>')

def m_wrap(inner, sheet=''):
    return '<div class="m" style="position:absolute;inset:0">' + mobile_frame(inner, sheet) + '</div>'

def mobile_home(intro=False):
    inner = m_bg() + m_feats(on='占卜' if intro else None) + m_chips()
    if not intro:
        inner += f'<div style="position:absolute;left:306px;top:664px;z-index:35">{hulu("idle", 64)}</div>'
        inner += '<div class="say" style="left:16px;top:690px;max-width:280px;font-size:14px">点一行竖字，<b>看看它通往哪里</b>。</div>'
        return m_wrap(inner)
    f = FEAT['占卜']
    lis = ''.join(f'<li>{g}</li>' for g in f['get'])
    sheet = ('<div style="position:absolute;inset:0;z-index:44;background:rgba(10,10,12,.5)"></div>'
             f'<div style="position:absolute;left:290px;top:300px;z-index:45">{hulu("point", 60, flip=True)}</div>'
             '<div class="intro" style="left:0;right:0;width:auto;bottom:0;top:auto;border-radius:18px 18px 0 0;padding:16px 22px 96px">'
             '<div style="width:40px;height:4px;border-radius:2px;background:rgba(242,232,213,.3);margin:0 auto 12px"></div>'
             f'<div class="k">{hulu("point", 18, aura=False)}<span>葫芦带你看看</span></div><h3>占卜</h3><div class="place">{f["place"]}</div>'
             f'<p>{f["what"]}</p><div class="t">你会得到</div><ul>{lis}</ul><div class="meta sans">{f["meta"]}</div>'
             f'<span class="btn" style="width:100%;justify-content:center">{f["cta"]} →{qi_svg()}</span></div>')
    return m_wrap(inner, sheet)

def mobile_low():
    inner = m_bg() + m_feats() + m_chips(fortune='宜静', fw=True)
    # sheet covers the tab bar so it starts lower; 葫芦 + 今日运势 chip sit in the free strip above it, clear of every 题跋 and seal
    sheet = (dim(.72, 44) + f'<div style="position:absolute;left:10px;top:{LOWM_TOP-82}px;z-index:46">{hulu("burst", 54)}</div>'
             f'<div class="chip" style="left:78px;top:{LOWM_TOP-50}px;z-index:47;font-size:13px;gap:6px;box-shadow:inset 0 0 0 1px rgba(212,175,110,.7),0 0 20px rgba(212,175,110,.3)">'
             f'<span class="bang" style="width:22px;height:22px;font-size:14px">！</span>今日运势 <b>宜静</b>{chip_fw(52, 22)}</div>'
             + low_card_m())
    return m_wrap(inner, sheet)

# ---------- 3 good day ----------
def firework(cx, cy, R=150, reduced=False, seed=11):
    rnd = random.Random(seed)
    s = (f'<svg style="position:absolute;left:{cx-R*2}px;top:{cy-R*2}px;z-index:28;pointer-events:none" width="{R*4}" height="{R*4}" viewBox="{-R*2} {-R*2} {R*4} {R*4}">'
         '<defs><radialGradient id="ink"><stop offset="0" stop-color="#6b6a66" stop-opacity=".32"/><stop offset=".55" stop-color="#3a3936" stop-opacity=".14"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>'
         '<radialGradient id="gg"><stop offset="0" stop-color="#F6DDA0" stop-opacity=".55"/><stop offset=".4" stop-color="#D4AF6E" stop-opacity=".18"/><stop offset="1" stop-color="#D4AF6E" stop-opacity="0"/></radialGradient>'
         '<filter id="fb"><feGaussianBlur stdDeviation="1.1"/></filter><filter id="fb2"><feGaussianBlur stdDeviation="14"/></filter></defs>'
         f'<circle r="{R*1.3}" fill="url(#ink)" filter="url(#fb2)"/><circle r="{R*.45}" fill="url(#gg)" opacity=".7"/>')
    if reduced:
        return s + f'<circle r="{R*.9}" fill="url(#gg)" opacity=".7"/><circle r="3" fill="#FFF0CC"/></svg>'
    for i in range(26):
        a = i / 34 * 2 * math.pi + rnd.uniform(-.06, .06)
        L = R * rnd.uniform(.5, .85)
        x1, y1 = L * math.cos(a), L * math.sin(a)
        # willow droop: control point bends downward
        mx, my = L * .5 * math.cos(a), L * .5 * math.sin(a)
        x2, y2 = x1 + L * .1 * math.cos(a), y1 + L * .4
        op = rnd.uniform(.2, .5)
        s += (f'<path d="M{math.cos(a)*8:.1f},{math.sin(a)*8:.1f} Q{mx:.1f},{my-4:.1f} {x1:.1f},{y1:.1f} Q{x1+L*.09*math.cos(a):.1f},{y1+L*.06:.1f} {x2:.1f},{y2:.1f}" fill="none" stroke="#E6C68A" stroke-width=".9" stroke-linecap="round" opacity="{op:.2f}" filter="url(#fb)"/>'
              f'<circle cx="{x2:.1f}" cy="{y2:.1f}" r="{rnd.uniform(.9, 1.7):.1f}" fill="#F6DDA0" opacity="{op:.2f}"/>')
    for _ in range(14):
        a = rnd.uniform(0, 2 * math.pi); r = rnd.uniform(R * .3, R * 1.35)
        s += f'<circle cx="{r*math.cos(a):.1f}" cy="{r*math.sin(a)+r*.25:.1f}" r="{rnd.uniform(.6, 1.4):.1f}" fill="#F6DDA0" opacity="{rnd.uniform(.15, .45):.2f}"/>'
    return s + '<circle r="3" fill="#FFF0CC"/></svg>'

def good_card(x, y):
    return (f'<div class="intro" style="left:{x}px;top:{y}px;width:360px">'
            f'<div class="k">{hulu("point", 18, aura=False)}<span>葫芦 · 今日建议</span></div>'
            '<h3 style="font-size:22px;letter-spacing:.12em">今日气顺，宜开新篇。</h3>'
            '<p>心里搁着的那件小事，今天可以先迈出一小步。想清楚怎么走，可以先问一问。</p>'
            '<div style="display:flex;flex-direction:column;gap:10px;margin-top:16px">'
            f'<span class="btn" style="justify-content:center">去问一件事 →{qi_svg()}</span>'
            '<span class="btn ghost" style="justify-content:center">看今日详细解读</span></div>'
            '<div style="text-align:center;margin-top:12px"><span class="link">知道了</span></div></div>')

def good_day(reduced=False):
    b = c_bg() + nav() + c_feats() + c_chips_row('顺', reduced=reduced)
    b += firework(960, 330, 120, reduced=reduced)
    b += good_card(520, 496)
    b += f'<div style="position:absolute;left:44px;top:696px;z-index:35">{hulu("speak", 90)}</div>'
    if reduced:
        b += '<div class="sans" style="position:absolute;right:40px;top:84px;z-index:60;font-size:12px;opacity:.85">减少动态 · 静态版：金光静止，无烟花、无飘动</div>'
    return b + mini('留白 · 我的空间 · 好日')

# ---------- 4 五行 ----------
WX = [('木', '#469577', 3), ('火', '#B85A3C', 1), ('土', '#B08A4E', 2), ('金', '#C9C2B0', 1), ('水', '#4D6B8A', 1)]   # 相生 order · 示例数据

def wx_pop(x, y):
    bars = ''.join(f'<div style="display:flex;align-items:center;gap:10px;margin:5px 0"><span style="width:18px;font-size:14px;{"color:#7cc6a2" if n=="木" else ""}">{n}</span>'
                   f'<div style="flex:1;height:6px;border-radius:3px;background:rgba(242,232,213,.1)"><div style="width:{v*30}%;height:6px;border-radius:3px;background:{c}"></div></div>'
                   f'<span class="sans" style="font-size:12px;opacity:.8;width:14px">{v}</span></div>' for n, c, v in WX)
    return (f'<div class="pop" style="left:{x}px;top:{y}px;width:330px">'
            '<div style="display:flex;justify-content:space-between;align-items:center"><span style="font-size:18px;letter-spacing:.16em">你的五行 · <span style="color:#7cc6a2">木</span></span><span class="ex sans">示例数据</span></div>'
            '<div class="sans" style="font-size:12px;opacity:.78;margin:4px 0 10px">按相生次序 · 木 火 土 金 水 · 数字为示例</div>'
            f'{bars}<p style="font-size:14px;line-height:1.75;margin-top:10px;opacity:.93">木主生发、条达。你的空间会带一点竹青与晨光。</p>'
            '<div style="display:flex;align-items:center;gap:16px;margin-top:14px"><span class="btn ghost" style="padding:8px 16px;font-size:14px">看我的命盘 →</span><span class="link">收起</span></div></div>')

def wuxing_tint():
    b = c_bg(tint='木') + nav() + c_feats() + c_chips(wx_glow=True)
    b += f'<div style="position:absolute;left:1260px;top:640px;z-index:35">{hulu("speak", 90)}</div>'
    b += '<div class="say" style="left:930px;top:650px;max-width:300px">你的五行偏<b>木</b>，空间里多了一点竹青。</div>'
    b += '<div class="chip sans" style="left:40px;top:84px;font-size:12.5px;white-space:nowrap"><span class="ex">示例数据</span>五行 · 木 · 山色染竹青，两侧淡竹</div>'
    return b + mini('留白 · 我的空间 · 五行 木（变体 A：染色）')

def wx_ring(cx, cy, r=78):
    s = (f'<svg style="position:absolute;left:{cx-r-60}px;top:{cy-r-60}px;z-index:29" width="{2*r+120}" height="{2*r+120}" viewBox="{-r-60} {-r-60} {2*r+120} {2*r+120}">'
         f'<circle r="{r}" fill="none" stroke="#D4AF6E" stroke-opacity=".3" stroke-dasharray="2 7"/>'
         '<defs><radialGradient id="wj"><stop offset="0" stop-color="#7cc6a2" stop-opacity=".5"/><stop offset="1" stop-color="#469577" stop-opacity="0"/></radialGradient></defs></svg>')
    out = s
    for i, (n, c, _) in enumerate(WX):
        a = -math.pi / 2 + i * 2 * math.pi / 5
        x, y = cx + r * math.cos(a), cy + r * math.sin(a)
        on = n == '木'
        sz = 44 if on else 32
        out += (f'<div style="position:absolute;z-index:30;left:{x-sz/2:.0f}px;top:{y-sz/2:.0f}px;width:{sz}px;height:{sz}px;border-radius:4px;'
                f'background:{c if on else "rgba(10,10,12,.7)"};color:{"#F6E7C4" if on else c};font-size:{20 if on else 16}px;display:flex;align-items:center;justify-content:center;'
                f'box-shadow:inset 0 0 0 1px {"rgba(246,231,196,.5)" if on else c},{"0 0 30px rgba(70,149,119,.7)" if on else "none"};opacity:{1 if on else .8}">{n}</div>')
    out += (f'<div style="position:absolute;z-index:30;left:{cx-70}px;top:{cy-12}px;width:140px;text-align:center;font-size:13px;letter-spacing:.2em;color:#7cc6a2">木 · 生发</div>'
            f'<div class="sans" style="position:absolute;z-index:30;left:{cx-90}px;top:{cy+r+34}px;width:180px;text-align:center;font-size:12px;opacity:.8">五行印 · 相生次序 · 示例数据</div>')
    return out

def wuxing_seals():
    b = c_bg() + nav() + c_feats() + c_chips(wx_glow=True)
    b += ('<div class="bg" style="z-index:1;background:radial-gradient(40% 30% at 62% 64%,rgba(70,149,119,.16),transparent 70%)"></div>')
    b += wx_ring(960, 320)
    b += wx_pop(480, 470)
    b += f'<div style="position:absolute;left:1260px;top:640px;z-index:35">{hulu("idle", 90)}</div>'
    return b + mini('留白 · 我的空间 · 五行 木（变体 B：五行印 + 展开）')

def chip_states():
    return (f'<div class="bg" style="background-image:url({IMG}bg-inkpeaks.jpg);background-position:center 85%;opacity:.7"></div><div class="grain"></div>'
            '<div style="position:absolute;left:40px;top:28px;font-size:20px;letter-spacing:.2em">「你的五行」标签 · 两种状态 <span class="ex sans" style="font-size:12px;letter-spacing:.04em">示例数据 · 木</span></div>'
            '<div class="sans" style="position:absolute;left:60px;top:96px;font-size:13px;opacity:.85">默认 · 点按展开</div>'
            '<div class="chip" style="left:60px;top:130px;box-shadow:inset 0 0 0 1px rgba(70,149,119,.8),0 0 22px rgba(70,149,119,.35)"><span class="wxdot">木</span><span>你的五行 <b>木</b></span></div>'
            '<div class="sans" style="position:absolute;left:60px;top:200px;font-size:13px;opacity:.85">悬停 · 金边 + 灵光</div>'
            '<div class="chip" style="left:60px;top:234px;box-shadow:inset 0 0 0 1.5px #D4AF6E,0 0 26px rgba(212,175,110,.4)"><span class="wxdot">木</span><span>你的五行 <b>木</b></span></div>'
            '<div class="sans" style="position:absolute;left:470px;top:96px;font-size:13px;opacity:.85">展开</div>'
            + wx_pop(470, 126))

# ---------- 5 tour ----------
def spot(rects, o=.8, z=60, size=(1440, 900)):
    holes = ''.join(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{r}" fill="#000"/>' for x, y, w, h, r in rects)
    rings = ''.join(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{r}" fill="none" stroke="#D4AF6E" stroke-opacity=".8" stroke-width="1.2"/>'
                    f'<rect x="{x-6}" y="{y-6}" width="{w+12}" height="{h+12}" rx="{r+6}" fill="none" stroke="#D4AF6E" stroke-opacity=".18" stroke-width="6"/>' for x, y, w, h, r in rects)
    W, H = size
    return (f'<svg style="position:absolute;left:0;top:0;z-index:{z}" width="{W}" height="{H}"><defs><mask id="sp"><rect width="{W}" height="{H}" fill="#fff"/>{holes}</mask></defs>'
            f'<rect width="{W}" height="{H}" fill="rgba(10,10,12,{o})" mask="url(#sp)"/>{rings}</svg>')

def tcard(k, title, body, nxt='下一步 →', x=0, y=0, w=430, last=False):
    dots = ''.join(f'<i class="{"on" if i == k else ""}"></i>' for i in range(3))
    return (f'<div class="tourcard" style="left:{x}px;top:{y}px;width:{w}px"><div class="k"><span>{hulu("point", 18, aura=False)} 葫芦导览 · {k+1} / 3</span><span class="dots">{dots}</span></div>'
            f'<h3>{title}</h3><p>{body}</p><div style="display:flex;align-items:center;gap:18px;margin-top:16px">'
            f'<span class="btn">{nxt}{qi_svg()}</span><span class="link">{"再看一遍" if last else "跳过导览"}</span></div></div>')

def tour(step):
    if step < 2:
        b = c_bg() + nav() + c_feats() + c_chips()
    else:
        b = entry_c(2, guide=False)
    if step == 0:
        b += spot([(170, 100, 1240, 420, 26)])
        b += tcard(0, '浮着的，是五个去处', '一事一问、命盘、占卜、通灵、今日仪式。把鼠标停在一行竖字上，我先给你介绍；点一下，就进去了。', x=500, y=570)
    elif step == 1:
        b += spot([(720, 8, 640, 48, 24)])
        b += tcard(1, '上面这一行，随时换地方', '你在哪一处，那一项就亮起金边。在手机上，它在底部和右上角的菜单里。', x=880, y=96)
    else:
        b += spot([(30, 76, 190, 46, 23), (1238, 76, 172, 140, 14)])
        b += tcard(2, '迷路时，看这两处', '左上角「回到我的空间」，一步回家；右上角「境界图」，看你现在在哪一境。', nxt='开始吧 →', x=505, y=330, last=True)
    hz = 63
    hpose = 'speak' if step != 1 else 'point'
    b += f'<div style="position:absolute;left:{1240 if step != 2 else 1210}px;top:{650 if step != 2 else 640}px;z-index:{hz}">{hulu(hpose, 90, flip=(step == 1))}</div>'
    return b

def tour_mobile():
    inner = m_bg() + m_feats() + m_chips()
    sheet = (spot([(10, 90, 370, 300, 20)], size=(390, 844)) +
             f'<div style="position:absolute;left:300px;top:410px;z-index:63">{hulu("speak", 64)}</div>'
             + tcard(0, '浮着的，是五个去处', '轻点一行竖字，我先给你介绍；再点一下，就进去了。', x=16, y=500, w=358))
    return m_wrap(inner, sheet)
