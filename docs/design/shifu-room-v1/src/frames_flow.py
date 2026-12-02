# -*- coding: utf-8 -*-
"""Hub entry + pre-call test frames. DESIGN MOCK ONLY."""
from parts import *  # noqa
from frames_room import control_bar
def m_tabs_plain(active='更多'):
    t = ''.join(f'<div class="{"on" if n == active else ""}"><span>{c}</span>{n}</div>' for c, n in [('空', '我的空间'), ('问', '一事一问'), ('盘', '命盘'), ('卜', '占卜'), ('⋯', '更多')])
    return f'<div class="tabs">{t}</div>'

def nav_main(active='我的', role='client'):
    if role == 'shifu':
        return (f'<div class="nav scrolled"><div class="brand"><i>道</i>DAORA<span style="font-size:13px;letter-spacing:.2em;color:#D4AF6E;margin-left:14px">师傅工作台</span>'
                f'<span class="en2" style="font-size:13px;opacity:.6;letter-spacing:.04em">Master desk</span></div>'
                f'<div class="items"><a class="on">今日连线</a><a>排期</a><a>资料库</a><a>安全与守则</a><a class="me">周师傅</a></div><span class="lang sans">EN</span></div>')
    names = ['我的空间', '一事一问', '命盘', '占卜', '通灵', '今日仪式']
    items = ''.join(f'<a>{n}</a>' for n in names)
    return (f'<div class="nav scrolled"><div class="brand"><i>道</i>DAORA</div><div class="items">{items}<a class="me on">我的</a></div>'
            f'<span class="lang sans">EN</span></div>')

def tiba2(v, s, seal):
    return (f'<div class="tb" style="justify-content:flex-start"><div class="s">{s}</div><div style="display:flex;flex-direction:column;align-items:center;gap:10px">'
            f'<div class="line"></div><div class="v">{v}</div><div class="seal">{seal}</div></div></div>')

def tools_row(active='八字', size=''):
    return '<div class="tools">' + ''.join(f'<span class="{"on" if z == active else ""}">{z}<small>{e}</small></span>' for z, e in [('八字', 'BaZi'), ('紫微', 'Zi Wei'), ('奇门', 'Qi Men'), ('六爻', 'Liu Yao')]) + '</div>'

def mini_pillars(fs=34):
    return '<div style="display:flex;gap:18px">' + ''.join(
        f'<div style="text-align:center"><div style="font-size:12px;opacity:.6;letter-spacing:.2em">{p["name"]}</div>'
        f'<div style="font-size:{fs}px;line-height:1.15;color:{WX[p["gan_wuxing"]]}">{p["gan"]}</div><div style="font-size:{fs}px;line-height:1.15;color:{WX[p["zhi_wuxing"]]}">{p["zhi"]}</div></div>' for p in P) + '</div>'

# ---------------- HUB · client ----------------
def upcoming_card(w, mobile=False):
    pad = 18 if mobile else 28
    row = 'flex-direction:column;align-items:flex-start' if mobile else 'align-items:center'
    return (f'<div class="card gl" style="width:{w}px;padding:{pad}px">'
            f'<div style="display:flex;gap:{14 if mobile else 22}px;{row}">'
            f'<div style="display:flex;gap:16px;align-items:center">{monogram("周", 64 if mobile else 76)}'
            f'<div><div class="kicker">即将开始 · UPCOMING</div><div class="h2" style="font-size:{21 if mobile else 24}px;margin-top:4px">示例 · 周师傅</div>'
            f'<div class="tiny" style="opacity:.8">八字 · 说中文 · 自动翻译成英文</div></div></div>'
            f'<div style="{"" if mobile else "margin-left:auto;text-align:right"}"><div style="font-size:{17 if mobile else 19}px;letter-spacing:.06em">今天 19:30 <span class="tiny">英国时间</span></div>'
            f'<div class="tiny" style="margin-top:4px">30 分钟 · £45 {EX} · 已预付</div><div class="tiny">咨询室 19:20 开放 · Room opens 19:20</div></div></div>'
            f'<div class="hair" style="margin:{16 if mobile else 22}px 0"></div>'
            f'<div style="display:flex;gap:12px;flex-wrap:wrap;align-items:center"><span class="btn">{ic("net", 16)}先做 30 秒免费测试</span><span class="btn ghost">进入咨询室</span>'
            f'<span class="tiny" style="{"" if mobile else "margin-left:6px"}">测试不计费 · The check is free</span></div></div>')

