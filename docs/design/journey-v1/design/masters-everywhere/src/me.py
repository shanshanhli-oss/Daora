# -*- coding: utf-8 -*-
"""masters-everywhere · 「找师傅」 entries across DAORA (C 山水留白, master 葫芦). Holly rule 21 Nov 2026:
connecting to a real master must be possible from every part of the platform.
Imports layouts from ../../my-space-room-v3/src (read-only; nothing there is edited, HTML goes to ./html).
Run: python3 me.py"""
import os, sys, subprocess
from concurrent.futures import ThreadPoolExecutor
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
V3 = os.path.join(os.path.dirname(ROOT), 'my-space-room-v3')
sys.path.insert(0, os.path.join(V3, 'src'))
import build as B
import build_c as BC
import step5_masters as S5
from build import IMG, hulu, tiba, ico_draw, spark, inscription, FEAT

NW = 'file://' + os.path.join(os.path.dirname(ROOT), 'new-world', 'bg') + '/'
AV = S5.AV

# ---------------- chrome ----------------
def nav(cur='我的空间', hover=False):
    items = ''.join(f'<a class="{"on" if n == cur else ""}">{n}</a>' for n in B.NAV)
    tip = ('<div class="sans" style="position:absolute;right:0;top:46px;width:230px;padding:10px 14px;border-radius:6px;background:rgba(12,12,14,.94);'
           'box-shadow:inset 0 0 0 1px rgba(212,175,110,.4);font-size:12.5px;line-height:1.6;letter-spacing:.04em;opacity:1;text-align:left">'
           '真人师傅一对一<br>30 分钟 · £25–60 <span class="ex">示例</span><br><span style="opacity:.75">先看看介绍，想要时再约</span></div>') if hover else ''
    on = ' on' if cur == '师傅' else ''
    hv = ' hv' if hover else ''
    return (f'<div class="nav"><div class="brand"><i>道</i>DAORA</div><div class="items">{items}'
            f'<a class="me{" on" if cur == "我的" else ""}">我的</a>'
            f'<a class="shifu{on}{hv}" style="position:relative"><i>师</i>师傅{tip}</a></div><span class="lang sans">EN</span></div>')

# make imported layouts (entry screens, home) use this nav
B.nav = nav; BC.nav = nav

CSS = B.C_CSS + S5.CSS + '''
.nav a.shifu{display:inline-flex;align-items:center;gap:7px;font-size:14px;margin-left:6px;padding:6px 12px 6px 8px;opacity:.86}
.nav a.shifu i{font-style:normal;width:20px;height:20px;border-radius:3px;background:#9E2A22;color:#F6E7C4;font-size:12px;display:inline-flex;align-items:center;justify-content:center;
 box-shadow:inset 0 0 0 1px rgba(246,231,196,.35)}
.nav a.shifu.hv{opacity:1;box-shadow:inset 0 0 0 1px rgba(242,232,213,.28)}
.nav a.shifu.on{color:#D4AF6E}
.me-e{position:relative;padding-top:14px;margin-top:16px;border-top:1px solid rgba(242,232,213,.12)}
.me-e .lead{font-size:14.5px;line-height:1.7;opacity:.9}
.me-e .row{display:flex;align-items:center;gap:18px;margin-top:6px;flex-wrap:wrap}
.ml{font-size:15px;letter-spacing:.08em;color:#D4AF6E;text-decoration:underline;text-underline-offset:5px;text-decoration-color:rgba(212,175,110,.45)}
.ml i{font-style:normal;display:inline-flex;width:18px;height:18px;border-radius:3px;background:#9E2A22;color:#F6E7C4;font-size:11px;align-items:center;justify-content:center;margin-right:7px;vertical-align:2px;text-decoration:none}
.me-e .meta{font-size:12.5px;opacity:.78;margin-top:6px;letter-spacing:.03em}
.yc{padding:12px 16px;border-left:2px solid #D4AF6E;background:rgba(212,175,110,.07)}
.yc .k{font-size:12px;letter-spacing:.2em;color:#D4AF6E;margin-bottom:6px}
.k2{font-size:12.5px;letter-spacing:.3em;color:#D4AF6E}
.src{font-size:12px;opacity:.7;letter-spacing:.04em}
.note{position:absolute;z-index:70;font-size:12px;line-height:1.55;color:#0A0A0C;background:#E6C68A;padding:6px 10px;border-radius:4px;max-width:260px;font-family:"Noto Sans CJK SC",sans-serif}
.note::before{content:"设计注";font-weight:700;margin-right:6px}
.row2{display:flex;gap:14px;align-items:flex-start;padding:13px 0;border-top:1px solid rgba(242,232,213,.1)}
.ex{font-size:12px;letter-spacing:.04em;color:#D4AF6E;background:none;opacity:1;padding:1px 7px;border-radius:8px;box-shadow:inset 0 0 0 1px rgba(212,175,110,.6)}
.tagt{font-size:12px;letter-spacing:.08em;padding:2px 8px;border-radius:9px;box-shadow:inset 0 0 0 1px rgba(212,175,110,.5);color:#D4AF6E;white-space:nowrap}
'''
MCSS = B.M_CSS.replace('.seal', '.unused') + CSS + '''
.mnav .sf{width:40px;height:40px;border-radius:10px;display:flex;align-items:center;justify-content:center;box-shadow:inset 0 0 0 1px rgba(242,232,213,.22)}
.mnav .sf i{font-style:normal;width:22px;height:22px;border-radius:3px;background:#9E2A22;color:#F6E7C4;font-size:13px;display:flex;align-items:center;justify-content:center}
'''

def mentry(lead, link, filt, free, extra_free=None, price=True):
    """The one quiet master prompt on a screen: a lead line, one gold text link, one free alternative. No button, no pop-up."""
    pr = '30 分钟 · £25–60 <span class="ex">示例</span> · ' if price else ''
    fr = f'<span class="link">{free}</span>' + (f'<span class="link">{extra_free}</span>' if extra_free else '')
    return (f'<div class="me-e"><div class="lead">{lead}</div>'
            f'<div class="row"><span class="ml"><i>师</i>{link} →</span>{fr}</div>'
            f'<div class="meta sans">已按「{filt}」筛好 · {pr}想要时再选</div></div>')

