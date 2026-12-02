"""Subset official Google Fonts variable TTFs using fonttools and brotli.

Pass a directory containing NotoSerifSC.ttf and EBGaramond.ttf.
"""
import sys
from pathlib import Path

from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont

root = Path(__file__).resolve().parents[1]
shifu = root / "src/shifu"
sources = [root / "shifu.html", *shifu.rglob("*.js"), *shifu.rglob("*.css")]
chars = set("".join(path.read_text() for path in sources))
chars.update(chr(codepoint) for codepoint in range(32, 256))
chars.update(chr(codepoint) for codepoint in range(0x2000, 0x2070))
output = shifu / "fonts"
output.mkdir(exist_ok=True)
for family, slug in (("NotoSerifSC", "noto-serifsc"), ("EBGaramond", "eb-garamond")):
    for weight in (400, 500):
        font = TTFont(Path(sys.argv[1]) / f"{family}.ttf")
        selected = chars if family == "NotoSerifSC" else {c for c in chars if ord(c) < 0x3000}
        options = subset.Options()
        options.name_IDs = ["*"]
        options.name_legacy = True
        subsetter = subset.Subsetter(options=options)
        subsetter.populate(text="".join(sorted(selected)))
        subsetter.subset(font)
        instantiateVariableFont(font, {"wght": weight}, inplace=True)
        font.flavor = "woff2"
        font.save(output / f"{slug}-{weight}.woff2")
