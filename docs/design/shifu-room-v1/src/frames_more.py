# -*- coding: utf-8 -*-
"""Translation, media, annotation, feedback/refund, report/ban, consent. DESIGN MOCK ONLY."""
from parts import *  # noqa
import frames_room as R
from frames_flow import tiba2

def board(title, en, sub, inner):
    return (bgimg('bg-ink-stars.jpg', .25, top=0, h=900) + f'<div class="board" style="position:relative">'
            f'<div class="bt"><span class="h">{title}</span><span class="e">{en}</span></div><div class="bsub">{sub}</div>{inner}</div>' + grain())

def cap(z, e): return f'<div class="cap">{z}<span class="en2">{e}</span></div>'

def phone(inner_html, h=844):
    return f'<div class="phone" style="height:{h}px"><div class="m" style="position:absolute;inset:0">{inner_html}</div></div>'

# ---------------- translation ----------------
def translation_board():
    cols = [('客户 · 只看我的语言', 'Client · Only my language', chat_panel(310, 720, 'client', 'mine')),
            ('客户 · 双语对照', 'Client · Both languages', chat_panel(310, 720, 'client', 'both')),
            ('师傅 · 只看我的语言', 'Master · Only my language', chat_panel(310, 720, 'shifu', 'mine')),
            ('下载对话记录', 'Download conversation', chat_panel(310, 720, 'client', 'both', dl_open=True))]
    inner = '<div style="display:flex;gap:24px">' + ''.join(f'<div>{cap(a, b)}{c}</div>' for a, b, c in cols) + '</div>'
    inner += ('<div class="note2" style="max-width:1300px;margin-top:22px">切换只改变自己的屏幕，不影响对方。默认：客户「只看我的语言」，师傅「双语对照」（方便核对术语）。译文前有「已翻译 · Translated」小字；双语模式下原文在上、译文在虚线下。'
              '命理术语（如 戊寅、午火）保留汉字，不硬译。翻译是机器翻译，可能有出入。下载的记录是客户自己的副本：PDF 含双语、时间和命盘标注截图，TXT 为纯文字。'
              '<br><span class="en2" style="font-size:14px">Switching only changes your own screen. Chart terms keep their Chinese characters. The download is the client’s own copy.</span></div>')
    return board('翻译切换', 'Translation toggle', '对话气泡 + 实时翻译。两种显示：只看我的语言 / 双语对照。示例对话：林小姐说英文，周师傅说中文。', inner)

def m_chat(mode='mine'):
    hdr = (f'<div class="mh2"><span>{ic("back", 18)}</span><span style="font-size:15px">对话</span><span class="sub-en">Chat</span>'
           f'<div class="rt"><span class="timer"><b>12:08</b></span><span style="opacity:.85">{ic("dl", 19)}</span></div></div>')
    tg = (f'<div style="position:absolute;left:14px;right:14px;top:66px;display:flex;align-items:center;gap:8px">{ic("lang", 16, col="#D4AF6E")}'
          f'<div class="tg"><span class="{"on" if mode == "mine" else ""}">只看我的语言</span><span class="{"on" if mode == "both" else ""}">双语对照</span></div>'
          f'<span class="tiny" style="margin-left:auto">{"Only mine" if mode == "mine" else "Both"}</span></div>')
    body = f'<div class="allow-clip" style="position:absolute;left:14px;right:14px;top:112px;bottom:150px;overflow:hidden;-webkit-mask-image:linear-gradient(180deg,transparent 0,#000 40px,#000 88%,transparent)"><div style="padding-top:{20 if mode == "mine" else 0}px">{chat_msgs("client", mode, last=4 if mode == "mine" else 3)}</div></div>'
    foot = (f'<div style="position:absolute;left:14px;right:14px;bottom:84px"><div class="inbox"><span class="en2" style="opacity:.55;flex:1">Type a message · 自动译成中文</span>{ic("mic", 16)}</div>'
            f'<div class="tiny" style="margin-top:6px">机器翻译，可能有出入；长按可看原文。</div></div>')
    cb = (f'<div class="cb" style="height:72px;gap:18px"><div class="cbtn on"><div class="o" style="width:40px;height:40px">{ic("mic", 18)}</div></div>'
          f'<div class="cbtn"><div class="o" style="width:40px;height:40px">{ic("eye", 18)}</div></div><span class="tiny">回到命盘</span>'
          f'<div class="cbtn endc"><div class="o" style="width:46px;height:40px">{ic("end", 18)}</div></div></div>')
    return '<div class="m" style="position:absolute;inset:0">' + hdr + tg + body + foot + cb + grain() + '</div>'

