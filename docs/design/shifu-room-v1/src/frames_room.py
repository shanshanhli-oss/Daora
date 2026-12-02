# -*- coding: utf-8 -*-
from parts import *  # noqa

def room_header(role):
    ses = ('<span class="who">示例 · 周师傅</span><span class="pill">八字 · Four Pillars</span>' if role == 'client'
           else '<span class="who">示例 · 林小姐</span><span class="pill">客户 · Client</span><span class="pill">英文 ⇄ 中文 · 自动翻译</span>')
    return (f'<div class="rh"><div class="brand"><i>道</i>DAORA</div><div class="sep"></div><span style="font-size:14px;letter-spacing:.16em;color:#D4AF6E">师傅连线中枢</span>'
            f'<div class="sep"></div>{ses}'
            f'<div class="right"><span class="sync"><i class="dotj"></i>线路良好 · Good line</span>'
            f'<span class="timer"><span style="opacity:.8">计费中</span><b>12:08</b><span style="opacity:.6">/ 30:00</span></span>'
            f'<span class="btn sm quiet">{ic("more", 16)}</span></div></div>')

def control_bar(role, media='video', mobile=False):
    segs = [('video', 'cam', '视频', 'Video'), ('audio', 'wave', '语音', 'Audio'), ('photo', 'photo', '头像', 'Photo')]
    seg = ''.join(f'<span class="{"on" if k == media else ""}">{ic(i, 15)}{z} <span class="en2" style="opacity:.7;font-size:12.5px">{e}</span></span>' for k, i, z, e in segs)
    seg += f'<span class="off">{ic("cube", 15)}3D 数字人 <span class="soon">即将推出</span></span>'
    left = f'<div style="display:flex;flex-direction:column;align-items:center;gap:5px"><div class="seg">{seg}</div><span class="tiny" style="font-size:11px">我的画面 · My media</span></div>'
    btn = lambda i, z, on=False, cls='': f'<div class="cbtn {"on" if on else ""} {cls}"><div class="o">{ic(i, 19)}</div>{z}</div>'
    extra = btn('flag', '安全 · 举报') if role == 'shifu' else btn('shield', '帮助')
    return (f'<div class="cb">{btn("mic", "麦克风", True)}{btn("cam", "摄像头", True)}<div style="width:10px"></div>{left}<div style="width:10px"></div>'
            f'{btn("chat", "对话", True)}{btn("gear", "设置")}{extra}<div style="width:18px"></div>{btn("end", "结束咨询", cls="endc")}</div>')

def room_desktop(role='client'):
    H = 900; top = 64 + 16
    shifu_tools = ''
    if role == 'shifu':
        tabs = ''.join(f'<span class="{"on" if z == "八字" else ""}">{z}<small>{e}</small></span>' for z, e in [('八字', 'BaZi'), ('紫微', 'Zi Wei'), ('奇门', 'Qi Men'), ('六爻', 'Liu Yao')])
        shifu_tools = (f'<div style="position:absolute;left:0;right:0;top:64px;height:58px;display:flex;align-items:center;gap:16px;padding:0 24px;z-index:50;background:rgba(14,13,17,.96);box-shadow:0 1px 0 rgba(242,232,213,.08)">'
                       f'<span class="kicker">工具</span><div class="tools">{tabs}</div><span class="tiny">切换后客户屏幕同步显示 · Switching updates the client\'s screen too</span>'
                       f'<span style="margin-left:auto" class="pill">{ic("note", 14)}私人笔记 · 仅我可见</span></div>')
        top = 64 + 58 + 14
    bodyH = H - 84 - 16 - top
    lw, cw, rw = 300, 676, 376
    xL, xC, xR = 24, 24 + lw + 20, 24 + lw + 20 + cw + 20
    if role == 'client':
        big = tile('video', '示例 · 周师傅', '周', lw, 300, speaking=True, seed=0)
        me = tile('video', '林小姐', '林', lw, 168, me=True, seed=1, small=True)
        slot_h = bodyH - 300 - 168 - 24
        slot = (f'<div class="slot2" style="width:{lw}px;height:{slot_h}px">{ic("desk", 22)}<span class="t1">师傅案头 · Desk camera</span>'
                f'<span class="soon">即将推出 · Coming later</span><span class="t2">第二路画面：水晶、香与法器</span></div>')
    else:
        big = tile('audio', '示例 · 林小姐 · 仅语音', '林', lw, 250, speaking=True)
        me = tile('video', '周师傅', '周', lw, 168, me=True, seed=0, small=True)
        slot_h = bodyH - 250 - 168 - 24
        slot = (f'<div class="slot2" style="width:{lw}px;height:{slot_h}px">{ic("desk", 22)}<span class="t1">案头镜头 · Desk camera</span>'
                f'<span class="soon">即将推出 · Coming later</span><span class="t2">接第二个摄像头，给客户看香案与法器</span>'
                f'<span class="btn sm dis" style="margin-top:4px">{ic("cam", 14)}添加镜头</span></div>')
    left = f'<div style="position:absolute;left:{xL}px;top:{top}px;display:flex;flex-direction:column;gap:12px">{big}{me}{slot}</div>'
    center = f'<div style="position:absolute;left:{xC}px;top:{top}px">{shared_panel(cw, bodyH, role)}</div>'
    right = f'<div style="position:absolute;left:{xR}px;top:{top}px">{chat_panel(rw, bodyH, role, "mine" if role == "client" else "both")}</div>'
    body = (bgimg('bg-ink-stars.jpg', .35) + '<div class="veil"></div>' + room_header(role) + shifu_tools + left + center + right
            + control_bar(role, 'video') + grain())
    return body

