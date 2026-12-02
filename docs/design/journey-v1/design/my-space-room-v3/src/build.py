# -*- coding: utf-8 -*-
"""DAORA · 我的空间 v3 · round 2 (虚无境界). Builds HTML into src/html; render.py screenshots."""
import os
from hulu import hulu
HERE = os.path.dirname(os.path.abspath(__file__))
IMG = 'file://' + os.path.join(HERE, 'img') + '/'
G, C, K, J = '#D4AF6E', '#F2E8D5', '#0A0A0C', '#469577'
STYLE = 'c'   # C 山水留白 locked 21 Nov 14:54; set 'a' to rebuild the archived A-styled entry/flow screens

CSS = '''
*{box-sizing:border-box;margin:0;padding:0}
html,body{background:#0A0A0C;color:#F2E8D5;font-family:"Noto Serif CJK SC","Noto Serif SC",serif;overflow:hidden}
.stage{position:relative;overflow:hidden;background:#0A0A0C}
.bg{position:absolute;inset:0;background-size:cover;background-position:center}
.veil{position:absolute;inset:0;pointer-events:none}
.grain{position:absolute;inset:0;opacity:.05;background-image:url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='2'/></filter><rect width='160' height='160' filter='url(%23n)'/></svg>")}
.sans{font-family:"Noto Sans CJK SC",sans-serif}
/* nav */
.nav{position:absolute;left:0;right:0;top:0;height:64px;display:flex;align-items:center;padding:0 40px;z-index:50;
 background:linear-gradient(180deg,rgba(10,10,12,.85),rgba(10,10,12,0))}
.nav .brand{font-size:17px;letter-spacing:.32em;color:#F2E8D5;margin-right:auto;display:flex;align-items:center;gap:10px}
.nav .brand i{font-style:normal;color:#D4AF6E;font-size:20px;letter-spacing:0}
.nav .items{display:flex;gap:6px;align-items:center}
.nav a{font-size:15px;letter-spacing:.14em;padding:8px 15px;border-radius:18px;color:#F2E8D5;opacity:.82;text-decoration:none;white-space:nowrap}
.nav a.on{color:#D4AF6E;opacity:1;background:rgba(212,175,110,.10);box-shadow:inset 0 0 0 1px rgba(212,175,110,.55),0 0 18px rgba(212,175,110,.22)}
.nav a.me{margin-left:14px;border-left:1px solid rgba(242,232,213,.18);border-radius:0;padding-left:20px}
.nav .lang{margin-left:22px;font-size:12px;letter-spacing:.1em;opacity:.8;border:1px solid rgba(242,232,213,.3);padding:3px 9px;border-radius:10px}
/* buttons with 灵光 */
.btn{display:inline-flex;align-items:center;gap:8px;font-size:15px;letter-spacing:.14em;padding:11px 22px;border-radius:24px;
 color:#0A0A0C;background:linear-gradient(180deg,#E6C68A,#D4AF6E 60%,#B8924F);position:relative;
 box-shadow:0 0 0 1px rgba(255,240,204,.35) inset,0 0 22px rgba(212,175,110,.45),0 0 60px rgba(212,175,110,.15)}
.btn.ghost{color:#F2E8D5;background:rgba(10,10,12,.55);box-shadow:inset 0 0 0 1px rgba(212,175,110,.55),0 0 14px rgba(212,175,110,.15)}
.btn .qi{position:absolute;right:-6px;top:-8px;width:34px;height:22px}
.link{font-size:14px;letter-spacing:.1em;color:#F2E8D5;opacity:.78;text-decoration:underline;text-underline-offset:4px;text-decoration-color:rgba(242,232,213,.35)}
/* quiet chips */
.chip{position:absolute;z-index:30;display:flex;align-items:center;gap:10px;font-size:14px;letter-spacing:.1em;color:#F2E8D5;
 padding:8px 16px 8px 10px;border-radius:22px;background:rgba(10,10,12,.62);box-shadow:inset 0 0 0 1px rgba(242,232,213,.16);backdrop-filter:blur(6px)}
.chip small{font-size:12px;opacity:.78;letter-spacing:.06em}
.chip b{font-weight:500;color:#D4AF6E}
.wxdot{width:24px;height:24px;border-radius:50%;background:radial-gradient(circle at 38% 32%,#7cc6a2,#469577 65%,#2b6550);color:#0A0A0C;
 display:flex;align-items:center;justify-content:center;font-size:13px;font-weight:600}
.bang{width:26px;height:26px;border-radius:50%;background:radial-gradient(circle at 40% 35%,#f4d996,#D4AF6E 60%,#8a6a30);color:#0A0A0C;
 display:flex;align-items:center;justify-content:center;font-size:16px;font-weight:700;box-shadow:0 0 16px rgba(212,175,110,.75)}
/* intro card */
.intro{position:absolute;z-index:45;width:330px;padding:20px 22px 20px;border-radius:16px;background:rgba(12,12,14,.90);
 box-shadow:inset 0 0 0 1px rgba(212,175,110,.45),0 20px 60px rgba(0,0,0,.6),0 0 40px rgba(212,175,110,.10);backdrop-filter:blur(10px)}
.intro .k{font-size:12px;letter-spacing:.2em;color:#D4AF6E;display:flex;align-items:center;gap:8px}
.intro h3{font-size:24px;font-weight:500;letter-spacing:.18em;margin:6px 0 4px}
.intro .place{font-size:13px;opacity:.8;letter-spacing:.1em;margin-bottom:12px}
.intro p{font-size:14.5px;line-height:1.75;opacity:.92}
.intro .t{font-size:12px;letter-spacing:.18em;color:#D4AF6E;margin:14px 0 6px}
.intro ul{list-style:none}
.intro li{font-size:14px;line-height:1.7;padding-left:16px;position:relative;opacity:.92}
.intro li::before{content:"";position:absolute;left:2px;top:10px;width:5px;height:5px;border-radius:50%;background:#D4AF6E;box-shadow:0 0 6px #D4AF6E}
.intro .meta{font-size:12.5px;opacity:.78;margin:14px 0 14px;letter-spacing:.06em}
/* hulu speech */
.say{position:absolute;z-index:44;font-size:14.5px;line-height:1.65;color:#F2E8D5;padding:10px 16px;border-radius:14px;max-width:300px;
 background:rgba(12,12,14,.82);box-shadow:inset 0 0 0 1px rgba(212,175,110,.35)}
.say b{color:#D4AF6E;font-weight:500}
.mini{position:absolute;z-index:40;font-size:12px;letter-spacing:.12em;opacity:.8}
'''

NAV = ['我的空间', '一事一问', '命盘', '占卜', '通灵', '今日仪式']

def nav(cur='我的空间'):
    items = ''.join(f'<a class="{"on" if n==cur else ""}">{n}</a>' for n in NAV)
    return (f'<div class="nav"><div class="brand"><i>道</i>DAORA</div><div class="items">{items}'
            f'<a class="me{" on" if cur=="我的" else ""}">我的</a></div><span class="lang sans">EN</span></div>')

def qi_svg(w=34, h=22):
    if STYLE == 'c':
        return ''   # Holly 21 Nov: no button sparkle in C
    return (f'<svg class="qi" viewBox="0 0 34 22"><path d="M2,20 C8,14 12,18 16,12 C20,6 26,10 31,3" fill="none" stroke="#F6DDA0" stroke-width="1.4" stroke-linecap="round" opacity=".9"/>'
            '<circle cx="31" cy="3" r="1.6" fill="#FFF0CC"/><circle cx="24" cy="8" r="1" fill="#FFF0CC" opacity=".8"/></svg>')

def page(name, w, h, body, extra_css=''):
    html = (f'<!doctype html><html><head><meta charset="utf-8"><style>{CSS}{extra_css}'
            f'html,body{{width:{w}px;height:{h}px}}.stage{{width:{w}px;height:{h}px}}</style></head>'
            f'<body><div class="stage">{body}</div></body></html>')
    os.makedirs(os.path.join(HERE, 'html'), exist_ok=True)
    open(os.path.join(HERE, 'html', name + '.html'), 'w', encoding='utf-8').write(html)

