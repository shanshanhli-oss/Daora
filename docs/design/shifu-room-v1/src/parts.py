# -*- coding: utf-8 -*-
"""Room parts: person tiles, shared 命盘 with annotations, chat. DESIGN MOCK ONLY."""
import math
from common import *  # noqa

P = CHART['pillars']

def silhouette(w, h, tone='#2a2620', rim='#D4AF6E', seed=0):
    cx = w / 2 + (seed - .5) * w * .08; hy = h * .40; r = min(w, h) * .16
    return (f'<svg width="{w}" height="{h}" viewBox="0 0 {w} {h}" style="position:absolute;inset:0">'
            f'<defs><radialGradient id="lamp{seed}" cx="{.72 - seed*.4}" cy=".25" r=".8"><stop offset="0" stop-color="#5a4426" stop-opacity=".75"/><stop offset="1" stop-color="#0d0c10" stop-opacity="0"/></radialGradient></defs>'
            f'<rect width="{w}" height="{h}" fill="url(#lamp{seed})"/>'
            f'<path d="M{cx - r*2.6:.0f} {h} C{cx - r*2.4:.0f} {hy + r*1.6:.0f} {cx - r*1.3:.0f} {hy + r*1.15:.0f} {cx:.0f} {hy + r*1.15:.0f} C{cx + r*1.3:.0f} {hy + r*1.15:.0f} {cx + r*2.4:.0f} {hy + r*1.6:.0f} {cx + r*2.6:.0f} {h} Z" fill="{tone}"/>'
            f'<ellipse cx="{cx:.0f}" cy="{hy:.0f}" rx="{r*.82:.0f}" ry="{r:.0f}" fill="{tone}"/>'
            f'<ellipse cx="{cx:.0f}" cy="{hy:.0f}" rx="{r*.82:.0f}" ry="{r:.0f}" fill="none" stroke="{rim}" stroke-opacity=".28" stroke-width="1.5"/>'
            f'</svg>')

def monogram(ch, d=84, ring=True):
    return (f'<div style="width:{d}px;height:{d}px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:{d*.42:.0f}px;'
            f'background:radial-gradient(circle at 50% 38%,rgba(212,175,110,.22),rgba(20,19,24,1) 70%);'
            f'box-shadow:inset 0 0 0 1px rgba(212,175,110,{.6 if ring else .2}),0 0 30px rgba(212,175,110,.12);color:#F2E8D5">{ch}</div>')

def bars(n=9, h=22, col='#D4AF6E'):
    hs = [6, 12, 18, 10, 20, 14, 8, 16, 9, 13, 7]
    return '<div style="display:flex;gap:3px;align-items:center;height:%dpx">' % h + ''.join(
        f'<i style="width:3px;height:{hs[i % len(hs)] * h / 22:.0f}px;border-radius:2px;background:{col};opacity:.85"></i>' for i in range(n)) + '</div>'

def tile(kind, name, ch, w, h, me=False, speaking=False, seed=0, label=None, small=False):
    lab = label or name
    fs = 'font-size:11.5px;padding:3px 8px;' if small else ''
    if kind == 'video':
        inner = (f'<div style="position:absolute;inset:0;background:linear-gradient(180deg,#1a1712,#0e0d11)"></div>' + silhouette(w, h, seed=seed)
                 + f'<div style="position:absolute;left:10px;top:10px;font-size:11px;letter-spacing:.06em;opacity:.55">示例画面</div>')
        mode = ic('cam', 14)
    elif kind == 'audio':
        d = min(w, h) * (.36 if not small else .42)
        inner = (f'<div style="position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:{8 if small else 14}px">'
                 f'{monogram(ch, d)}{bars(9 if not small else 7, 22 if not small else 14)}</div>')
        mode = ic('wave', 14)
    else:
        d = min(w, h) * (.42 if not small else .46)
        inner = (f'<div style="position:absolute;inset:0;background:url({A}bg/bg-inkpeaks.jpg) center 70%/cover;opacity:.35"></div>'
                 f'<div style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center">{monogram(ch, d)}</div>')
        mode = ic('photo', 14)
    me_tag = '<span class="soon" style="background:rgba(212,175,110,.16);color:#E3C68F">我</span>' if me else ''
    mic = '' if not speaking else f'<span style="color:#D4AF6E">{ic("mic", 14)}</span>'
    return (f'<div class="tile{" speaking" if speaking else ""}" style="width:{w}px;height:{h}px">{inner}'
            f'<div class="lab" style="{fs}">{mode}<span>{lab}</span>{me_tag}{mic}</div></div>')

