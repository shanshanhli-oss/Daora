# -*- coding: utf-8 -*-
"""DAORA · 师傅连线中枢 v1 · shared tokens and components. DESIGN MOCK ONLY, not production code.
Reuses the 命盘 v2.5 base CSS, nav, buttons, seals and 葫芦 from design/mingpan-v2/src/build_mingpan.py."""
import os, sys, json
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
MP = os.path.join(os.path.dirname(ROOT), 'mingpan-v2')
sys.path.insert(0, os.path.join(MP, 'src'))
import build_mingpan as B  # noqa: E402
A = 'file://' + os.path.join(ROOT, 'assets') + '/'
B.A = A
CHART = json.load(open(os.path.join(MP, 'data', 'example-chart-v2.json'), encoding='utf-8'))
WX = CHART['ui_tokens']['wuxing_colours']
K, G, C, J = '#0A0A0C', '#D4AF6E', '#F2E8D5', '#469577'
SHIFU_INK, CLIENT_INK = '#D4AF6E', '#5FB394'   # annotation colour per person: 师傅 gold, client jade (lifted for contrast)

ICON = {
 'mic': '<path d="M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3z"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',
 'micoff': '<path d="M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3z"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3M4 4l16 16"/>',
 'cam': '<rect x="3" y="7" width="13" height="10" rx="2"/><path d="M16 11l5-3v8l-5-3z"/>',
 'wave': '<path d="M3 12h2M7 8v8M11 5v14M15 9v6M19 11v2"/>',
 'photo': '<circle cx="12" cy="9" r="3.5"/><path d="M5 20c1.5-3.5 4-5 7-5s5.5 1.5 7 5"/>',
 'end': '<path d="M3 14c5-4 13-4 18 0l-2 3-4-1v-2a9 9 0 0 0-6 0v2l-4 1z"/>',
 'pen': '<path d="M4 20l4-1 11-11-3-3L5 16z"/>',
 'circle': '<ellipse cx="12" cy="12" rx="8" ry="6.5" transform="rotate(-12 12 12)"/>',
 'text': '<path d="M5 6h14M12 6v13"/>',
 'tap': '<circle cx="12" cy="12" r="3"/><circle cx="12" cy="12" r="7" opacity=".5"/>',
 'erase': '<path d="M8 20h12M5 15l8-8 5 5-6 6H8z"/>',
 'undo': '<path d="M9 7L4 12l5 5"/><path d="M4 12h10a6 6 0 0 1 0 12" transform="translate(0 -6)"/>',
 'dl': '<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>',
 'flag': '<path d="M6 21V4M6 4h11l-2 4 2 4H6"/>',
 'gear': '<circle cx="12" cy="12" r="3"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M5.6 18.4l2.1-2.1M16.3 7.7l2.1-2.1"/>',
 'chat': '<path d="M4 5h16v11H9l-5 4z"/>',
 'lang': '<path d="M3 5h10M8 3v2M5 5c1 4 4 7 7 8M11 5c-1 4-4 7-7 8"/><path d="M13 21l4-10 4 10M14.5 17h5"/>',
 'shield': '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/>',
 'check': '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
 'x': '<path d="M6 6l12 12M18 6L6 18"/>',
 'back': '<path d="M15 5l-7 7 7 7"/>',
 'more': '<circle cx="5" cy="12" r="1.3"/><circle cx="12" cy="12" r="1.3"/><circle cx="19" cy="12" r="1.3"/>',
 'lock': '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
 'net': '<path d="M2 9a15 15 0 0 1 20 0M5 12.5a10 10 0 0 1 14 0M8.5 16a5 5 0 0 1 7 0"/><circle cx="12" cy="19.5" r="1"/>',
 'cube': '<path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z"/><path d="M4 7.5l8 4.5 8-4.5M12 12v9"/>',
 'desk': '<path d="M3 14h18M5 14v6M19 14v6"/><path d="M9 14v-3h2v3M14 14V8M12.5 6c1-1 2-1 3 0"/>',
 'clock': '<circle cx="12" cy="12" r="8.5"/><path d="M12 7v5l3 2"/>',
 'eye': '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
 'cal': '<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M9 3v4M15 3v4"/>',
 'user': '<circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/>',
 'note': '<path d="M5 3h10l4 4v14H5z"/><path d="M8 10h8M8 14h8M8 18h5"/>',
}
def ic(name, sz=18, sw=1.6, col='currentColor'):
    return (f'<svg class="ic" width="{sz}" height="{sz}" viewBox="0 0 24 24" fill="none" stroke="{col}" stroke-width="{sw}" '
            f'stroke-linecap="round" stroke-linejoin="round">{ICON[name]}</svg>')