# ---------- small icons ----------
def ico_draw():
    # 竹签 · 方孔钱 · 梅花
    return ('<svg width="58" height="22" viewBox="0 0 58 22" fill="none" stroke="#D4AF6E" stroke-width="1.3">'
            '<rect x="3" y="2" width="4" height="18" rx="1.5"/><line x1="5" y1="5" x2="5" y2="9"/>'
            '<circle cx="24" cy="11" r="8"/><rect x="21.5" y="8.5" width="5" height="5"/>'
            '<g transform="translate(47 11)">' + ''.join(f'<circle cx="{4.3*__import__("math").cos(i*1.2566-1.57):.2f}" cy="{4.3*__import__("math").sin(i*1.2566-1.57):.2f}" r="3"/>' for i in range(5)) +
            '<circle r="1.3" fill="#D4AF6E"/></g></svg>')

def spark(w=64, h=20):
    pts = [12, 10, 13, 8, 9, 6, 11]
    d = ' '.join(f'{"M" if i==0 else "L"}{i*w/6:.1f},{p}' for i, p in enumerate(pts))
    return (f'<svg width="{w}" height="{h}" viewBox="0 0 {w} {h}"><path d="{d}" fill="none" stroke="#D4AF6E" stroke-width="1.4"/>'
            f'<circle cx="{w}" cy="11" r="2.4" fill="#D4AF6E"/></svg>')

def home_chips(pos, low=False, layout='row'):
    """pos: dict of left/top for the three quiet entries. returns html."""
    d, f, w = pos['draw'], pos['fortune'], pos['wx']
    s = (f'<div class="chip" style="left:{d[0]}px;top:{d[1]}px">{ico_draw()}<span>今日一抽 <small>· 一日一次</small></span></div>'
         f'<div class="chip" style="left:{f[0]}px;top:{f[1]}px"><span>今日运势 <b>{"宜静" if low else "平顺"}</b></span>{spark()}<small>点开看日历</small></div>'
         f'<div class="chip" style="left:{w[0]}px;top:{w[1]}px"><span class="wxdot">木</span><span>你的五行 <b>木</b></span></div>')
    if low and 'bang' in pos:
        b = pos['bang']
        s += (f'<div class="chip" style="left:{b[0]}px;top:{b[1]}px;box-shadow:inset 0 0 0 1px rgba(212,175,110,.6),0 0 24px rgba(212,175,110,.25)">'
              f'<span class="bang">！</span><span>今日宜静不宜远行，出入多留心</span></div>')
    return s

FEAT = {
    '一事一问': dict(ch='问', sub='问一件心事', place='通往 · 静湖',
        what='心里有一件拿不定的事？写下来，静心摇一卦。',
        get=['一个真实的《周易》卦象与卦辞', '针对你这件事的 AI 解卦与调整建议', '想深聊时，可再找真人师傅'],
        meta='约 3 分钟 · 免费 · 一次只问一件事', cta='进入静湖，开始问'),
    '命盘': dict(ch='盘', sub='看你的五行', place='通往 · 星野',
        what='按你的出生日期与时辰，排出四柱八字与五行分布。',
        get=['你的五行强弱与喜用', '今年、本月的节奏与提醒', '可保存，随时回来看'],
        meta='需出生日期与时辰 · 免费', cta='进入星野，排命盘'),
    '占卜': dict(ch='卜', sub='签 · 卦 · 梅花', place='通往 · 竹林',
        what='在竹林里，用抽签、六爻或梅花易数问一问眼前的事。',
        get=['签文或卦象原文', '白话解读，读得懂', '一条今天就能做的小建议'],
        meta='约 2 分钟 · 免费', cta='进入竹林'),
    '通灵': dict(ch='灵', sub='静心感应', place='通往 · 云峰', what='', get=[], meta='', cta=''),
    '今日仪式': dict(ch='仪', sub='一炷香的清晨', place='通往 · 晨香', what='', get=[], meta='', cta=''),
}

def intro_card(name, x, y, small_hulu=True):
    f = FEAT[name]
    lis = ''.join(f'<li>{g}</li>' for g in f['get'])
    return (f'<div class="intro" style="left:{x}px;top:{y}px">'
            f'<div class="k">{hulu("point", 18, aura=False) if small_hulu else ""}<span>葫芦带你看看</span></div>'
            f'<h3>{name}</h3><div class="place">{f["place"]}</div>'
            f'<p>{f["what"]}</p><div class="t">你会得到</div><ul>{lis}</ul>'
            f'<div class="meta sans">{f["meta"]}</div>'
            f'<span class="btn">{f["cta"]} →{qi_svg()}</span></div>')

def qi_thread(x1, y1, x2, y2, curve=-60):
    mx, my = (x1+x2)/2, (y1+y2)/2 + curve
    return (f'<svg style="position:absolute;left:0;top:0;z-index:41;pointer-events:none" width="1440" height="900">'
            f'<defs><linearGradient id="qt" x1="0" x2="1"><stop offset="0" stop-color="#F6DDA0" stop-opacity=".9"/><stop offset="1" stop-color="#D4AF6E" stop-opacity=".15"/></linearGradient>'
            f'<filter id="qtb"><feGaussianBlur stdDeviation="3"/></filter></defs>'
            f'<path d="M{x1},{y1} Q{mx},{my} {x2},{y2}" fill="none" stroke="url(#qt)" stroke-width="6" opacity=".35" filter="url(#qtb)"/>'
            f'<path d="M{x1},{y1} Q{mx},{my} {x2},{y2}" fill="none" stroke="url(#qt)" stroke-width="1.3" stroke-dasharray="1 7" stroke-linecap="round"/>'
            f'<circle cx="{x2}" cy="{y2}" r="2.4" fill="#FFF0CC"/></svg>')

# ======================= DIRECTION A · 雾海浮岛 =======================
A_CSS = '''
.seal{position:absolute;z-index:30;text-align:center;width:120px;margin-left:-60px}
.seal .s{width:66px;height:66px;margin:0 auto;border-radius:14px;position:relative;
 background:radial-gradient(circle at 34% 28%,#6fb391,#469577 45%,#24543f 85%);
 box-shadow:inset 0 0 0 1.5px rgba(212,175,110,.8),inset 0 -6px 14px rgba(0,0,0,.35),0 0 26px rgba(212,175,110,.30),0 18px 30px rgba(0,0,0,.45);
 display:flex;align-items:center;justify-content:center;font-size:30px;color:#F6E7C4;text-shadow:0 0 8px rgba(246,221,160,.6)}
.seal.gold .s{background:radial-gradient(circle at 34% 28%,#e9cf98,#C9A35E 50%,#7d6030 90%);color:#2a1d0c;text-shadow:none}
.seal .s::after{content:"";position:absolute;left:50%;bottom:-34px;width:40px;height:12px;margin-left:-20px;border-radius:50%;
 background:radial-gradient(rgba(212,175,110,.35),transparent 70%);filter:blur(2px)}
.seal .n{margin-top:16px;font-size:17px;letter-spacing:.2em;text-shadow:0 2px 10px #000}
.seal .d{font-size:12.5px;opacity:.82;letter-spacing:.08em;margin-top:2px;text-shadow:0 2px 8px #000}
.seal.on .s{width:82px;height:82px;font-size:36px;box-shadow:inset 0 0 0 2px #F0D28C,0 0 0 8px rgba(212,175,110,.10),0 0 46px rgba(212,175,110,.6),0 18px 30px rgba(0,0,0,.45)}
.seal.on .n{color:#D4AF6E}
'''

def seal(name, x, y, on=False, gold=False, scale=1.0):
    f = FEAT[name]
    return (f'<div class="seal{" on" if on else ""}{" gold" if gold else ""}" style="left:{x}px;top:{y}px;transform:scale({scale})">'
            f'<div class="s">{f["ch"]}</div><div class="n">{name}</div><div class="d">{f["sub"]}</div></div>')

def bgA():
    return (f'<div class="bg" style="background-image:url({IMG}bg-mistsea.jpg);background-position:center 62%"></div>'
            '<div class="veil" style="background:radial-gradient(120% 70% at 50% 40%,transparent 40%,rgba(10,10,12,.6))"></div><div class="grain"></div>')