def bring_card(w, mobile=False):
    g = '1fr' if mobile else '1fr 1fr 1fr'
    cell = lambda k, t, d, extra='': (f'<div class="panel" style="padding:16px 18px"><div class="kicker" style="font-size:11px">{k}</div>'
                                      f'<div style="font-size:16px;margin:6px 0 4px;letter-spacing:.06em">{t}</div><div class="tiny">{d}</div>{extra}</div>')
    sw_row = '<div style="display:flex;align-items:center;gap:10px;margin-top:10px"><span class="sw on"></span><span class="tiny" style="opacity:.9">本次与师傅共享 · Shared for this session</span></div>'
    return (f'<div style="width:{w}px"><div class="h3">你带去的资料 <span class="sub-en">What you’re bringing</span></div>'
            f'<div style="display:grid;grid-template-columns:{g};gap:14px;margin-top:14px">'
            + cell('命盘', '示例 · 林小姐', '庚午 壬午 辛亥 癸巳 · 示例数据', sw_row)
            + cell('想聊的事', '明年换工作的节奏', '可在咨询前随时修改 · 示例', '<div class="tiny" style="margin-top:10px;color:#E3C68F">编辑 · Edit</div>')
            + cell('语言', '我说英文 · 师傅说中文', '对话与语音自动翻译，原文随时可看', '<div class="tiny" style="margin-top:10px;color:#E3C68F">更改 · Change</div>')
            + '</div></div>')

def past_rows(w, mobile=False):
    rows = [('11 月 12 日', '示例 · 周师傅', '八字', '28 分钟', '反馈已处理'), ('10 月 30 日', '示例 · 何师傅', '六爻', '30 分钟', '')]
    s = ''
    for d, n, t, m, st in rows:
        right = (f'<span class="pill" style="font-size:12px">{ic("dl", 13)}记录</span>' + (f'<span class="pill j" style="font-size:12px">{st}</span>' if st else '<span class="pill" style="font-size:12px">留下反馈</span>'))
        if mobile:
            s += (f'<div style="padding:14px 0;border-top:1px solid rgba(242,232,213,.08)"><div style="display:flex;justify-content:space-between"><span>{n}</span><span class="tiny">{d}</span></div>'
                  f'<div class="tiny" style="margin:4px 0 8px">{t} · {m}</div><div style="display:flex;gap:8px">{right}</div></div>')
        else:
            s += (f'<div style="display:grid;grid-template-columns:140px 1fr 120px 120px auto;align-items:center;gap:12px;padding:14px 4px;border-top:1px solid rgba(242,232,213,.08)">'
                  f'<span class="tiny">{d}</span><span>{n}</span><span class="tiny">{t}</span><span class="tiny">{m}</span><span style="display:flex;gap:8px">{right}</span></div>')
    return f'<div style="width:{w}px"><div class="h3">过往咨询 <span class="sub-en">Past consultations</span></div><div style="margin-top:10px">{s}</div></div>'

def privacy_strip(w, mobile=False):
    return (f'<div class="panel" style="width:{w}px;padding:16px 20px;display:flex;align-items:{"flex-start" if mobile else "center"};gap:14px;{"flex-direction:column" if mobile else ""}">'
            f'<div style="display:flex;align-items:center;gap:12px">{ic("shield", 20, col="#D4AF6E")}<div><div style="font-size:15px">帮助改进 DAORA（可选）· 当前：关闭</div>'
            f'<div class="tiny">对话不会用于模型训练，除非你自己打开。 · Off unless you turn it on.</div></div></div>'
            f'<span class="{"" if mobile else "nowrap"}" style="{"" if mobile else "margin-left:auto;"}display:flex;align-items:center;gap:10px"><span class="sw"></span><span class="tiny" style="color:#E3C68F;opacity:1">隐私设置 →</span></span></div>')

