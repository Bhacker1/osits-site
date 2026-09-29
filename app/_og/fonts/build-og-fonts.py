"""Static OG fonts for Satori (TTF), instanced + subset from google/fonts variable sources.

Satori (next/og) reads TTF/OTF/WOFF only and draws a variable font's default
instance, so the images need static cuts. Sources (SIL OFL 1.1, licences next
to the fonts):
  https://github.com/google/fonts/raw/main/ofl/instrumentsans/InstrumentSans%5Bwdth,wght%5D.ttf
  https://github.com/google/fonts/raw/main/ofl/fraunces/Fraunces-Italic%5BSOFT,WONK,opsz,wght%5D.ttf
Run next to those two files (saved as InstrumentSans-VF.ttf and
Fraunces-Italic-VF.ttf) with fontTools installed; output lands in ./out.
"""
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from fontTools import subset
import os

OUT = "out"
os.makedirs(OUT, exist_ok=True)

# Basic Latin, Latin-1, general punctuation (– — ‘ ’ “ ” • … ·), arrows (→ ↗), minus, ×
UNICODES = list(range(0x20, 0x7F)) + list(range(0xA0, 0x100)) + [
    0x2013, 0x2014, 0x2018, 0x2019, 0x201C, 0x201D, 0x2022, 0x2026, 0x2032, 0x2033,
    0x2192, 0x2197, 0x2212, 0x00D7, 0x2009, 0x202F, 0x2011,
]

def finish(font, path, remap=None):
    if remap:
        for table in font["cmap"].tables:
            if not table.isUnicode():
                continue
            for cp, g in list(table.cmap.items()):
                if g in remap:
                    table.cmap[cp] = remap[g]
    opts = subset.Options()
    opts.layout_features = ["kern", "liga", "calt", "case"]
    opts.name_IDs = ["*"]          # keep copyright + OFL licence strings
    opts.name_languages = ["*"]
    opts.notdef_outline = True
    opts.drop_tables += ["DSIG", "STAT"]
    opts.hinting = False
    sub = subset.Subsetter(opts)
    sub.populate(unicodes=UNICODES)
    sub.subset(font)
    font.save(path)
    print(path, os.path.getsize(path))

inst = "InstrumentSans-VF.ttf"
for name, loc in [
    ("InstrumentSans-Regular.ttf", {"wdth": 100, "wght": 400}),
    ("InstrumentSans-SemiBold.ttf", {"wdth": 100, "wght": 600}),
    ("InstrumentSans-CondensedMedium.ttf", {"wdth": 80, "wght": 560}),
]:
    f = instantiateVariableFont(TTFont(inst), loc, updateFontNames=False)
    finish(f, os.path.join(OUT, name))

# Fraunces Italic: wght 400, display optical size, SOFT 0, WONK 0 (the same
# pins Google Fonts serves the site's woff2 with: its WONK record is always-on).
f = instantiateVariableFont(TTFont("Fraunces-Italic-VF.ttf"), {"opsz": 72, "wght": 400, "SOFT": 0, "WONK": 0}, updateFontNames=False)
order = set(f.getGlyphOrder())
# Satori does not run 'rvrn', so bake WONK=0 into the cmap.
remap = {g: g + ".alt" for g in ["b", "d", "h", "k", "l", "v", "w", "ampersand"] if g + ".alt" in order}
print("fraunces remap", remap)
finish(f, os.path.join(OUT, "Fraunces-Italic-Display.ttf"), remap)