def hexa(lines, w=150):
    """bottom-up list, 1 = yang"""
    return (f'<div style="display:flex;flex-direction:column-reverse;width:{w}px">'
            + ''.join(f'<div class="{"yang" if v else "yin2"}"></div>' for v in lines) + '</div>')

def bg(img, pos='center', veil=None, src=IMG):
    v = veil or 'linear-gradient(90deg,rgba(10,10,12,.55),transparent 45%),linear-gradient(180deg,rgba(10,10,12,.35),transparent 25%,transparent 75%,rgba(10,10,12,.5))'
    return f'<div class="bg" style="background-image:url({src}{img});background-position:{pos}"></div><div class="veil" style="background:{v}"></div><div class="grain"></div>'

def back(t):
    return f'<div class="chip" style="left:40px;top:84px;padding:8px 16px"><span style="color:#D4AF6E">←</span>{t}</div>'

def mini(t):
    return f'<div class="mini sans" style="right:40px;bottom:24px">{t}</div>'

# ---------------- (2) 占卜 result ----------------
QIAN = [0, 0, 1, 0, 0, 0]   # 地山谦 ䷎: 艮 below (阴阴阳), 坤 above
QIAN_CI = '谦：亨，君子有终。'
QIAN_XIANG = '地中有山，谦；君子以裒多益寡，称物平施。'
QIAN_BH = '山本来高，却藏在地下。今天适合把姿态放低一点：多听、少争，把事做完，比把话说满更要紧。'

def zhanbu():
    b = bg('bg-ink-bamboo.jpg') + nav('占卜') + back('回到竹林')
    b += inscription('占卜', '竹林', '', '卜', 250, 150, size=40)
    b += ('<div class="panel" style="left:430px;top:136px;width:780px;padding:30px 38px">'
          '<div class="k2 sans">梅花易数 · 以时起卦 · 11 月 21 日 申时 <span class="ex" style="letter-spacing:.04em">示例</span></div>'
          '<div style="font-size:15px;opacity:.88;margin-top:8px">你问：这周和同事的分歧，要不要再提一次？ <span class="ex">示例</span></div>'
          '<div style="display:flex;gap:36px;margin-top:20px;align-items:flex-start">'
          f'<div style="padding:16px 22px;border-radius:4px;background:rgba(10,10,12,.5);box-shadow:inset 0 0 0 1px rgba(242,232,213,.12)">{hexa(QIAN, 130)}</div>'
          '<div style="flex:1"><div style="font-size:40px;letter-spacing:.3em">地山谦 <span style="font-size:28px;letter-spacing:0">䷎</span></div>'
          '<div style="font-size:14.5px;opacity:.85;letter-spacing:.1em">坤上艮下 · 本卦（简版示意）</div>'
          f'<div class="yc" style="margin-top:14px"><div class="k sans">卦辞 · 《周易》</div><div style="font-size:20px;letter-spacing:.14em">{QIAN_CI}</div></div>'
          f'<div class="yc" style="margin-top:8px"><div class="k sans">象曰</div><div style="font-size:16px;letter-spacing:.08em;line-height:1.7">{QIAN_XIANG}</div></div></div></div>'
          '<div class="k2 sans" style="margin-top:20px">白话</div>'
          f'<div style="font-size:15.5px;line-height:1.85;margin-top:6px;opacity:.95">{QIAN_BH}</div>'
          '<div style="font-size:14.5px;line-height:1.7;margin-top:8px;opacity:.9"><span style="color:#D4AF6E">今天可以做的一件小事：</span>先听完对方的想法，再说自己的；语气放软一点。</div>'
          + mentry('想请懂梅花易数的师傅，陪你把这一卦看得更细？', '看看梅花易数师傅', '梅花易数', '先自己看看：收进我的记录', '再起一卦') +
          '</div>')
    b += f'<div style="position:absolute;left:1260px;top:690px;z-index:35">{hulu("idle", 70)}</div>'
    return b + mini('占卜 · 结果页 · 找师傅入口在解读之后')

def zhanbu_m():
    inner = (bg('bg-ink-bamboo.jpg', '40% 50%') +
             '<div class="sans" style="position:absolute;left:16px;right:16px;top:64px;z-index:32;display:flex;justify-content:space-between;font-size:13px"><span><span style="color:#D4AF6E">←</span> 竹林</span><span style="color:#D4AF6E">梅花易数 · 结果</span></div>'
             '<div class="panel" style="left:12px;right:12px;top:96px;padding:18px 18px">'
             '<div style="display:flex;gap:16px;align-items:center">'
             f'<div style="zoom:.62;padding:14px 20px;border-radius:4px;background:rgba(10,10,12,.5)">{hexa(QIAN, 120)}</div>'
             '<div><div style="font-size:26px;letter-spacing:.24em">地山谦 ䷎</div><div class="sans" style="font-size:12.5px;opacity:.85">坤上艮下 · 申时起卦 <span class="ex">示例</span></div></div></div>'
             f'<div class="yc" style="margin-top:12px;padding:10px 12px"><div class="k sans">卦辞 · 《周易》</div><div style="font-size:17px;letter-spacing:.12em">{QIAN_CI}</div></div>'
             f'<div class="yc" style="margin-top:8px;padding:10px 12px"><div class="k sans">象曰</div><div style="font-size:14.5px;line-height:1.65">{QIAN_XIANG}</div></div>'
             f'<div style="font-size:14.5px;line-height:1.75;margin-top:10px">{QIAN_BH}</div>'
             '<div style="font-size:13.5px;line-height:1.65;margin-top:6px;opacity:.9"><span style="color:#D4AF6E">小事一件：</span>先听完对方，再说自己的。</div>'
             + mentry('想请懂梅花易数的师傅陪你细看？', '看看梅花易数师傅', '梅花易数', '先自己看看') +
             '</div>')
    return mframe(inner, cur='占卜', tab=3)

