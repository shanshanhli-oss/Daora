# -*- coding: utf-8 -*-
"""一事一问 step 3 · 变爻 / 之卦 (direction C ink). Frames → ../yishi-yiwen-flow/bianyao/.
Example: 地天泰 ䷊, 九三 moving (老阳 9) → 之卦 地泽临 ䷒.
Texts checked 21 Nov 2026 against 维基文库《周易》泰 / 临 (ctext.org blocks automated reads):
  泰：小往大来，吉亨。   九三：无平不陂，无往不复，艰贞无咎。勿恤其孚，于食有福。
  临：元亨，利贞。至于八月有凶。
Rules + quotes checked by 问道罗浮 (from-bots/wendao-luofu/bianyao-check-2026-11-21.md). 1 moving line = 本卦 that 爻辞 only;
the 之卦卦辞 is shown for reference and labelled 仅作参考，非朱熹原法.
Derivation: 泰 bottom-up 阳阳阳 阴阴阴; 九三 changes → 阳阳阴 = ☱ 兑 below, ☷ 坤 above = 临."""
import os, subprocess, shutil, math
from concurrent.futures import ThreadPoolExecutor
import build as B
from build import hulu, flow_chrome, IMG
import build_c as BC

HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(os.path.dirname(HERE), 'yishi-yiwen-flow', 'bianyao')

# bottom-up values: 6 老阴(动) 7 少阳 8 少阴 9 老阳(动)
BEN = [7, 7, 9, 8, 8, 8]
COINS = {6: '三字 · 老阴', 7: '二字一背 · 少阳', 8: '二背一字 · 少阴', 9: '三背 · 老阳'}
YAO = ['初', '二', '三', '四', '五', '上']
TAI_CI = '泰：小往大来，吉，亨。'
TAI_93 = '九三：无平不陂，无往不复。艰贞无咎。勿恤其孚，于食有福。'
LIN_CI = '临：元亨，利贞。至于八月有凶。'
TAI_93_BH = '没有一直平坦而不起坡的路，也没有只去不回的事。难的时候守住本分，就没有过失；不必担心诚意没人看见，日常的饮食起居里自有福分。'
LIN_BH = ('临是「走近、来到」：好的东西正在靠近，大体亨通，守正就好。「至于八月有凶」是古人提醒：'
          '再好的时候，也会随时间转变，顺时多留一点余地。这说的是时间里的变化，不是吓人的预言。')

CSS = B.FLOW_CSS + '''
.hx{display:flex;flex-direction:column-reverse;align-items:center}
.hrow{position:relative;display:flex;align-items:center;height:34px}
.hbar{position:relative;height:16px}
.hbar i{position:absolute;top:0;bottom:0;border-radius:2px;background:linear-gradient(180deg,#F0D28C,#D4AF6E 60%,#a8864a);box-shadow:0 0 14px rgba(212,175,110,.45)}
.hrow.mv .hbar i{background:linear-gradient(180deg,#FFF0C8,#E9C985 55%,#b8954f);box-shadow:0 0 20px rgba(246,221,160,.75),0 0 44px rgba(212,175,110,.35)}
.hrow.mv::before{content:"";position:absolute;left:-14px;right:-14px;top:3px;bottom:3px;border-radius:4px;background:rgba(212,175,110,.09);box-shadow:inset 0 0 0 1px rgba(212,175,110,.35)}
.mk{position:absolute;font-size:15px;line-height:1;color:#F6DDA0;text-shadow:0 0 8px rgba(212,175,110,.9);font-family:"Noto Sans CJK SC",sans-serif}
.ylab{position:absolute;font-size:12.5px;opacity:.85;letter-spacing:.06em;white-space:nowrap}
.legend{display:flex;gap:18px;flex-wrap:wrap;font-size:12.5px;opacity:.9;letter-spacing:.04em}
.legend b{color:#F6DDA0;font-weight:500}
.yc{padding:14px 18px;border-left:2px solid #D4AF6E;background:rgba(212,175,110,.07)}
.yc .k{font-size:12px;letter-spacing:.2em;color:#D4AF6E;margin-bottom:6px}
.vt{writing-mode:vertical-rl;letter-spacing:.32em;color:#F2E8D5;text-shadow:0 2px 10px #000}
.sealr{width:24px;height:24px;border-radius:3px;background:#9E2A22;color:#F6E7C4;font-size:14px;display:flex;align-items:center;justify-content:center}
.note{position:absolute;z-index:32;font-size:12.5px;opacity:.82}
'''