def dir_a_home():
    b = bgA() + nav()
    b += seal('命盘', 330, 200, scale=.9) + seal('通灵', 1150, 170, scale=.86)
    b += seal('占卜', 1250, 470) + seal('今日仪式', 230, 420, gold=True)
    b += seal('一事一问', 640, 330, on=True)
    b += intro_card('一事一问', 730, 250)
    b += f'<div style="position:absolute;left:80px;top:580px;z-index:35">{hulu("point", 140)}</div>'
    b += qi_thread(373, 528, 726, 330, -90)
    b += home_chips({'draw': (420, 820), 'fortune': (742, 820), 'wx': (1060, 820)})
    b += '<div class="mini sans" style="left:40px;bottom:24px">雾海 · 我的空间</div>'
    return b

def dir_a_low():
    b = bgA() + nav()
    b += seal('命盘', 330, 200, scale=.9) + seal('通灵', 1150, 170, scale=.86)
    b += seal('占卜', 1250, 470) + seal('今日仪式', 230, 420, gold=True) + seal('一事一问', 640, 330)
    b += '<div style="position:absolute;inset:0;z-index:38;background:rgba(10,10,12,.55)"></div>'
    b += f'<div style="position:absolute;left:1010px;top:500px;z-index:46">{hulu("burst", 180)}</div>'
    b += home_chips({'draw': (420, 820), 'fortune': (742, 820), 'wx': (1060, 820), 'bang': (900, 752)}, low=True)
    b += low_card('left:410px;top:200px;width:580px;padding:26px 28px')
    return b

def low_card(style):
    return f'''<div class="intro" style="{style}">'''+'''
 <div class="k">葫芦 · 今日提醒</div>
 <h3 style="font-size:24px;letter-spacing:.12em;margin:8px 0 6px">今日宜静不宜远行，出入多留心。</h3>
 <p style="opacity:.9">别担心，这只是今天的节奏偏静。我在这里，我们一起看看怎么调整：</p>
 <div style="display:flex;flex-direction:column;gap:10px;margin-top:16px">
  <div style="display:flex;gap:14px;align-items:center;padding:14px 16px;border-radius:12px;background:rgba(212,175,110,.12);box-shadow:inset 0 0 0 1.5px #D4AF6E,0 0 24px rgba(212,175,110,.25)">
   <div style="flex:1"><div style="font-size:17px;letter-spacing:.12em;color:#D4AF6E">今日化解小练习 <span class="sans" style="font-size:12px;color:#0A0A0C;background:#D4AF6E;border-radius:8px;padding:1px 7px;margin-left:6px;letter-spacing:.04em">建议先从这里开始</span></div>
   <div style="font-size:14px;opacity:.9;margin-top:3px">三分钟静心呼吸，配一句今日心诀 · 免费</div></div><span style="color:#D4AF6E;font-size:18px">→</span></div>
  <div style="display:flex;gap:14px;align-items:center;padding:14px 16px;border-radius:12px;box-shadow:inset 0 0 0 1px rgba(242,232,213,.22)">
   <div style="flex:1"><div style="font-size:17px;letter-spacing:.12em">看详细解读</div>
   <div style="font-size:14px;opacity:.88;margin-top:3px">今天为什么偏静，哪些事可以做、哪些可以缓一缓 · 免费</div></div><span style="opacity:.7;font-size:18px">→</span></div>
  <div style="display:flex;gap:14px;align-items:center;padding:14px 16px;border-radius:12px;box-shadow:inset 0 0 0 1px rgba(242,232,213,.22)">
   <div style="flex:1"><div style="font-size:17px;letter-spacing:.12em">找师傅聊聊</div>
   <div style="font-size:14px;opacity:.88;margin-top:3px">与一位师傅一对一聊聊今天的安排 · 30 分钟 · £25–60（示例），想要时再选</div></div><span style="opacity:.7;font-size:18px">→</span></div>
 </div>
 <div style="display:flex;align-items:center;gap:20px;margin-top:20px"><span class="btn">下一步：开始三分钟小练习 →''' + qi_svg() + '''</span><span class="link">稍后再说</span></div>
</div>'''

M_CSS = '''
.mnav{position:absolute;left:0;right:0;top:0;height:56px;display:flex;align-items:center;padding:0 16px;gap:10px;z-index:50;background:linear-gradient(180deg,rgba(10,10,12,.92),rgba(10,10,12,0))}
.mnav .brand{font-size:15px;letter-spacing:.24em}.mnav .brand i{font-style:normal;color:#D4AF6E;margin-right:6px}
.mnav .cur{font-size:13px;letter-spacing:.12em;color:#D4AF6E;padding:4px 12px;border-radius:14px;box-shadow:inset 0 0 0 1px rgba(212,175,110,.55)}
.mnav .menu{margin-left:auto;width:40px;height:40px;border-radius:10px;box-shadow:inset 0 0 0 1px rgba(212,175,110,.5);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:5px}
.mnav .menu i{display:block;width:18px;height:1.5px;background:#D4AF6E}
.tabs{position:absolute;left:12px;right:12px;bottom:14px;height:62px;border-radius:20px;z-index:50;display:flex;justify-content:space-around;align-items:center;
 background:rgba(12,12,14,.88);box-shadow:inset 0 0 0 1px rgba(242,232,213,.14)}
.tabs div{font-size:12px;letter-spacing:.06em;text-align:center;opacity:.82}.tabs div.on{color:#D4AF6E;opacity:1}
.tabs div span{display:block;font-size:17px;margin-bottom:2px}
.seal{width:96px;margin-left:-48px}.seal .s{width:54px;height:54px;font-size:25px;border-radius:12px}.seal .n{font-size:15px;margin-top:12px}.seal .d{font-size:12px}
.seal.on .s{width:62px;height:62px;font-size:28px}
'''

def mobile_frame(inner, sheet=''):
    tabs = ''.join(f'<div class="{"on" if i==0 else ""}"><span>{c}</span>{n}</div>' for i, (c, n) in enumerate(
        [('空', '我的空间'), ('问', '一事一问'), ('盘', '命盘'), ('卜', '占卜'), ('⋯', '更多')]))
    return ('<div class="mnav"><div class="brand"><i>道</i>DAORA</div><span class="cur">我的空间</span><div class="menu"><i></i><i></i><i></i></div></div>'
            + inner + sheet + f'<div class="tabs">{tabs}</div>')

def dir_a_mobile(open_intro=False):
    b = (f'<div class="bg" style="background-image:url({IMG}bg-mistsea.jpg);background-size:auto 100%;background-position:52% 50%"></div>'
         '<div class="veil" style="background:linear-gradient(180deg,rgba(10,10,12,.2),transparent 40%,rgba(10,10,12,.5))"></div><div class="grain"></div>')
    inner = (seal('命盘', 92, 150) + seal('通灵', 300, 126) + seal('一事一问', 196, 262, on=not open_intro)
             + seal('今日仪式', 84, 392, gold=True) + seal('占卜', 306, 372))
    inner += '<div class="chip" style="left:16px;top:66px;padding:5px 12px 5px 6px;font-size:13px"><span class="wxdot" style="width:20px;height:20px;font-size:11px">木</span>你的五行 <b>木</b></div>'
    inner += f'<div class="chip" style="left:16px;top:560px;right:16px;justify-content:space-between">{ico_draw()}<span>今日一抽</span><small>一日一次</small></div>'
    inner += f'<div class="chip" style="left:16px;top:616px;right:16px;justify-content:space-between"><span>今日运势 <b>平顺</b></span>{spark(56)}<small>点开</small></div>'
    inner += f'<div style="position:absolute;left:8px;top:668px;z-index:35">{hulu("idle" if not open_intro else "point", 66)}</div>'
    if not open_intro:
        inner += '<div class="say" style="left:84px;top:690px;max-width:260px;font-size:14px">点一个浮着的印，<b>看看它通往哪里</b>。</div>'
        return mobile_frame(inner)
    f = FEAT['一事一问']
    lis = ''.join(f'<li>{g}</li>' for g in f['get'])
    sheet = ('<div style="position:absolute;inset:0;z-index:44;background:rgba(10,10,12,.5)"></div>'
             '<div class="intro" style="left:0;right:0;width:auto;bottom:0;top:auto;border-radius:22px 22px 0 0;padding:16px 22px 96px">'
             '<div style="width:40px;height:4px;border-radius:2px;background:rgba(242,232,213,.3);margin:0 auto 12px"></div>'
             f'<div class="k">{hulu("point", 18, aura=False)}<span>葫芦带你看看</span></div><h3>一事一问</h3><div class="place">{f["place"]}</div>'
             f'<p>{f["what"]}</p><div class="t">你会得到</div><ul>{lis}</ul><div class="meta sans">{f["meta"]}</div>'
             f'<span class="btn" style="width:100%;justify-content:center">{f["cta"]} →{qi_svg()}</span></div>')
    return mobile_frame(inner, sheet)

