"""Score 28 viewport captures against approved PNGs and build a contact sheet.

Requires Pillow. Pass the output directory from tests/shifu-fidelity.mjs
and the desired contact sheet path.
"""
import json
import sys
from statistics import median
from pathlib import Path

from PIL import Image, ImageChops, ImageDraw, ImageStat

root = Path(__file__).resolve().parents[1]
approved = root / "docs/design/shifu-room-v1"
captures = Path(sys.argv[1])
geometry = json.loads((captures / "geometry.json").read_text())
scores = {}
tile_width, tile_height = 360, 241
sheet = Image.new("RGB", (tile_width * 4, tile_height * 7), "#171619")
draw = ImageDraw.Draw(sheet)
for index, (frame, pairs) in enumerate(sorted(geometry.items())):
    reference = Image.open(approved / f"{frame}.png").convert("RGB")
    actual = Image.open(captures / f"{frame}.png").convert("RGB")
    if actual.width != reference.width or actual.height > reference.height:
        raise ValueError(f"{frame}: {actual.size} cannot be compared with {reference.size}")
    reference = reference.crop((0, 0, actual.width, actual.height))
    diff = ImageChops.difference(reference, actual)
    matches = [pair for pair in pairs if pair.get("delta") is not None]
    box_properties = ("x", "y", "width", "height")
    scores[frame] = {
        "mean_rgb_delta": round(sum(ImageStat.Stat(diff).mean) / 3, 2),
        "matched": len(matches),
        "reference_count": len(pairs),
        "boxes_within_4px": sum(
            max(abs(pair["delta"][key]) for key in box_properties) <= 4 for pair in matches
        ),
        "median_origin_delta_px": None,
        "same_weight": sum(pair["match"]["fontWeight"] == pair["reference"]["fontWeight"] for pair in matches),
        "same_color": sum(pair["match"]["color"] == pair["reference"]["color"] for pair in matches),
    }
    if matches:
        scores[frame]["median_origin_delta_px"] = round(
            median((pair["delta"]["x"] ** 2 + pair["delta"]["y"] ** 2) ** 0.5 for pair in matches), 1
        )
    x, y = (index % 4) * tile_width, (index // 4) * tile_height
    draw.text((x + 5, y + 4), frame, fill="#f2e8d5")
    for offset, image in enumerate((reference, actual)):
        image.thumbnail((170, 214))
        sheet.paste(image, (x + 5 + offset * 178, y + 22))
sheet.save(sys.argv[2], quality=90)
(captures / "scores.json").write_text(json.dumps(scores, indent=2) + "\n")
