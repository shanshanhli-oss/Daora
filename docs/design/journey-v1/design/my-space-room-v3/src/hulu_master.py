# -*- coding: utf-8 -*-
"""Production master 葫芦 (Holly lock 21 Nov 2026 16:21).
ONE painted master gourd (img/hulu/raw-master.jpg, generated to match design/holly-refs/hulu-reference-2026-11-21.png)
-> clean cut-out at 2048 px  -> every pose is that same cut-out rotated, with the approved smoke layered separately.
Smoke layers are lifted from the approved v2 plates (img/hulu/raw-<pose>.jpg): the painted v2 gourd is masked out,
the hole is inpainted, and the smoke is glow-keyed. Outputs go to ../guide-hulu/ and ../guide-hulu/master/."""
import os, math
import numpy as np, cv2
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(HERE, 'img', 'hulu')
GH = os.path.join(os.path.dirname(HERE), 'guide-hulu')
MD = os.path.join(GH, 'master')
UP = 2  # pose canvases are built at 2x the v2 plates

def largest(mask):
    n, lab, st, _ = cv2.connectedComponentsWithStats(mask.astype(np.uint8), 8)
    if n <= 1:
        return mask
    k = 1 + int(np.argmax(st[1:, cv2.CC_STAT_AREA]))
    return lab == k

def fill_holes(mask):
    m = mask.astype(np.uint8) * 255
    h, w = m.shape
    ff = m.copy(); fm = np.zeros((h + 2, w + 2), np.uint8)
    cv2.floodFill(ff, fm, (0, 0), 255)
    return (m | cv2.bitwise_not(ff)) > 0

def master_cutout():
    raw = cv2.imread(os.path.join(SRC, 'raw-master.jpg'))[:, :, ::-1]
    big = cv2.resize(raw, (raw.shape[1] * 2, raw.shape[0] * 2), interpolation=cv2.INTER_LANCZOS4)  # 1536 x 2048
    blur = cv2.GaussianBlur(big, (0, 0), 1.2)
    big = cv2.addWeighted(big, 1.35, blur, -.35, 0)  # gentle unsharp after upscale
    f = big.astype(np.float32)
    mx = f.max(2)
    core = largest(cv2.morphologyEx((mx > 28).astype(np.uint8), cv2.MORPH_CLOSE, np.ones((9, 9), np.uint8)) > 0)
    core = fill_holes(core)
    core_s = cv2.GaussianBlur(cv2.erode(core.astype(np.float32), np.ones((3, 3), np.uint8)), (0, 0), 1.0)
    ramp = np.clip((mx - 8) / 40.0, 0, 1)
    near = cv2.dilate(core.astype(np.uint8), np.ones((15, 15), np.uint8)) > 0   # keep fine tassel strands next to the core
    a = np.where(near, np.maximum(core_s, ramp * (mx > 14)), 0).astype(np.float32)
    rgb = np.clip(f / np.maximum(a[..., None], 1e-3) * (a[..., None] > .02), 0, 255)
    rgb = np.where(a[..., None] > .98, f, rgb)
    out = np.dstack([rgb, a * 255]).astype(np.uint8)
    ys, xs = np.where(a > .02)
    p = 40
    oy, ox = max(0, ys.min() - p), max(0, xs.min() - p)
    out = out[oy:ys.max() + p, ox:xs.max() + p]
    return out, (ox, oy)

def red_mask(im):
    f = im.astype(np.float32); r, g, b = f[..., 0], f[..., 1], f[..., 2]
    return (r > 55) & (r > g * 1.45) & (r > b * 1.45)

def over(dst, src, x, y):
    """alpha-composite src (RGBA uint8) onto dst (RGBA float 0-1) at x,y."""
    h, w = src.shape[:2]
    s = src.astype(np.float32) / 255
    x0, y0 = max(0, x), max(0, y); x1, y1 = min(dst.shape[1], x + w), min(dst.shape[0], y + h)
    s = s[y0 - y:y1 - y, x0 - x:x1 - x]; d = dst[y0:y1, x0:x1]
    sa = s[..., 3:4]; da = d[..., 3:4]
    oa = sa + da * (1 - sa)
    d[..., :3] = (s[..., :3] * sa + d[..., :3] * da * (1 - sa)) / np.maximum(oa, 1e-4)
    d[..., 3:4] = oa