# ======================= DIRECTION B · 一圆一界 =======================
B_CSS = '''
.orb{position:absolute;z-index:30;text-align:center;width:120px;margin-left:-60px}
.orb .r{width:58px;height:58px;margin:0 auto;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:24px;color:#D4AF6E;
 background:radial-gradient(circle at 40% 35%,rgba(212,175,110,.22),rgba(10,10,12,.85));box-shadow:inset 0 0 0 1.5px rgba(212,175,110,.85),0 0 24px rgba(212,175,110,.35)}
.orb .n{margin-top:10px;font-size:16px;letter-spacing:.2em;text-shadow:0 2px 8px #000}
.orb .d{font-size:12.5px;opacity:.8;margin-top:2px}
.orb.on .r{width:72px;height:72px;font-size:30px;background:radial-gradient(circle at 40% 35%,#F0D28C,#D4AF6E 60%,#8a6a30);color:#0A0A0C;box-shadow:0 0 0 8px rgba(212,175,110,.12),0 0 48px rgba(212,175,110,.6)}
.orb.on .n{color:#D4AF6E}
'''

def orb(name, x, y, on=False):
    f = FEAT[name]
    return (f'<div class="orb{" on" if on else ""}" style="left:{x}px;top:{y}px"><div class="r">{f["ch"]}</div>'
            f'<div class="n">{name}</div><div class="d">{f["sub"]}</div></div>')

def bidisc(cx, cy, R, r, erx=None, ery=None):
    import math
    dots = ''
    for ring in range(3):
        rr = r + 26 + ring * (R - r - 46) / 2.4
        n = int(2 * math.pi * rr / 26)
        for i in range(n):
            a = i * 2 * math.pi / n + ring * .3
            dots += f'<circle cx="{cx+rr*math.cos(a):.1f}" cy="{cy+rr*math.sin(a):.1f}" r="3.2" fill="none" stroke="#9FD3B8" stroke-opacity=".22" stroke-width="1"/>'
    return (f'<svg style="position:absolute;left:0;top:0;z-index:20" width="1440" height="900"><defs>'
            f'<radialGradient id="jade" cx="40%" cy="35%" r="70%"><stop offset="0" stop-color="#5fa585" stop-opacity=".42"/><stop offset=".6" stop-color="#2d6650" stop-opacity=".26"/><stop offset="1" stop-color="#173a2d" stop-opacity=".18"/></radialGradient>'
            f'<mask id="hole"><rect width="1440" height="900" fill="#fff"/><circle cx="{cx}" cy="{cy}" r="{r}" fill="#000"/></mask>'
            f'<filter id="bsoft"><feGaussianBlur stdDeviation="18"/></filter></defs>'
            f'<circle cx="{cx}" cy="{cy}" r="{R+30}" fill="#D4AF6E" opacity=".07" filter="url(#bsoft)"/>'
            f'<circle cx="{cx}" cy="{cy}" r="{R}" fill="url(#jade)" mask="url(#hole)"/>'
            f'<g mask="url(#hole)">{dots}</g>'
            f'<circle cx="{cx}" cy="{cy}" r="{R}" fill="none" stroke="#D4AF6E" stroke-opacity=".55" stroke-width="1.2"/>'
            f'<circle cx="{cx}" cy="{cy}" r="{R-10}" fill="none" stroke="#D4AF6E" stroke-opacity=".2"/>'
            f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="none" stroke="#D4AF6E" stroke-opacity=".6" stroke-width="1.2"/>'
            f'<circle cx="{cx}" cy="{cy}" r="{r+8}" fill="none" stroke="#D4AF6E" stroke-opacity=".18"/>'
            f'<ellipse cx="{cx}" cy="{cy}" rx="{erx or R+150}" ry="{ery or (R+150)*.36:.0f}" fill="none" stroke="#D4AF6E" stroke-opacity=".28" stroke-dasharray="2 9"/></svg>')

def dir_b_home():
    cx, cy = 640, 470
    b = (f'<div class="bg" style="background-image:url({IMG}bg-void.jpg);background-position:center 60%"></div>'
         '<div class="veil" style="background:radial-gradient(80% 70% at 45% 52%,transparent 30%,rgba(10,10,12,.7))"></div><div class="grain"></div>') + nav()
    b += bidisc(cx, cy, 262, 92, 370, 150)
    b += (f'<div style="position:absolute;left:{cx-80}px;top:{cy-50}px;width:160px;text-align:center;z-index:31">'
          f'<div style="margin:0 auto 6px;width:58px">{ico_draw()}</div><div style="font-size:17px;letter-spacing:.2em">今日一抽</div>'
          '<div style="font-size:12.5px;opacity:.8;margin-top:2px">签 / 钱 / 梅，一日一次</div>'
          '<div style="margin-top:8px;font-size:13px;color:#D4AF6E;letter-spacing:.14em">点圆心 · 抽一次</div></div>')
    b += orb('今日仪式', 270, 438) + orb('通灵', 1010, 438) + orb('一事一问', 400, 556) + orb('占卜', 880, 556)
    b += orb('命盘', 640, 262, on=True)
    b += intro_card('命盘', 1070, 150)
    b += f'<div style="position:absolute;left:846px;top:250px;z-index:35">{hulu("point", 84)}</div>'
    b += qi_thread(1023, 218, 1066, 210, -12)
    b += qi_thread(680, 290, 846, 300, -30)
    b += (f'<div class="chip" style="left:40px;top:820px"><span>今日运势 <b>平顺</b></span>{spark()}<small>点开看日历</small></div>'
          '<div class="chip" style="left:1236px;top:820px"><span class="wxdot">木</span><span>你的五行 <b>木</b></span></div>')
    b += '<div class="mini sans" style="left:560px;bottom:30px;width:160px;text-align:center">玉璧 · 我的空间</div>'
    return b

# ======================= DIRECTION C · 山水留白 =======================
C_CSS = '''
.tiba{position:absolute;z-index:30;display:flex;flex-direction:column;align-items:center}
.tiba .line{width:1px;height:46px;background:linear-gradient(180deg,transparent,rgba(212,175,110,.7))}
.tiba .v{writing-mode:vertical-rl;font-size:24px;letter-spacing:.42em;padding:12px 0 6px;color:#F2E8D5;text-shadow:0 0 14px rgba(0,0,0,.8)}
.tiba .sub{writing-mode:vertical-rl;font-size:13px;letter-spacing:.3em;opacity:.82;margin-top:4px}
.tiba .yin{width:24px;height:24px;border-radius:3px;background:#9E2A22;color:#F6E7C4;font-size:14px;display:flex;align-items:center;justify-content:center;
 box-shadow:inset 0 0 0 1px rgba(246,231,196,.35);margin-top:8px}
.tiba.on .v{color:#D4AF6E;text-shadow:0 0 18px rgba(212,175,110,.6)}
.tiba.on .line{background:linear-gradient(180deg,transparent,#F0D28C);box-shadow:0 0 10px #D4AF6E}
'''

def tiba(name, x, y, on=False):
    f = FEAT[name]
    return (f'<div class="tiba{" on" if on else ""}" style="left:{x}px;top:{y}px"><div class="line"></div>'
            f'<div style="display:flex;gap:6px;flex-direction:row-reverse"><div class="v">{name}</div><div class="sub">{f["sub"]}</div></div>'
            f'<div class="yin">{f["ch"]}</div></div>')

