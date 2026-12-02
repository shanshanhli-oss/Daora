# -*- coding: utf-8 -*-
"""python3 render.py [all|homes|low|mobile|entry|flow|cast|hulu|compare]"""
import os, sys, subprocess, shutil
from concurrent.futures import ThreadPoolExecutor
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.dirname(HERE)
sys.path.insert(0, HERE)
import build as B
import build_c as BC
from hulu import hulu

def shot(name, out, w, h, transparent=False, scale=1):
    html = os.path.join(HERE, 'html', name + '.html')
    os.makedirs(os.path.dirname(out), exist_ok=True)
    cmd = ['google-chrome', '--headless', '--no-sandbox', '--disable-gpu', '--hide-scrollbars',
           f'--force-device-scale-factor={scale}', f'--window-size={w},{h}', f'--screenshot={out}',
           '--allow-file-access-from-files', '--virtual-time-budget=1500']
    if transparent: cmd.append('--default-background-color=00000000')
    subprocess.run(cmd + [f'file://{html}'], check=True, capture_output=True)
    print('ok', os.path.relpath(out, OUT))

def job(name, out, w, h, body, css='', **kw):
    B.page(name, w, h, body, css); shot(name, os.path.join(OUT, out), w, h, **kw)

ALL = B.A_CSS + B.B_CSS + B.C_CSS + B.FLOW_CSS

def homes():
    job('dir-a-home', 'dir-a-home-1440.png', 1440, 900, B.dir_a_home(), B.A_CSS)
    job('dir-b-home', 'dir-b-home-1440.png', 1440, 900, B.dir_b_home(), B.B_CSS)
    job('dir-c-home', 'dir-c-home-1440.png', 1440, 900, B.dir_c_home(), B.C_CSS)

def low(): job('dir-a-low', 'dir-a-low-day-1440.png', 1440, 900, B.dir_a_low(), B.A_CSS)

def mobile():
    job('dir-a-m', 'dir-a-home-mobile-390.png', 390, 844, B.dir_a_mobile(), B.A_CSS + B.M_CSS)
    job('dir-a-m-intro', 'dir-a-home-mobile-390-intro.png', 390, 844, B.dir_a_mobile(True), B.A_CSS + B.M_CSS)

def entry():
    names = ['1-yishi-yiwen-lake', '2-mingpan-stars', '3-zhanbu-bamboo', '4-tongling-peak', '5-jinri-yishi-incense']
    for i, n in enumerate(names):
        job(f'entry-{n}', f'entry-screens/entry-{n}-1440.png', 1440, 900, B.entry(i))
    cells = ''.join(f'<div><img src="../../entry-screens/entry-{n}-1440.png" style="width:460px;display:block;border-radius:6px"><div style="font-size:15px;letter-spacing:.14em;margin-top:8px">{B.ENTRY[i][0]} · <span style="color:#D4AF6E">{B.ENTRY[i][2]}</span></div></div>' for i, n in enumerate(names))
    body = ('<div style="padding:40px 44px"><div style="font-size:22px;letter-spacing:.2em">意境入口 · 一家五境</div>'
            '<div class="sans" style="font-size:13px;opacity:.8;margin:6px 0 24px">同一调色、同一光、同一字体 · 夜色 #0A0A0C · 金 #D4AF6E · 米 #F2E8D5 · 玉 #469577</div>'
            f'<div style="display:grid;grid-template-columns:repeat(3,460px);gap:26px 26px">{cells}</div></div>')
    job('entry-family', 'entry-screens/entry-family.png', 1520, 800, body)