# ---------------- (3) 通灵 after session ----------------
def tongling():
    b = bg('bg-ink-peak.jpg', 'center 60%') + nav('通灵') + back('回到云峰')
    b += inscription('通灵', '云峰', '', '灵', 250, 150, size=40)
    b += ('<div class="panel" style="left:470px;top:150px;width:640px;padding:32px 40px">'
          '<div class="k2 sans">静心感应 · 8 分钟 · 已完成</div>'
          '<div style="font-size:34px;letter-spacing:.3em;margin:18px 0 4px">致虚极，守静笃。</div>'
          '<div class="src sans">——《道德经》第十六章</div>'
          '<div class="k2 sans" style="margin-top:22px">你刚才写下的感受 <span class="ex" style="letter-spacing:.04em">示例</span></div>'
          '<div style="font-size:16px;line-height:1.85;margin-top:6px;padding:12px 16px;border-radius:4px;background:rgba(10,10,12,.45);box-shadow:inset 0 0 0 1px rgba(242,232,213,.1)">'
          '心里那件事好像没那么急了，肩膀松了一点。还是有点放不下，但能看清它了。</div>'
          '<div style="font-size:14.5px;line-height:1.8;margin-top:12px;opacity:.92">这一次，你在「呼吸慢下来」那两分钟停得最久。能看清，就已经松动了一点。</div>'
          + mentry('如果想有人陪你，把这份感受慢慢说开，可以找一位静心方向的师傅聊聊。', '看看静心师傅', '静心 / 通灵', '先自己看看：把这段感受存进我的', '明天再来') +
          '</div>')
    return b + mini('通灵 · 静心之后 · 不放葫芦，避免打扰')

# ---------------- (4) 今日仪式 done ----------------
def ritual():
    b = bg('bg-ink-incense.jpg') + nav('今日仪式') + back('回到我的空间')
    b += inscription('今日仪式', '晨香', '', '仪', 250, 150, size=40)
    steps = ''.join(f'<div style="display:flex;align-items:center;gap:10px;font-size:16px;letter-spacing:.12em;margin:8px 0"><span style="color:#D4AF6E">✓</span>{t}</div>' for t in ['一炷香', '三次深呼吸', '一句今日心诀'])
    b += ('<div class="panel" style="left:500px;top:160px;width:520px;padding:32px 40px;text-align:left">'
          '<div style="display:flex;align-items:center;gap:16px"><div style="width:52px;height:52px;border-radius:4px;background:#9E2A22;color:#F6E7C4;font-size:24px;display:flex;align-items:center;justify-content:center;box-shadow:inset 0 0 0 1px rgba(246,231,196,.4)">成</div>'
          '<div><div style="font-size:26px;letter-spacing:.24em">今日仪式 · 已完成</div><div class="sans" style="font-size:13px;opacity:.82">7:42 · 约 5 分钟 · 连续 5 天 <span class="ex">示例</span></div></div></div>'
          f'<div style="margin-top:18px">{steps}</div>'
          '<div class="yc" style="margin-top:14px"><div class="k sans">今日心诀</div><div style="font-size:24px;letter-spacing:.3em">上善若水。</div><div class="src sans" style="margin-top:4px">——《道德经》第八章</div></div>'
          '<div style="font-size:14.5px;line-height:1.8;margin-top:12px;opacity:.92">像水一样：今天遇到卡住的地方，先绕一绕，不硬碰。</div>'
          '<div style="display:flex;gap:20px;margin-top:18px"><span class="link">写一句今天的状态（免费）</span><span class="link">回到我的空间</span></div></div>')
    # the 葫芦 carries this screen's single master prompt
    b += f'<div style="position:absolute;left:1150px;top:640px;z-index:35">{hulu("speak", 90)}</div>'
    b += ('<div class="say" style="left:1030px;top:470px;max-width:370px">今天做完了，很好。<br><b>想和师傅聊聊今天的状态？</b>'
          '<div style="display:flex;gap:16px;margin-top:8px;font-size:13.5px"><span class="ml" style="font-size:14px"><i>师</i>看看师傅 →</span><span class="link" style="font-size:13.5px">先不用，明天见</span></div>'
          '<div class="sans" style="font-size:12px;opacity:.78;margin-top:4px">已按「今日状态 · 静心」筛好 · 30 分钟 · £25–60 <span class="ex">示例</span></div></div>')
    return b + mini('今日仪式 · 完成之后 · 由葫芦轻声提一次')

# ---------------- (5) 我的空间 ----------------
YI = [1, 0, 0, 0, 1, 1]   # 风雷益 ䷩: 震 below (阳阴阴), 巽 above (阴阳阳 bottom-up)
def home_draw():
    b = BC.c_bg() + nav('我的空间') + BC.c_feats() + BC.c_chips()
    b += BC.dim(.35)
    b += ('<div class="intro" style="left:470px;top:452px;width:540px;padding:22px 26px;z-index:46">'
          f'<div class="k">{ico_draw()}<span>今日一抽 · 方孔钱起卦 · 已抽</span></div>'
          '<div style="display:flex;gap:24px;align-items:center;margin-top:12px">'
          f'<div style="zoom:.6;padding:16px 22px;background:rgba(10,10,12,.5);border-radius:4px">{hexa(YI, 120)}</div>'
          '<div><h3 style="margin:0">风雷益 ䷩</h3><div class="place" style="margin:2px 0 6px">巽上震下</div>'
          '<div style="font-size:17px;letter-spacing:.12em">益：利有攸往，利涉大川。</div><div class="src sans" style="margin-top:4px">——《周易》益卦卦辞</div></div></div>'
          '<p style="margin-top:12px">今天适合往前迈一小步：把想了很久的那件小事做起来，顺手帮身边的人一把。</p>'
          + mentry('想细聊这一卦和你最近的事？', '找师傅聊聊', '六爻 · 今日一抽', '先收进我的', '明天再抽') +
          '</div>')
    b += f'<div style="position:absolute;left:1230px;top:640px;z-index:35">{hulu("idle", 80)}</div>'
    return b + mini('我的空间 · 今日一抽结果 · 入口在卡片底部')