def bar(yang, w, gap=None):
    """gap = fraction of width open in the middle (0 → 阳, .14 → 阴)."""
    g = (0 if yang else .14) if gap is None else gap
    if g <= .001:
        return f'<div class="hbar" style="width:{w}px"><i style="left:0;right:0"></i></div>'
    half = (1 - g) / 2 * 100
    return f'<div class="hbar" style="width:{w}px"><i style="left:0;width:{half:.2f}%"></i><i style="right:0;width:{half:.2f}%"></i></div>'

def hexa(vals, w=220, moving=True, marks=True, labels=False, morph=None, after=False, glow=1.0):
    """vals bottom-up. morph = (index, p): line index changing, p 0..1. after=True draws the changed (之卦) lines without marks."""
    rows = ''
    for i, v in enumerate(vals):
        mv = moving and v in (6, 9)
        yang = v in (7, 9)
        if after and v in (6, 9): yang = not yang
        gap = None
        if morph and morph[0] == i:
            p = morph[1]; e = p * p * (3 - 2 * p)
            gap = (.14 * e) if v == 9 else (.14 * (1 - e))
        cls = 'hrow mv' if mv or (morph and morph[0] == i) else 'hrow'   # the changed line keeps a static gold glow in the 之卦 too
        mk = ''
        if marks and mv and not after:
            mk = f'<span class="mk" style="left:{w + 14}px;top:9px">{"○" if v == 9 else "×"}</span>'
        lab = ''
        if labels:
            nm = ('九' if (v in (7, 9)) else '六')
            name = (f'初{nm}' if i == 0 else (f'上{nm}' if i == 5 else f'{nm}{YAO[i]}'))
            lab = f'<span class="ylab sans" style="right:{w + 16}px;top:9px">{name}</span>'
            lab += f'<span class="ylab sans" style="left:{w + 36}px;top:9px;opacity:.78">{COINS[v]}{" · 动" if v in (6, 9) else ""}</span>'
        rows += f'<div class="{cls}">{bar(yang, w, gap)}{mk}{lab}</div>'
    return f'<div class="hx">{rows}</div>'

def legend(extra=''):
    return ('<div class="legend sans"><span><b>○</b> 老阳（九）· 动，阳变阴</span><span><b>×</b> 老阴（六）· 动，阴变阳</span>'
            f'<span>无记号 · 少阳少阴，不变</span>{extra}</div>')

def card_box(inner, pad='30px 40px'):
    return (f'<div style="position:relative;display:inline-block;padding:{pad};border-radius:6px;background:rgba(10,10,12,.55);'
            f'box-shadow:inset 0 0 0 1px rgba(212,175,110,.3),0 0 80px rgba(212,175,110,.12)">{inner}</div>')

# ---------- (a) step 3 with the moving line highlighted ----------
def step3_moving():
    b = flow_chrome(2)
    b += ('<div style="position:absolute;left:190px;top:206px;width:440px;text-align:center;z-index:32">'
          + card_box(hexa(BEN, 220)) +
          '<div style="display:flex;justify-content:center;gap:40px;margin-top:16px;font-size:15px;opacity:.9"><span>上卦 ☷ 坤 · 地</span><span>下卦 ☰ 乾 · 天</span></div>'
          '<div class="sans" style="font-size:13px;color:#F6DDA0;margin-top:8px">第三爻是老阳（九三），这一爻会变</div>'
          f'<div style="margin-top:14px;display:flex;justify-content:center">{legend()}</div></div>')
    b += ('<div style="position:absolute;left:640px;top:206px;z-index:32;display:flex;flex-direction:column;align-items:center">'
          f'<div class="vt" style="font-size:21px">{TAI_CI}</div><div class="sealr" style="margin-top:10px">泰</div></div>')
    b += ('<div class="panel" style="left:700px;top:196px;width:600px;padding:30px 38px">'
          '<div class="sans" style="font-size:13px;letter-spacing:.4em;color:#D4AF6E">你得到的卦 · 有一爻在动</div>'
          '<div style="font-size:46px;letter-spacing:.3em;margin:8px 0 2px">地天泰 <span style="font-size:30px;letter-spacing:0;opacity:.9">䷊</span></div>'
          '<div style="font-size:15px;opacity:.85;letter-spacing:.1em">坤上乾下 · 九三动</div>'
          '<div class="yc" style="margin-top:18px"><div class="k sans">卦辞 · 《周易》</div>'
          f'<div style="font-size:21px;letter-spacing:.14em">{TAI_CI}</div></div>'
          '<div class="yc" style="margin-top:10px;background:rgba(212,175,110,.12);box-shadow:inset 0 0 0 1px rgba(212,175,110,.3)"><div class="k sans">动爻 · 九三爻辞 <span style="color:#F6DDA0">○</span></div>'
          f'<div style="font-size:18px;letter-spacing:.1em;line-height:1.7">{TAI_93}</div></div>'
          '<div class="sans" style="font-size:12px;letter-spacing:.2em;color:#D4AF6E;margin:16px 0 6px">白话</div>'
          f'<div style="font-size:15px;line-height:1.85;opacity:.94">{TAI_93_BH}</div>'
          '<div style="display:flex;align-items:center;gap:20px;margin-top:20px"><span class="btn">看看它变成哪一卦 →</span>'
          '<span class="sans" style="font-size:13px;opacity:.8">一爻动，先读这一爻</span></div></div>')
    b += f'<div style="position:absolute;left:70px;top:650px;z-index:35">{hulu("speak", 86)}</div>'
    b += '<div class="say" style="left:166px;top:704px">这一爻在动，<b>事情正在变化</b>。</div>'
    return b