def flow():
    d = 'yishi-yiwen-flow/'
    job('flow1', d + 'step-1-question-1440.png', 1440, 900, B.flow1(), B.FLOW_CSS)
    job('flow2', d + 'step-2-cast-1440.png', 1440, 900, B.cast_scene(3, .3, t=1.3), B.FLOW_CSS)
    job('flow3', d + 'step-3-hexagram-1440.png', 1440, 900, B.flow3(), B.FLOW_CSS)
    job('flow4', d + 'step-4-ai-reading-1440.png', 1440, 900, B.flow4(), B.FLOW_CSS)
    job('flow5', d + 'step-5-masters-1440.png', 1440, 900, B.flow5(), B.FLOW_CSS)
    kfs = [(0, .25, 0.7, '关键帧 1 · 摇：三钱在气中翻动'), (1, .6, 2.1, '关键帧 2 · 落：第二掷翻转下落'),
           (4, 1.0, 0, '关键帧 3 · 定：第四掷落定，添一爻'), (6, 1.0, 0, '关键帧 4 · 成：六爻成卦 · 地天泰')]
    for i, (n, ph, t, lab) in enumerate(kfs):
        job(f'kf{i+1}', d + f'cast-keyframe-{i+1}.png', 1440, 900, B.cast_scene(n, ph, t, kf_label=lab), B.FLOW_CSS)
    job('cast-reduced', d + 'cast-reduced.png', 1440, 900, B.cast_scene(3, 1.0, reduced=True, kf_label='减少动态 · 静态版'), B.FLOW_CSS)
    imgs = ['step-1-question', 'step-2-cast', 'step-3-hexagram', 'step-4-ai-reading', 'step-5-masters']
    cells = ''.join(f'<div style="display:flex;align-items:center;gap:10px"><div><img src="../../{d}{im}-1440.png" style="width:360px;display:block;border-radius:6px"><div style="font-size:14px;letter-spacing:.1em;margin-top:8px">{B.STEPS[i]}</div></div>{"<span style=\"color:#D4AF6E;font-size:22px\">→</span>" if i<4 else ""}</div>' for i, im in enumerate(imgs))
    body = ('<div style="padding:36px 40px"><div style="font-size:22px;letter-spacing:.2em">一事一问 · 五步</div>'
            '<div class="sans" style="font-size:13px;opacity:.8;margin:6px 0 22px">写下问题 → 摇卦 → 地天泰 · 卦辞 → AI 解卦 → 三位真人（示例）· C 山水留白 · 已定稿方向</div>'
            f'<div style="display:flex;gap:10px">{cells}</div></div>')
    job('flow-overview', d + 'flow-overview.png', 2000, 420, body)

def cast_video():
    import math
    d = os.path.join(OUT, 'yishi-yiwen-flow'); fr = os.path.join(HERE, 'frames'); shutil.rmtree(fr, ignore_errors=True); os.makedirs(fr)
    fps = 10; frames = []
    for throw in range(6):
        for k in range(12):  # 1.2 s per throw
            frames.append((throw, k / 11))
    for k in range(15): frames.append((6, 1.0))
    def one(i):
        n, ph = frames[i]
        lines = n + (1 if (ph >= .85 and n < 6) else 0)
        body = B.cast_scene(lines if ph >= .85 or n == 6 else n, ph if n < 6 else 1.0, t=i * .1)
        B.page(f'f{i:03d}', 1440, 900, body, B.FLOW_CSS)
        shot(f'f{i:03d}', os.path.join(fr, f'{i:03d}.png'), 1440, 900)
    with ThreadPoolExecutor(6) as ex: list(ex.map(one, range(len(frames))))
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-framerate', str(fps), '-i', os.path.join(fr, '%03d.png'),
                    '-vf', 'scale=960:-2:flags=lanczos', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '20', os.path.join(d, 'cast.mp4')], check=True)
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-framerate', str(fps), '-i', os.path.join(fr, '%03d.png'),
                    '-vf', 'scale=640:-2:flags=lanczos,split[a][b];[a]palettegen=max_colors=96[p];[b][p]paletteuse', os.path.join(d, 'cast.gif')], check=True)
    for f in os.listdir(os.path.join(HERE, 'html')):
        if f.startswith('f') and f[1:4].isdigit(): os.remove(os.path.join(HERE, 'html', f))
    shutil.rmtree(fr)
    print('ok cast.mp4 / cast.gif')