def home_fortune():
    # the expanded panel replaces the 今日运势 chip; the other two chips sit under it
    b = BC.c_bg() + nav('我的空间') + BC.c_feats()
    b += BC.dim(.35)
    yi = ''.join(f'<span class="sk">{t}</span>' for t in ['整理', '读书', '早睡'])
    ji = ''.join(f'<span class="sk" style="opacity:.8">{t}</span>' for t in ['远行', '争辩'])
    b += ('<div class="intro" style="left:40px;top:404px;width:350px;padding:20px 24px;z-index:46">'
          '<div class="k"><span>今日运势 · 展开</span><span class="ex">示例</span></div>'
          '<h3>平顺</h3><div class="place">11 月 21 日 · 周六 · 你的五行 木</div>'
          '<p>节奏平稳，适合把手上的事做完，不急着开新局。</p>'
          f'<div class="t">宜</div><div style="display:flex;gap:6px">{yi}</div>'
          f'<div class="t">缓一缓</div><div style="display:flex;gap:6px">{ji}</div>'
          '<div class="t">五行小提示 · 木</div><p>去有树的地方走十分钟，看看绿色。</p>'
          '<div class="sans" style="font-size:12px;opacity:.7;margin-top:10px">宜 / 缓与五行提示为通用示例文案，非古籍原文</div>'
          '<div style="display:flex;gap:18px;margin-top:14px"><span class="link">看今日一抽</span><span class="link">收起</span></div></div>')
    # here the 葫芦 carries the prompt (not on the card)
    b += f'<div style="position:absolute;left:430px;top:650px;z-index:46">{hulu("speak", 86)}</div>'
    b += ('<div class="say" style="left:530px;top:580px;max-width:360px;z-index:47">今天平顺，按自己的节奏就好。<br><b>想和师傅聊聊这周的安排？</b>'
          '<div style="display:flex;gap:16px;margin-top:8px"><span class="ml" style="font-size:14px"><i>师</i>看看师傅 →</span><span class="link" style="font-size:13.5px">先自己看看</span></div>'
          '<div class="sans" style="font-size:12px;opacity:.78;margin-top:4px">已按「今日运势 · 木」筛好 · 30 分钟 · £25–60 <span class="ex">示例</span></div></div>')
    return b + mini('我的空间 · 今日运势展开 · 由葫芦提一次')

# ---------------- (6) new-world story ----------------
def story():
    b = (f'<div class="bg" style="background-image:url({NW}scene-butterfly.png);background-size:cover;background-position:center"></div>'
         '<div class="veil" style="background:linear-gradient(90deg,rgba(10,10,12,.7),rgba(10,10,12,.2) 50%,transparent),linear-gradient(180deg,rgba(10,10,12,.4),transparent 25%)"></div><div class="grain"></div>')
    b += nav('') + back('回到今日之地')
    b += '<div class="sans" style="position:absolute;left:40px;top:136px;z-index:32;font-size:13px;letter-spacing:.1em;opacity:.85">新世界 · 今日之地 · <span style="color:#D4AF6E">庄周梦蝶</span></div>'
    b += ('<div class="panel" style="left:40px;top:172px;width:560px;padding:28px 32px">'
          '<div class="k2 sans">故事 · 庄子</div>'
          '<div style="font-size:30px;letter-spacing:.24em;margin:8px 0 12px">庄周梦蝶</div>'
          '<div style="font-size:16px;line-height:1.95;letter-spacing:.04em">昔者庄周梦为胡蝶，栩栩然胡蝶也，自喻适志与！不知周也。俄然觉，则蘧蘧然周也。'
          '不知周之梦为胡蝶与，胡蝶之梦为周与？周与胡蝶，则必有分矣。此之谓物化。</div>'
          '<div class="src sans" style="margin-top:6px">——《庄子·齐物论》</div>'
          '<div class="sans" style="font-size:13px;opacity:.82;margin-top:8px;line-height:1.6">Once Zhuang Zhou dreamed he was a butterfly… On waking he could not tell which had dreamed the other.</div>'
          '<div class="yc" style="margin-top:14px"><div class="k sans">一分钟练习 · 放下一息</div><div style="font-size:14.5px;line-height:1.7">吸气柔，呼气略长；放下「哪个才是真的」的急切。</div></div>'
          + mentry('想把这个故事用到自己身上？', '找师傅聊聊', '静心 · 庄子', '先做一分钟「放下一息」', price=False) +
          '</div>')
    b += f'<div style="position:absolute;left:1240px;top:680px;z-index:35">{hulu("idle", 70)}</div>'
    return b + mini('新世界 · 故事卡 · 故事讲完后才出现')

# ---------------- (7) 我的 ----------------
HIST = [('11 月 21 日', '一事一问', '地天泰 ䷊ → 地泽临 ䷒', '下个月想换一份工作，现在动合适吗？', '一事一问 · 事业 · 六爻'),
        ('11 月 20 日', '占卜', '梅花易数 · 地山谦 ䷎', '这周和同事的分歧，要不要再提一次？', '梅花易数'),
        ('11 月 18 日', '命盘', '八字 · 日主甲木 · 大运', '今年适合换城市吗？（命盘笔记）', '八字命盘 · 大运'),
        ('11 月 16 日', '占卜', '抽签 · 第二十三签', '搬家的事', '抽签 · 搬迁'),
        ('11 月 12 日', '一事一问', '风雷益 ䷩', '要不要报那门课？', '一事一问 · 学业')]