# ---------- shared 命盘 ----------
def hand_ellipse(cx, cy, rx, ry, col, sw=2.4, start=-30, sweep=380, wob=.06, rot=-8):
    pts = []
    for i in range(0, 41):
        a = math.radians(start + sweep * i / 40)
        k = 1 + wob * math.sin(i * 1.7) + (.06 if i > 36 else 0)
        x, y = rx * k * math.cos(a), ry * k * math.sin(a)
        rr = math.radians(rot)
        pts.append((cx + x * math.cos(rr) - y * math.sin(rr), cy + x * math.sin(rr) + y * math.cos(rr)))
    d = 'M' + ' L'.join(f'{x:.1f} {y:.1f}' for x, y in pts)
    return f'<path d="{d}" fill="none" stroke="{col}" stroke-width="{sw}" stroke-linecap="round" stroke-linejoin="round" opacity=".95"/>'

def hand_line(x1, y1, x2, y2, col, sw=2.4):
    mx = (x1 + x2) / 2
    return f'<path d="M{x1} {y1} Q{mx} {y1 + 5} {x2} {y2 - 2}" fill="none" stroke="{col}" stroke-width="{sw}" stroke-linecap="round"/>'

def chart_stage(W, H, role='client', ann=True, mobile=False):
    """absolute-positioned 4-pillar chart + 大运 strip, with optional live annotations."""
    s = .62 if mobile else 1.0
    lx = 18 if mobile else 26
    labw = 46 if mobile else 78
    gx0 = lx + labw; colw = (W - gx0 - (10 if mobile else 26)) / 4
    cxs = [gx0 + colw * (i + .5) for i in range(4)]
    y_hd, y_ss, y_tg, y_dz, y_cg = [v * s + (6 if mobile else 0) for v in (64, 96, 156, 240, 298)]
    if mobile: y_hd, y_ss, y_tg, y_dz, y_cg = 20, 40, 82, 136, 172
    out = []
    if not mobile:
        out.append(f'<div style="position:absolute;left:{lx}px;top:16px;font-size:13px;letter-spacing:.06em;opacity:.78">示例 · 林小姐 · 女 · 1990-06-15 10:30（钟表）· 北京 · 标准时 09:30</div>')
    rows = [('', y_hd), ('十神', y_ss), ('天干', y_tg), ('地支', y_dz), ('藏干', y_cg)]
    for lab, y in rows[1:]:
        out.append(f'<div style="position:absolute;left:{lx}px;top:{y - 9}px;font-size:{11 if mobile else 13}px;letter-spacing:.12em;opacity:.62">{lab}</div>')
    # day column highlight
    out.append(f'<div style="position:absolute;left:{cxs[2] - colw/2 + 4:.0f}px;top:{y_hd - 16:.0f}px;width:{colw - 8:.0f}px;height:{y_cg - y_hd + 34:.0f}px;border-radius:10px;'
               f'background:linear-gradient(180deg,rgba(212,175,110,.12),rgba(212,175,110,.03));box-shadow:inset 0 0 0 1px rgba(212,175,110,.4)"></div>')
    big = 30 if mobile else 52
    for i, p in enumerate(P):
        cx = cxs[i]
        def at(y, html, fs):
            return f'<div style="position:absolute;left:{cx - 60:.0f}px;width:120px;text-align:center;top:{y - fs*.62:.0f}px;font-size:{fs}px;line-height:1.2">{html}</div>'
        out.append(at(y_hd, f'<span style="letter-spacing:.24em;opacity:.85">{p["name"]}</span>', 11.5 if mobile else 14))
        out.append(at(y_ss, f'<span style="opacity:.85">{p["shishen_gan"]}</span>', 11 if mobile else 13))
        out.append(at(y_tg, f'<b style="font-weight:500;color:{WX[p["gan_wuxing"]]}">{p["gan"]}</b>', big))
        out.append(at(y_dz, f'<b style="font-weight:500;color:{WX[p["zhi_wuxing"]]}">{p["zhi"]}</b>', big))
        cg = ' '.join(f'<span style="color:{WX[c["wuxing"]]}">{c["gan"]}</span>' for c in p['canggan'])
        out.append(at(y_cg, cg, 12 if mobile else 15))
    # dayun strip
    dy = CHART['dayun10'][2:8]
    ys = (y_cg + 34) if mobile else 352
    bw = (W - 2 * lx - 5 * 8) / 6
    out.append(f'<div style="position:absolute;left:{lx}px;top:{ys - (16 if mobile else 22)}px;font-size:{11 if mobile else 12.5}px;letter-spacing:.16em;color:#D4AF6E">大运</div>')
    bh = 46 if mobile else 74
    for k, d in enumerate(dy):
        x = lx + k * (bw + 8); cur = d['current']
        st = ('background:linear-gradient(180deg,rgba(212,175,110,.16),rgba(212,175,110,.04));box-shadow:inset 0 0 0 1.5px #D4AF6E' if cur
              else 'background:rgba(242,232,213,.03);box-shadow:inset 0 0 0 1px rgba(242,232,213,.12)')
        out.append(f'<div style="position:absolute;left:{x:.0f}px;top:{ys}px;width:{bw:.0f}px;height:{bh}px;border-radius:9px;{st};text-align:center;padding-top:{6 if mobile else 10}px">'
                   f'<div style="font-size:{15 if mobile else 22}px;letter-spacing:.08em">{d["ganzhi"]}</div>'
                   f'<div style="font-size:{10 if mobile else 12}px;opacity:.7;margin-top:{1 if mobile else 4}px">{d["start_year"]}</div></div>')
    svg = ''
    if ann:
        mx, my = cxs[1], y_dz
        rx, ry = (24, 26) if mobile else (40, 44)
        svg += hand_ellipse(mx, my - (2 if mobile else 4), rx, ry, SHIFU_INK, 2 if mobile else 2.6)
        k = 1; bx = lx + k * (bw + 8)
        svg += hand_line(bx + 6, ys + bh + 6, bx + bw - 6, ys + bh + 6, CLIENT_INK, 2 if mobile else 2.6)
        # tap ripple on 日干 by client
        tx, ty = cxs[2], y_tg
        svg += (f'<circle cx="{tx}" cy="{ty - 3}" r="{14 if mobile else 22}" fill="none" stroke="{CLIENT_INK}" stroke-width="1.5" opacity=".9"/>'
                f'<circle cx="{tx}" cy="{ty - 3}" r="{22 if mobile else 34}" fill="none" stroke="{CLIENT_INK}" stroke-width="1" opacity=".4"/>')
        out.append(f'<svg width="{W}" height="{H}" style="position:absolute;inset:0;z-index:5;pointer-events:none">{svg}</svg>')
        if not mobile:
            out.append(f'<div class="stickynote" style="left:{mx + 40:.0f}px;top:{my + 34:.0f}px;box-shadow:inset 0 0 0 1px {SHIFU_INK};max-width:150px;padding:4px 9px;font-size:12.5px">'
                       f'<span style="color:{SHIFU_INK};font-size:11px;letter-spacing:.08em">周师傅</span> 午火 · 所处环境</div>')
            out.append(f'<div class="cursor-tag" style="left:{mx - 112:.0f}px;top:{my - 60:.0f}px;background:{SHIFU_INK}">周师傅 圈画中</div>')
            out.append(f'<div class="stickynote" style="left:{bx - 30:.0f}px;top:{ys + bh + 16:.0f}px;box-shadow:inset 0 0 0 1px {CLIENT_INK};max-width:240px">'
                       f'<span style="color:{CLIENT_INK};font-size:11px;letter-spacing:.08em">林小姐 · 文字</span><br>我现在是在这步运吗？</div>')
            out.append(f'<div class="cursor-tag" style="left:{tx + 26:.0f}px;top:{ty - 52:.0f}px;background:{CLIENT_INK}">林小姐 点了「辛」</div>')
        else:
            out.append(f'<div class="cursor-tag" style="left:{mx + 12:.0f}px;top:{my + 16:.0f}px;background:{SHIFU_INK};font-size:10.5px;padding:1px 6px">周师傅</div>')
            out.append(f'<div class="cursor-tag" style="left:{bx + bw + 4:.0f}px;top:{ys + bh - 2:.0f}px;background:{CLIENT_INK};font-size:10.5px">林小姐 · 文字 1</div>')
    if not mobile:
        out.append(f'<div style="position:absolute;left:{lx}px;top:{ys + bh + 82}px;right:{lx}px;display:flex;gap:10px;align-items:center;font-size:13px;opacity:.75">'
                   f'<span class="pill">流年 2026 丙午</span><span class="pill">日主 辛金 · 身偏弱</span><span style="margin-left:auto;font-size:12px;opacity:.8">命盘是认识自己的一个传统视角，不是定论。</span></div>')
    return f'<div style="position:relative;width:{W}px;height:{H}px">{"".join(out)}</div>'