def hulu_set():
    import hulu_master
    hulu_master.main()
    GH = B.hulu.__globals__['GH'] if hasattr(B.hulu, '__globals__') else ''
    panel = 'position:relative;height:560px;display:flex;align-items:flex-end;justify-content:center;padding-bottom:40px;border-right:1px solid rgba(212,175,110,.22)'
    def pimg(p, h): return f'<img src="{GH}hulu-{p}.png" style="height:{h}px">'
    cells = (f'<div style="{panel}">{pimg("idle", 440)}</div>'
             f'<div style="{panel}">{pimg("speak", 470)}</div>'
             f'<div style="{panel}">{pimg("burst", 490)}</div>'
             f'<div style="{panel};border-right:0;align-items:center;padding:0"><img src="{GH}hulu-icon-512.png" style="width:300px;border-radius:10px"></div>')
    labs = ''.join(f'<div style="font-size:15px;letter-spacing:.12em;text-align:center">{l}</div>' for l in
                   ['① 静候 idle · 细烟一缕', '② 开口 speaking · S 形灵光带', '③ 低日相助 low-day · 灵光云', '④ 图标 app icon · 1024 / 512'])
    smalls = ''.join(f'<div style="text-align:center"><img src="{GH}{f}" style="width:{w}px;height:{w}px;display:block;margin:0 auto 6px"><span class="sans" style="font-size:12px;opacity:.82">{t}</span></div>'
                     for f, w, t in [('hulu-96.png', 96, '96'), ('hulu-48.png', 48, '48'), ('hulu-24.png', 24, '24'), ('hulu-glyph-18.png', 18, '18 简化'), ('hulu-glyph-preview-96.png', 96, '简化字形 · 放大')])
    body = ('<div style="padding:36px 50px"><div style="font-size:22px;letter-spacing:.2em">向导 · 宝葫芦 <span class="sans" style="font-size:13px;opacity:.8;letter-spacing:.08em">生产母版 · 一只葫芦旋转出全部姿态 · 21 Nov</span></div>'
            '<div class="sans" style="font-size:13px;opacity:.82;margin:6px 0 18px">象牙白葫芦 · 不规则金箔 · 口沿小金圈 · 腰系朱红绳结与长流苏（垂向左下）· 柔和金烟灵光与细金粒 · 无五官，非卡通</div>'
            f'<div style="display:grid;grid-template-columns:repeat(4,1fr);background:#050505;border-radius:8px">{cells}</div>'
            f'<div style="display:grid;grid-template-columns:repeat(4,1fr);margin-top:12px">{labs}</div>'
            '<div style="display:flex;gap:46px;align-items:flex-end;margin-top:30px;padding-top:22px;border-top:1px solid rgba(242,232,213,.12)">'
            f'<div style="text-align:center"><img src="{GH}master/hulu-master-2048.png" style="height:200px;display:block;margin:0 auto"><span class="sans" style="font-size:12px;opacity:.82">母版 master · 无烟 · 一切姿态由此旋转</span></div>'
            f'<div style="text-align:center"><img src="{GH}hulu-point.png" style="height:170px;display:block"><span class="sans" style="font-size:12px;opacity:.82">指引 hover-intro · 烟向卡片横飘</span></div>'
            f'{smalls}</div></div>')
    job('hulu-sheet', 'guide-hulu/sheet.png', 1440, 1000, body)

def compare():
    labs = [('A · 雾海浮岛', 'dir-a-home-1440.png', '玉印浮在雾海上 · 葫芦在左下 · 地平线'),
            ('B · 一圆一界', 'dir-b-home-1440.png', '玉璧居中 · 五境绕行 · 圆心一抽'),
            ('C · 山水留白', 'dir-c-home-1440.png', '远山在下 · 竖排题跋浮在空中')]
    cells = ''.join(f'<div><div style="font-size:22px;letter-spacing:.16em;color:#D4AF6E;margin-bottom:4px">{a}</div><div class="sans" style="font-size:14px;opacity:.85;margin-bottom:12px">{c}</div><img src="../../{b}" style="width:900px;display:block;border-radius:6px"></div>' for a, b, c in labs)
    body = ('<div style="padding:40px 50px"><div style="font-size:26px;letter-spacing:.2em">我的空间 v3 · 第二轮 · 虚无境界</div>'
            '<div class="sans" style="font-size:14px;opacity:.82;margin:8px 0 26px">21 Nov 2026 · 宝葫芦向导 · 五境浮动 · 每张均展开一个介绍卡 · 请 Holly 选一个方向</div>'
            f'<div style="display:flex;gap:40px">{cells}</div></div>')
    job('compare', 'compare.png', 2860, 800, body)

