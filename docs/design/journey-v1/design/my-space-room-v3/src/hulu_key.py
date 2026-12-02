# -*- coding: utf-8 -*-
"""Key the painterly 葫芦 plates (img/hulu/raw-*.jpg, black bg) to transparent PNGs in ../guide-hulu/.
Alpha = brightest channel, lifted (glow-on-black key), colour un-premultiplied. Then crop to content."""
import os
import numpy as np
from PIL import Image, ImageFilter, ImageDraw
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(os.path.dirname(HERE), 'guide-hulu')
SRC = os.path.join(HERE, 'img', 'hulu')

def key(path, floor=6, lo=70, hi=135):
    """Glow key for smoke (keeps halos bright gold) + a smoothstep that makes the painted gourd,
    cord and tassel fully opaque from mid brightness up."""
    src = Image.open(path).convert('RGB')
    im = np.asarray(src).astype(np.float32)
    mx = im.max(axis=2)
    glow = np.clip((mx - floor) / (255.0 - floor), 0, 1)
    t = np.clip((mx - lo) / (hi - lo), 0, 1); solid = t * t * (3 - 2 * t)
    red = np.clip((im[..., 0] - im[..., 2] - 20) / 40.0, 0, 1) * (im[..., 0] > 45) * (im[..., 1] < im[..., 0] * .6)
    a = np.maximum(glow, np.maximum(solid, red))
    a = np.asarray(Image.fromarray((a * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(.6))).astype(np.float32) / 255
    a = np.maximum(a, glow)
    rgb = np.where(a[..., None] > 1e-3, im / np.maximum(a[..., None], 1e-3), 0)
    rgb = np.clip(rgb, 0, 255)
    return Image.fromarray(np.dstack([rgb, a * 255]).astype(np.uint8), 'RGBA')

def crop(img, pad=24):
    a = np.asarray(img)[..., 3]
    ys, xs = np.where(a > 10)
    x0, x1, y0, y1 = xs.min(), xs.max(), ys.min(), ys.max()
    return img.crop((max(0, x0 - pad), max(0, y0 - pad), min(img.width, x1 + pad), min(img.height, y1 + pad)))

def glyph(size):
    """Simplified 18–24 px glyph: ivory double bulb, gold rim, red cord, one gold wisp."""
    S = size * 8
    im = Image.new('RGBA', (S, S), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    cx = S * .46
    d.ellipse([cx - S*.30, S*.46, cx + S*.30, S*.94], fill=(240, 228, 200, 255))
    d.ellipse([cx - S*.19, S*.22, cx + S*.19, S*.56], fill=(240, 228, 200, 255))
    d.ellipse([cx - S*.12, S*.60, cx + S*.10, S*.78], fill=(212, 175, 110, 255))  # gold leaf patch
    d.rectangle([cx - S*.07, S*.14, cx + S*.07, S*.24], fill=(212, 175, 110, 255))
    d.rounded_rectangle([cx - S*.17, S*.48, cx + S*.17, S*.54], radius=S*.03, fill=(170, 40, 36, 255))
    d.line([(cx - S*.12, S*.52), (cx - S*.26, S*.80)], fill=(170, 40, 36, 255), width=int(S*.06))
    pts = [(cx + S*.02, S*.13), (cx + S*.14, S*.06), (cx + S*.10, S*.0), (cx + S*.26, S*.02)]
    d.line(pts, fill=(232, 200, 130, 255), width=int(S*.05), joint='curve')
    return im.resize((size, size), Image.LANCZOS)

def main():
    os.makedirs(OUT, exist_ok=True)
    for p in ['idle', 'speak', 'point', 'burst']:
        k = crop(key(os.path.join(SRC, f'raw-{p}.jpg'), **({'lo': 110, 'hi': 190} if p == 'burst' else {})))
        k.save(os.path.join(OUT, f'hulu-{p}.png')); print('ok', p, k.size)
    # small sizes from the idle pose: gourd only (drop most of the smoke), square, transparent
    idle = key(os.path.join(SRC, 'raw-idle.jpg'))
    box = idle.crop((120, 330, 600, 930))  # gourd + tassel + a little wisp
    side = max(box.size); sq = Image.new('RGBA', (side, side), (0, 0, 0, 0)); sq.paste(box, ((side - box.width)//2, (side - box.height)//2))
    for s in (96, 48, 24):
        sq.resize((s, s), Image.LANCZOS).save(os.path.join(OUT, f'hulu-{s}.png'))
    for s in (18, 24):
        glyph(s).save(os.path.join(OUT, f'hulu-glyph-{s}.png'))
    glyph(96).save(os.path.join(OUT, 'hulu-glyph-preview-96.png'))
    icon = Image.open(os.path.join(SRC, 'raw-icon.jpg')).convert('RGB')
    icon.resize((1024, 1024), Image.LANCZOS).save(os.path.join(OUT, 'hulu-icon-1024.png'))
    icon.resize((512, 512), Image.LANCZOS).save(os.path.join(OUT, 'hulu-icon-512.png'))
    icon.resize((1024, 1024), Image.LANCZOS).save(os.path.join(OUT, 'hulu-icon.png'))
    print('ok sizes + icon')

if __name__ == '__main__':
    main()