# ---------------- media switcher ----------------
def media_board():
    def col(title, en, t, note):
        return f'<div>{cap(title, en)}{t}<div class="note2" style="max-width:300px">{note}</div></div>'
    row1 = '<div style="display:flex;gap:24px">' + ''.join([
        col('视频', 'Live video', tile('video', '示例 · 周师傅', '周', 300, 220, speaking=True), '对方看到实时画面。说话时边框泛起一圈淡金。'),
        col('仅语音', 'Audio only', tile('audio', '示例 · 林小姐 · 仅语音', '林', 300, 220, speaking=True), '摄像头关闭。对方看到你的字号头像和一条安静的声纹。'),
        col('头像', 'Profile photo', tile('photo', '示例 · 林小姐 · 头像', '林', 300, 220), '只显示你选的头像，声音照常。适合不想露脸的时候。'),
        col('3D 数字人', '3D avatar', f'<div class="slot2" style="width:300px;height:220px">{ic("cube", 26)}<span class="t1">3D 数字人模式</span><span class="soon">即将推出 · Coming later</span><span class="t2">第二阶段 · 只留位置</span></div>', '第二阶段：用 3D 数字人代替真人画面。这一版只占位，不可点。')]) + '</div>'
    seg = R.control_bar('client', 'audio').replace('class="cb"', 'class="cb" style="position:relative;border-radius:16px;width:1100px"')
    row2 = (f'<div style="margin-top:40px">{cap("控制条 · 我的画面", "Control bar · My media (audio selected)")}{seg}</div>'
            f'<div style="display:flex;gap:40px;margin-top:40px;align-items:flex-start"><div>{cap("师傅案头镜头", "Master desk camera · Phase 2")}'
            f'<div class="slot2" style="width:420px;height:200px">{ic("desk", 28)}<span class="t1">案头镜头 · Desk camera</span><span class="soon">即将推出 · Coming later</span>'
            f'<span class="t2">第二路摄像头：桌上的水晶、香与法器</span><span class="btn sm dis" style="margin-top:6px">{ic("cam", 14)}添加镜头</span></div>'
            f'<div class="note2" style="max-width:420px">第二阶段。师傅端在左栏留位，客户端在师傅画面下方留同样大小的位置，都显示为灰色「即将推出」。</div></div>'
            f'<div style="max-width:560px">{cap("规则与动效", "Rules and motion")}<div class="p" style="font-size:14px;line-height:1.9">'
            f'· 双方各自切换，随时可换，不需要对方同意；切换时对方屏幕出现一行小字「林小姐 切换为仅语音」，3 秒后淡出。<br>'
            f'· 切换不影响计费和翻译。<br>· 动效：画面与头像之间 240 ms 交叉淡化；说话时金边呼吸 1.6 s 一次。<br>'
            f'· <b class="gold" style="font-weight:400">减少动态</b>：直接换图，不淡化；说话时金边常亮，不呼吸；声纹改为静态三条。</div></div></div>')
    return board('画面切换', 'Media switcher', '每一方都可以选：实时视频 / 仅语音 / 静态头像。3D 数字人为第二阶段占位。', row1 + row2)

