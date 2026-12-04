"""Subset official LXGW WenKai Regular for Chinese journey headings.

Usage: python scripts/subset-journey-kai.py /path/to/LXGWWenKai-Regular.ttf

The font master stays outside the repo. The WOFF2 is a web-font subset under
the SIL Open Font License 1.1 (see src/fonts/lxgwwenkai-OFL.txt).
"""
import sys
import unicodedata
from pathlib import Path

from fontTools import subset
from fontTools.ttLib import TTFont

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
characters.update(map(chr, range(0x20, 0x7F)))
for first, last in ((0x2000, 0x2070), (0x3000, 0x3040), (0xFF00, 0xFFF0)):
    characters.update(map(chr, range(first, last)))

options = subset.Options()
options.name_IDs = ["*"]
options.name_legacy = True
options.layout_features = ["*"]
options.notdef_outline = True
options.recommended_glyphs = True
options.hinting = False

font = TTFont(sys.argv[1])
subsetter = subset.Subsetter(options=options)
subsetter.populate(text="".join(sorted(characters)))
subsetter.subset(font)
font.flavor = "woff2"
out = ROOT / "src/fonts/lxgw-wenkai-journey.woff2"
font.save(out)
print(f"wrote {out} ({out.stat().st_size} bytes), {len(characters)} characters")