def wode():
    b = bg('bg-ink-lake.jpg', 'center 62%') + nav('我的') + back('回到我的空间')
    b += inscription('我的', '记录', '', '我', 110, 150, size=40)
    tabs = ''.join(f'<span class="so{" on" if i == 0 else ""}">{t}</span>' for i, t in enumerate(['全部', '一事一问', '占卜', '命盘']))
    rows = ''.join(f'<div class="row2"><div class="sans" style="width:82px;font-size:13px;opacity:.82;padding-top:2px">{d}</div>'
                   f'<span class="tagt">{k}</span><div style="flex:1"><div style="font-size:16px;letter-spacing:.06em">{t}</div><div style="font-size:13.5px;opacity:.82;margin-top:2px">{q}</div></div>'
                   '<div style="display:flex;gap:14px;align-items:center;padding-top:2px"><span class="link" style="font-size:13.5px">重看</span>'
                   '<span class="ml" style="font-size:13.5px"><i>师</i>找师傅细看</span></div></div>' for d, k, t, q, f in HIST)
    b += ('<div class="panel" style="left:230px;top:136px;width:700px;padding:24px 30px">'
          '<div style="display:flex;justify-content:space-between;align-items:center"><span style="font-size:22px;letter-spacing:.2em">我的记录</span>'
          f'<div style="display:flex;gap:8px">{tabs}</div></div>'
          f'<div style="margin-top:12px">{rows}</div>'
          '<div class="sans" style="font-size:12px;opacity:.75;margin-top:10px">记录均为示例 · 「重看」免费 · 「找师傅细看」会带上这条记录，师傅在预约后才能看到</div></div>')
    up = (f'<div class="ms" style="padding:16px"><div class="k2 sans" style="margin-bottom:10px">即将开始</div>'
          f'<div style="display:flex;gap:12px;align-items:center"><div class="av" style="width:52px;height:52px;background-image:url({AV}avatar-1.jpg)"></div>'
          '<div><div><span class="nm" style="font-size:18px">清岚</span> <span class="ex">示例</span></div><div class="mt sans">六爻 · 语音</div></div></div>'
          '<div style="font-size:15px;margin-top:10px">11 月 24 日（周二）19:00 <span class="sans" style="font-size:12.5px;opacity:.8">英国时间</span></div>'
          '<div style="margin-top:4px"><span class="pr">30 分钟 · £35</span> <span class="ex">示例</span> <span class="mt sans">· 已付款</span></div>'
          '<div class="mt sans" style="margin-top:4px">带上的记录：一事一问 · 地天泰 → 临</div>'
          '<div style="display:flex;gap:10px;margin-top:12px"><span class="btn ghost" style="padding:7px 14px;font-size:13px;opacity:.6">开始前 10 分钟可进入</span><span class="link" style="font-size:13px;align-self:center">改期 / 取消</span></div></div>')
    past = (f'<div class="ms" style="padding:16px;margin-top:12px"><div class="k2 sans" style="margin-bottom:10px">过去的咨询</div>'
            f'<div style="display:flex;gap:12px;align-items:center"><div class="av" style="width:44px;height:44px;background-image:url({AV}avatar-3.jpg)"></div>'
            '<div style="flex:1"><div><span style="font-size:16px;letter-spacing:.1em">守拙</span> <span class="ex">示例</span></div><div class="mt sans">11 月 10 日 · 八字命盘 · 已完成</div></div></div>'
            '<div style="display:flex;gap:16px;margin-top:10px"><span class="link" style="font-size:13px">重看笔记</span><span class="link" style="font-size:13px">写评价</span><span class="link" style="font-size:13px">再约一次</span></div></div>')
    b += ('<div style="position:absolute;left:960px;top:136px;width:440px;z-index:32">'
          '<div style="display:flex;justify-content:space-between;align-items:baseline;margin-bottom:12px"><span style="font-size:22px;letter-spacing:.2em">我的师傅 / 预约</span>'
          '<span class="link" style="font-size:13px">查看全部师傅</span></div>' + up + past +
          '<div class="sans" style="font-size:12px;opacity:.75;margin-top:10px;line-height:1.6">取消规则在预约时已说明 · 每次 30 分钟固定价 · 不自动续约</div></div>')
    return b + mini('我的 · 记录与预约')

def wode_m():
    rows = ''.join(f'<div class="row2" style="padding:11px 0;gap:10px"><div style="flex:1"><div class="sans" style="font-size:12px;opacity:.8">{d} · <span style="color:#D4AF6E">{k}</span></div>'
                   f'<div style="font-size:15px;margin-top:2px">{t}</div><div style="display:flex;gap:14px;margin-top:6px"><span class="link" style="font-size:13px">重看</span>'
                   '<span class="ml" style="font-size:13px"><i>师</i>找师傅细看</span></div></div></div>' for d, k, t, q, f in HIST[:4])
    inner = (bg('bg-ink-lake.jpg', '50% 60%') +
             '<div style="position:absolute;left:16px;right:16px;top:64px;z-index:32">'
             '<div style="font-size:18px;letter-spacing:.2em">我的师傅 / 预约</div>'
             f'<div class="ms" style="padding:12px 14px;margin-top:8px"><div style="display:flex;gap:12px;align-items:center"><div class="av" style="width:44px;height:44px;background-image:url({AV}avatar-1.jpg)"></div>'
             '<div style="flex:1"><div><span style="font-size:16px;letter-spacing:.1em">清岚</span> <span class="ex">示例</span></div><div class="mt sans">11 月 24 日（周二）19:00 英国时间 · 语音</div></div></div>'
             '<div style="display:flex;justify-content:space-between;margin-top:8px;align-items:center"><span><span class="pr" style="font-size:14px">30 分钟 · £35</span> <span class="ex">示例</span></span><span class="link" style="font-size:12.5px">改期 / 取消</span></div></div>'
             '<div class="sans" style="font-size:12.5px;opacity:.8;margin-top:6px">过去 1 次 · 守拙 · 11 月 10 日 <span class="ex">示例</span> <span class="link" style="font-size:12.5px;margin-left:6px">查看</span></div>'
             '<div style="display:flex;justify-content:space-between;align-items:baseline;margin-top:18px"><span style="font-size:18px;letter-spacing:.2em">我的记录</span><span class="sans" style="font-size:12px;opacity:.75">示例</span></div>'
             f'<div style="margin-top:4px">{rows}</div></div>')
    return mframe(inner, cur='我的', tab=4)

# ---------------- (8) persistent nav entry ----------------
def nav_home():
    b = BC.home() + '<div class="note" style="right:40px;top:76px">右端常驻「师」印 + 师傅：不发光、不加角标；进入「全部师傅」时才点亮</div>'
    return b