EX = '<span class="ex">示例</span>'
def ex(): return EX

CSS = r'''
body{-webkit-font-smoothing:antialiased}
.ic{flex:0 0 auto;display:inline-block;vertical-align:middle}
.en2{font-family:"EB Garamond","Noto Serif",serif;letter-spacing:.02em}
.sub-en{font-family:"EB Garamond","Noto Serif",serif;font-size:.86em;opacity:.66;letter-spacing:.02em}
.gold{color:#D4AF6E}.jade{color:#5FB394}.dim{opacity:.62}
.nowrap{white-space:nowrap}
.btn,.chip,.pill,.tg,.seg span{white-space:nowrap}
.btn.sm{padding:9px 18px;font-size:14px;letter-spacing:.08em}
.btn.jade{color:#F2E8D5;background:linear-gradient(180deg,#53A385,#469577 60%,#36785F);box-shadow:0 0 0 1px rgba(200,240,220,.25) inset,0 0 18px rgba(70,149,119,.32)}
.btn.quiet{color:#F2E8D5;background:transparent;box-shadow:inset 0 0 0 1px rgba(242,232,213,.28)}
.btn.dis{opacity:.38;filter:saturate(.3)}
.bg2{position:absolute;inset:0;background-size:cover;background-position:center bottom;opacity:.55}
.veil{position:absolute;inset:0;background:radial-gradient(ellipse at 50% 30%,rgba(10,10,12,.2),rgba(10,10,12,.85) 75%)}
.card{position:relative;border-radius:14px;background:linear-gradient(180deg,rgba(28,27,32,.92),rgba(18,17,21,.94));box-shadow:inset 0 0 0 1px rgba(242,232,213,.12),0 20px 50px rgba(0,0,0,.35)}
.card.gl{box-shadow:inset 0 0 0 1px rgba(212,175,110,.45),0 0 40px rgba(212,175,110,.08),0 20px 50px rgba(0,0,0,.35)}
.hair{height:1px;background:linear-gradient(90deg,rgba(212,175,110,.55),rgba(212,175,110,0))}
.hair2{height:1px;background:rgba(242,232,213,.10)}
.kicker{font-size:12px;letter-spacing:.3em;color:#D4AF6E}
.h1{font-size:40px;letter-spacing:.14em;font-weight:500}
.h2{font-size:24px;letter-spacing:.12em;font-weight:500}
.h3{font-size:18px;letter-spacing:.1em;font-weight:500}
.p{font-size:15px;line-height:1.85;opacity:.9}
.tiny{font-size:12.5px;letter-spacing:.04em;opacity:.7;line-height:1.65}
.pill{display:inline-flex;align-items:center;gap:7px;font-size:13px;letter-spacing:.08em;padding:5px 12px;border-radius:16px;background:rgba(10,10,12,.6);box-shadow:inset 0 0 0 1px rgba(242,232,213,.18)}
.pill.g{color:#D4AF6E;box-shadow:inset 0 0 0 1px rgba(212,175,110,.55)}
.pill.j{color:#7FCBAE;box-shadow:inset 0 0 0 1px rgba(95,179,148,.55)}
.pill.r{color:#E3A08F;box-shadow:inset 0 0 0 1px rgba(227,160,143,.45)}
.dotj{width:8px;height:8px;border-radius:50%;background:#5FB394;box-shadow:0 0 8px rgba(95,179,148,.8);display:inline-block}
.dotg{width:8px;height:8px;border-radius:50%;background:#D4AF6E;box-shadow:0 0 8px rgba(212,175,110,.8);display:inline-block}
.doto{width:8px;height:8px;border-radius:50%;border:1.5px solid rgba(242,232,213,.6);display:inline-block}
/* room header */
.rh{position:absolute;left:0;right:0;top:0;height:64px;display:flex;align-items:center;gap:18px;padding:0 24px;z-index:60;background:rgba(10,10,12,.94);box-shadow:0 1px 0 rgba(212,175,110,.18)}
.rh .brand{font-size:16px;letter-spacing:.3em;display:flex;align-items:center;gap:10px}
.rh .brand i{font-style:normal;color:#D4AF6E;font-size:19px;letter-spacing:0}
.rh .sep{width:1px;height:22px;background:rgba(242,232,213,.18)}
.rh .who{font-size:15px;letter-spacing:.1em}
.rh .right{margin-left:auto;display:flex;align-items:center;gap:12px}
.timer{display:inline-flex;align-items:center;gap:10px;font-size:14px;letter-spacing:.08em;padding:7px 14px;border-radius:18px;background:rgba(212,175,110,.08);box-shadow:inset 0 0 0 1px rgba(212,175,110,.5)}
.timer b{font-family:"EB Garamond",serif;font-size:19px;font-weight:500;color:#D4AF6E;letter-spacing:.04em}
.timer.free{background:rgba(95,179,148,.08);box-shadow:inset 0 0 0 1px rgba(95,179,148,.5)}
.timer.free b{color:#7FCBAE}
/* tool switcher (师傅) */
.tools{display:flex;align-items:center;gap:4px;padding:4px;border-radius:22px;background:rgba(10,10,12,.7);box-shadow:inset 0 0 0 1px rgba(242,232,213,.14)}
.tools span{font-size:15px;letter-spacing:.2em;padding:7px 18px;border-radius:18px;opacity:.78;display:inline-flex;align-items:baseline;gap:6px}
.tools span small{font-family:"EB Garamond",serif;font-size:12.5px;letter-spacing:.02em;opacity:.7}
.tools span.on{opacity:1;color:#0A0A0C;background:linear-gradient(180deg,#E6C68A,#D4AF6E 60%,#B8924F)}
.tools span.on small{opacity:.8}
/* tiles */
.tile{position:relative;border-radius:12px;overflow:hidden;background:#141318;box-shadow:inset 0 0 0 1px rgba(242,232,213,.12)}
.tile .lab{position:absolute;left:10px;bottom:10px;display:flex;align-items:center;gap:8px;font-size:13px;letter-spacing:.06em;padding:4px 10px;border-radius:12px;background:rgba(10,10,12,.72)}
.tile .tr{position:absolute;right:10px;top:10px;display:flex;gap:6px}
.tile.speaking{box-shadow:inset 0 0 0 1.5px rgba(212,175,110,.85),0 0 24px rgba(212,175,110,.18)}
.slot2{position:relative;border-radius:12px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;text-align:center;
 background:repeating-linear-gradient(135deg,rgba(242,232,213,.025) 0 10px,rgba(242,232,213,0) 10px 20px);box-shadow:inset 0 0 0 1px rgba(242,232,213,.16);color:rgba(242,232,213,.55)}
.slot2 .t1{font-size:14px;letter-spacing:.12em}
.slot2 .t2{font-size:12px;letter-spacing:.06em;opacity:.8}
.soon{display:inline-block;font-size:11.5px;letter-spacing:.1em;padding:2px 9px;border-radius:9px;background:rgba(242,232,213,.10);color:rgba(242,232,213,.7);white-space:nowrap}
/* control bar */
.cb{position:absolute;left:0;right:0;bottom:0;height:84px;display:flex;align-items:center;justify-content:center;gap:12px;padding:0 24px;background:rgba(10,10,12,.95);box-shadow:0 -1px 0 rgba(242,232,213,.10);z-index:60}
.cbtn{display:flex;flex-direction:column;align-items:center;gap:4px;min-width:62px;font-size:11.5px;letter-spacing:.06em;opacity:.88}
.cbtn .o{width:44px;height:44px;border-radius:50%;display:flex;align-items:center;justify-content:center;box-shadow:inset 0 0 0 1px rgba(242,232,213,.22);background:rgba(242,232,213,.04)}
.cbtn.on .o{color:#D4AF6E;box-shadow:inset 0 0 0 1px rgba(212,175,110,.6);background:rgba(212,175,110,.08)}
.cbtn.endc .o{color:#F2E8D5;background:#8E2F27;box-shadow:none;width:56px;border-radius:22px}
/* segmented media switch */
.seg{display:inline-flex;align-items:center;gap:2px;padding:3px;border-radius:20px;background:rgba(10,10,12,.7);box-shadow:inset 0 0 0 1px rgba(242,232,213,.16)}
.seg span{display:inline-flex;align-items:center;gap:6px;font-size:13px;letter-spacing:.06em;padding:6px 12px;border-radius:16px;opacity:.75}
.seg span.on{opacity:1;color:#D4AF6E;background:rgba(212,175,110,.12);box-shadow:inset 0 0 0 1px rgba(212,175,110,.55)}
.seg span.off{opacity:.35}
/* shared chart */
.shared{position:relative;border-radius:14px;background:linear-gradient(180deg,rgba(242,232,213,.04),rgba(242,232,213,.015));box-shadow:inset 0 0 0 1px rgba(212,175,110,.35)}
.shbar{display:flex;align-items:center;gap:10px;padding:12px 16px;border-bottom:1px solid rgba(242,232,213,.08)}
.sync{display:inline-flex;align-items:center;gap:7px;font-size:12.5px;letter-spacing:.06em;color:#7FCBAE}
.atool{display:flex;align-items:center;gap:4px;padding:4px;border-radius:12px;background:rgba(10,10,12,.75);box-shadow:inset 0 0 0 1px rgba(242,232,213,.14)}
.atool span{display:flex;flex-direction:column;align-items:center;gap:2px;font-size:11px;letter-spacing:.04em;padding:6px 9px;border-radius:9px;opacity:.82;min-width:44px}
.atool span.on{opacity:1;color:#0A0A0C;background:#D4AF6E}
.atool span.onj{opacity:1;color:#0A0A0C;background:#5FB394}
.atool i.swc{width:16px;height:16px;border-radius:50%;display:inline-block;box-shadow:0 0 0 2px rgba(10,10,12,.9),0 0 0 3px rgba(242,232,213,.5)}
.who-ink{display:inline-flex;align-items:center;gap:6px;font-size:12px;letter-spacing:.04em}
.who-ink i{width:10px;height:10px;border-radius:50%;display:inline-block}
.cursor-tag{position:absolute;font-size:11.5px;letter-spacing:.04em;padding:2px 8px;border-radius:8px;color:#0A0A0C;white-space:nowrap;z-index:6}
.stickynote{position:absolute;font-size:13px;line-height:1.5;padding:7px 10px;border-radius:8px;background:rgba(14,14,16,.92);z-index:6}
/* chat */
.chat{display:flex;flex-direction:column;gap:12px}
.msg{display:flex;flex-direction:column;max-width:86%}
.msg .meta{font-size:11.5px;letter-spacing:.04em;opacity:.55;margin:0 6px 4px}
.msg .b{font-size:14.5px;line-height:1.65;padding:10px 14px;border-radius:14px}
.msg .b .tr2{display:block;margin-top:7px;padding-top:7px;border-top:1px dashed rgba(242,232,213,.18);font-size:13.5px;opacity:.72}
.msg .b .tr2 em{font-style:normal;font-size:11px;letter-spacing:.08em;color:#D4AF6E;opacity:.9;margin-right:6px}
.msg.them{align-self:flex-start}
.msg.them .b{background:rgba(242,232,213,.06);box-shadow:inset 0 0 0 1px rgba(242,232,213,.12);border-top-left-radius:4px}
.msg.me{align-self:flex-end;align-items:flex-end}
.msg.me .b{background:rgba(212,175,110,.12);box-shadow:inset 0 0 0 1px rgba(212,175,110,.38);border-top-right-radius:4px}
.msg .mt{font-size:11px;letter-spacing:.04em;opacity:.55;margin:4px 6px 0}
.sysline{align-self:center;font-size:12px;letter-spacing:.06em;opacity:.6;display:flex;align-items:center;gap:8px}
.tg{display:inline-flex;padding:3px;border-radius:16px;background:rgba(10,10,12,.7);box-shadow:inset 0 0 0 1px rgba(242,232,213,.16)}
.tg span{font-size:12.5px;letter-spacing:.06em;padding:5px 11px;border-radius:13px;opacity:.72;white-space:nowrap}
.tg span.on{opacity:1;color:#0A0A0C;background:#D4AF6E}
.inbox{display:flex;align-items:center;gap:10px;padding:10px 12px;border-radius:14px;background:rgba(242,232,213,.04);box-shadow:inset 0 0 0 1px rgba(242,232,213,.14);font-size:14px;opacity:.9}
/* forms */
.sw{position:relative;width:46px;height:26px;border-radius:13px;background:rgba(242,232,213,.14);box-shadow:inset 0 0 0 1px rgba(242,232,213,.25);flex:0 0 auto}
.sw::after{content:"";position:absolute;left:3px;top:3px;width:20px;height:20px;border-radius:50%;background:#CFC6B4}
.sw.on{background:#469577;box-shadow:none}.sw.on::after{left:23px;background:#F2E8D5}
.cbx{display:flex;align-items:flex-start;gap:12px;padding:12px 14px;border-radius:10px;box-shadow:inset 0 0 0 1px rgba(242,232,213,.12);font-size:15px;line-height:1.5}
.cbx .bx{flex:0 0 20px;width:20px;height:20px;border-radius:5px;box-shadow:inset 0 0 0 1.5px rgba(242,232,213,.45);display:flex;align-items:center;justify-content:center;margin-top:1px}
.cbx.on{box-shadow:inset 0 0 0 1px rgba(212,175,110,.55);background:rgba(212,175,110,.06)}
.cbx.on .bx{background:#D4AF6E;box-shadow:none;color:#0A0A0C}
.cbx .en2{display:block;font-size:13.5px;opacity:.65}
.ta{border-radius:10px;padding:12px 14px;min-height:84px;font-size:14px;line-height:1.7;background:rgba(10,10,12,.5);box-shadow:inset 0 0 0 1px rgba(242,232,213,.16);color:rgba(242,232,213,.55)}
.rate{display:flex;gap:10px;align-items:center}
.rate i{width:30px;height:30px;border-radius:50%;box-shadow:inset 0 0 0 1.5px rgba(212,175,110,.55);display:inline-block}
.rate i.f{background:radial-gradient(circle at 40% 35%,#F0D59C,#D4AF6E 60%,#9c7a3e);box-shadow:none}
.legal{display:inline-flex;align-items:center;gap:6px;font-size:11.5px;letter-spacing:.08em;padding:3px 9px;border-radius:8px;color:#0A0A0C;background:#E3C68F}
/* status steps */
.steps{display:flex;flex-direction:column;gap:0}
.step{display:grid;grid-template-columns:26px 1fr;gap:12px;position:relative;padding-bottom:18px}
.step .n{width:22px;height:22px;border-radius:50%;box-shadow:inset 0 0 0 1.5px rgba(242,232,213,.35);display:flex;align-items:center;justify-content:center;font-size:12px;margin-top:2px;background:#121115;position:relative;z-index:2}
.step.done .n{background:#469577;box-shadow:none;color:#F2E8D5}
.step.now .n{background:#D4AF6E;box-shadow:0 0 0 4px rgba(212,175,110,.18);color:#0A0A0C}
.step::before{content:"";position:absolute;left:11px;top:22px;bottom:0;width:1px;background:rgba(242,232,213,.18)}
.step:last-child::before{display:none}
.step .stt{font-size:15px;letter-spacing:.06em}
.step .std{font-size:13px;opacity:.7;line-height:1.6;margin-top:2px}
/* boards */
.board{padding:56px 64px 80px}
.bt{display:flex;align-items:flex-end;gap:18px;margin-bottom:8px}
.bt .h{font-size:30px;letter-spacing:.16em;font-weight:500}
.bt .e{font-family:"EB Garamond",serif;font-size:20px;opacity:.7}
.bsub{font-size:14.5px;opacity:.75;line-height:1.75;max-width:1180px;margin-bottom:34px;letter-spacing:.03em}
.cap{font-size:13px;letter-spacing:.14em;color:#D4AF6E;margin-bottom:10px;display:flex;align-items:center;gap:10px}
.cap .en2{letter-spacing:.04em;color:rgba(242,232,213,.6);font-size:14px}
.note2{font-size:13px;line-height:1.7;opacity:.75;margin-top:10px}
.phone{position:relative;width:390px;border-radius:30px;overflow:hidden;background:#0A0A0C;box-shadow:0 0 0 8px #18171c,0 0 0 9px rgba(242,232,213,.14),0 30px 60px rgba(0,0,0,.5)}
/* mobile */
.mh2{position:absolute;left:0;right:0;top:0;height:56px;display:flex;align-items:center;gap:10px;padding:0 14px;z-index:60;background:rgba(10,10,12,.95);box-shadow:0 1px 0 rgba(212,175,110,.16)}
.mh2 .brand{font-size:14px;letter-spacing:.22em}.mh2 .brand i{font-style:normal;color:#D4AF6E;margin-right:6px}
.mh2 .cur{font-size:12.5px;letter-spacing:.1em;color:#D4AF6E;padding:3px 10px;border-radius:12px;box-shadow:inset 0 0 0 1px rgba(212,175,110,.55);white-space:nowrap}
.mh2 .rt{margin-left:auto;display:flex;align-items:center;gap:8px}
.m .timer{padding:5px 10px;font-size:12px;gap:6px}.m .timer b{font-size:16px}
'''
SCRIPT_CHECK = r'''
() => {
  const out = []; const W = document.documentElement.clientWidth;
  for (const el of document.querySelectorAll('body *')) {
    const cs = getComputedStyle(el); if (cs.display === 'none' || cs.visibility === 'hidden') continue;
    if (el.closest('svg')) continue;
    const r = el.getBoundingClientRect(); if (r.width === 0) continue;
    if (el.closest('.allow-clip')) continue;
    if (r.right > W + 1 && !el.closest('.vp-clip')) out.push('beyond-right: ' + el.className + ' :: ' + (el.innerText||'').slice(0,40));
    if (['hidden','clip'].includes(cs.overflowX) || ['hidden','clip'].includes(cs.overflow)) {
      if (el.scrollWidth > el.clientWidth + 2 && el.children.length < 40 && !el.classList.contains('vp') && !el.classList.contains('tile') && !el.classList.contains('phone') && !el.classList.contains('m')) out.push('clipped-x: ' + el.className + ' :: ' + (el.innerText||'').slice(0,40));
    }
    if (el.matches('.btn,.pill,.chip,.tg span,.seg span,.tools span,.soon,.timer,.ex,.legal')) {
      const lh = parseFloat(cs.lineHeight) || parseFloat(cs.fontSize) * 1.5;
      const pad = parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom);
      if (r.height - pad > lh * 1.6 + 4) out.push('wrapped: ' + el.className + ' :: ' + (el.innerText||'').slice(0,40));
    }
  }
  return {issues: out, text: document.body.innerText};
}
'''

