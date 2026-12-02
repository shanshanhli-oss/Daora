# -*- coding: utf-8 -*-
"""python3 render.py [job ...]  · HTML → PNG with Playwright, then layout + copy checks. DESIGN MOCK ONLY."""
import os, sys, re, json
from playwright.sync_api import sync_playwright
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.dirname(HERE)
sys.path.insert(0, HERE)
BANNED = [r'能量', r'(?i)\benerg', r'%', r'％', r'准确', r'精准', r'灵验', r'(?i)\baccura', r'(?i)\bguarantee', r'保证', r'必定', r'一定会', r'厄运', r'灾', r'(?i)sakura', r'(?i)torii', r'(?i)zen\b']

def run(frames):
    report = {}
    with sync_playwright() as p:
        br = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--allow-file-access-from-files'])
        for name, path, w, h in frames:
            pg = br.new_page(viewport={'width': w, 'height': h or 900}, device_scale_factor=1)
            pg.goto('file://' + path); pg.wait_for_timeout(250)
            if not h:
                hh = pg.evaluate('(()=>{const v=document.getElementById("vp");const h=v.scrollHeight;v.style.height=h+"px";return h})()'); pg.set_viewport_size({'width': w, 'height': hh}); pg.wait_for_timeout(100)
            res = pg.evaluate(open(os.path.join(HERE, 'check.js')).read())
            txt = res['text']; bad = [b for b in BANNED if re.search(b, txt)]
            pg.screenshot(path=os.path.join(OUT, name + '.png'), full_page=not h)
            report[name] = {'issues': res['issues'][:12], 'banned': bad}
            print(('OK ' if not res['issues'] and not bad else '!! ') + name, res['issues'][:6], bad)
            pg.close()
        br.close()
    return report