# ---------------- annotation ----------------
def annotate_board():
    big = shared_panel(676, 720, 'client')
    states = ''.join(f'<div style="display:flex;align-items:center;gap:10px;padding:10px 0;border-top:1px solid rgba(242,232,213,.08)">{d}<div><div style="font-size:15px">{z}</div><div class="tiny">{e}</div></div></div>' for d, z, e in [
        ('<i class="dotj"></i>', '已同步 · Synced', '双方屏幕一致'),
        ('<i class="dotg"></i>', '同步中 · Syncing', '刚画的一笔正在送达，笔迹先显示为半透明'),
        ('<i class="doto"></i>', '暂时断开 · Reconnecting', '你还可以继续标注，恢复后自动补上；不计入额外费用')])
    tools = ''.join(f'<div style="display:grid;grid-template-columns:34px 1fr;gap:10px;padding:9px 0">{ic(i, 20, col="#D4AF6E")}<div><div style="font-size:15px">{z} <span class="sub-en">{e}</span></div><div class="tiny">{d}</div></div></div>' for i, z, e, d in [
        ('tap', '点选', 'Tap', '点一个字，对方屏幕同一处泛起一圈涟漪'), ('circle', '圈画', 'Circle', '手绘圈，像毛笔圈注'), ('pen', '手写', 'Draw', '自由画线、箭头'),
        ('text', '文字', 'Note', '在盘上贴一张小签，可写中文或英文，会自动翻译'), ('erase', '擦除', 'Erase', '只能擦自己的标注'), ('undo', '撤销', 'Undo', '撤销自己的上一笔')])
    legend = (f'<div style="display:flex;gap:18px;margin:6px 0 14px"><span class="who-ink" style="font-size:14px"><i style="background:{SHIFU_INK};width:14px;height:14px"></i>师傅 · 金 #D4AF6E</span>'
              f'<span class="who-ink" style="font-size:14px"><i style="background:{CLIENT_INK};width:14px;height:14px"></i>客户 · 玉 #5FB394</span></div>')
    side = (f'<div style="width:520px">{cap("每人一种颜色", "Colour per person")}{legend}<div class="tiny" style="margin-bottom:14px">玉色由 #469577 提亮到 #5FB394，在墨底上更清楚；每笔旁都有名字小签，色弱也分得清。</div>'
            f'{cap("工具", "Tools")}{tools}<div style="margin-top:18px">{cap("同步状态", "Sync indicator")}{states}</div>'
            f'<div style="margin-top:18px">{cap("动效", "Motion")}<div class="tiny" style="opacity:.85">笔迹像毛笔一样画出（stroke-dashoffset 300 ms）；涟漪 600 ms 淡出。<br><b class="gold" style="font-weight:400">减少动态</b>：笔迹直接出现，涟漪改为静态细圈，2 秒后消失。</div></div></div>')
    sw = (f'<div style="margin-top:30px">{cap("师傅切换工具时", "When the master switches tool")}'
          f'<div class="panel" style="padding:14px 18px;display:flex;align-items:center;gap:14px;width:676px"><span class="pill g">师傅切换到 紫微</span><span class="tiny" style="opacity:.9">客户屏幕上方出现一行：「周师傅 打开了紫微斗数 · 标注已分页保存」</span></div></div>')
    return board('共享工具 · 同步标注', 'Shared tool and live annotation', '林小姐的命盘在双方屏幕同步显示，任何一方都能点选、圈画、手写和贴文字签。',
                 f'<div style="display:flex;gap:48px"><div>{cap("客户屏幕", "Client view")}{big}{sw}</div>{side}</div>')

# ---------------- feedback / refund ----------------
REASONS = [('线路不佳', 'Bad line'), ('所问非所答', 'The answer didn’t address my question'), ('未能沟通 / 解决', 'We couldn’t communicate or solve the issue'), ('翻译不佳', 'Poor translation')]
def feedback_form(w, mobile=False, checked=(0, 3)):
    rs = ''.join(f'<div class="cbx{" on" if i in checked else ""}"><span class="bx">{ic("check", 14, 2.4) if i in checked else ""}</span><span>{z}<span class="en2">{e}</span></span></div>' for i, (z, e) in enumerate(REASONS))
    grid = '1fr' if mobile else '1fr 1fr'
    labels = ['不太好', '一般', '还行', '挺好', '很好']
    rate = '<div class="rate">' + ''.join(f'<i class="{"f" if k < 2 else ""}"></i>' for k in range(5)) + f'<span class="tiny" style="margin-left:6px">{labels[1]} · Fair</span></div>'
    return (f'<div style="width:{w}px">'
            f'<div class="h3">整体感受 <span class="sub-en">How did it feel overall?</span></div><div style="margin:12px 0 26px">{rate}</div>'
            f'<div class="h3">有哪里不顺利吗？ <span class="sub-en">Anything that didn’t go well?</span></div><div class="tiny" style="margin:4px 0 12px">可多选，也可以都不选 · Tick any, or none</div>'
            f'<div style="display:grid;grid-template-columns:{grid};gap:10px">{rs}</div>'
            f'<div class="h3" style="margin-top:24px">想补充的话 <span class="tiny">（可选）</span></div>'
            f'<div class="ta" style="margin-top:10px">比如：中间断了两次，后半段听不太清…… <span class="en2">e.g. the line dropped twice…</span></div>'
            f'<div class="cbx on" style="margin-top:18px"><span class="bx">{ic("check", 14, 2.4)}</span><span>请平台看看能否退还本次费用<span class="en2">Ask DAORA to review a refund of this call fee (£45 示例)</span></span></div>'
            f'<div class="tiny" style="margin-top:12px">我们会查看这次通话的连接记录和对话文字，3 个工作日内 {EX} 回复你。</div></div>')