def hub_client():
    W = 1440; x0 = 330; cw = 980
    hero = (f'<div style="position:relative;height:430px">{bgimg("bg-inkpeaks.jpg", .6, "center 60%", 0, 430)}<div class="veil"></div>'
            f'<div style="position:absolute;left:150px;top:110px">{tiba2("师傅连线", "中枢", "连")}</div>'
            f'<div style="position:absolute;left:{x0}px;top:118px;width:{cw}px">'
            f'<div class="tiny" style="letter-spacing:.12em">我的 › 师傅连线中枢 <span class="en2">· Me › Master Connect</span></div>'
            f'<div class="h1" style="margin-top:18px">师傅连线中枢</div><div class="en2" style="font-size:22px;opacity:.7;margin-top:2px">Master Connect</div>'
            f'<div class="p" style="max-width:640px;margin-top:16px">和一位师傅面对面，慢慢看你的命盘。约好的咨询都在这里；想好了再约，不约也完全没关系。</div>'
            f'<div class="en2" style="font-size:16px;opacity:.65;max-width:640px;margin-top:6px">Sit down with a master and look at your chart together, at your own pace. Booked sessions live here; there is never any need to book.</div></div></div>')
    body = (hero + f'<div style="position:relative;margin-left:{x0}px;width:{cw}px;margin-top:-40px;display:flex;flex-direction:column;gap:46px">'
            + upcoming_card(cw) + bring_card(cw) + privacy_strip(cw) + past_rows(cw)
            + f'<div class="askm" style="padding-left:0;margin-top:-10px"><span class="k">找师傅</span><span class="a">想换一位师傅，或换一种看法？<b>→</b></span><span class="p">八字 · 紫微 · 奇门 · 六爻</span></div>'
            + f'<div class="slot2" style="width:{cw}px;height:88px;flex-direction:row;gap:14px">{ic("cube", 22)}<span class="t1">3D 数字人咨询 · 3D avatar mode</span><span class="soon">即将推出 · Coming later</span></div>'
            + '<div class="tiny" style="margin-bottom:120px">本页人物、时间和价格均为示例。命盘是认识自己的一个传统视角，不是定论。</div></div>')
    return nav_main('我的') + f'<div class="content">{body}{grain()}</div>' + B.overlay_hulu(say='约之前可以先测一下线路，<b>不计费</b>。')

def m_hub_client():
    w = 358
    head = ('<div class="mh2"><div class="brand"><i>道</i>DAORA</div><span class="cur">师傅连线</span><div class="rt"><span style="opacity:.85">' + ic('gear', 20) + '</span></div></div>')
    c = (f'<div style="position:relative;height:250px">{bgimg("bg-inkpeaks.jpg", .55, "center 60%", 0, 250)}<div class="veil"></div>'
         f'<div style="position:absolute;left:16px;top:84px;right:16px"><div class="tiny">我的 › 师傅连线中枢</div>'
         f'<div class="h1" style="font-size:30px;margin-top:8px">师傅连线中枢</div><div class="en2" style="font-size:17px;opacity:.7">Master Connect</div>'
         f'<div class="p" style="font-size:14px;margin-top:8px">约好的咨询都在这里。想好了再约，不约也没关系。</div></div></div>'
         f'<div style="padding:0 16px;display:flex;flex-direction:column;gap:28px;margin-top:6px">'
         + upcoming_card(w, True) + bring_card(w, True) + privacy_strip(w, True) + past_rows(w, True)
         + '<div class="slot2" style="height:64px;flex-direction:row;gap:10px">' + ic('cube', 18) + '<span class="t1" style="font-size:13px">3D 数字人咨询</span><span class="soon">即将推出</span></div>'
         + '<div class="tiny">本页人物、时间和价格均为示例。</div></div><div style="height:260px"></div>')
    return ('<div class="m" style="position:absolute;inset:0">' + head + f'<div class="content">{c}{grain()}</div>'
            + hulu_tip('约之前可以先测一下线路，<b>不计费</b>。') + m_tabs_plain() + '</div>')

# ---------------- HUB · 师傅 ----------------
def sched_row(t, n, tool, info, on=False, mobile=False):
    st = 'background:rgba(212,175,110,.07);box-shadow:inset 0 0 0 1px rgba(212,175,110,.5)' if on else 'box-shadow:inset 0 0 0 1px rgba(242,232,213,.12)'
    btn = '<span class="btn sm">进入咨询室</span>' if on else '<span class="btn sm ghost">查看资料</span>'
    if mobile:
        return (f'<div style="border-radius:12px;padding:14px;{st}"><div style="display:flex;align-items:center;gap:10px"><span class="en2" style="font-size:20px;color:#D4AF6E">{t}</span>'
                f'<span style="font-size:15px">{n}</span><span class="pill" style="margin-left:auto;font-size:12px">{tool}</span></div><div class="tiny" style="margin:6px 0 10px">{info}</div>{btn}</div>')
    return (f'<div style="display:grid;grid-template-columns:90px 1fr auto;gap:16px;align-items:center;border-radius:12px;padding:16px 18px;{st}">'
            f'<span class="en2" style="font-size:24px;color:#D4AF6E">{t}</span><div><div style="font-size:16px;display:flex;gap:10px;align-items:center">{n}<span class="pill" style="font-size:12px">{tool}</span></div>'
            f'<div class="tiny" style="margin-top:4px">{info}</div></div>{btn}</div>')