# ---------- (b) 本卦 → 之卦 transition ----------
def transition(p, reduced=False, label=''):
    """p 0..1: 0 本卦 lit · .2-.75 line opens · .75-1 之卦 named."""
    b = flow_chrome(2)
    q = 0 if p < .2 else (1 if p > .75 else (p - .2) / .55)
    named = p >= .8 or reduced
    if reduced:
        q = 1
    # stage
    b += ('<div style="position:absolute;left:0;right:0;top:190px;text-align:center;z-index:32">'
          f'<div style="font-size:28px;letter-spacing:.2em">{"变爻一动，卦就变了" if not named else "本卦 泰 → 之卦 临"}</div>'
          f'<div style="font-size:15px;opacity:.88;margin-top:8px">{"九三是老阳，阳极而变为阴" if not named else "下卦 ☰ 乾 的第三爻变阴，成 ☱ 兑；上卦 ☷ 坤 不动"}</div></div>')
    # ghost 本卦 on the left when named
    glowA = .12 + .25 * math.sin(q * math.pi) if not reduced else .14
    hx = hexa(BEN, 240, morph=(2, q), marks=(q < .5) and not reduced, after=False) if q < 1 else hexa(BEN, 240, after=True, marks=False)
    b += ('<div style="position:absolute;left:520px;top:300px;width:400px;text-align:center;z-index:32">'
          f'<div style="position:relative;display:inline-block;padding:30px 44px;border-radius:6px;background:rgba(10,10,12,.55);box-shadow:inset 0 0 0 1px rgba(212,175,110,.32),0 0 90px rgba(212,175,110,{glowA:.2f})">'
          f'{hx}</div>'
          f'<div style="margin-top:16px;font-size:30px;letter-spacing:.3em;color:#D4AF6E;opacity:{1 if named else .0}">地泽临 <span style="letter-spacing:0">䷒</span></div>'
          f'<div style="font-size:15px;opacity:{.9 if named else 0};margin-top:4px">坤上兑下 · 第十九卦</div></div>')
    # side legend
    b += ('<div style="position:absolute;left:1000px;top:330px;width:330px;z-index:32;font-size:14.5px;line-height:1.85;opacity:.92">'
          f'<div style="opacity:{1 if not named else .55}">① 本卦：地天泰 ䷊，九三动 ○</div>'
          f'<div style="opacity:{1 if (0 < q < 1) else .55}">② 老阳变阴：实线从中间分开</div>'
          f'<div style="opacity:{1 if named else .4}">③ 之卦：地泽临 ䷒</div>'
          '<div class="sans" style="font-size:12.5px;opacity:.82;margin-top:14px">本卦是现在，之卦是事情变化的去向。</div></div>')
    b += f'<div style="position:absolute;left:80px;top:690px;z-index:35">{hulu("idle" if not named else "speak", 74)}</div>'
    if named:
        b += '<div style="position:absolute;left:0;right:0;top:740px;text-align:center;z-index:32"><span class="btn">并排看看两卦 →</span></div>'
    if reduced:
        b += '<div class="note sans" style="left:0;right:0;top:800px;text-align:center">已开启「减少动态」：直接显示之卦，变化的一爻只留静态金光，无开合动画</div>'
    if label:
        b += f'<div class="sans" style="position:absolute;right:40px;bottom:24px;z-index:60;font-size:12px;opacity:.85;letter-spacing:.1em">{label}</div>'
    return b