def ann_toolbar(role='client', compact=False):
    me_col = CLIENT_INK if role == 'client' else SHIFU_INK
    on = 'onj' if role == 'client' else 'on'
    tools = [('tap', '点选', 'Tap'), ('circle', '圈画', 'Circle'), ('pen', '手写', 'Draw'), ('text', '文字', 'Note'), ('erase', '擦除', 'Erase'), ('undo', '撤销', 'Undo')]
    s = ''
    for i, (k, z, e) in enumerate(tools):
        cl = on if i == 1 else ''
        s += f'<span class="{cl}">{ic(k, 16)}{"" if compact else z}</span>'
    s += f'<span style="padding:6px 8px"><i class="swc" style="background:{me_col}"></i>{"" if compact else "我的颜色"}</span>'
    return f'<div class="atool">{s}</div>'

def shared_panel(W, H, role='client', tool='八字'):
    who = ('<span class="who-ink"><i style="background:%s"></i>周师傅</span><span class="who-ink"><i style="background:%s"></i>林小姐（我）</span>' % (SHIFU_INK, CLIENT_INK)) if role == 'client' else \
          ('<span class="who-ink"><i style="background:%s"></i>周师傅（我）</span><span class="who-ink"><i style="background:%s"></i>林小姐</span>' % (SHIFU_INK, CLIENT_INK))
    title = '共享命盘' if role == 'client' else f'共享工具 · {tool}'
    bar = (f'<div class="shbar"><span class="h3" style="font-size:16px">{title}</span><span class="sub-en">Shared chart</span>'
           f'<span class="sync" style="margin-left:14px"><i class="dotj"></i>已同步 · Synced</span><span style="margin-left:auto;display:flex;gap:14px">{who}</span></div>')
    stage = chart_stage(W, H - 52 - 64, role)
    foot = (f'<div style="position:absolute;left:0;right:0;bottom:0;height:64px;display:flex;align-items:center;justify-content:space-between;padding:0 14px;border-top:1px solid rgba(242,232,213,.08)">'
            f'{ann_toolbar(role)}<span class="tiny" style="max-width:150px;text-align:right">双方都能标注<br><span class="en2">Either side can mark</span></span></div>')
    return f'<div class="shared" style="width:{W}px;height:{H}px">{bar}{stage}{foot}</div>'