def dir_c_home():
    b = (f'<div class="bg" style="background-image:url({IMG}bg-inkpeaks.jpg);background-position:center 80%"></div>'
         '<div class="veil" style="background:linear-gradient(180deg,rgba(10,10,12,.3),transparent 30%,transparent 70%,rgba(10,10,12,.6))"></div><div class="grain"></div>') + nav()
    b += tiba('命盘', 220, 150) + tiba('一事一问', 410, 220) + tiba('通灵', 1200, 120) + tiba('今日仪式', 1320, 250)
    b += tiba('占卜', 690, 160, on=True)
    b += intro_card('占卜', 780, 210)
    b += f'<div style="position:absolute;left:1230px;top:640px;z-index:35">{hulu("point", 90, flip=True)}</div>'
    b += qi_thread(1131, 606, 1100, 560, -10)
    b += (f'<div class="chip" style="left:40px;top:690px;flex-direction:column;align-items:flex-start;gap:4px;padding:12px 16px">{ico_draw()}<span>今日一抽</span><small>签 / 钱 / 梅，一日一次</small></div>'
          f'<div class="chip" style="left:40px;top:806px"><span>今日运势 <b>平顺</b></span>{spark()}<small>点开</small></div>'
          '<div class="chip" style="left:290px;top:806px"><span class="wxdot">木</span><span>你的五行 <b>木</b></span></div>')
    b += '<div class="mini sans" style="right:40px;bottom:24px">留白 · 我的空间</div>'
    return b

# ======================= ENTRY SCREENS =======================
ENTRY = [
    ('一事一问', 'lake', '静湖', '湖静了，心里的事才照得见。', '写下你想问的一件事', 'center 70%'),
    ('命盘', 'stars', '星野', '你出生那一刻，头顶的那片星空。', '输入生辰，排出命盘', 'center'),
    ('占卜', 'bamboo', '竹林', '竹影之间，抽一支签，或起一卦。', '选一种占法', 'center'),
    ('通灵', 'peak', '云峰', '云上一峰，静下来，听听心里的声音。', '开始一次静心感应', 'center 60%'),
    ('今日仪式', 'incense', '晨香', '一炷香的时间，给今天一个清晨。', '开始今日仪式 · 约 5 分钟', 'center'),
]

def minimap(cur):
    import math
    names = ['一事一问', '命盘', '占卜', '通灵', '今日仪式']
    s = '<svg width="132" height="96" viewBox="0 0 132 96">'
    s += '<circle cx="66" cy="50" r="5" fill="#F2E8D5" opacity=".8"/>'
    for i, n in enumerate(names):
        a = -math.pi/2 + i * 2*math.pi/5
        x, y = 66 + 34*math.cos(a), 50 + 34*math.sin(a)
        on = n == cur
        s += f'<line x1="66" y1="50" x2="{x:.1f}" y2="{y:.1f}" stroke="#D4AF6E" stroke-opacity="{.7 if on else .2}"/>'
        s += f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{6 if on else 3.5}" fill="{"#D4AF6E" if on else "none"}" stroke="#D4AF6E" stroke-opacity=".8"/>'
    return s + '</svg>'

def entry_chrome(cur, place):
    return (nav(cur)
            + '<div class="chip" style="left:40px;top:84px;padding:8px 16px"><span style="color:#D4AF6E">←</span>回到我的空间</div>'
            + f'<div style="position:absolute;right:40px;top:84px;z-index:40;padding:10px 12px 8px;border-radius:14px;background:rgba(10,10,12,.6);box-shadow:inset 0 0 0 1px rgba(242,232,213,.14);text-align:center">'
              f'<div class="sans" style="font-size:12px;letter-spacing:.14em;opacity:.85">境界图 · {place}</div>{minimap(cur)}</div>')

def entry(i, with_ui=True):
    if STYLE == 'c':
        return entry_c(i, with_ui)
    name, key, place, line, cta, pos = ENTRY[i]
    flt = 'filter:brightness(.72)' if key == 'bamboo' else ''
    b = (f'<div class="bg" style="background-image:url({IMG}bg-{key}.jpg);background-position:{pos};{flt}"></div>'
         '<div class="veil" style="background:radial-gradient(90% 80% at 50% 45%,transparent 35%,rgba(10,10,12,.65)),linear-gradient(180deg,rgba(10,10,12,.35),transparent 25%)"></div><div class="grain"></div>')
    if not with_ui:
        return b
    b += entry_chrome(name, place)
    extra = ''
    if name == '占卜':
        extra = ('<div style="display:flex;gap:10px;justify-content:center;margin-top:18px">'
                 + ''.join(f'<span class="btn ghost" style="padding:8px 16px;font-size:14px">{t}</span>' for t in ['抽签', '六爻', '梅花易数']) + '</div>')
    b += (f'<div style="position:absolute;left:0;right:0;top:300px;text-align:center;z-index:30">'
          f'<div class="sans" style="font-size:13px;letter-spacing:.5em;color:#D4AF6E">{place}</div>'
          f'<div style="font-size:54px;letter-spacing:.32em;margin:14px 0 14px;padding-left:.32em;text-shadow:0 0 30px rgba(0,0,0,.8)">{name}</div>'
          f'<div style="font-size:17px;letter-spacing:.14em;opacity:.92;text-shadow:0 2px 12px #000">{line}</div>'
          f'<div style="margin-top:34px"><span class="btn">{cta} →{qi_svg()}</span></div>{extra}</div>')
    b += f'<div style="position:absolute;left:70px;top:700px;z-index:35">{hulu("speak", 76)}</div>'
    b += f'<div class="say" style="left:156px;top:742px">这里是<b>{place}</b>。慢慢来，我在旁边。</div>'
    return b

ENTRY_C_POS = {'lake': 'center 62%', 'stars': 'center 70%', 'bamboo': 'center', 'peak': 'center 60%', 'incense': 'center'}

def inscription(title, sub, line, seal_ch, x, y, size=46, line_size=17, z=30):
    """Vertical 题跋: gold thread, title column, a lighter column of text, small red 印."""
    return (f'<div style="position:absolute;left:{x}px;top:{y}px;z-index:{z};display:flex;flex-direction:column;align-items:center">'
            '<div style="width:1px;height:54px;background:linear-gradient(180deg,transparent,#D4AF6E)"></div>'
            '<div style="display:flex;flex-direction:row-reverse;gap:14px;align-items:flex-start;margin-top:10px">'
            f'<div style="writing-mode:vertical-rl;font-size:{size}px;letter-spacing:.3em;text-shadow:0 0 24px rgba(0,0,0,.8)">{title}</div>'
            f'<div style="writing-mode:vertical-rl;font-size:13px;letter-spacing:.4em;color:#D4AF6E;padding-top:6px">{sub}</div>'
            + (f'<div style="writing-mode:vertical-rl;font-size:{line_size}px;letter-spacing:.2em;line-height:1.6;opacity:.92;padding-top:{size}px;text-shadow:0 2px 10px #000">{line}</div>' if line else '')
            + f'</div><div style="width:30px;height:30px;border-radius:3px;background:#9E2A22;color:#F6E7C4;font-size:17px;display:flex;align-items:center;justify-content:center;box-shadow:inset 0 0 0 1px rgba(246,231,196,.35);margin-top:12px">{seal_ch}</div></div>')

def entry_c(i, with_ui=True, guide=True):
    name, key, place, line, cta, _ = ENTRY[i]
    b = (f'<div class="bg" style="background-image:url({IMG}bg-ink-{key}.jpg);background-position:{ENTRY_C_POS[key]}"></div>'
         '<div class="veil" style="background:linear-gradient(90deg,rgba(10,10,12,.55),transparent 45%),linear-gradient(180deg,rgba(10,10,12,.35),transparent 25%,transparent 75%,rgba(10,10,12,.5))"></div><div class="grain"></div>')
    if not with_ui:
        return b
    b += entry_chrome(name, place)
    b += inscription(name, place, line, FEAT[name]['ch'], 250, 150)
    extra = ''
    if name == '占卜':
        extra = ('<div style="display:flex;gap:10px;margin-top:16px">'
                 + ''.join(f'<span class="btn ghost" style="padding:8px 16px;font-size:14px">{t}</span>' for t in ['抽签', '六爻', '梅花易数']) + '</div>')
    b += f'<div style="position:absolute;left:180px;top:676px;z-index:31"><span class="btn">{cta} →{qi_svg()}</span>{extra}</div>'
    if guide:
        b += f'<div style="position:absolute;left:1210px;top:690px;z-index:35">{hulu("speak", 76)}</div>'
        b += f'<div class="say" style="left:960px;top:700px">这里是<b>{place}</b>。慢慢来，我在旁边。</div>'
    return b

