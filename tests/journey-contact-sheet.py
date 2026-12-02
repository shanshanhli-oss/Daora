"""Render the approved and built frames side by side, grouped by step."""
import json
import sys
from itertools import groupby
from pathlib import Path

from PIL import Image, ImageChops, ImageDraw, ImageStat

design, output = map(Path, sys.argv[1:])
frames = json.loads((output / "map.json").read_text())
metrics = []
for frame in frames:
    with Image.open(design / frame["approved"]) as reference, Image.open(output / frame["capture"]) as actual:
        size = [min(a, b) for a, b in zip(reference.size, actual.size)]
        bounds = (0, 0, *size)
        diff = ImageChops.difference(reference.convert("RGB").crop(bounds), actual.convert("RGB").crop(bounds))
        metrics.append({
            "capture": frame["capture"],
            "referenceSize": reference.size,
            "captureSize": actual.size,
            "comparedSize": size,
            "meanChannelDifference": round(sum(ImageStat.Stat(diff).mean) / 3, 2),
            "changedBounds": diff.getbbox(),
        })
(output / "pixel-diff.json").write_text(json.dumps(metrics, indent=2) + "\n")

for step, group in groupby(sorted(frames, key=lambda frame: frame["step"]), key=lambda frame: frame["step"]):
    rows = list(group)
    sheet = Image.new("RGB", (1000, 42 + len(rows) * 332), "#101012")
    draw = ImageDraw.Draw(sheet)
    draw.text((20, 12), "Approved frame", fill="#f2e8d5")
    draw.text((520, 12), "Application capture", fill="#f2e8d5")
    for row, frame in enumerate(rows):
        y = 42 + row * 332
        draw.text((20, y), frame["label"], fill="#d4af6e")
        for x, path in [(20, design / frame["approved"]), (520, output / frame["capture"])]:
            with Image.open(path) as source:
                source.thumbnail((460, 300), Image.Resampling.LANCZOS)
                sheet.paste(source.convert("RGB"), (x, y + 20))
    sheet.save(output / f"contact-sheet-{step}.jpg", quality=83)