def hub_shifu():
    W = 1440
    bar = (f'<div style="position:absolute;left:0;right:0;top:64px;height:64px;display:flex;align-items:center;gap:18px;padding:0 40px;background:rgba(14,13,17,.96);box-shadow:0 1px 0 rgba(242,232,213,.08);z-index:50">'
           f'<span class="kicker">工具 · TOOLS</span>{tools_row("八字")}<span class="tiny">在咨询室里切换，客户屏幕同步显示</span>'
           f'<span style="margin-left:auto;display:flex;align-items:center;gap:12px"><span class="sw on"></span><span style="font-size:14px">接受连线</span><span class="sub-en">Available</span></span></div>')
    left = (f'<div style="width:560px;display:flex;flex-direction:column;gap:14px">'
            f'<div class="h3">今日连线 <span class="sub-en">Today · 28 Nov</span></div>'
            + sched_row('19:30', '示例 · 林小姐', '八字', '30 分钟 · 资料已共享 · 客户说英文，自动翻译 · 测试：未做', True)
            + sched_row('21:00', '示例 · 陈先生', '六爻', '30 分钟 · 资料未共享 · 说中文')
            + '<div class="tiny" style="margin-top:6px">时间均为英国时间 · 示例排期</div>'
            + '<div class="panel" style="padding:18px 20px;margin-top:18px"><div class="h3" style="font-size:16px">安全与守则 <span class="sub-en">Safety</span></div>'
            + '<div class="tiny" style="margin-top:6px">遇到辱骂、人身攻击或不尊重，可在咨询室里一键举报，对话会自动附上。平台审核后处理，不需要你和客户争执。</div>'
            + f'<div style="display:flex;gap:10px;margin-top:12px"><span class="pill">{ic("flag", 13)}我的举报 · 0 进行中</span><span class="pill">平台守则</span></div></div>'
            + f'<div class="slot2" style="height:96px;margin-top:4px;flex-direction:row;gap:12px">{ic("desk", 22)}<span class="t1">案头镜头设置 · Desk camera</span><span class="soon">即将推出 · Coming later</span></div></div>')
    right = (f'<div class="card gl" style="width:520px;flex:0 0 520px;padding:24px 26px;align-self:flex-start">'
             f'<div class="kicker">客户资料 · CLIENT BRIEF</div><div style="display:flex;align-items:center;gap:14px;margin-top:10px">{monogram("林", 54)}'
             f'<div><div class="h2" style="font-size:22px">示例 · 林小姐</div><div class="tiny">女 · 1990-06-15 10:30（钟表）· 北京 · 示例数据</div></div></div>'
             f'<div class="hair" style="margin:18px 0"></div><div style="display:flex;align-items:center;gap:10px;margin-bottom:12px"><span class="h3" style="font-size:15px">八字</span><span class="tiny">由上方工具切换 · 客户已授权本次查看</span></div>'
             f'{mini_pillars(36)}'
             f'<div class="panel" style="padding:14px 16px;margin-top:18px"><div class="kicker" style="font-size:11px">想聊的事</div><div style="margin-top:6px;font-size:15px">明年换工作的节奏</div>'
             f'<div class="en2 tiny" style="font-size:13.5px">“The pace of a job change next year.” · 示例</div></div>'
             f'<div class="tiny" style="margin-top:14px">语言：客户说英文 · 你说中文 · 字幕与对话自动翻译</div>'
             f'<div style="display:flex;gap:12px;margin-top:18px"><span class="btn">{ic("net", 16)}先做 30 秒测试</span><span class="btn ghost">进入咨询室</span></div></div>')
    body = (f'<div style="position:relative;height:300px;margin-top:128px">{bgimg("bg-inkpeaks.jpg", .45, "center 55%", 0, 300)}<div class="veil"></div>'
            f'<div style="position:absolute;left:110px;top:50px">{tiba2("师傅连线", "工作台", "师")}</div>'
            f'<div style="position:absolute;left:250px;top:66px"><div class="h1">今天有 2 场连线</div><div class="en2" style="font-size:20px;opacity:.7">Two sessions today</div>'
            f'<div class="p" style="margin-top:12px;max-width:640px">先看看客户带来的资料。进入咨询室前，可做 30 秒免费测试，双方都确认后才开始计费。</div></div></div>'
            f'<div style="display:flex;gap:36px;margin:-10px 0 0 250px;padding-bottom:120px;position:relative">{left}{right}</div>')
    return nav_main(role='shifu') + bar + f'<div class="content">{body}{grain()}</div>'