# ======================= 一事一问 FLOW =======================
Q = '下个月想换一份工作，现在动合适吗？'
# throws bottom-up: (coins, value)  字=2 背=3
THROWS = [(('字', '字', '背'), 7), (('字', '背', '字'), 7), (('背', '字', '字'), 7),
          (('背', '背', '字'), 8), (('字', '背', '背'), 8), (('背', '字', '背'), 8)]
YAO_NAME = ['初爻', '二爻', '三爻', '四爻', '五爻', '上爻']

FLOW_CSS = '''
.panel{position:absolute;z-index:30;border-radius:18px;background:rgba(12,12,14,.78);box-shadow:inset 0 0 0 1px rgba(212,175,110,.35),0 30px 80px rgba(0,0,0,.5);backdrop-filter:blur(10px)}
.steps{position:absolute;left:0;right:0;top:84px;display:flex;justify-content:center;gap:8px;z-index:40}
.steps span{font-size:13px;letter-spacing:.1em;padding:5px 14px;border-radius:14px;opacity:.75;box-shadow:inset 0 0 0 1px rgba(242,232,213,.2)}
.steps span.on{opacity:1;color:#0A0A0C;background:#D4AF6E;box-shadow:0 0 16px rgba(212,175,110,.4)}
.steps span.done{opacity:.9;color:#D4AF6E;box-shadow:inset 0 0 0 1px rgba(212,175,110,.5)}
.yang,.yin2{height:16px;margin:9px 0;position:relative}
.yang{background:linear-gradient(180deg,#F0D28C,#D4AF6E 60%,#a8864a);border-radius:2px;box-shadow:0 0 14px rgba(212,175,110,.45)}
.yin2::before,.yin2::after{content:"";position:absolute;top:0;bottom:0;width:43%;background:linear-gradient(180deg,#F0D28C,#D4AF6E 60%,#a8864a);border-radius:2px;box-shadow:0 0 14px rgba(212,175,110,.45)}
.yin2::before{left:0}.yin2::after{right:0}
.ghostl{height:16px;margin:9px 0;border-radius:2px;box-shadow:inset 0 0 0 1px rgba(242,232,213,.18)}
.cast-row{display:flex;align-items:center;gap:14px}
.cast-row .lab{font-size:12.5px;opacity:.85;width:44px;text-align:right;letter-spacing:.06em}
.cast-row .res{font-size:12.5px;opacity:.85;width:120px;letter-spacing:.04em}
.mcard{width:320px;padding:22px;border-radius:16px;background:rgba(12,12,14,.84);box-shadow:inset 0 0 0 1px rgba(242,232,213,.18)}
.mcard .ph{width:72px;height:72px;border-radius:50%;background:radial-gradient(circle at 50% 38%,#3a3632 0 22%,transparent 23%),radial-gradient(ellipse 60% 44% at 50% 100%,#3a3632 0 98%,transparent 100%),#1c1b1a;box-shadow:inset 0 0 0 1px rgba(242,232,213,.2)}
.tag{font-size:12px;letter-spacing:.08em;padding:2px 9px;border-radius:9px;box-shadow:inset 0 0 0 1px rgba(242,232,213,.3);opacity:.9}
'''

FLOW_C = '''
.panel{border-radius:6px;background:linear-gradient(180deg,rgba(14,13,12,.78),rgba(10,10,12,.70));box-shadow:inset 0 0 0 1px rgba(242,232,213,.13),inset 0 1px 0 rgba(212,175,110,.55),0 30px 80px rgba(0,0,0,.45)}
.mcard{border-radius:6px;box-shadow:inset 0 0 0 1px rgba(242,232,213,.14),inset 0 1px 0 rgba(212,175,110,.45)}
'''
if STYLE == 'c':
    FLOW_CSS = FLOW_CSS + FLOW_C

STEPS = ['① 写下问题', '② 摇卦', '③ 卦象与卦意', '④ AI 解卦', '⑤ 找真人解卦']

def steps(k):
    return '<div class="steps sans">' + ''.join(
        f'<span class="{"on" if i==k else ("done" if i<k else "")}">{s}</span>' for i, s in enumerate(STEPS)) + '</div>'

def coin(face, size=86, squash=1.0, rot=0, blur=0):
    hole = size * .22
    c = size / 2
    txt = ''
    if face == '字':
        fs = size * .2
        off = size * .29
        for ch, (dx, dy) in zip('天下太平', [(0, -off), (0, off), (off, 0), (-off, 0)]):
            txt += f'<text x="{c+dx:.1f}" y="{c+dy+fs*.36:.1f}" font-size="{fs:.1f}" text-anchor="middle" fill="#2a1a08" opacity=".85" font-family="Noto Serif CJK SC">{ch}</text>'
    else:
        txt = f'<circle cx="{c}" cy="{c}" r="{size*.33:.1f}" fill="none" stroke="#3a2610" stroke-opacity=".45" stroke-width="1"/>'
    f = f'filter:blur({blur}px);' if blur else ''
    return (f'<svg width="{size}" height="{size}" viewBox="0 0 {size} {size}" style="transform:rotate({rot}deg) scaleY({squash});{f}overflow:visible">'
            f'<defs><radialGradient id="cg{face}{size}" cx="38%" cy="32%" r="75%"><stop offset="0" stop-color="#E8C27E"/><stop offset=".5" stop-color="#B0823F"/><stop offset="1" stop-color="#5d3f1c"/></radialGradient></defs>'
            f'<path fill-rule="evenodd" fill="url(#cg{face}{size})" d="M{c},{1} a{c-1},{c-1} 0 1,0 .01,0 Z M{c-hole/2},{c-hole/2} h{hole} v{hole} h-{hole} Z"/>'
            f'<circle cx="{c}" cy="{c}" r="{c-5}" fill="none" stroke="#3a2610" stroke-opacity=".55" stroke-width="1.4"/>'
            f'<rect x="{c-hole/2-3}" y="{c-hole/2-3}" width="{hole+6}" height="{hole+6}" fill="none" stroke="#3a2610" stroke-opacity=".55" stroke-width="1.2"/>'
            f'{txt}</svg>')

def yao_stack(n, width=200, labels=True, tai=True):
    """n lines cast (bottom-up). Render top→bottom visually with column-reverse."""
    rows = ''
    for i in range(6):
        v = THROWS[i][1]
        if i < n:
            line = f'<div class="{"yang" if v==7 else "yin2"}" style="width:{width}px"></div>'
            res = f'{"二字一背" if v==7 else "二背一字"} · {"少阳" if v==7 else "少阴"}'
        else:
            line = f'<div class="ghostl" style="width:{width}px"></div>'
            res = ''
        rows += (f'<div class="cast-row">' + (f'<span class="lab sans">{YAO_NAME[i]}</span>' if labels else '') + line
                 + (f'<span class="res sans">{res}</span>' if labels else '') + '</div>')
    return f'<div style="display:flex;flex-direction:column-reverse">{rows}</div>'

def flow_bg():
    if STYLE == 'c':
        return (f'<div class="bg" style="background-image:url({IMG}bg-ink-lake.jpg);background-position:center 62%"></div>'
                '<div class="veil" style="background:linear-gradient(90deg,rgba(10,10,12,.5),transparent 30%),linear-gradient(180deg,rgba(10,10,12,.45),transparent 30%,transparent 70%,rgba(10,10,12,.5))"></div><div class="grain"></div>')
    return (f'<div class="bg" style="background-image:url({IMG}bg-lake.jpg);background-position:center 70%"></div>'
            '<div class="veil" style="background:radial-gradient(90% 80% at 50% 45%,transparent 30%,rgba(10,10,12,.7)),linear-gradient(180deg,rgba(10,10,12,.4),transparent 30%)"></div><div class="grain"></div>')

def flow_chrome(k):
    b = flow_bg() + nav('一事一问') + steps(k) + '<div class="chip" style="left:40px;top:80px;padding:7px 14px"><span style="color:#D4AF6E">←</span>回到我的空间</div>'
    if STYLE == 'c':
        b += inscription('一事一问', '静湖', '', '问', 70, 150, size=28)
    return b