def nav_inner():
    B.nav = lambda cur='我的空间': nav(cur, hover=True)
    b = B.entry_c(2)
    B.nav = nav
    return b + '<div class="note" style="right:40px;top:236px;max-width:240px">悬停时一句说明，不弹窗；点击进入未筛选的全部师傅（from=nav）</div>'

def nav_mobile():
    inner = BC.m_bg() + BC.m_feats() + BC.m_chips()
    sheet = ('<div style="position:absolute;inset:0;z-index:60;background:rgba(10,10,12,.6)"></div>'
             '<div style="position:absolute;right:12px;top:60px;width:250px;z-index:80;border-radius:8px;background:#0F0E0D;box-shadow:inset 0 0 0 1px rgba(212,175,110,.4),0 20px 50px rgba(0,0,0,.6);padding:8px 0">'
             + ''.join(f'<div style="display:flex;align-items:center;gap:12px;padding:12px 18px;font-size:15px;letter-spacing:.12em;{st}">{ic}{t}</div>' for ic, t, st in [
                 ('<span style="width:22px;color:#D4AF6E">灵</span>', '通灵', ''), ('<span style="width:22px;color:#D4AF6E">仪</span>', '今日仪式', ''),
                 ('<span style="width:22px;color:#D4AF6E">我</span>', '我的 · 记录与预约', ''),
                 ('<span style="width:22px;height:22px;border-radius:3px;background:#9E2A22;color:#F6E7C4;font-size:12px;display:inline-flex;align-items:center;justify-content:center">师</span>',
                  '师傅 <span class="sans" style="font-size:12px;opacity:.75;letter-spacing:.04em">真人一对一</span>', 'border-top:1px solid rgba(242,232,213,.1);border-bottom:1px solid rgba(242,232,213,.1)'),
                 ('<span style="width:22px;opacity:.7">⚙</span>', '设置', 'opacity:.8')]) +
             '<div class="sans" style="font-size:11.5px;opacity:.7;padding:6px 18px 4px">30 分钟 · £25–60 <span class="ex">示例</span></div></div>'
             '<div class="note" style="left:12px;top:420px;z-index:90;max-width:300px">顶栏常驻「师」印（菜单左侧），点按直达全部师傅；≡ 菜单里也有一行。底部 5 个页签不变</div>')
    return mframe(inner, sheet, cur='我的空间', tab=0, seal_on=False)

def mframe(inner, sheet='', cur='我的空间', tab=0, seal_on=False):
    tabs = ''.join(f'<div class="{"on" if i == tab else ""}"><span>{c}</span>{n}</div>' for i, (c, n) in enumerate(
        [('空', '我的空间'), ('问', '一事一问'), ('盘', '命盘'), ('卜', '占卜'), ('⋯', '更多')]))
    return ('<div class="m" style="position:absolute;inset:0">' + inner +
            f'<div class="mnav"><div class="brand"><i>道</i>DAORA</div><span class="cur">{cur}</span>'
            '<div class="sf" style="margin-left:auto"><i>师</i></div><div class="menu" style="margin-left:0"><i></i><i></i><i></i></div></div>'
            + sheet + f'<div class="tabs">{tabs}</div></div>')

# ---------------- 命盘 → pre-filtered directory ----------------
def directory_pref():
    b = B.flow_bg() + nav('师傅') + back('回到命盘 · 大运')
    b += ('<div style="position:absolute;left:330px;top:126px;z-index:32;display:flex;align-items:center;gap:16px">'
          '<span style="font-size:26px;letter-spacing:.18em">全部师傅</span>'
          '<span class="sans" style="display:inline-flex;align-items:center;gap:8px;font-size:13px;padding:5px 8px 5px 12px;border-radius:14px;color:#D4AF6E;box-shadow:inset 0 0 0 1px #D4AF6E;background:rgba(212,175,110,.08)">'
          '来自命盘 · 大运 <span style="display:inline-flex;width:18px;height:18px;border-radius:50%;background:rgba(212,175,110,.25);align-items:center;justify-content:center;font-size:11px">✕</span></span>'
          '<span class="sans" style="font-size:12.5px;opacity:.8">6 位 <span class="ex">示例</span> · 擅长八字命盘的排在前面，其余照常显示</span></div>')
    g = lambda title, opts, on=(): f'<h4>{title}</h4>' + ''.join(f'<span class="op{" on" if o in on else ""}">{o}</span>' for o in opts)
    fl = (g('术数', ['八字命盘', '紫微斗数', '六爻', '梅花易数', '风水', '择日', '静心'], ('八字命盘',))
          + g('命盘话题', ['四柱', '日主', '五行', '大运', '神煞'], ('大运',))
          + g('语言', ['中文', '粤语', 'English']) + g('价格 · 每 30 分钟', ['£25–35', '£35–45', '£45–60']) + g('形式', ['文字', '语音', '视频'])
          + '<div class="tg"><span>今日可约</span><s></s></div>')
    b += f'<div class="fl" style="position:absolute;left:40px;top:132px;width:250px;z-index:32;padding:14px 18px"><div style="font-size:15px;letter-spacing:.2em">筛选</div>{fl}<div style="margin-top:14px"><span class="link">清除筛选</span></div></div>'
    b += (f'<div style="position:absolute;left:330px;top:184px;z-index:32;width:1070px;display:flex;justify-content:space-between;align-items:center">{S5.sortbar()}'
          '<span class="sans" style="font-size:12.5px;opacity:.8">from=mingpan · shushu=八字命盘 · topic=大运 → 1 位匹配在前，其余 5 位照常（示例）</span></div>')
    order = [S5.M[2], S5.M[3], S5.M[0], S5.M[1], S5.M[5], S5.M[4]]
    cards = ''
    for i, m in enumerate(order):
        badge = ('<div class="sans" style="position:absolute;right:14px;top:-10px;font-size:12px;color:#0A0A0C;background:#D4AF6E;border-radius:8px;padding:1px 8px;z-index:2">匹配 · 八字命盘</div>' if i == 0 else
                 '<div class="sans" style="position:absolute;right:14px;top:-10px;font-size:12px;color:#D4AF6E;background:#0E0D0C;box-shadow:inset 0 0 0 1px rgba(212,175,110,.55);border-radius:8px;padding:1px 8px;z-index:2">相近 · 命理</div>' if i == 1 else '')
        cards += f'<div style="position:relative{";opacity:.82" if i > 1 else ""}">{badge}{S5.card(m, 344, full=False)}</div>'
    b += f'<div style="position:absolute;left:330px;top:234px;z-index:32;display:grid;grid-template-columns:repeat(3,344px);gap:22px 19px">{cards}</div>'
    b += ('<div style="position:absolute;left:310px;right:0;top:850px;bottom:0;z-index:36;background:linear-gradient(180deg,transparent,rgba(10,10,12,.92))"></div>'
          '<div class="sans" style="position:absolute;left:330px;top:876px;z-index:37;font-size:12px;opacity:.75">点 ✕ 去掉来源与预选，回到默认排序 · 资料、评分与价格均为示例</div>')
    return b