def crop(img, pad=24):
    ys, xs = np.where(img[..., 3] > 6)
    return img[max(0, ys.min() - pad):ys.max() + pad, max(0, xs.min() - pad):xs.max() + pad]

# anchors: (mouth-rim centre, lower-bulb centre). Master in raw-master.jpg px; v2 plates in their raw px (hand-measured on a grid).
M_ANCHOR = ((394, 178), (389, 579))
POSE_ANCHOR = {'idle': ((512, 470), (412, 785)), 'speak': ((489, 525), (308, 800)),
               'point': ((551, 332), (395, 559)), 'burst': ((463, 444), (407, 765))}   # mouth rim, lower-bulb centre (raw px)

def similarity(p0, p1, q0, q1, force_upright=False):
    """2x3 matrix taking p0->q0, p1->q1 (rotation + uniform scale + shift)."""
    vp = np.subtract(p1, p0); vq = np.subtract(q1, q0)
    sc = np.hypot(*vq) / np.hypot(*vp)
    ang = math.atan2(vq[1], vq[0]) - math.atan2(vp[1], vp[0])
    if force_upright:
        ang = 0.0
    c, s_ = math.cos(ang) * sc, math.sin(ang) * sc
    M = np.array([[c, -s_, 0], [s_, c, 0]], np.float64)
    mid_p = (np.add(p0, p1)) / 2; mid_q = (np.add(q0, q1)) / 2
    M[:, 2] = mid_q - M[:, :2] @ mid_p
    return M, math.degrees(ang)

def warp(img, M, size):
    f = img.astype(np.float32); f[..., :3] *= f[..., 3:4] / 255
    r = cv2.warpAffine(f, M, size, flags=cv2.INTER_CUBIC, borderValue=(0, 0, 0, 0))
    r[..., :3] /= np.maximum(r[..., 3:4] / 255, 1e-3)
    return np.clip(r, 0, 255).astype(np.uint8)

def smoke_from(pose, body_hole, q0=None, q1=None):
    im = cv2.imread(os.path.join(SRC, f'raw-{pose}.jpg'))
    rgb = im[:, :, ::-1]
    near = cv2.dilate(body_hole.astype(np.uint8), np.ones((81, 81), np.uint8)) > 0   # tassel only, not the orange smoke edges
    red = red_mask(rgb) & (rgb[..., 0] > 32) & near
    hole = (body_hole | (cv2.dilate(red.astype(np.uint8), np.ones((9, 9), np.uint8)) > 0)).astype(np.uint8)
    # the old gourd is blanked to black (inpainting smeared cream into the gap); edge feathered
    soft = cv2.GaussianBlur(hole.astype(np.float32), (0, 0), 4)
    soft = np.maximum(soft, hole)
    filled = cv2.inpaint(im, hole, 9, cv2.INPAINT_TELEA)[:, :, ::-1].astype(np.float32)
    H_, W_ = hole.shape
    yy, xx = np.mgrid[0:H_, 0:W_].astype(np.float32)
    v = np.subtract(q1, q0).astype(np.float32); L = float(np.hypot(*v)); u = v / L
    t = ((xx - q0[0]) * u[0] + (yy - q0[1]) * u[1]) / L
    dm = np.hypot(xx - q0[0], yy - q0[1]) / L
    if pose == 'burst':
        keep = np.full_like(t, .7)          # the glow cloud continues behind the gourd, a little dimmer
    else:
        keep = np.clip((.13 - dm) / .05, 0, 1) * (t < .04)   # only the smoke column right at the mouth
    keep = cv2.GaussianBlur(keep.astype(np.float32), (0, 0), 3)
    lum = filled.max(2, keepdims=True) * .62
    filled = lum * np.array([1.0, .80, .50], np.float32)   # warm gold tint, never cream or olive
    base = im[:, :, ::-1].astype(np.float32)
    clean = (base * (1 - soft[..., None]) + filled * soft[..., None] * keep[..., None]).astype(np.uint8)
    clean = cv2.resize(clean, (im.shape[1] * UP, im.shape[0] * UP), interpolation=cv2.INTER_CUBIC).astype(np.float32)
    mx = clean.max(2)
    a = np.clip((mx - 6) / 249.0, 0, 1)
    out = np.clip(clean / np.maximum(a[..., None], 1e-3), 0, 255)
    return np.dstack([out, a * 255]).astype(np.uint8)