def flow1():
    b = flow_chrome(0)
    cats = ''.join(f'<span class="btn ghost" style="padding:7px 15px;font-size:14px;{"box-shadow:inset 0 0 0 1.5px #D4AF6E;color:#D4AF6E" if c=="事业" else ""}">{c}</span>' for c in ['事业', '感情', '出行', '家宅', '学业', '其他'])
    b += (f'<div class="panel" style="left:370px;top:200px;width:700px;padding:36px 44px">'
          '<div class="sans" style="font-size:13px;letter-spacing:.4em;color:#D4AF6E">一事一问 · 静湖</div>'
          '<div style="font-size:32px;letter-spacing:.16em;margin:12px 0 8px">心里想着一件事，写下来</div>'
          '<div style="font-size:15px;opacity:.88;line-height:1.7">一次只问一件事，问得越具体，卦越说得清。</div>'
          f'<div style="margin-top:22px;padding:18px 20px;border-radius:12px;background:rgba(10,10,12,.7);box-shadow:inset 0 0 0 1px rgba(212,175,110,.55);font-size:19px;letter-spacing:.06em;min-height:96px">{Q}<span style="display:inline-block;width:2px;height:22px;background:#D4AF6E;vertical-align:-4px;margin-left:3px"></span></div>'
          f'<div class="sans" style="display:flex;justify-content:space-between;font-size:12.5px;opacity:.78;margin-top:8px"><span>例：这段关系要不要继续？ · 这周出行顺利吗？</span><span>{len(Q)} / 60</span></div>'
          f'<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:18px">{cats}</div>'
          '<div style="display:flex;align-items:center;gap:22px;margin-top:28px"><span class="btn">静心三息，开始摇卦 →' + qi_svg() + '</span>'
          '<span class="sans" style="font-size:13px;opacity:.8">免费 · 你的问题只你自己可见</span></div></div>')
    b += f'<div style="position:absolute;left:150px;top:600px;z-index:35">{hulu("speak", 96)}</div>'
    b += '<div class="say" style="left:40px;top:510px">写好了，先深呼吸三次，<b>心静了再摇</b>。</div>'
    return b

def cast_scene(n, phase=1.0, t=0.0, reduced=False, kf_label=''):
    """n = lines complete; phase of current throw 0..1 (0=shaking,0.5=spinning,1=landed)."""
    import math
    b = flow_chrome(1)
    # coin area left
    coins = ''
    cur = THROWS[min(n, 5)][0] if n < 6 else THROWS[5][0]
    for j in range(3):
        bx = 384 + j * 130
        if reduced or phase >= .85 or n >= 6:
            face = (THROWS[n-1][0][j] if (n >= 1 and (phase >= .85 or reduced) and n <= 6 and not (phase < .85 and n < 6)) else cur[j])
            face = THROWS[n-1][0][j] if n >= 1 else '字'
            coins += f'<div style="position:absolute;left:{bx}px;top:520px;z-index:31">{coin(face, 96)}</div>'
            coins += f'<div style="position:absolute;left:{bx+8}px;top:610px;width:80px;height:12px;border-radius:50%;background:radial-gradient(rgba(0,0,0,.6),transparent 70%);z-index:30"></div>'
        elif phase < .4:  # shaking in cupped space, jitter
            jx = 8*math.sin(t*37+j*2); jy = 10*math.cos(t*29+j*3)
            coins += f'<div style="position:absolute;left:{bx+jx-10:.0f}px;top:{330+jy+j*8:.0f}px;z-index:31">{coin("字" if (int(t*10)+j)%2 else "背", 96, squash=.35+.6*abs(math.sin(t*20+j)), rot=20*math.sin(t*17+j), blur=1.2)}</div>'
        else:  # falling and spinning
            p = (phase - .4) / .45
            y = 330 + p * 190
            coins += f'<div style="position:absolute;left:{bx}px;top:{y:.0f}px;z-index:31">{coin(cur[j], 96, squash=max(.12, abs(math.cos(p*9+j))), rot=p*90*(1 if j%2 else -1), blur=.8)}</div>'
    # qi swirl around coins while shaking
    if not reduced and n < 6 and phase < .85:
        coins += ('<svg style="position:absolute;left:300px;top:270px;z-index:30" width="500" height="360"><defs><filter id="cb"><feGaussianBlur stdDeviation="6"/></filter></defs>'
                  '<ellipse cx="250" cy="170" rx="230" ry="120" fill="none" stroke="#D4AF6E" stroke-opacity=".25" stroke-width="10" filter="url(#cb)"/>'
                  '<path d="M40,190 C120,60 380,60 460,170" fill="none" stroke="#F6DDA0" stroke-opacity=".6" stroke-width="1.4" stroke-dasharray="2 8"/></svg>')
    done = n >= 6
    title = ('六爻已成' if done else f'第 {min(n+1,6)} 掷 / 共 6 掷') if not reduced else f'已掷 {n} / 6'
    hint = ('卦成了。' if done else ('摇一摇手机，或按住下方按钮' if not reduced else '已开启「减少动态」：每次点按直接显示结果，无翻转动画'))
    b += (f'<div style="position:absolute;left:300px;top:190px;width:520px;text-align:center;z-index:32">'
          f'<div style="font-size:30px;letter-spacing:.18em">{title}</div>'
          f'<div style="font-size:15px;opacity:.88;margin-top:8px">{hint}</div></div>')
    if not done:
        b += (f'<div style="position:absolute;left:300px;top:700px;width:520px;text-align:center;z-index:32">'
              f'<span class="btn">{"按住摇卦" if not reduced else "掷一次"} {qi_svg()}</span>'
              '<div class="sans" style="font-size:12.5px;opacity:.8;margin-top:12px">三枚方孔钱 · 字为二，背为三 · 爻由下往上</div></div>')
    else:
        b += ('<div style="position:absolute;left:300px;top:700px;width:520px;text-align:center;z-index:32">'
              '<span class="btn">看卦象 →' + qi_svg() + '</span></div>')
    # lines panel right
    b += (f'<div class="panel" style="left:900px;top:220px;width:460px;padding:28px 26px">'
          f'<div class="sans" style="font-size:12.5px;letter-spacing:.2em;color:#D4AF6E;margin-bottom:10px">卦象 · 由下往上</div>'
          f'{yao_stack(n, 200)}'
          + ('<div style="margin-top:16px;font-size:22px;letter-spacing:.2em;color:#D4AF6E">地天泰 <span style="font-size:16px;opacity:.9">☷ 上 · ☰ 下</span></div>' if done else
             '<div class="sans" style="margin-top:16px;font-size:13px;opacity:.8">每一掷落定，就从底下添一爻。</div>')
          + '</div>')
    b += coins
    b += f'<div style="position:absolute;left:80px;top:690px;z-index:35">{hulu("idle" if n < 6 else "speak", 74)}</div>'
    if kf_label:
        b += f'<div class="sans" style="position:absolute;right:40px;bottom:24px;z-index:60;font-size:12px;opacity:.85;letter-spacing:.1em">{kf_label}</div>'
    return b