def feedback_desktop():
    left = (f'<div class="card" style="position:absolute;left:150px;top:96px;width:760px;padding:30px 34px">'
            f'<div class="kicker">咨询结束 · SESSION ENDED</div><div class="h2" style="margin-top:6px">谢谢你，今天聊得怎么样？</div>'
            f'<div class="en2" style="font-size:16px;opacity:.65;margin-bottom:22px">Thank you. How was today’s session?</div>{feedback_form(692)}'
            f'<div style="display:flex;gap:12px;margin-top:22px"><span class="btn">提交 · Submit</span><span class="btn quiet">先跳过 · Skip</span></div></div>')
    right = (f'<div style="position:absolute;left:950px;top:96px;width:340px;display:flex;flex-direction:column;gap:16px">'
             f'<div class="card" style="padding:22px"><div style="display:flex;gap:14px;align-items:center">{monogram("周", 50)}<div><div style="font-size:17px">示例 · 周师傅</div><div class="tiny">八字 · 28 分 40 秒 · 今天 19:30</div></div></div>'
             f'<div class="hair" style="margin:16px 0"></div><div class="tiny">本次费用 £45 {EX}</div><div class="tiny">计费 19:30:24 – 19:59:04</div></div>'
             f'<div class="card" style="padding:22px"><div style="font-size:16px">对话记录 <span class="sub-en">Your record</span></div><div class="tiny" style="margin:6px 0 12px">双语原文与译文、时间、命盘标注截图。这是你自己的记录。</div>'
             f'<div style="display:flex;gap:8px"><span class="btn sm">{ic("dl", 14)}PDF</span><span class="btn sm ghost">{ic("dl", 14)}TXT</span></div></div>'
             f'<div class="tiny" style="padding:0 6px">反馈不会影响你以后预约任何师傅。</div></div>')
    return bgimg('bg-inkpeaks.jpg', .45) + '<div class="veil"></div>' + R_header('咨询反馈', 'Feedback') + left + right + grain()

def R_header(z, e):
    return (f'<div class="rh"><div class="brand"><i>道</i>DAORA</div><div class="sep"></div><span style="font-size:14px;letter-spacing:.16em;color:#D4AF6E">{z}</span>'
            f'<span class="sub-en">{e}</span><div class="right"><span class="btn sm quiet">{ic("x", 15)}</span></div></div>')

def m_feedback():
    hdr = f'<div class="mh2"><span>{ic("x", 18)}</span><span style="font-size:15px">咨询反馈</span><span class="sub-en">Feedback</span></div>'
    c = (f'<div style="padding:72px 16px 0"><div class="h2" style="font-size:20px">谢谢你，今天聊得怎么样？</div><div class="en2" style="font-size:15px;opacity:.65;margin-bottom:20px">How was today’s session?</div>'
         f'{feedback_form(358, True)}<div style="display:flex;flex-direction:column;gap:10px;margin-top:20px"><span class="btn" style="justify-content:center">提交 · Submit</span>'
         f'<span class="btn quiet" style="justify-content:center">先跳过 · Skip</span></div><div class="tiny" style="margin-top:12px">反馈不会影响你以后预约任何师傅。</div></div><div style="height:260px"></div>')
    return '<div class="m" style="position:absolute;inset:0">' + hdr + f'<div class="content">{c}{grain()}</div>' + hulu_tip('想说什么都可以，<b>慢慢写</b>。') + '</div>'

def status_card(title, en, steps, msg, msg_en, tag, w=300):
    st = ''
    for k, (t, d, s) in enumerate(steps):
        st += f'<div class="step {s}"><div class="n">{ic("check", 12, 2.6) if s == "done" else k + 1}</div><div><div class="stt">{t}</div><div class="std">{d}</div></div></div>'
    return (f'<div class="card" style="width:{w}px;padding:20px 20px 22px"><div style="display:flex;align-items:center;gap:10px;margin-bottom:4px"><span class="h3" style="font-size:17px">{title}</span>{tag}</div>'
            f'<div class="sub-en" style="font-size:14px;margin-bottom:16px">{en}</div><div class="steps">{st}</div>'
            f'<div class="panel" style="padding:14px 14px;margin-top:6px"><div style="font-size:14px;line-height:1.8">{msg}</div><div class="en2" style="font-size:13.5px;opacity:.65;margin-top:6px;line-height:1.55">{msg_en}</div></div></div>')

