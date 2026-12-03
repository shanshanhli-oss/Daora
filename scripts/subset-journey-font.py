"""Subset the official Noto Serif SC variable font using fonttools and brotli.

Usage: python scripts/subset-journey-font.py /path/to/NotoSerifSC.ttf
"""
import sys
import unicodedata
from pathlib import Path

from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont

ROOT = Path(__file__).resolve().parents[1]
sources = [
    ROOT / "platform.html",
    *(path for path in (ROOT / "src").rglob("*")
      if path.suffix in {".js", ".json", ".css", ".html", ".md"}),
]
characters = {
    char for path in sources for char in path.read_text(encoding="utf-8")
    if ord(char) >= 0x2000 and unicodedata.category(char)[0] in "LPNZ"
}
for first, last in ((0x2000, 0x2070), (0x3000, 0x3040), (0xFF00, 0xFFF0)):
    characters.update(map(chr, range(first, last)))

font = TTFont(sys.argv[1])
subsetter = subset.Subsetter()
subsetter.populate(text="".join(sorted(characters)))
subsetter.subset(font)
instantiateVariableFont(font, {"wght": (400, 700)}, inplace=True)
font.flavor = "woff2"
font.save(ROOT / "src/fonts/noto-serif-sc-journey.woff2")