# ---------------- render ----------------
def page(name, w, h, body, css):
    os.makedirs(os.path.join(HERE, 'html'), exist_ok=True)
    html = (f'<!doctype html><html><head><meta charset="utf-8"><style>{B.CSS}{B.FLOW_CSS}{css}'
            f'html,body{{width:{w}px;height:{h}px}}.stage{{width:{w}px;height:{h}px}}</style></head><body><div class="stage">{body}</div></body></html>')
    p = os.path.join(HERE, 'html', name + '.html'); open(p, 'w', encoding='utf-8').write(html); return p

def job(out, w, h, body, css=None):
    css = css if css is not None else (BC.CSS + MCSS if w < 500 else BC.CSS + CSS)
    p = page(os.path.splitext(out)[0], w, h, body, css)
    subprocess.run(['google-chrome', '--headless', '--no-sandbox', '--disable-gpu', '--hide-scrollbars', '--force-device-scale-factor=1',
                    f'--window-size={w},{h}', f'--screenshot={os.path.join(ROOT, out)}', '--allow-file-access-from-files', '--virtual-time-budget=1500', f'file://{p}'],
                   check=True, capture_output=True)
    print('ok', out)

FRAMES = [('2-zhanbu-result-1440.png', 1440, 900, zhanbu), ('2-zhanbu-result-mobile-390.png', 390, 844, zhanbu_m),
          ('3-tongling-after-1440.png', 1440, 900, tongling), ('4-jinri-yishi-done-1440.png', 1440, 900, ritual),
          ('5a-home-draw-result-1440.png', 1440, 900, home_draw), ('5b-home-fortune-panel-1440.png', 1440, 900, home_fortune),
          ('6-story-butterfly-1440.png', 1440, 900, story), ('7-wode-history-1440.png', 1440, 900, wode), ('7-wode-history-mobile-390.png', 390, 844, wode_m),
          ('8a-nav-home-1440.png', 1440, 900, nav_home), ('8b-nav-inner-1440.png', 1440, 900, nav_inner), ('8c-nav-mobile-390.png', 390, 844, nav_mobile),
          ('directory-prefiltered-1440.png', 1440, 900, directory_pref)]

def main(only=None):
    todo = [f for f in FRAMES if not only or any(o in f[0] for o in only)]
    bodies = [(o, w, h, fn()) for o, w, h, fn in todo]   # build serially (nav monkeypatch), shoot in parallel
    with ThreadPoolExecutor(4) as ex:
        list(ex.map(lambda t: job(*t), bodies))


# ---------------- entry map + overview ----------------
F = 'file://' + ROOT + '/'
NODES = [  # key, title, when, thumb, params, side
    ('1', '命盘', '读完四柱 / 日主 / 五行 / 大运 / 神煞的一段解读后', 'file://' + V3 + '/entry-screens/entry-2-mingpan-stars-1440.png',
     'shushu=八字命盘 · topic=四柱|日主|五行|大运|神煞 · from=mingpan', 'L', '由 mingpan-v1 设计'),
    ('2', '占卜结果', '卦象 + 白话之后', F + '2-zhanbu-result-1440.png', 'shushu=梅花易数|抽签|六爻（随占法）· topic=问题类别 · from=zhanbu · ref=占卜记录', 'L', ''),
    ('3', '通灵', '静心结束、写下感受之后', F + '3-tongling-after-1440.png', 'shushu=静心 · topic=通灵 · from=tongling · ref=本次记录', 'L', ''),
    ('4', '今日仪式', '仪式完成之后（葫芦提）', F + '4-jinri-yishi-done-1440.png', 'shushu=静心 · topic=今日状态 · from=ritual', 'L', ''),
    ('5a', '今日一抽', '抽完、读完卦辞之后', F + '5a-home-draw-result-1440.png', 'shushu=六爻(钱)|抽签(签)|梅花易数(梅) · topic=今日一抽 · from=home-draw · ref=今日一抽', 'L', ''),
    ('5b', '今日运势', '展开面板之后（葫芦提）', F + '5b-home-fortune-panel-1440.png', 'topic=今日运势 · wx=木 · from=home-fortune', 'R', ''),
    ('6', '新世界故事', '故事与一分钟练习之后', F + '6-story-butterfly-1440.png', 'shushu=静心 · topic=故事:庄周梦蝶 · from=story', 'R', ''),
    ('7', '我的', '每条记录「找师傅细看」· 我的师傅 / 预约', F + '7-wode-history-1440.png', 'shushu / topic 取自该记录 · from=me · ref=记录 ID；「再约一次」直达师傅主页', 'R', ''),
    ('8', '常驻导航「师傅」', '任何页面，随时', F + '8a-nav-home-1440.png', '不预选 · from=nav（默认「推荐」排序）', 'R', ''),
    ('0', '一事一问 · 第 5 步', '已有 · AI 解卦之后', 'file://' + V3 + '/yishi-yiwen-flow/step-5-masters-1440.png', 'shushu=六爻 · topic=问题类别 · from=yishi · ref=本次一问', 'R', ''),
]