# ---------- chat ----------
CONVO = [
    ('c', '19:31', "I've been thinking about changing jobs next year. Could we look at it together?", '我在考虑明年换工作，可以一起看看吗？'),
    ('s', '19:32', '好的。我们先看你现在的大运：戊寅（2023–2032），土在身后托着你，适合沉淀、把根扎稳。',
     "Of course. Let's start with your current ten-year phase, 戊寅 (2023–2032): earth supports you from behind, a good time to settle and put down roots."),
    ('s', '19:33', '我在盘上圈了月柱的午火，传统上看作你所处的环境，我们一起看。', "I've circled the 午 fire in your month pillar. Traditionally it stands for your surroundings. Let's look at it together."),
    ('c', '19:34', "So it's more about pacing than a yes or no?", '所以更多是节奏的问题，而不是行或不行？'),
    ('s', '19:35', '是的。命盘是一个视角，决定还在你自己。', 'Yes. The chart is one way of looking; the decision is still yours.'),
]

def chat_msgs(role='client', mode='mine', last=None, fs=None):
    """role client = English speaker 林小姐 (lives in the UK); 师傅 writes in Chinese."""
    out = ['<div class="sysline">' + ic('lock', 12) + '计费自 19:30:24 开始 · 对话为双方私密</div>']
    rows = CONVO if last is None else CONVO[-last:]
    for who, t, orig, trans in rows:
        mine = (who == 'c') == (role == 'client')
        name = ('林小姐' if who == 'c' else '周师傅')
        my_lang_is_en = role == 'client'
        orig_is_en = who == 'c'
        if orig_is_en == my_lang_is_en:  # written in my language: show as is (both mode adds the other language)
            main, alt, tag = orig, trans, ('中文译文' if my_lang_is_en else 'EN translation')
        else:
            main, alt, tag = trans, orig, ('原文 · 中文' if my_lang_is_en else 'Original · EN')
        en_cls = ' class="en2"' if (main is orig and orig_is_en) or (main is trans and not orig_is_en) else ''
        if my_lang_is_en: en_cls = ' class="en2" style="font-size:15.5px"'
        body = f'<span{en_cls}>{main}</span>'
        if mode == 'both':
            alt_cls = 'en2' if not my_lang_is_en else ''
            body += f'<span class="tr2 {alt_cls}"><em>{tag}</em>{alt}</span>'
        flag = ''
        if main is trans and mode == 'mine':
            flag = '<span style="opacity:.6"> · 已翻译 · Translated</span>'
        out.append(f'<div class="msg {"me" if mine else "them"}"><div class="meta">{name} · {t}{flag}</div><div class="b">{body}</div></div>')
    return '<div class="chat">' + ''.join(out) + '</div>'