def m_hub_shifu():
    head = ('<div class="mh2"><div class="brand"><i>道</i>DAORA</div><span class="cur">师傅工作台</span><div class="rt"><span class="sw on"></span><span style="font-size:12px">接受连线</span></div></div>')
    tabs = ''.join(f'<span class="{"on" if z == "八字" else ""}" style="padding:6px 13px;font-size:14px;letter-spacing:.12em">{z}</span>' for z in ['八字', '紫微', '奇门', '六爻'])
    c = (f'<div style="padding:68px 16px 0"><div class="tools" style="justify-content:space-between">{tabs}</div>'
         f'<div class="h1" style="font-size:28px;margin-top:22px">今天有 2 场连线</div><div class="en2" style="font-size:16px;opacity:.7">Two sessions today</div>'
         f'<div style="display:flex;flex-direction:column;gap:12px;margin-top:18px">'
         + sched_row('19:30', '示例 · 林小姐', '八字', '30 分钟 · 资料已共享 · 英文客户，自动翻译', True, True)
         + sched_row('21:00', '示例 · 陈先生', '六爻', '30 分钟 · 资料未共享', False, True) + '</div>'
         + f'<div class="card gl" style="padding:18px;margin-top:22px"><div class="kicker">客户资料 · 八字</div><div style="margin:10px 0 12px;font-size:17px">示例 · 林小姐</div>{mini_pillars(28)}'
         + '<div class="tiny" style="margin-top:12px">想聊的事：明年换工作的节奏 · 示例</div></div>'
         + f'<div class="panel" style="padding:14px 16px;margin-top:18px"><div style="font-size:15px">安全与守则</div><div class="tiny">咨询室里可一键举报，对话自动附上。</div></div>'
         + f'<div class="slot2" style="height:60px;margin-top:14px;flex-direction:row;gap:10px">{ic("desk", 18)}<span class="t1" style="font-size:13px">案头镜头</span><span class="soon">即将推出</span></div>'
         + '</div><div style="height:260px"></div>')
    mt = '<div class="tabs">' + ''.join(f'<div class="{"on" if n == "今日" else ""}"><span>{c}</span>{n}</div>' for c, n in [('今', '今日'), ('期', '排期'), ('库', '资料库'), ('安', '安全'), ('我', '我的')]) + '</div>'
    return ('<div class="m" style="position:absolute;inset:0">' + head + f'<div class="content">{c}{grain()}</div>'
            + hulu_tip('进入前可先做 30 秒测试，<b>不计费</b>。') + mt + '</div>')

# ---------------- PRE-CALL ----------------
def ring(sec_left, total=30, d=150, col='#5FB394', label='免费测试', sub='不计费 · Free'):
    r = d / 2 - 8; circ = 2 * math.pi * r; frac = sec_left / total
    return (f'<div style="position:relative;width:{d}px;height:{d}px"><svg width="{d}" height="{d}" style="position:absolute;inset:0;transform:rotate(-90deg)">'
            f'<circle cx="{d/2}" cy="{d/2}" r="{r}" fill="none" stroke="rgba(242,232,213,.10)" stroke-width="4"/>'
            f'<circle cx="{d/2}" cy="{d/2}" r="{r}" fill="none" stroke="{col}" stroke-width="4" stroke-linecap="round" stroke-dasharray="{circ * frac:.1f} {circ:.1f}"/></svg>'
            f'<div style="position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center">'
            f'<span style="font-size:12px;letter-spacing:.18em;opacity:.75">{label}</span><span class="en2" style="font-size:{d*.27:.0f}px;line-height:1.1;color:{col}">0:{sec_left:02d}</span>'
            f'<span style="font-size:11.5px;opacity:.7">{sub}</span></div></div>')