def feedback_statuses():
    S = lambda a, b, c, o=('有结果', 'Outcome'): [('已提交', 'Submitted · 19:42', a), ('审核中', 'Under review', b), (o[0], o[1], c)]
    cards = [
        status_card('已提交', 'Submitted', S('now', '', ''), '谢谢你告诉我们。我们会查看这次通话的连接记录和对话文字，3 个工作日内 <span class="ex">示例</span> 回复你。',
                    'Thank you for telling us. We’ll look at the connection log and the chat text and reply within 3 working days.', '<span class="pill g">已提交</span>'),
        status_card('审核中', 'Under review', S('done', 'now', ''), '正在查看。需要的话，我们会请你补充一两句。期间你的账号和其他预约都不受影响。',
                    'We’re looking into it. We may ask you a question or two. Your account and other bookings carry on as normal.', '<span class="pill g">审核中</span>'),
        status_card('已退款', 'Refunded', S('done', 'done', 'done', ('已退款', 'Refunded · 12 月 1 日 示例')), '我们看到这次通话线路断了好几次，已把 £45 <span class="ex">示例</span> 退回你的原付款方式，一般 3–5 个工作日 <span class="ex">示例</span> 到账。抱歉这次没能好好聊。',
                    'The line dropped several times, so we’ve refunded £45 to your original payment method, usually within 3–5 working days. We’re sorry the session didn’t go smoothly.', '<span class="pill j">已退款</span>'),
        status_card('未退款', 'Not refunded', S('done', 'done', 'done', ('未退款', 'Not refunded · 附说明')), '我们查看了连接记录和对话文字：线路整体稳定，师傅也回应了你提出的问题，所以这次没有退款。你的意见已经转给师傅，帮助他改进。还有想补充的，可以直接回复我们。',
                    'The line was steady overall and the master did respond to your question, so there’s no refund this time. We’ve passed your comments on to help them improve. You’re welcome to reply with anything more.', '<span class="pill">未退款</span>')]
    inner = '<div style="display:flex;gap:24px;align-items:flex-start">' + ''.join(cards) + '</div>'
    rec = (f'<div style="margin-top:40px">{cap("在「我的咨询」里看到的状态", "How it shows in Past consultations")}<div class="panel" style="padding:6px 20px;width:1000px">'
           + ''.join(f'<div style="display:grid;grid-template-columns:140px 1fr 160px;gap:12px;align-items:center;padding:12px 0;border-top:{"0" if k == 0 else "1px solid rgba(242,232,213,.08)"}"><span class="tiny">{d}</span><span>{n}</span>{p}</div>'
                     for k, (d, n, p) in enumerate([('11 月 28 日', '示例 · 周师傅 · 八字', '<span class="pill g">反馈审核中</span>'), ('11 月 12 日', '示例 · 周师傅 · 八字', '<span class="pill j">已退款 £45 示例</span>'), ('10 月 30 日', '示例 · 何师傅 · 六爻', '<span class="pill">反馈已处理</span>')]))
           + '</div><div class="note2">状态变化时发一条站内消息（不推送营销内容）。未退款时语气平和，说明看了什么、为什么，并留回复入口。</div></div>')
    return board('反馈与退款 · 状态', 'Feedback and refund · statuses', '已提交 → 审核中 → 已退款 / 未退款。每一步都告诉客户发生了什么，语气平和，不催、不辩。', inner + rec)

# ---------------- report / ban (师傅) ----------------
RREASONS = [('辱骂', 'Swearing'), ('人身攻击', 'Personal attacks'), ('不尊重', 'Disrespect')]
EVID = [('21:07', '［不当用语，已遮挡］'), ('21:08', '你们这些人就是……［已遮挡］'), ('21:09', '［对师傅的人身攻击，已遮挡］')]
def report_form(w, mobile=False):
    rs = ''.join(f'<div class="cbx{" on" if i in (0, 2) else ""}"><span class="bx">{ic("check", 14, 2.4) if i in (0, 2) else ""}</span><span>{z}<span class="en2">{e}</span></span></div>' for i, (z, e) in enumerate(RREASONS))
    ev = ''.join(f'<div style="display:grid;grid-template-columns:52px 1fr;gap:8px;padding:8px 0;border-top:1px solid rgba(242,232,213,.08);font-size:13.5px"><span class="tiny">{t}</span><span>陈先生：{m}</span></div>' for t, m in EVID)
    return (f'<div style="width:{w}px"><div class="h3">原因 <span class="sub-en">Reason</span></div><div class="tiny" style="margin:4px 0 10px">可多选</div>'
            f'<div style="display:grid;grid-template-columns:{"1fr" if mobile else "1fr 1fr 1fr"};gap:10px">{rs}</div>'
            f'<div style="display:flex;align-items:center;gap:10px;margin-top:22px"><span class="h3">已自动附上的对话</span><span class="pill j" style="font-size:12px">{ic("check", 12, 2.4)}3 条 · 含原文</span></div>'
            f'<div class="panel" style="padding:4px 14px;margin-top:10px">{ev}<div class="tiny" style="padding:8px 0">前后各 2 分钟的对话也一并附上，只有平台审核同事能看到。</div></div>'
            f'<div class="h3" style="margin-top:20px">补充说明 <span class="tiny">（可选）</span></div><div class="ta" style="margin-top:8px;min-height:64px">想补充的情况……</div>'
            f'<div style="display:flex;align-items:center;gap:12px;margin-top:18px"><span class="sw on"></span><div><div style="font-size:14.5px">同时结束本次咨询</div><div class="tiny">End this session now · 已进行的时长照常结算 {EX}</div></div></div></div>')