def entry_map():
    W, H = 1600, 1000
    lx, rx, nw = 40, 1180, 380
    ys = [110, 282, 454, 626, 798]
    cx, cy, cw = 600, 330, 400
    b = f'<div style="position:absolute;inset:0;background:#0A0A0C"></div><div class="bg" style="background-image:url({IMG}bg-inkpeaks.jpg);opacity:.25;background-position:center 85%"></div><div class="grain"></div>'
    b += ('<div style="position:absolute;left:40px;top:30px;font-size:26px;letter-spacing:.2em">找师傅 · 入口地图</div>'
          '<div class="sans" style="position:absolute;left:40px;top:70px;font-size:13px;opacity:.82">每个入口都通往同一个「全部师傅」，只带上预选参数 · /masters?shushu=…&amp;topic=…&amp;from=…&amp;ref=…</div>')
    svg = f'<svg width="{W}" height="{H}" style="position:absolute;inset:0;z-index:5">'
    for i, (k, t, when, th, par, side, note) in enumerate(NODES):
        y = ys[i % 5]
        x = lx if side == 'L' else rx
        ax = x + nw if side == 'L' else x
        ay = y + 60
        tx = cx if side == 'L' else cx + cw
        ty = cy - 150 + (i % 5) * 52
        dash = ' stroke-dasharray="6 6"' if note else ''
        svg += (f'<path d="M{ax},{ay} C{(ax + tx) / 2},{ay} {(ax + tx) / 2},{ty} {tx},{ty}" fill="none" stroke="#D4AF6E" stroke-width="1.3" opacity=".7"{dash}/>'
                f'<circle cx="{tx}" cy="{ty}" r="3.5" fill="#D4AF6E"/>')
        op = ';opacity:.6' if note else ''
        b += (f'<div style="position:absolute;left:{x}px;top:{y}px;width:{nw}px;z-index:10;display:flex;gap:12px{op}">'
              f'<div style="width:150px;height:94px;flex:none;border-radius:4px;background:url({th}) center/cover;box-shadow:inset 0 0 0 1px rgba(242,232,213,.2)"></div>'
              f'<div><div style="font-size:16px;letter-spacing:.1em"><span style="color:#D4AF6E;margin-right:6px">{k if k != "0" else "·"}</span>{t}'
              + (f' <span class="ex">{note}</span>' if note else '') +
              f'</div><div class="sans" style="font-size:12px;opacity:.8;margin-top:2px">{when}</div>'
              f'<div class="sans" style="font-size:11.5px;color:#D4AF6E;margin-top:4px;line-height:1.5">{par}</div></div></div>')
    b += svg + '</svg>'
    b += (f'<div style="position:absolute;left:{cx}px;top:{cy - 210}px;width:{cw}px;z-index:10;text-align:center">'
          f'<div style="font-size:20px;letter-spacing:.24em;margin-bottom:8px">全部师傅 · 同一个目录</div>'
          f'<img src="{F}directory-prefiltered-1440.png" style="width:{cw}px;border-radius:4px;box-shadow:0 0 0 1px rgba(212,175,110,.6),0 20px 50px rgba(0,0,0,.6)"></div>')
    rules = ['shushu → 预选「术数」，匹配的师傅排前，<b>其余照常显示</b>', 'topic → 顶部可清除的来源签「来自命盘 · 大运 ✕」，并轻度加权排序',
             'from → 返回链接与统计；ref → 只在用户确认预约后才带给师傅', '未知参数直接忽略；点 ✕ 回到默认「推荐」排序', '目录本身不弹窗、不倒计时、不显示准确率']
    b += (f'<div style="position:absolute;left:{cx - 20}px;top:{cy + 300}px;width:{cw + 40}px;z-index:10;padding:16px 20px;border-radius:6px;background:rgba(12,12,14,.85);box-shadow:inset 0 0 0 1px rgba(212,175,110,.4)">'
          '<div class="k2 sans" style="margin-bottom:8px">目录如何处理预选</div>'
          + ''.join(f'<div class="sans" style="font-size:12.5px;line-height:1.6;margin:3px 0"><span style="color:#D4AF6E">·</span> {r}</div>' for r in rules) +
          '<div class="sans" style="font-size:12px;opacity:.75;margin-top:8px">例：命盘「大运」→ /masters?shushu=八字命盘&amp;topic=大运&amp;from=mingpan</div></div>')
    b = b.replace('<b>', '<b style="color:#D4AF6E;font-weight:500">')
    job('entry-map.png', W, H, b)

def overview():
    from PIL import Image, ImageDraw, ImageFont
    items = [(f, f.split('.png')[0]) for f, *_ in FRAMES] + [('entry-map.png', 'entry-map')]
    font = ImageFont.truetype('/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc', 22)
    cols, tw = 5, 520
    cells = []
    for f, lab in items:
        im = Image.open(os.path.join(ROOT, f)).convert('RGB')
        th = 325
        if im.width < 500: im = im.resize((int(im.width * th / im.height), th), Image.LANCZOS)
        else: im = im.resize((tw, int(im.height * tw / im.width)), Image.LANCZOS)
        cells.append((im, lab))
    rows = (len(cells) + cols - 1) // cols
    W = cols * (tw + 30) + 30; H = 90 + rows * (325 + 70)
    S = Image.new('RGB', (W, H), (10, 10, 12)); d = ImageDraw.Draw(S)
    d.text((30, 26), '找师傅 · 全平台入口（C 山水留白 · 示例数据）', fill=(242, 232, 213), font=ImageFont.truetype('/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc', 30))
    for i, (im, lab) in enumerate(cells):
        x = 30 + (i % cols) * (tw + 30); y = 90 + (i // cols) * (325 + 70)
        S.paste(im, (x + (tw - im.width) // 2, y + (325 - im.height) // 2))
        d.text((x, y + 332), lab, fill=(212, 175, 110), font=font)
    S.save(os.path.join(ROOT, 'overview.png')); print('ok overview.png')

if __name__ == '__main__':
    main(sys.argv[1:])
    entry_map(); overview()