def chat_panel(W, H, role='client', mode='mine', dl_open=False):
    mine_lab = '只看我的语言' ; both_lab = '双语对照'
    tg = f'<div class="tg"><span class="{"on" if mode == "mine" else ""}">{mine_lab}</span><span class="{"on" if mode == "both" else ""}">{both_lab}</span></div>'
    sub = 'Only my language' if mode == 'mine' else 'Both languages'
    head = (f'<div style="display:flex;align-items:center;gap:10px;padding:12px 14px;border-bottom:1px solid rgba(242,232,213,.08)">'
            f'<span class="h3" style="font-size:16px">对话</span><span class="sub-en">Chat · {sub}</span>'
            f'<span style="margin-left:auto;display:flex;align-items:center;gap:6px;font-size:12px;opacity:.8">{ic("dl", 15)}下载</span></div>'
            f'<div style="display:flex;align-items:center;gap:8px;padding:10px 14px">{ic("lang", 16, col="#D4AF6E")}{tg}</div>')
    body = f'<div style="padding:4px 14px 0;height:{H - 112 - 92}px;overflow:hidden;-webkit-mask-image:linear-gradient(180deg,#000 85%,transparent)" class="allow-clip">{chat_msgs(role, mode, last=None if H > 640 else 4)}</div>'
    ph = 'Type a message · 自动翻译成中文' if role == 'client' else '输入消息 · 自动译成英文'
    foot = (f'<div style="position:absolute;left:0;right:0;bottom:0;padding:10px 14px 12px;border-top:1px solid rgba(242,232,213,.08)">'
            f'<div class="inbox"><span style="opacity:.55;flex:1" class="{"en2" if role == "client" else ""}">{ph}</span>{ic("mic", 16)}</div>'
            f'<div class="tiny" style="margin-top:7px">机器翻译，可能有出入；点任一条可看原文。</div></div>')
    dl = ''
    if dl_open:
        dl = (f'<div class="card gl" style="position:absolute;right:12px;top:46px;width:300px;padding:16px;z-index:20">'
              f'<div class="h3" style="font-size:15px">下载对话记录</div><div class="sub-en" style="font-size:13px">Download conversation</div>'
              f'<div style="display:flex;gap:8px;margin:12px 0"><span class="btn sm">{ic("dl", 14)}PDF</span><span class="btn sm ghost">{ic("dl", 14)}TXT</span></div>'
              f'<div class="tiny">含双语原文与译文、每条时间，PDF 另附命盘标注截图。<br>这是你自己的记录，保存在你的设备上。</div>'
              f'<div class="tiny en2" style="font-size:12.5px;margin-top:4px">Your own record: both languages, the time of each message, and (PDF) the marked-up chart.</div></div>')
    return f'<div class="card" style="position:relative;width:{W}px;height:{H}px;overflow:hidden">{head}{body}{foot}{dl}</div>'