def report_desktop():
    bgroom = f'<div style="position:absolute;inset:0;filter:blur(7px) brightness(.45)">{R.room_desktop("shifu")}</div>'
    sheet = (f'<div class="card gl" style="position:absolute;right:0;top:0;bottom:0;width:600px;border-radius:0;padding:30px 34px;overflow:hidden">'
             f'<div style="display:flex;align-items:center;gap:10px">{ic("flag", 20, col="#D4AF6E")}<span class="h2" style="font-size:22px">举报这位用户</span><span class="sub-en">Report this user</span><span style="margin-left:auto;opacity:.7">{ic("x", 18)}</span></div>'
             f'<div class="tiny" style="margin:6px 0 20px">示例 · 陈先生 · 六爻 · 今天 21:00 · 平台会单独处理，你不需要和用户争执。</div>'
             f'{report_form(532)}<div style="display:flex;gap:12px;margin-top:22px"><span class="btn">提交举报 · Submit</span><span class="btn quiet">取消</span></div></div>')
    return bgroom + sheet

def m_report():
    hdr = f'<div class="mh2"><span>{ic("x", 18)}</span><span style="font-size:15px">举报这位用户</span><span class="sub-en">Report</span></div>'
    c = (f'<div style="padding:72px 16px 0"><div class="tiny" style="margin-bottom:18px">示例 · 陈先生 · 六爻 · 今天 21:00<br>平台会单独处理，你不需要和用户争执。</div>{report_form(358, True)}'
         f'<div style="display:flex;flex-direction:column;gap:10px;margin-top:20px"><span class="btn" style="justify-content:center">提交举报 · Submit</span><span class="btn quiet" style="justify-content:center">取消</span></div></div><div style="height:120px"></div>')
    return '<div class="m" style="position:absolute;inset:0">' + hdr + f'<div class="content">{c}{grain()}</div></div>'

def user_notice(w, kind='warn', mobile=False):
    T = {'warn': ('关于你最近一次咨询的提醒', 'A note about your recent consultation',
                  '在 11 月 28 日 <span class="ex">示例</span> 的咨询中，有些话让师傅感到不被尊重。DAORA 希望每一次连线，双方都能安心交流。这次只是提醒，你的账号可以照常使用。',
                  'During your consultation on 28 November, some of what was said left the master feeling disrespected. We want every session to feel safe for both sides. This is only a reminder; your account works as normal.'),
         'restrict': ('暂时无法预约新的咨询', 'New bookings are paused for now',
                      '因为咨询中再次出现辱骂，你的账号 7 天 <span class="ex">示例</span> 内不能预约新的咨询，其他功能照常。12 月 5 日 <span class="ex">示例</span> 自动恢复。',
                      'Because swearing came up again in a consultation, you can’t book new sessions for 7 days. Everything else works as normal. Bookings reopen on 5 December.'),
         'ban': ('你的账号已停用', 'Your account has been closed',
                 '多次提醒后，咨询中仍出现人身攻击，我们停用了这个账号。已付款未进行的咨询会全额退回。',
                 'After several reminders, personal attacks continued in consultations, so we’ve closed this account. Any paid sessions that haven’t happened will be refunded in full.')}[kind]
    btn2 = '说明情况 · Tell us your side' if kind != 'ban' else '申诉 · Appeal'
    return (f'<div class="card" style="width:{w}px;padding:{20 if mobile else 26}px"><div style="display:flex;align-items:center;gap:10px">{ic("shield", 20, col="#D4AF6E")}<span class="h3" style="font-size:{16 if mobile else 18}px">{T[0]}</span></div>'
            f'<div class="sub-en" style="font-size:14px;margin:2px 0 14px">{T[1]}</div><div style="font-size:14.5px;line-height:1.85">{T[2]}</div>'
            f'<div class="en2" style="font-size:14px;opacity:.65;line-height:1.6;margin-top:8px">{T[3]}</div>'
            f'<div style="display:flex;gap:10px;margin-top:16px;flex-wrap:wrap"><span class="btn sm">我知道了 · Understood</span><span class="btn sm quiet">{btn2}</span></div>'
            f'<div class="tiny" style="margin-top:10px">如果你觉得有误会，可以告诉我们，我们会再看一遍。</div></div>')

