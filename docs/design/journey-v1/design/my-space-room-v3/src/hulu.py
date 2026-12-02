# -*- coding: utf-8 -*-
"""宝葫芦 guide · painterly ivory / gold-leaf / red-tassel look (Holly ref 21 Nov 2026 14:24).
Plates: img/hulu/raw-*.jpg (generated to match design/holly-refs/hulu-reference-2026-11-21.png),
re-derived from ONE master gourd by hulu_master.py (v2 keyed set archived in guide-hulu/v2-painted-2026-11-21/). hulu() returns an HTML block for layouts.
Old lacquer SVG version: ../guide-hulu/old-lacquer-2026-11-21/hulu-lacquer.py"""
import os
HERE = os.path.dirname(os.path.abspath(__file__))
GH = 'file://' + os.path.join(os.path.dirname(HERE), 'guide-hulu') + '/'

# image height as a multiple of the layout width, chosen so the gourd body reads the same size in every pose
SCALE = {'idle': 1.819, 'speak': 1.773, 'point': 1.772, 'burst': 1.85}   # master poses 21 Nov 16:22 brief; same on-screen gourd size as v2
ASPECT = {'idle': 1180/2483, 'speak': 1924/2405, 'point': 2362/1470, 'burst': 1258/2327}

def hulu(pose='idle', width=150, aura=True, flip=False):
    if width <= 24:
        return (f'<img src="{GH}hulu-glyph-{24 if width > 18 else 18}.png" width="{width}" height="{width}" '
                'style="display:inline-block;vertical-align:middle" alt="">')
    h = width * SCALE[pose]
    w = h * ASPECT[pose]
    box_h = width * 400 / 300
    side = 'right' if flip else 'left'
    tf = 'transform:scaleX(-1);' if flip else ''
    glow = (f'<div style="position:absolute;left:{-width*.2:.0f}px;right:{-width*.2:.0f}px;bottom:{-width*.1:.0f}px;height:{width*1.1:.0f}px;'
            'background:radial-gradient(closest-side,rgba(212,175,110,.16),transparent);pointer-events:none"></div>') if aura else ''
    return (f'<div class="hulu" style="position:relative;width:{width}px;height:{box_h:.0f}px">{glow}'
            f'<img src="{GH}hulu-{pose}.png" alt="" style="position:absolute;bottom:0;{side}:0;height:{h:.0f}px;width:{w:.0f}px;{tf}'
            'filter:drop-shadow(0 10px 14px rgba(0,0,0,.45))"></div>')