CHECKS = [('net', '网络', 'Network'), ('mic', '声音', 'Audio'), ('cam', '画面', 'Video'), ('lang', '翻译', 'Translation')]
def check_list(state, mobile=False):
    rows = ''
    detail = {'testing': [('ok', '稳定 · Steady'), ('ok', '听到你的声音了'), ('ok', '画面清楚'), ('run', '说一句话试试……')],
              'ready': [('ok', '稳定 · Steady'), ('ok', '听到你的声音了'), ('ok', '画面清楚'), ('ok', '“你好，周师傅” → “Hello, Master Zhou”')],
              'failed': [('bad', '这次没连稳 · Not steady'), ('wait', '等网络好了再测'), ('wait', '等网络好了再测'), ('wait', '等网络好了再测')]}[state]
    for (i, z, e), (st, d) in zip(CHECKS, detail):
        mark = {'ok': f'<span style="color:#7FCBAE">{ic("check", 18, 2)}</span>', 'run': '<i class="dotg"></i>', 'bad': '<span style="color:#E3A08F;font-size:13px;letter-spacing:.06em">需重试</span>', 'wait': '<i class="doto"></i>'}[st]
        rows += (f'<div style="display:grid;grid-template-columns:28px 1fr auto;gap:12px;align-items:center;padding:12px 0;border-top:1px solid rgba(242,232,213,.08)">'
                 f'<span style="opacity:.85">{ic(i, 18)}</span><div><div style="font-size:15px">{z} <span class="sub-en">{e}</span></div><div class="tiny">{d}</div></div>{mark}</div>')
    if state == 'testing':
        rows += (f'<div class="panel" style="padding:12px 14px;margin-top:6px"><div class="tiny">翻译试听：说「你好，周师傅」</div>'
                 f'<div class="en2" style="font-size:15px;margin-top:4px;opacity:.85">Hello, Master Zh…</div></div>')
    return rows

def sides(state, mobile=False):
    me = {'testing': ('run', '测试中 · Checking'), 'ready': ('ok', '已就绪 · Ready'), 'failed': ('bad', '线路需重试')}[state]
    sf = {'testing': ('ok', '已就绪 · Ready'), 'ready': ('ok', '已就绪 · Ready'), 'failed': ('ok', '已就绪，会等你')}[state]
    def row(n, ch, st):
        k, t = st
        col = {'ok': '#7FCBAE', 'run': '#D4AF6E', 'bad': '#E3A08F'}[k]
        dot = f'<i style="width:8px;height:8px;border-radius:50%;background:{col};display:inline-block"></i>'
        return (f'<div style="display:flex;align-items:center;gap:12px;padding:10px 0">{monogram(ch, 38)}<span style="font-size:15px">{n}</span>'
                f'<span style="margin-left:auto;display:flex;align-items:center;gap:8px;font-size:13.5px;color:{col}">{dot}{t}</span></div>')
    return row('你 · 林小姐', '林', me) + row('示例 · 周师傅', '周', sf)

def consent_card(w, mobile=False):
    return (f'<div class="panel" style="width:{w}px;padding:14px 16px"><div style="display:flex;align-items:center;gap:12px">'
            f'<div style="flex:1"><div style="font-size:14.5px">用这次对话帮助改进 DAORA <span class="tiny">（可选）</span></div>'
            f'<div class="sub-en" style="font-size:13px">Help improve DAORA with this conversation (optional)</div></div><span class="sw"></span></div>'
            f'<div class="tiny" style="margin-top:8px">默认关闭。打开后，对话会先去掉姓名、生辰、地点等信息，再用于训练模型。不打开也完全不影响咨询，之后可随时关闭。'
            f'<span style="color:#E3C68F"> 详细说明</span></div><div style="margin-top:8px"><span class="legal">待法务审阅 · Needs legal review</span></div></div>')

def billing_marker(w, mobile=False):
    jw = w * .34
    return (f'<div style="width:{w}px"><div style="position:relative;height:56px">'
            f'<div style="position:absolute;left:0;top:27px;width:{jw:.0f}px;height:2px;background:#5FB394;opacity:.7"></div>'
            f'<div style="position:absolute;left:{jw:.0f}px;right:0;top:27px;height:2px;background:linear-gradient(90deg,#D4AF6E,rgba(212,175,110,.25))"></div>'
            f'<div style="position:absolute;left:{jw - 15:.0f}px;top:13px;width:30px;height:30px" class="seal">计</div>'
            f'<div style="position:absolute;left:0;top:0;font-size:12px;opacity:.75;letter-spacing:.06em">{"免费测试" if mobile else "免费测试 0:00–0:24"}</div>'
            f'<div style="position:absolute;left:{jw + 22:.0f}px;top:0;font-size:12px;color:#D4AF6E;letter-spacing:.06em">{"19:30:24 计费开始" if mobile else "19:30:24 计费开始 · Billing begins"}</div>'
            f'<div style="position:absolute;right:0;top:36px;font-size:12px;opacity:.75">计费中 · 0:06</div></div></div>')