def flow3():
    b = flow_chrome(2)
    b += (f'<div style="position:absolute;left:230px;top:220px;width:360px;text-align:center;z-index:32">'
          f'<div style="position:relative;display:inline-block;padding:30px 40px;border-radius:{6 if STYLE == "c" else 18}px;background:rgba(10,10,12,.55);box-shadow:inset 0 0 0 1px rgba(212,175,110,.3),0 0 80px rgba(212,175,110,.12)">'
          f'{yao_stack(6, 220, labels=False)}</div>'
          '<div style="display:flex;justify-content:center;gap:40px;margin-top:16px;font-size:15px;opacity:.9"><span>上卦 ☷ 坤 · 地</span><span>下卦 ☰ 乾 · 天</span></div>'
          '<div class="sans" style="font-size:12.5px;opacity:.8;margin-top:8px">第十一卦 · 六爻皆少，无变爻</div></div>')
    if STYLE == 'c':
        b += ('<div style="position:absolute;left:612px;top:214px;z-index:32;display:flex;flex-direction:column;align-items:center">'
              '<div style="writing-mode:vertical-rl;font-size:21px;letter-spacing:.32em;color:#F2E8D5;text-shadow:0 2px 10px #000">泰：小往大来，吉，亨。</div>'
              '<div style="width:24px;height:24px;border-radius:3px;background:#9E2A22;color:#F6E7C4;font-size:14px;display:flex;align-items:center;justify-content:center;margin-top:10px">泰</div></div>')
    b += ('<div class="panel" style="left:680px;top:200px;width:620px;padding:34px 40px">'
          '<div class="sans" style="font-size:13px;letter-spacing:.4em;color:#D4AF6E">你得到的卦</div>'
          '<div style="font-size:52px;letter-spacing:.3em;margin:10px 0 4px">地天泰</div>'
          '<div style="font-size:15px;opacity:.85;letter-spacing:.1em">坤上乾下 · 泰卦</div>'
          '<div style="margin-top:22px;padding:16px 20px;border-left:2px solid #D4AF6E;background:rgba(212,175,110,.07)">'
          '<div class="sans" style="font-size:12px;letter-spacing:.2em;color:#D4AF6E;margin-bottom:6px">卦辞 · 《周易》</div>'
          '<div style="font-size:24px;letter-spacing:.16em">泰：小往大来，吉，亨。</div>'
          '<div class="sans" style="font-size:12px;letter-spacing:.2em;color:#D4AF6E;margin:14px 0 6px">象曰</div>'
          '<div style="font-size:17px;letter-spacing:.1em;opacity:.95">天地交，泰。</div></div>'
          '<div class="sans" style="font-size:12px;letter-spacing:.2em;color:#D4AF6E;margin:20px 0 6px">卦意 · 白话</div>'
          '<div style="font-size:15.5px;line-height:1.85;opacity:.94">地在上、天在下，天气下降、地气上升，上下相交而通。付出的小，回来的大，'
          '事情顺而通达。泰是「通」的时候，适合推进，也提醒人顺势而为、不要过满。</div>'
          '<div style="margin-top:24px"><span class="btn">看看对你这件事怎么说 →' + qi_svg() + '</span></div></div>')
    b += f'<div style="position:absolute;left:90px;top:640px;z-index:35">{hulu("speak", 86)}</div>'
    b += '<div class="say" style="left:180px;top:690px">是<b>泰卦</b>，天地相交的一卦。</div>'
    return b

def flow4():
    b = flow_chrome(3)
    b += ('<div class="panel" style="left:250px;top:150px;width:940px;padding:30px 40px">'
          '<div style="display:flex;gap:24px;align-items:center;padding-bottom:18px;border-bottom:1px solid rgba(242,232,213,.12)">'
          f'<div style="transform:scale(.36);transform-origin:left top;width:80px;height:100px">{yao_stack(6, 220, labels=False)}</div>'
          '<div style="flex:1"><div class="sans" style="font-size:12.5px;letter-spacing:.18em;color:#D4AF6E">你的问题</div>'
          f'<div style="font-size:19px;margin-top:4px">{Q}</div>'
          '<div class="sans" style="font-size:13px;opacity:.82;margin-top:4px">地天泰 · 泰：小往大来，吉，亨。</div></div>'
          '<span class="tag sans">AI 解卦</span></div>'
          '<div style="display:grid;grid-template-columns:1fr 1fr;gap:22px 40px;margin-top:20px">'
          '<div><div style="font-size:16px;color:#D4AF6E;letter-spacing:.14em;margin-bottom:6px">总的来说</div>'
          '<div style="font-size:15px;line-height:1.8;opacity:.94">泰是通达之卦，「小往大来」，说的是付出不大、回报可期。对「换工作」这件事，整体气象是顺的、可以动的。</div></div>'
          '<div><div style="font-size:16px;color:#D4AF6E;letter-spacing:.14em;margin-bottom:6px">对这件事</div>'
          '<div style="font-size:15px;line-height:1.8;opacity:.94">下卦乾为内、为你自身，有主动之力；上卦坤为外、为环境，柔顺接纳。内外相应，新机会愿意接住你。</div></div>'
          '<div><div style="font-size:16px;color:#D4AF6E;letter-spacing:.14em;margin-bottom:6px">调整与建议</div>'
          '<div style="font-size:15px;line-height:1.8;opacity:.94">· 先把新岗位的细节谈清楚，再递辞呈<br>· 与现在的同事好好交接，留一份好关系<br>· 泰极易满：别同时铺开太多事</div></div>'
          '<div><div style="font-size:16px;color:#D4AF6E;letter-spacing:.14em;margin-bottom:6px">可以留意</div>'
          '<div style="font-size:15px;line-height:1.8;opacity:.94">顺的时候容易松懈。约定好的时间和条件写下来，一步一步来。</div></div></div>'
          '<div class="sans" style="font-size:12.5px;opacity:.78;margin-top:20px">解读仅供参考，最后的决定在你。</div>'
          '<div style="display:flex;gap:16px;align-items:center;margin-top:20px">'
          '<span class="btn ghost">找真人师傅，再听听 →</span><span class="btn ghost" style="opacity:.9">保存这次解卦</span>'
          '<span class="link" style="margin-left:auto">再问一件事</span></div></div>')
    b += f'<div style="position:absolute;left:70px;top:660px;z-index:35">{hulu("idle", 80)}</div>'
    return b

def flow5():
    b = flow_chrome(4)
    b += ('<div style="position:absolute;left:0;right:0;top:150px;text-align:center;z-index:32">'
          '<div style="font-size:30px;letter-spacing:.16em">想听听真人怎么说？</div>'
          '<div style="font-size:15px;opacity:.88;margin-top:10px">三位师傅可以就这一卦，和你一对一聊聊。不需要也完全没关系，AI 解卦已经保存好了。</div></div>')
    specs = [('六爻 · 事业', '说话慢，愿意先听你讲完'), ('周易 · 抉择', '擅长把卦落到具体的一步'), ('六爻 · 人际', '温和，常给可做的小建议')]
    cards = ''
    for i, (sp, st) in enumerate(specs):
        nm = ['师傅示例一', '师傅示例二', '师傅示例三'][i]
        cards += ('<div class="mcard">'
                  '<div style="display:flex;gap:16px;align-items:center"><div class="ph"></div>'
                  f'<div><div style="font-size:19px;letter-spacing:.1em">{nm}</div>'
                  '<div style="display:flex;gap:6px;margin-top:6px"><span class="tag sans" style="color:#D4AF6E;box-shadow:inset 0 0 0 1px rgba(212,175,110,.6)">示例</span>'
                  f'<span class="tag sans">{sp}</span></div></div></div>'
                  f'<div style="font-size:14.5px;line-height:1.75;opacity:.92;margin-top:16px">{st}。<br>从业年数、介绍与评价：待真实资料。</div>'
                  '<div class="sans" style="display:flex;justify-content:space-between;font-size:13px;opacity:.88;margin-top:14px;padding-top:12px;border-top:1px solid rgba(242,232,213,.12)">'
                  f'<span>文字 / 语音 · 一次</span><span style="color:#D4AF6E">30 分钟 · £{[28, 38, 55][i]} <span class="tag" style="font-size:12px;margin-left:4px">示例</span></span></div>'
                  '<div style="display:flex;gap:10px;margin-top:16px"><span class="btn ghost" style="padding:9px 16px;font-size:14px">看看介绍</span>'
                  '<span class="btn" style="padding:9px 16px;font-size:14px">预约聊聊</span></div></div>')
    b += f'<div style="position:absolute;left:0;right:0;top:270px;display:flex;justify-content:center;gap:24px;z-index:32">{cards}</div>'
    b += ('<div style="position:absolute;left:0;right:0;top:640px;text-align:center;z-index:32">'
          '<span class="link">先不用，回到我的解卦</span>'
          '<div class="sans" style="font-size:12.5px;opacity:.78;margin-top:12px">付费咨询为自愿选择 · 每次 30 分钟固定价，约 £25–60，预约前清楚显示 · 价格与资料均为示例，非真实师傅</div></div>')
    b += f'<div style="position:absolute;left:80px;top:650px;z-index:35">{hulu("point", 80)}</div>'
    b += '<div class="say" style="left:270px;top:690px">想要时再选，<b>我都在</b>。</div>'
    return b
