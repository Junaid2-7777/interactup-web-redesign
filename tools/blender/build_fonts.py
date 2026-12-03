"""
Static font instances for the share image.

Blender cannot pick a variable-font instance, so this cuts fixed-weight TTFs
out of the variable WOFF2 files that `next build` already fetched from Google
Fonts. Needs `fonttools` and `brotli`. Run after a build:

  python tools/blender/build_fonts.py .next/static/media tools/blender/fonts
"""
import glob
import os
import sys

from fontTools.ttLib import TTFont
from fontTools.varLib import instancer

SRC = sys.argv[1] if len(sys.argv) > 1 else ".next/static/media"
OUT = sys.argv[2] if len(sys.argv) > 2 else "tools/blender/fonts"

WANT = {
    # output name: (family, axis locations)
    "Bricolage-Bold.ttf": ("Bricolage Grotesque", {"wght": 700, "wdth": 100, "opsz": 96}),
    "Geist-Medium.ttf": ("Geist", {"wght": 500}),
}


def has_basic_latin(font):
    cmap = font.getBestCmap()
    return all(ord(c) in cmap for c in "Speakup.")


os.makedirs(OUT, exist_ok=True)
found = {}
for path in sorted(glob.glob(os.path.join(SRC, "*.woff2"))):
    font = TTFont(path)
    family = font["name"].getDebugName(1)
    for out_name, (want_family, _) in WANT.items():
        # Google names the Bricolage default instance "Bricolage Grotesque 96pt ExtraBold"
        match = family == want_family or (family.startswith(want_family + " ") and "Mono" not in family)
        if match and "fvar" in font and has_basic_latin(font) and out_name not in found:
            found[out_name] = path

for out_name, (family, location) in WANT.items():
    if out_name not in found:
        sys.exit(f"[fonts] no variable WOFF2 for {family} in {SRC}; run `pnpm build` first")
    font = TTFont(found[out_name])
    axes = {a.axisTag for a in font["fvar"].axes}
    static = instancer.instantiateVariableFont(font, {k: v for k, v in location.items() if k in axes})
    static.flavor = None
    dest = os.path.join(OUT, out_name)
    static.save(dest)
    print(f"[fonts] {out_name}: {os.path.getsize(dest) // 1024} KB from {os.path.basename(found[out_name])}")