def page(name, w, body, h=None, cls='', extra_css=''):
    html = (f'<!doctype html><html><head><meta charset="utf-8"><style>{B.CSS}{B.M_CSS}{CSS}{extra_css}html,body{{width:{w}px}}</style></head>'
            f'<body class="{cls}"><div class="vp" id="vp" style="width:{w}px;{f"height:{h}px" if h else ""}">{body}</div></body></html>')
    p = os.path.join(HERE, 'html', name + '.html')
    open(p, 'w', encoding='utf-8').write(html)
    return p

def bgimg(name='bg-inkpeaks.jpg', op=.55, pos='center bottom', top=0, h=None):
    hh = f'height:{h}px;' if h else 'bottom:0;'
    return f'<div style="position:absolute;left:0;right:0;top:{top}px;{hh}background:url({A}bg/{name}) {pos}/cover;opacity:{op}"></div>'

def grain(): return '<div class="grain"></div>'

def hulu_tip(say, w=390, bottom=96):
    """mobile 葫芦 tip, sits inside the 260 px bottom room above the tab bar"""
    return (f'<div style="position:absolute;left:18px;bottom:{bottom}px;z-index:75">{B.hulu("idle", 46)}</div>'
            f'<div class="say" style="left:70px;bottom:{bottom+16}px;font-size:13.5px;padding:8px 12px;max-width:{w-90}px">{say}</div>')

def m_tabs(active='我的'):
    t = ''.join(f'<div class="{"on" if n == active else ""}"><span>{c}</span>{n}</div>' for c, n in [('空', '我的空间'), ('问', '一事一问'), ('盘', '命盘'), ('师', '师傅'), ('⋯', '更多')])
    return f'<div class="tabs">{t}</div>'

def nav_hub(active='师傅连线', lang='zh'):
    names = ['我的空间', '一事一问', '命盘', '占卜', '师傅连线', '今日仪式']
    items = ''.join(f'<a class="{"on" if n == active else ""}">{n}</a>' for n in names)
    return (f'<div class="nav scrolled"><div class="brand"><i>道</i>DAORA</div><div class="items">{items}<a class="me">我的</a></div>'
            f'<span class="lang sans">EN</span></div>')