def report_statuses():
    S = lambda c, ct, cd: [('已收到', 'Received · 21:12', 'done'), ('平台审核', 'Reviewing the attached chat', 'done'), (ct, cd, c)]
    cards = [
        status_card('已收到', 'Received', [('已收到', 'Received · 21:12', 'now'), ('平台审核', '一般 1 个工作日 示例', ''), ('处理结果', 'Outcome', '')],
                    '谢谢你告诉我们。对话已附上，我们会尽快看。这段时间你不需要再和这位用户联系。', 'Thank you. The chat is attached and we’ll look soon. You don’t need to contact this user meanwhile.', '<span class="pill g">已收到</span>'),
        status_card('已发出提醒', 'Warning issued', S('done', '已发出提醒', '用户收到一封平和的提醒'), '我们给这位用户发了提醒。你以后可以选择不再接他的预约。', 'We’ve sent this user a reminder. You can choose not to take their bookings again.', '<span class="pill j">提醒</span>'),
        status_card('账号受限', 'Account restricted', S('done', '账号受限 7 天 示例', '期间不能预约'), '这位用户 7 天 <span class="ex">示例</span> 内不能预约新的咨询。', 'This user can’t book new sessions for 7 days.', '<span class="pill g">受限</span>'),
        status_card('已停用', 'Banned', S('done', '账号已停用', '多次提醒后仍发生'), '这位用户的账号已停用。谢谢你帮我们守住这个空间。', 'This user’s account has been closed. Thank you for helping keep this space safe.', '<span class="pill r">停用</span>')]
    row1 = f'{cap("师傅看到的状态", "What the master sees")}<div style="display:flex;gap:24px;align-items:flex-start">' + ''.join(cards) + '</div>'
    row2 = (f'<div style="margin-top:44px">{cap("被举报的用户看到的通知", "What the reported user sees · calm notice")}<div style="display:flex;gap:24px;align-items:flex-start">'
            + user_notice(420, 'warn') + user_notice(400, 'restrict') + user_notice(400, 'ban') + '</div>'
            + '<div class="note2" style="max-width:1260px">通知不写师傅的名字，不复述原话，不用「违规」「处罚」等重字；只说发生了什么、现在怎样、可以怎么做。每一级都保留「说明情况 / 申诉」入口。</div></div>')
    return board('举报与安全 · 状态', 'Report and safety · statuses', '已收到 → 已发出提醒 / 账号受限 / 已停用。对话证据自动附上，由平台处理。', row1 + row2)

def m_user_notice():
    hdr = '<div class="mh2"><div class="brand"><i>道</i>DAORA</div><span class="cur">消息</span></div>'
    c = f'<div style="padding:80px 16px 0;min-height:844px">{user_notice(358, "warn", True)}</div>'
    return ('<div class="m" style="position:absolute;inset:0">' + bgimg('bg-inkpeaks.jpg', .35, top=0, h=700) + hdr + f'<div class="content">{c}{grain()}</div>'
            + m_tabs_plain() + '</div>')

def m_tabs_plain(active='更多'):
    t = ''.join(f'<div class="{"on" if n == active else ""}"><span>{c}</span>{n}</div>' for c, n in [('空', '我的空间'), ('问', '一事一问'), ('盘', '命盘'), ('卜', '占卜'), ('⋯', '更多')])
    return f'<div class="tabs">{t}</div>'

# ---------------- consent ----------------
CONSENT = [
    ('这是什么', 'What this is', '打开后，你和师傅的咨询对话（文字和语音转写）可以用来训练、改进 DAORA 的模型，比如让翻译和解读更贴切。',
     'If you turn this on, your consultation conversations (text and voice transcripts) can be used to train and improve DAORA’s models, for example to make translation and readings fit better.'),
    ('怎么保护你', 'How you’re protected', '使用前，我们会先去掉能认出你的信息：姓名、出生日期和时间、地点、联系方式、照片和声音。',
     'Before use, we remove anything that could identify you: your name, birth date and time, places, contact details, photos and voice.'),
    ('不打开也没关系', 'Leaving it off is fine', '默认关闭。关闭不影响咨询、价格或任何功能。',
     'It’s off by default. Leaving it off changes nothing about your consultations, prices or features.'),
    ('随时可以收回', 'You can withdraw at any time', '在这里关掉就行。关掉后，以后的对话不再使用；还没用于训练的记录会删除。',
     'Just switch it off here. After that, future conversations aren’t used, and records not yet used for training are deleted.'),
]
def consent_block(w, on=False, mobile=False):
    items = ''.join(f'<div style="padding:12px 0;border-top:1px solid rgba(242,232,213,.08)"><div style="font-size:15px">{z} <span class="sub-en">{e}</span></div>'
                    f'<div style="font-size:14px;line-height:1.8;opacity:.9;margin-top:4px">{a}</div><div class="en2" style="font-size:13.5px;opacity:.62;line-height:1.55;margin-top:2px">{b}</div></div>' for z, e, a, b in CONSENT)
    return (f'<div class="card" style="width:{w}px;padding:{20 if mobile else 26}px">'
            f'<div style="display:flex;align-items:center;gap:14px"><div style="flex:1"><div class="h3" style="font-size:{16 if mobile else 18}px">用我的对话帮助改进 DAORA</div>'
            f'<div class="sub-en" style="font-size:14px">Use my conversations to help improve DAORA · optional</div></div><span class="sw{" on" if on else ""}"></span></div>'
            f'<div class="tiny" style="margin:8px 0 12px">当前：{"已打开 · On（11 月 28 日 示例 打开）" if on else "关闭（默认）· Off (default)"}</div>{items}'
            f'<div style="display:flex;gap:10px;align-items:center;margin-top:12px;flex-wrap:wrap"><span class="legal">待法务审阅 · Needs legal review</span><span class="tiny">措辞为草稿，上线前需法务确认</span></div></div>')