def glow_behind(smoke, gourd):
    """burst: the glow cloud wraps the gourd. A soft warm-gold aura around the new silhouette fills where the old one was cut out."""
    m = (gourd[..., 3] > 60).astype(np.float32)
    aura = cv2.GaussianBlur(cv2.dilate(m, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (61, 61))), (0, 0), 38) * .42
    a = smoke[..., 3].astype(np.float32) / 255
    col = np.array([214, 172, 104], np.float32)
    na = aura + a * (1 - aura)
    rgb = (col * aura[..., None] + smoke[..., :3].astype(np.float32) * a[..., None] * (1 - aura[..., None])) / np.maximum(na[..., None], 1e-4)
    return np.dstack([np.clip(rgb, 0, 255), na * 255]).astype(np.uint8)

SMOKE = {'idle': ((372, 962), 960, 1.75), 'speak': ((185, 885), 990, 2.15), 'point': ((98, 420), 890, 2.2)}

def smoke_plate(pose):
    im = cv2.imread(os.path.join(SRC, f'raw-smoke-{pose}.jpg'))[:, :, ::-1].astype(np.float32)
    mx = im.max(2)
    a = np.clip((mx - 8) / 247.0, 0, 1)
    rgb = np.clip(im / np.maximum(a[..., None], 1e-3), 0, 255)
    return np.dstack([rgb, a * 255]).astype(np.uint8)

