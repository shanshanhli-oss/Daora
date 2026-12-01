# -*- coding: utf-8 -*-
"""contact sheet → ../overview.png"""
import os
from PIL import Image, ImageDraw, ImageFont
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.dirname(HERE)
FZ = '/usr/share/fonts/opentype/noto/NotoSerifCJK-Regular.ttc'
f_t = ImageFont.truetype(FZ, 40); f_s = ImageFont.truetype(FZ, 18); f_l = ImageFont.truetype(FZ, 15)
GROUPS = [
 ('1 · 入口 Hub entry', ['hub-client-1440', 'hub-client-390', 'hub-shifu-1440', 'hub-shifu-390']),
 ('2 · 咨询前测试 Pre-call test', ['precall-1-testing-1440', 'precall-2-ready-billing-1440', 'precall-3-failed-1440', 'precall-1-testing-390', 'precall-2-ready-billing-390', 'precall-3-failed-390']),
 ('3–4 · 咨询室 Live room', ['room-desktop-client-1440', 'room-desktop-shifu-1440', 'room-mobile-client-390', 'room-mobile-shifu-390', 'media-switcher-1440', 'annotation-sync-1440']),
 ('5 · 翻译 Translation', ['translation-toggle-1440', 'translation-mine-390', 'translation-both-390']),
 ('6 · 反馈 / 举报 Feedback · Report', ['feedback-1-form-1440', 'feedback-1-form-390', 'feedback-2-statuses-1440', 'report-1-form-shifu-1440', 'report-1-form-shifu-390', 'report-2-statuses-1440', 'report-3-user-notice-390']),
 ('7 · 授权 Consent', ['consent-settings-1440', 'consent-settings-390', 'precall-1-testing-1440']),
]
DW, DH, MW, MH = 480, 300, 150, 324
W = 2000; pad = 50
rows = []
y = 140
layout = []
for title, names in GROUPS:
    layout.append(('t', title, pad, y)); y += 44
    x = pad; rowh = 0
    for n in names:
        im = Image.open(os.path.join(OUT, n + '.png')).convert('RGB')
        mob = im.width < 500
        tw, th = (MW, MH) if mob else (DW, DH)
        sc = tw / im.width; im2 = im.resize((tw, int(im.height * sc)), Image.LANCZOS).crop((0, 0, tw, min(th, int(im.height * sc))))
        if x + tw > W - pad: x = pad; y += rowh + 70; rowh = 0
        layout.append(('i', im2, x, y, n)); x += tw + 26; rowh = max(rowh, th)
    y += rowh + 90
H = y + 40
sheet = Image.new('RGB', (W, H), (10, 10, 12)); d = ImageDraw.Draw(sheet)
d.text((pad, 40), 'DAORA · 师傅连线中枢 v1 · Master Connect and two-sided room', font=f_t, fill=(242, 232, 213))
d.text((pad, 94), '设计稿，仅供 Holly 审阅，未写任何产品代码 · Design only · 28 Nov 2026 · 人物、时间、价格均为示例', font=f_s, fill=(212, 175, 110))
for it in layout:
    if it[0] == 't': d.text((it[2], it[3]), it[1], font=f_s, fill=(212, 175, 110))
    else:
        _, im2, x, yy, n = it
        sheet.paste(im2, (x, yy)); d.rectangle([x - 1, yy - 1, x + im2.width, yy + im2.height], outline=(60, 56, 48))
        words = (n + '.png').split('-'); lines = ['']
        for wd in words:
            t = (lines[-1] + '-' + wd) if lines[-1] else wd
            if d.textlength(t, font=f_l) > im2.width and lines[-1]: lines.append('-' + wd)
            else: lines[-1] = t
        for k, ln in enumerate(lines): d.text((x, yy + im2.height + 6 + k * 19), ln, font=f_l, fill=(200, 192, 176))
sheet.save(os.path.join(OUT, 'overview.png')); print(sheet.size)