def precall(state='testing'):
    sec = {'testing': 18, 'ready': 6, 'failed': 0}[state]
    timer = {'testing': f'<span class="timer free"><span>免费测试 · 不计费</span><b>0:18</b></span>',
             'ready': f'<span class="timer"><span>计费中</span><b>0:06</b><span style="opacity:.6">/ 30:00</span></span>',
             'failed': f'<span class="timer free"><span>未计费 · No charge</span></span>'}[state]
    hdr = (f'<div class="rh"><div class="brand"><i>道</i>DAORA</div><div class="sep"></div><span style="font-size:14px;letter-spacing:.16em;color:#D4AF6E">咨询前测试</span>'
           f'<span class="sub-en">Pre-call check</span><div class="sep"></div><span class="who">示例 · 周师傅 · 八字 · 19:30</span><div class="right">{timer}</div></div>')
    title = {'testing': ('先花 30 秒，确认彼此听得清、看得见', 'Take 30 seconds to check you can hear and see each other'),
             'ready': ('都准备好了，咨询开始', 'You’re both ready. The consultation has begun'),
             'failed': ('这次线路没连稳，不着急', 'The line wasn’t steady this time. No rush')}[state]
    tile_ = tile('video', '我 · 预览', '林', 420, 290, me=True, seed=1)
    seg = '<div class="seg" style="margin-top:12px">' + ''.join(f'<span class="{"on" if k == 0 else ""}">{ic(i, 14)}{z}</span>' for k, (i, z) in enumerate([('cam', '视频'), ('wave', '仅语音'), ('photo', '头像')])) + f'<span class="off">{ic("cube", 14)}3D <span class="soon">即将推出</span></span></div>'
    left = (f'<div style="width:420px">{tile_}{seg}<div style="display:flex;align-items:center;gap:10px;margin-top:14px" class="tiny">{ic("mic", 15)}麦克风 {bars(14, 16, "#5FB394")}</div></div>')
    mid = f'<div style="width:330px"><div class="h3" style="font-size:16px;margin-bottom:6px">检查 <span class="sub-en">Checks</span></div>{check_list(state)}</div>'
    if state == 'testing':
        rr = ring(18)
        act = '<span class="btn dis">我已就绪 · I’m ready</span><div class="tiny" style="margin-top:8px">翻译测好后即可点</div>'
    elif state == 'ready':
        rr = (f'<div style="width:150px;height:150px;border-radius:50%;display:flex;flex-direction:column;align-items:center;justify-content:center;'
              f'box-shadow:inset 0 0 0 2px #D4AF6E,0 0 40px rgba(212,175,110,.15)"><span style="font-size:12px;letter-spacing:.18em;opacity:.8">计费中</span>'
              f'<span class="en2" style="font-size:40px;color:#D4AF6E;line-height:1.1">0:06</span><span style="font-size:11.5px;opacity:.7">/ 30:00</span></div>')
        act = '<span class="btn">正在进入咨询室…</span><div class="tiny" style="margin-top:8px">30 分钟 · £45 ' + EX + ' · 已预付</div>'
    else:
        rr = (f'<div style="width:150px;height:150px;border-radius:50%;display:flex;flex-direction:column;align-items:center;justify-content:center;box-shadow:inset 0 0 0 2px rgba(242,232,213,.18)">'
              f'<span style="font-size:15px;letter-spacing:.14em">未计费</span><span class="en2" style="font-size:15px;opacity:.7">No charge</span></div>')
        act = (f'<div style="display:flex;flex-direction:column;gap:10px;align-items:stretch"><span class="btn" style="justify-content:center">再试一次 · Try again</span>'
               f'<span class="btn ghost" style="justify-content:center">改用仅语音 · Audio only</span><span class="btn quiet" style="justify-content:center">换个时间 · Rebook, no fee</span></div>')
    right = (f'<div style="width:290px;display:flex;flex-direction:column;align-items:center;gap:14px">{rr}'
             f'<div style="width:290px"><div class="tiny" style="letter-spacing:.14em;margin-bottom:2px">双方状态 · Both sides</div>{sides(state)}</div>'
             f'<div style="text-align:center">{act}</div></div>')
    extra = ''
    if state == 'ready':
        extra = f'<div style="margin-top:28px">{billing_marker(1100)}</div>'
    elif state == 'failed':
        extra = (f'<div class="panel" style="margin-top:26px;padding:14px 18px;display:flex;gap:26px;align-items:center"><span class="kicker">可以试试</span>'
                 f'<span class="tiny" style="opacity:.9">靠近路由器一些</span><span class="tiny" style="opacity:.9">关掉其他在播放的视频</span><span class="tiny" style="opacity:.9">换用手机网络</span>'
                 f'<span class="tiny" style="margin-left:auto">师傅已就绪，会等你 10 分钟 {EX}</span></div>')
    foot_note = ('双方都点「已就绪」后才开始计费；测试没通过不收费。 <span class="en2">Billing starts only when you both confirm. No charge if the check doesn’t pass.</span>')
    cons = f'<div style="margin-top:22px">{consent_card(1100)}</div>' if state == 'testing' else ''
    card = (f'<div class="card" style="position:absolute;left:150px;top:{150 if state != "ready" else 176}px;width:1140px;padding:26px 20px 24px">'
            f'<div style="display:flex;gap:30px;align-items:flex-start">{left}{mid}{right}</div>{extra}{cons}'
            f'<div class="tiny" style="margin-top:16px;text-align:center">{foot_note}</div></div>')
    ttl = (f'<div style="position:absolute;left:150px;top:88px"><div class="h2">{title[0]}</div><div class="en2" style="font-size:17px;opacity:.65;margin-top:2px">{title[1]}</div></div>')
    return bgimg('bg-inkpeaks.jpg', .5) + '<div class="veil"></div>' + hdr + ttl + card + grain()