def consent_settings():
    side = ''.join(f'<div style="padding:10px 14px;border-radius:10px;font-size:15px;{"color:#D4AF6E;background:rgba(212,175,110,.08);box-shadow:inset 0 0 0 1px rgba(212,175,110,.4)" if n == "隐私" else "opacity:.75"}">{n}</div>'
                   for n in ['账号', '命盘设置', '语言', '隐私', '通知', '付款'])
    more = (f'<div class="card" style="width:640px;padding:22px 26px;margin-top:20px"><div class="h3" style="font-size:16px">我的对话记录 <span class="sub-en">My conversation records</span></div>'
            f'<div class="tiny" style="margin:6px 0 14px">平台保存对话记录 90 天 {EX}，用于处理反馈和安全问题，之后删除。（保存期限待定）</div>'
            f'<div style="display:flex;gap:10px"><span class="btn sm ghost">{ic("dl", 14)}下载我的数据</span><span class="btn sm quiet">删除我的对话记录</span></div></div>')
    body = (f'<div style="position:absolute;left:150px;top:110px"><div class="tiny">我的 › 设置 › 隐私 <span class="en2">· Me › Settings › Privacy</span></div><div class="h1" style="font-size:32px;margin-top:10px">隐私</div></div>'
            f'<div style="position:absolute;left:150px;top:210px;width:200px;display:flex;flex-direction:column;gap:6px">{side}</div>'
            f'<div style="position:absolute;left:400px;top:210px">{consent_block(640)}{more}</div>'
            f'<div style="position:absolute;left:1080px;top:210px;width:300px">{cap("撤回确认", "Withdraw · when switching off")}'
            f'<div class="card gl" style="padding:20px"><div class="h3" style="font-size:16px">关闭后不再使用你的对话</div><div class="tiny" style="margin:8px 0 14px;opacity:.85">以后的对话不会用于训练；还没用到的记录会删除。你随时可以再打开。</div>'
            f'<div class="en2 tiny" style="font-size:13px;margin-bottom:14px">Future conversations won’t be used. Records not yet used are deleted.</div>'
            f'<div style="display:flex;gap:8px"><span class="btn sm">确认关闭</span><span class="btn sm quiet">再想想</span></div></div>'
            f'<div class="note2">关闭是一步完成，不挽留、不设门槛。</div></div>')
    return nav_plain() + f'<div class="content" style="height:1060px">{bgimg("bg-ink-stars.jpg", .25, top=0, h=600)}{body}{grain()}</div>'

def nav_plain():
    items = ''.join(f'<a>{n}</a>' for n in ['我的空间', '一事一问', '命盘', '占卜', '通灵', '今日仪式'])
    return f'<div class="nav scrolled"><div class="brand"><i>道</i>DAORA</div><div class="items">{items}<a class="me on">我的</a></div><span class="lang sans">EN</span></div>'

def m_consent():
    hdr = f'<div class="mh2"><span>{ic("back", 18)}</span><span style="font-size:15px">隐私</span><span class="sub-en">Privacy</span></div>'
    c = (f'<div style="padding:72px 16px 0">{consent_block(358, False, True)}'
         f'<div class="card" style="padding:18px;margin-top:16px"><div style="font-size:15px">我的对话记录</div><div class="tiny" style="margin:6px 0 12px">平台保存 90 天 {EX}，用于处理反馈和安全问题。（期限待定）</div>'
         f'<div style="display:flex;gap:8px;flex-wrap:wrap"><span class="btn sm ghost">下载我的数据</span><span class="btn sm quiet">删除记录</span></div></div></div><div style="height:260px"></div>')
    return ('<div class="m" style="position:absolute;inset:0">' + hdr + f'<div class="content">{c}{grain()}</div>'
            + hulu_tip('开不开都可以，<b>随时能改</b>。') + m_tabs_plain() + '</div>')