# ---------- mobile room ----------
def m_room(role='client', chat_open=False, mode='mine'):
    W, H = 390, 844
    other = '示例 · 周师傅' if role == 'client' else '示例 · 林小姐'
    hdr = (f'<div class="mh2"><span style="opacity:.85">{ic("back", 18)}</span><div style="display:flex;flex-direction:column;line-height:1.25">'
           f'<span style="font-size:14.5px;letter-spacing:.06em">{other}</span><span style="font-size:11px;opacity:.6;letter-spacing:.06em">{"八字 · 线路良好" if role == "client" else "客户 · 英中自动翻译"}</span></div>'
           f'<div class="rt"><span class="sync" style="font-size:11px"><i class="dotj"></i>已同步</span><span class="timer"><b>12:08</b><span style="opacity:.6">/30:00</span></span></div></div>')
    y = 56
    tools = ''
    if role == 'shifu':
        tabs = ''.join(f'<span class="{"on" if z == "八字" else ""}" style="padding:6px 13px;font-size:14px;letter-spacing:.12em">{z}</span>' for z in ['八字', '紫微', '奇门', '六爻'])
        tools = f'<div style="position:absolute;left:14px;right:14px;top:{y + 8}px;display:flex;align-items:center;gap:8px;z-index:40"><div class="tools" style="flex:1;justify-content:space-between">{tabs}</div></div>'
        y += 52
    vh = 196 if role == 'client' else 168
    if role == 'client':
        main = tile('video', '周师傅', '周', 362, vh, speaking=True, seed=0, small=True)
        pip = tile('video', '我', '林', 92, 122, seed=1, small=True, label='我')
    else:
        main = tile('audio', '林小姐 · 仅语音', '林', 362, vh, speaking=True, small=True)
        pip = tile('video', '我', '周', 92, 122, seed=0, small=True, label='我')
    vid = (f'<div style="position:absolute;left:14px;top:{y + 8}px">{main}<div style="position:absolute;right:10px;top:10px">{pip}</div>'
           f'<div style="position:absolute;right:10px;bottom:10px;padding:3px 8px;font-size:11.5px" class="pill" title="phase2">{ic("desk", 13)}{"师傅案头" if role == "client" else "案头镜头"} <span class="soon" style="font-size:10.5px">即将推出</span></div></div>')
    y += 8 + vh + 10
    chH = 300
    stage = chart_stage(362, chH - 32, role, mobile=True)
    who = f'<span class="who-ink" style="font-size:11px"><i style="background:{SHIFU_INK}"></i>周</span><span class="who-ink" style="font-size:11px"><i style="background:{CLIENT_INK}"></i>林</span>'
    shared = (f'<div class="shared" style="position:absolute;left:14px;top:{y}px;width:362px;height:{chH}px">'
              f'<div style="display:flex;align-items:center;gap:8px;padding:9px 12px 0;font-size:13px;letter-spacing:.08em">共享命盘<span class="sub-en" style="font-size:12px">Shared</span>'
              f'<span style="margin-left:auto;display:flex;gap:10px">{who}</span></div>{stage}</div>')
    y += chH + 8
    tb = f'<div style="position:absolute;left:14px;right:14px;top:{y}px;display:flex;justify-content:center">{ann_toolbar(role, compact=True)}</div>'
    y += 52
    # chat peek
    peek_msg = CONVO[-1]
    txt = peek_msg[3] if role == 'client' else peek_msg[2]
    peek = (f'<div class="card" style="position:absolute;left:14px;right:14px;top:{y}px;height:{H - 76 - y - 8}px;padding:10px 14px;overflow:hidden">'
            f'<div style="display:flex;align-items:center;gap:8px;font-size:13px">{ic("chat", 15, col="#D4AF6E")}对话 <span class="soon">2 条新</span>'
            f'<span style="margin-left:auto" class="tg"><span class="{"on" if mode == "mine" else ""}">我的语言</span><span class="{"on" if mode == "both" else ""}">双语</span></span></div>'
            f'<div style="margin-top:8px;font-size:13.5px;line-height:1.55" class="{"en2" if role == "client" else ""}"><span style="opacity:.6">周师傅：</span>{txt}</div></div>')
    segs = [('cam', '视频', True), ('wave', '语音', False), ('photo', '头像', False)]
    if role == 'shifu': segs = [('cam', '视频', True), ('wave', '语音', False), ('photo', '头像', False)]
    seg = ''.join(f'<span class="{"on" if on else ""}" style="padding:6px 8px;gap:4px;font-size:12.5px">{ic(i, 13)}{z}</span>' for i, z, on in segs) + f'<span class="off" style="padding:6px 6px">{ic("cube", 13)}</span>'
    cb = (f'<div class="cb" style="height:76px;gap:8px;padding:0 10px;justify-content:space-between">'
          f'<div class="cbtn on" style="min-width:40px"><div class="o" style="width:40px;height:40px">{ic("mic", 18)}</div></div><div class="seg" style="padding:2px">{seg}</div>'
          f'<div class="cbtn" style="min-width:40px"><div class="o" style="width:40px;height:40px">{ic("flag" if role == "shifu" else "more", 18)}</div></div>'
          f'<div class="cbtn endc" style="min-width:46px"><div class="o" style="width:46px">{ic("end", 18)}</div></div></div>')
    return '<div class="m" style="position:absolute;inset:0">' + bgimg('bg-ink-stars.jpg', .3) + hdr + tools + vid + shared + tb + peek + cb + grain() + '</div>'