def m_precall(state='testing'):
    timer = {'testing': '<span class="timer free"><span>免费</span><b>0:18</b></span>', 'ready': '<span class="timer"><span>计费中</span><b>0:06</b></span>',
             'failed': '<span class="timer free"><span>未计费</span></span>'}[state]
    head = (f'<div class="mh2"><span>{ic("back", 18)}</span><div style="display:flex;flex-direction:column;line-height:1.25"><span style="font-size:14.5px">咨询前测试</span>'
            f'<span style="font-size:11px;opacity:.6">示例 · 周师傅 · 19:30</span></div><div class="rt">{timer}</div></div>')
    title = {'testing': ('花 30 秒，确认彼此听得清', 'Check you can hear each other'), 'ready': ('都准备好了，咨询开始', 'You’re both ready'),
             'failed': ('这次没连稳，不着急', 'The line wasn’t steady. No rush')}[state]
    if state == 'testing':
        top = ring(18, d=120)
        act = '<span class="btn dis" style="justify-content:center">我已就绪 · I’m ready</span>'
    elif state == 'ready':
        top = (f'<div style="width:120px;height:120px;border-radius:50%;display:flex;flex-direction:column;align-items:center;justify-content:center;box-shadow:inset 0 0 0 2px #D4AF6E">'
               f'<span style="font-size:11px;letter-spacing:.16em;opacity:.8">计费中</span><span class="en2" style="font-size:32px;color:#D4AF6E">0:06</span></div>')
        act = '<span class="btn" style="justify-content:center">正在进入咨询室…</span>'
    else:
        top = (f'<div style="width:120px;height:120px;border-radius:50%;display:flex;flex-direction:column;align-items:center;justify-content:center;box-shadow:inset 0 0 0 2px rgba(242,232,213,.18)">'
               f'<span style="font-size:14px;letter-spacing:.12em">未计费</span><span class="en2" style="font-size:13px;opacity:.7">No charge</span></div>')
        act = ('<span class="btn" style="justify-content:center">再试一次 · Try again</span><span class="btn ghost" style="justify-content:center">改用仅语音 · Audio only</span>'
               '<span class="btn quiet" style="justify-content:center">换个时间 · Rebook, no fee</span>')
    pv = tile('video', '我 · 预览', '林', 150, 120, me=True, seed=1, small=True)
    c = (f'<div style="padding:72px 16px 0"><div class="h2" style="font-size:20px">{title[0]}</div><div class="en2" style="font-size:15px;opacity:.65">{title[1]}</div>'
         f'<div style="display:flex;align-items:center;justify-content:space-between;margin-top:18px">{top}{pv}</div>'
         + (f'<div style="margin-top:16px">{billing_marker(358, True)}</div>' if state == 'ready' else '')
         + f'<div style="margin-top:10px">{check_list(state, True)}</div>'
         f'<div style="margin-top:10px">{sides(state, True)}</div>'
         + (f'<div style="margin-top:12px">{consent_card(358, True)}</div>' if state != 'ready' else '')
         + f'<div style="display:flex;flex-direction:column;gap:10px;margin-top:18px">{act}</div>'
         f'<div class="tiny" style="margin-top:12px">双方都点「已就绪」后才开始计费；测试没通过不收费。</div></div><div style="height:260px"></div>')
    return ('<div class="m" style="position:absolute;inset:0">' + bgimg('bg-ink-stars.jpg', .3, top=0, h=600) + head + f'<div class="content">{c}{grain()}</div>'
            + hulu_tip({'testing': '慢慢来，测试<b>不计费</b>。', 'ready': '开始啦，有问题随时问我。', 'failed': '没关系，<b>不收费</b>，再试一次就好。'}[state]) + '</div>')