# ---------- (c) side-by-side 本卦 → 之卦 ----------
def side_by_side():
    b = flow_chrome(2)
    col = lambda title, sym, sub, vals, after, ci, x: (
        f'<div style="position:absolute;left:{x}px;top:196px;width:300px;text-align:center;z-index:32">'
        f'<div class="sans" style="font-size:12.5px;letter-spacing:.3em;color:#D4AF6E">{title}</div>'
        f'<div style="font-size:34px;letter-spacing:.24em;margin:6px 0 2px">{sym}</div><div style="font-size:14px;opacity:.85;margin-bottom:14px">{sub}</div>'
        + card_box(hexa(vals, 170, after=after, marks=not after), '24px 40px') +
        f'<div style="font-size:16px;letter-spacing:.1em;margin-top:14px">{ci}</div></div>')
    b += col('本卦 · 现在', '地天泰 ䷊', '坤上乾下', BEN, False, TAI_CI, 150)
    b += ('<div style="position:absolute;left:462px;top:360px;z-index:32;text-align:center;width:90px">'
          '<div style="font-size:34px;color:#D4AF6E">→</div><div class="sans" style="font-size:12.5px;opacity:.85">九三变</div></div>')
    b += col('之卦 · 变化的去向', '地泽临 ䷒', '坤上兑下', BEN, True, LIN_CI, 560)
    b += ('<div class="panel" style="left:920px;top:196px;width:420px;padding:26px 30px">'
          '<div class="yc" style="background:rgba(212,175,110,.12)"><div class="k sans">动爻 · 泰 九三 <span style="color:#F6DDA0">○</span></div>'
          f'<div style="font-size:17px;letter-spacing:.08em;line-height:1.7">{TAI_93}</div></div>'
          f'<div style="font-size:14.5px;line-height:1.8;opacity:.94;margin-top:10px">{TAI_93_BH}</div>'
          '<div class="yc" style="margin-top:16px"><div class="k sans">之卦卦辞 · 临 · 仅作参考</div>'
          f'<div style="font-size:17px;letter-spacing:.1em">{LIN_CI}</div></div>'
          f'<div style="font-size:14.5px;line-height:1.8;opacity:.94;margin-top:10px">{LIN_BH}</div>'
          '<div style="margin-top:18px"><span class="btn">看看对你这件事怎么说 →</span></div></div>')
    b += f'<div style="position:absolute;left:150px;top:640px;width:700px;z-index:32">{legend()}'
    b += '<div class="sans" style="font-size:12.5px;opacity:.82;margin-top:10px">1 爻动：读本卦这一爻的爻辞。（之卦卦辞仅作参考，非朱熹原法）</div></div>'
    b += f'<div style="position:absolute;left:60px;top:700px;z-index:35">{hulu("point", 70)}</div>'
    return b