def dirc():
    d = 'dir-c/'
    D, M = (1440, 900), (390, 844)
    frames = [
        ('home-1440', BC.home(), D, '首页 · 占卜介绍展开'),
        ('low-day-1440', BC.low_day(), D, '低日「！」· 葫芦灵光云'),
        ('good-day-1440', BC.good_day(), D, '好日 · 金线烟花 + 建议'),
        ('good-day-reduced-1440', BC.good_day(True), D, '好日 · 减少动态'),
        ('wuxing-a-tint-1440', BC.wuxing_tint(), D, '五行 A · 山色染木（示例）'),
        ('wuxing-b-seals-1440', BC.wuxing_seals(), D, '五行 B · 五行印 + 展开（示例）'),
        ('tour-1-features-1440', BC.tour(0), D, '导览 1 · 浮动去处'),
        ('tour-2-nav-1440', BC.tour(1), D, '导览 2 · 顶部导航'),
        ('tour-3-minimap-1440', BC.tour(2), D, '导览 3 · 返回 + 境界图'),
        ('home-mobile-390', BC.mobile_home(), M, '手机 · 首页'),
        ('home-mobile-390-intro', BC.mobile_home(True), M, '手机 · 介绍底部弹层'),
        ('low-day-mobile-390', BC.mobile_low(), M, '手机 · 低日'),
        ('tour-mobile-390', BC.tour_mobile(), M, '手机 · 导览 1'),
    ]
    for n, body, (w, h), _ in frames:
        job('c-' + n, d + n + '.png', w, h, body, BC.ALL_CSS + B.C_CSS)
    job('c-chip', d + 'wuxing-chip-states.png', 900, 470, BC.chip_states(), BC.ALL_CSS)
    frames.insert(6, ('wuxing-chip-states', '', (900, 470), '五行标签 · 默认 / 展开'))
    desk = [f for f in frames if f[2] != M]; mob = [f for f in frames if f[2] == M]
    cell = lambda n, lab, wpx: f'<div><img src="../../{d}{n}.png" style="width:{wpx}px;display:block;border-radius:4px"><div style="font-size:13.5px;letter-spacing:.08em;margin-top:6px">{lab}</div></div>'
    body = ('<div style="padding:34px 40px"><div style="font-size:24px;letter-spacing:.2em">我的空间 v3 · C 山水留白 · 已定稿方向</div>'
            '<div class="sans" style="font-size:13px;opacity:.82;margin:6px 0 22px">Holly 21 Nov 2026 14:54 选定 · 象牙金箔葫芦 · 五行为示例数据（木）· 师傅为占位 · 价格为 30 分钟固定价示例（£25–60）</div>'
            f'<div style="display:grid;grid-template-columns:repeat(4,440px);gap:22px">{"".join(cell(n, l, 440) for n, _, _, l in desk)}</div>'
            f'<div style="display:flex;gap:22px;margin-top:26px">{"".join(cell(n, l, 200) for n, _, _, l in mob)}</div></div>')
    job('c-overview', d + 'overview.png', 1920, 1580, body)

if __name__ == '__main__':
    w = sys.argv[1:] or ['all']
    for k, f in [('hulu', hulu_set), ('homes', homes), ('low', low), ('mobile', mobile), ('entry', entry), ('flow', flow), ('compare', compare), ('cast', cast_video), ('dirc', dirc)]:
        if 'all' in w or k in w: f()