def main():
    os.makedirs(MD, exist_ok=True)
    master, (ox, oy) = master_cutout()
    Image.fromarray(master, 'RGBA').save(os.path.join(MD, 'hulu-master-2048.png'))
    mp0 = (M_ANCHOR[0][0] * 2 - ox, M_ANCHOR[0][1] * 2 - oy); mp1 = (M_ANCHOR[1][0] * 2 - ox, M_ANCHOR[1][1] * 2 - oy)
    malpha = master[..., 3]
    mf = master.astype(np.float32)
    mbody = (master[..., 3] > 128) & ~red_mask(mf[..., :3])
    mbody = fill_holes(largest(cv2.morphologyEx(mbody.astype(np.uint8), cv2.MORPH_OPEN, np.ones((9, 9), np.uint8)) > 0))
    report = {}
    for pose in ['idle', 'speak', 'point', 'burst']:
        raw = cv2.imread(os.path.join(SRC, f'raw-{pose}.jpg'))
        H, W = raw.shape[:2]
        q0, q1 = POSE_ANCHOR[pose]
        # where the old v2 gourd was, at 1x: the master placed exactly on it, dilated, is the hole to inpaint
        M1, _ = similarity(mp0, mp1, q0, q1)
        old = cv2.warpAffine(malpha, M1, (W, H)) > 40
        old = cv2.dilate(old.astype(np.uint8), cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (19, 19))) > 0
        # plus any bright, low-saturation paint of the old gourd inside a capsule around its axis
        yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
        v = np.subtract(q1, q0).astype(np.float32); L = float(np.hypot(*v)); u = v / L
        t = ((xx - q0[0]) * u[0] + (yy - q0[1]) * u[1]) / L
        d = np.abs((xx - q0[0]) * u[1] - (yy - q0[1]) * u[0])
        r = .5 * L
        cap = (t > .12) & (t < 1 + r / L) & (d < r)
        f = raw[:, :, ::-1].astype(np.float32); mxx = f.max(2); sat = (mxx - f.min(2)) / np.maximum(mxx, 1)
        paint = cap & (mxx > 45) & (sat < .62)
        paint = cv2.morphologyEx(paint.astype(np.uint8), cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (9, 9))) > 0
        if pose != 'burst':
            old = old | ((np.hypot(xx - q0[0], yy - q0[1]) < .2 * L) & (t > -.25))
        old = old | (cv2.dilate(paint.astype(np.uint8), cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (7, 7))) > 0)
        if pose == 'burst':
            smoke = smoke_from(pose, old, q0, q1)   # the approved glow cloud, lifted from the v2 plate
        M2 = M1 * UP   # same placement at 2x
        ang = math.degrees(math.atan2(M1[1, 0], M1[0, 0]))
        if pose == 'burst':   # upright, as in the reference, pivoting on the body centre
            sc = math.hypot(M2[0, 0], M2[1, 0]); c = np.array([mbody.shape[1] / 2, mbody.shape[0] / 2])
            ctr = M2[:, :2] @ c + M2[:, 2]
            M2 = np.array([[sc, 0, 0], [0, sc, 0]], np.float64); M2[:, 2] = ctr - sc * c; ang = 0.0
        p0 = M2[:, :2] @ np.array(mp0) + M2[:, 2]; p1 = M2[:, :2] @ np.array(mp1) + M2[:, 2]
        Q0, Q1 = tuple(p0), tuple(p1)
        PAD = 700
        M2[:, 2] += PAD
        Q0 = (Q0[0] + PAD, Q0[1] + PAD); Q1 = (Q1[0] + PAD, Q1[1] + PAD)
        CW, CH = W * UP + 2 * PAD, H * UP + 2 * PAD
        g = warp(master, M2, (CW, CH))
        if pose == 'burst':
            sm = np.zeros((CH, CW, 4), np.uint8); sm[PAD:PAD + H * UP, PAD:PAD + W * UP] = smoke
            smoke = glow_behind(sm, g)
        else:
            (sx, sy), slen, k = SMOKE[pose]
            L2 = math.hypot(Q1[0] - Q0[0], Q1[1] - Q0[1])
            sc = k * L2 / slen
            v = np.subtract(Q0, Q1); u = v / np.hypot(*v)
            tx, ty = Q0[0] - u[0] * .03 * L2, Q0[1] - u[1] * .03 * L2   # source just inside the rim
            Ms = np.array([[sc, 0, tx - sc * sx], [0, sc, ty - sc * sy]], np.float64)
            smoke = warp(smoke_plate(pose), Ms, (CW, CH))
        Image.fromarray(crop(smoke, 4), 'RGBA').save(os.path.join(MD, f'smoke-{pose}.png'))
        canvas = np.zeros((CH, CW, 4), np.float32)
        over(canvas, smoke, 0, 0)
        over(canvas, g, 0, 0)
        out = crop((np.clip(canvas, 0, 1) * 255).astype(np.uint8))
        Image.fromarray(out, 'RGBA').save(os.path.join(GH, f'hulu-{pose}.png'))
        report[pose] = (round(ang, 1), out.shape[1], out.shape[0])
    base = Image.fromarray(master, 'RGBA')
    for s_ in (96, 48, 24):
        im = Image.new('RGBA', (s_, s_), (0, 0, 0, 0))
        g = base.copy(); g.thumbnail((int(s_ * .94), int(s_ * .94)), Image.LANCZOS)
        im.alpha_composite(g, ((s_ - g.width) // 2, (s_ - g.height) // 2))
        im.save(os.path.join(GH, f'hulu-{s_}.png'))
    icon(base, Image.open(os.path.join(MD, 'smoke-idle.png')))
    return report

def icon(base, smoke_idle):
    S = 1024
    im = Image.new('RGBA', (S, S), (10, 10, 12, 255))
    from PIL import ImageDraw, ImageFilter
    d = ImageDraw.Draw(im)
    # soft gold aura
    aura = Image.new('RGBA', (S, S), (0, 0, 0, 0)); ad = ImageDraw.Draw(aura)
    ad.ellipse((300, 330, 724, 820), fill=(212, 175, 110, 40)); aura = aura.filter(ImageFilter.GaussianBlur(90))
    im.alpha_composite(aura)
    # thin wisp: top part of the idle smoke, small
    sm = smoke_idle.crop(smoke_idle.getbbox())
    sm = sm.crop((0, 0, sm.width, int(sm.height * .45)))
    sm.thumbnail((260, 260), Image.LANCZOS)
    g = base.copy(); g = g.rotate(-14, resample=Image.BICUBIC, expand=True); g.thumbnail((470, 560), Image.LANCZOS)
    gx, gy = (S - g.width) // 2 - 10, 300
    im.alpha_composite(sm, (gx + int(g.width * .62) - sm.width // 2 + 30, gy - sm.height + 40))
    im.alpha_composite(g, (gx, gy))
    d.rounded_rectangle((70, 70, S - 70, S - 70), radius=190, outline=(212, 175, 110, 255), width=6)
    im.save(os.path.join(GH, 'hulu-icon-1024.png')); im.save(os.path.join(GH, 'hulu-icon.png'))
    im.resize((512, 512), Image.LANCZOS).save(os.path.join(GH, 'hulu-icon-512.png'))

if __name__ == '__main__':
    print(main())