# ---------- (d) mobile 390 ----------
def mobile():
    inner = (f'<div class="bg" style="background-image:url({IMG}bg-ink-lake.jpg);background-size:auto 100%;background-position:40% 50%"></div>'
             '<div class="veil" style="background:linear-gradient(180deg,rgba(10,10,12,.55),rgba(10,10,12,.35) 40%,rgba(10,10,12,.75))"></div><div class="grain"></div>')
    inner += ('<div class="sans" style="position:absolute;left:16px;right:16px;top:64px;z-index:32;display:flex;justify-content:space-between;font-size:12.5px;opacity:.85">'
              '<span><span style="color:#D4AF6E">←</span> 摇卦</span><span>③ 卦象与卦意 · 3 / 5</span></div>')
    inner += ('<div style="position:absolute;left:16px;right:16px;top:96px;z-index:32;display:flex;align-items:center;justify-content:space-between">'
              f'<div style="text-align:center;width:150px"><div style="zoom:.76">{card_box(hexa(BEN, 92), "12px 26px")}</div><div style="font-size:16px;letter-spacing:.14em;margin-top:8px">地天泰 ䷊</div><div class="sans" style="font-size:12px;opacity:.82">本卦 · 九三动 ○</div></div>'
              '<div style="font-size:22px;color:#D4AF6E;margin-top:-60px">→</div>'
              f'<div style="text-align:center;width:150px"><div style="zoom:.76">{card_box(hexa(BEN, 92, after=True, marks=False), "12px 26px")}</div><div style="font-size:16px;letter-spacing:.14em;margin-top:8px;color:#D4AF6E">地泽临 ䷒</div><div class="sans" style="font-size:12px;opacity:.82">之卦 · 变化的去向</div></div></div>')
    inner += ('<div class="panel" style="left:12px;right:12px;top:330px;padding:14px 18px;z-index:40">'
              '<div class="yc" style="padding:10px 12px;background:rgba(212,175,110,.12)"><div class="k sans">动爻 · 九三 <span style="color:#F6DDA0">○</span></div>'
              f'<div style="font-size:15px;letter-spacing:.04em;line-height:1.65">{TAI_93}</div></div>'
              f'<div style="font-size:14px;line-height:1.7;opacity:.94;margin-top:8px">{TAI_93_BH}</div>'
              f'<div class="yc" style="padding:10px 12px;margin-top:10px"><div class="k sans">之卦 · 临 · 仅作参考</div><div style="font-size:15px;letter-spacing:.06em">{LIN_CI}</div></div>'
              '<div style="font-size:14px;line-height:1.7;opacity:.94;margin-top:8px">时间里会有变化，顺时留余地，不是预言。</div>'
              '<div class="sans" style="font-size:12px;opacity:.85;margin-top:8px;line-height:1.6">1 爻动：读本卦这一爻的爻辞。（之卦卦辞仅作参考，非朱熹原法）</div>'
              '<div class="sans" style="font-size:12px;opacity:.85;margin-top:4px"><b style="color:#F6DDA0;font-weight:500">○</b> 老阳动 · <b style="color:#F6DDA0;font-weight:500">×</b> 老阴动 · 无记号不变</div>'
              '<span class="btn" style="width:100%;justify-content:center;margin-top:12px;font-size:14px;box-sizing:border-box">看看对你这件事怎么说 →</span></div>')
    inner += f'<div style="position:absolute;left:178px;top:226px;z-index:41">{hulu("idle", 34)}</div>'
    s = BC.m_wrap(inner)
    s = s.replace('<span class="cur">我的空间</span>', '<span class="cur">一事一问</span>')
    s = s.replace('<div class="on"><span>空</span>', '<div class=""><span>空</span>').replace('<div class=""><span>问</span>', '<div class="on"><span>问</span>')
    return s

# ---------- (e) states: no moving line · several moving lines ----------
RULES = [('0 爻动', '读本卦卦辞（本页即泰：小往大来，吉，亨）。没有之卦。'),
         ('1 爻动', '读本卦这一爻的爻辞。（之卦卦辞仅作参考，非朱熹原法）'),
         ('2 爻动', '读本卦两条变爻爻辞，以上面一爻为主。'),
         ('3 爻动', '读本卦与之卦两卦卦辞：本卦为主（贞），之卦为辅（悔）。'),
         ('4 爻动', '读之卦中两条不变的爻辞，以下面一爻为主。'),
         ('5 爻动', '读之卦中唯一不变的那一爻爻辞。'),
         ('6 爻动', '乾读「用九」：见群龙无首，吉。坤读「用六」：利永贞。其余卦读之卦卦辞。')]

def states():
    b = flow_chrome(2)
    b += ('<div class="panel" style="left:150px;top:190px;width:470px;padding:26px 30px">'
          '<div class="sans" style="font-size:12.5px;letter-spacing:.3em;color:#D4AF6E">状态 · 六爻皆少，无变爻</div>'
          '<div style="display:flex;gap:26px;align-items:center;margin-top:14px">'
          + card_box(hexa([7, 7, 7, 8, 8, 8], 120), '16px 26px') +
          '<div><div style="font-size:26px;letter-spacing:.2em">地天泰 ䷊</div><div style="font-size:14.5px;line-height:1.8;opacity:.92;margin-top:6px">'
          '没有 ○ 或 ×，卦就静着。<br>只读本卦卦辞，不显示之卦，也不显示「看它变成哪一卦」按钮。</div></div></div>'
          '<div class="yc" style="margin-top:16px"><div class="k sans">界面</div><div style="font-size:14.5px;line-height:1.8">卦下写「六爻皆少，无变爻」；箭头与之卦位置留白，不放空框。</div></div>'
          '<div class="sans" style="font-size:12.5px;opacity:.82;margin-top:14px">即现有 step-3-hexagram-1440.png 的状态。</div></div>')
    rows = ''.join(f'<div style="display:flex;gap:16px;padding:9px 0;border-top:1px solid rgba(242,232,213,.1)"><span style="width:62px;color:#D4AF6E;font-size:15px">{a}</span>'
                   f'<span style="font-size:14.5px;line-height:1.65;opacity:.94">{t}</span></div>' for a, t in RULES)
    b += ('<div class="panel" style="left:660px;top:190px;width:640px;padding:26px 30px">'
          '<div class="sans" style="font-size:12.5px;letter-spacing:.3em;color:#D4AF6E">多爻动 · 传统读法（朱熹《易学启蒙》一系）</div>'
          f'<div style="margin-top:12px">{rows}</div>'
          '<div style="font-size:14px;line-height:1.75;opacity:.9;margin-top:12px">之卦一律由每条动爻一起变出：○ 阳变阴，× 阴变阳；不动的爻原样保留。</div>'
          '<div class="sans" style="font-size:12.5px;opacity:.85;margin-top:12px;padding:10px 12px;border-radius:4px;box-shadow:inset 0 0 0 1px rgba(212,175,110,.35)">'
          '规则已由「问道罗浮」按朱熹《易学启蒙·考变占》核对（11 月 21 日）。各家读法不尽相同，朱熹法流传最广，作默认。上线前，64 卦卦辞 / 爻辞须对照同一版本（如中华书局《周易正义》或朱熹《周易本义》）并在页面注明出处。</div></div>')
    b += f'<div style="position:absolute;left:150px;top:720px;z-index:32">{legend()}</div>'
    b += f'<div style="position:absolute;left:40px;top:660px;z-index:35">{hulu("idle", 64)}</div>'
    return b

