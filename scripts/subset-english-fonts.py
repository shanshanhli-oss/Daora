"""Build Latin WOFF2s from official Google Fonts variable TTFs.

Pass the directory containing cormorant.ttf, cormorant-italic.ttf and
source-sans.ttf. Install fonttools and brotli in your Python environment.
"""
import sys
from pathlib import Path

from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont

sources = Path(sys.argv[1])
output = Path(__file__).resolve().parents[1] / "src/fonts"
latin = ("U+0020-024F,U+0300-036F,U+1E00-1EFF,U+2000-206F,"
         "U+20A0-20CF,U+2190-2199")
for name, weights in (
    ("cormorant", (400, 600)),
    ("cormorant-italic", 400),
    ("source-sans", (400, 600)),
):
    font = TTFont(sources / f"{name}.ttf")
    cutter = subset.Subsetter()
    cutter.populate(unicodes=subset.parse_unicodes(latin))
    cutter.subset(font)
    instantiateVariableFont(font, {"wght": weights}, inplace=True)
    font.flavor = "woff2"
    font.save(output / f"{name}.woff2")