def job(name, out, w, h, body):
    B.page('by-' + name, w, h, body, CSS + (BC.ALL_CSS if w < 500 else ''))
    html = os.path.join(HERE, 'html', 'by-' + name + '.html')
    subprocess.run(['google-chrome', '--headless', '--no-sandbox', '--disable-gpu', '--hide-scrollbars', '--force-device-scale-factor=1',
                    f'--window-size={w},{h}', f'--screenshot={out}', '--allow-file-access-from-files', '--virtual-time-budget=1500', f'file://{html}'],
                   check=True, capture_output=True)
    print('ok', os.path.relpath(out, os.path.dirname(HERE)))

def main(video=True):
    os.makedirs(OUT, exist_ok=True)
    J = [('a', 'a-step3-moving-line-1440.png', 1440, 900, step3_moving()),
         ('k1', 'b-keyframe-1-ben-1440.png', 1440, 900, transition(0, label='关键帧 1 · 本卦，动爻发光')),
         ('k2', 'b-keyframe-2-change-1440.png', 1440, 900, transition(.47, label='关键帧 2 · 九三从中分开')),
         ('k3', 'b-keyframe-3-zhi-1440.png', 1440, 900, transition(1, label='关键帧 3 · 之卦 临')),
         ('rm', 'b-reduced-motion-1440.png', 1440, 900, transition(1, reduced=True)),
         ('c', 'c-side-by-side-1440.png', 1440, 900, side_by_side()),
         ('d', 'd-mobile-390.png', 390, 844, mobile()),
         ('e', 'e-states-rules-1440.png', 1440, 900, states())]
    with ThreadPoolExecutor(4) as ex:
        list(ex.map(lambda j: job(j[0], os.path.join(OUT, j[1]), j[2], j[3], j[4]), J))
    if video:
        fr = os.path.join(HERE, 'frames-bianyao'); shutil.rmtree(fr, ignore_errors=True); os.makedirs(fr)
        fps = 12; N = 48   # 4 s
        def one(i):
            p = min(1, i / (N - 9))
            job(f'v{i:03d}', os.path.join(fr, f'{i:03d}.png'), 1440, 900, transition(p))
        with ThreadPoolExecutor(6) as ex: list(ex.map(one, range(N)))
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-framerate', str(fps), '-i', os.path.join(fr, '%03d.png'), '-vf', 'scale=960:-2:flags=lanczos',
                        '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '20', os.path.join(OUT, 'b-transition.mp4')], check=True)
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-framerate', str(fps), '-i', os.path.join(fr, '%03d.png'),
                        '-vf', 'scale=640:-2:flags=lanczos,split[a][b];[a]palettegen=max_colors=96[p];[b][p]paletteuse', os.path.join(OUT, 'b-transition.gif')], check=True)
        shutil.rmtree(fr)
        for f in os.listdir(os.path.join(HERE, 'html')):
            if f.startswith('by-v'): os.remove(os.path.join(HERE, 'html', f))
        print('ok b-transition.mp4 / .gif')

if __name__ == '__main__':
    import sys
    main(video='novideo' not in sys.argv)
