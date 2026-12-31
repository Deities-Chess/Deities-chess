"""Crops and shrinks the raw pictures of bake.js. The anchor of every figure (middle, feet) is printed for js/fx-scenes.js."""
import os, sys
from PIL import Image
src, dst = sys.argv[1:3]
for f in sorted(os.listdir(src)):
    im = Image.open(os.path.join(src, f)); n = f[:-4]
    if n.startswith("land-"):
        im.convert("RGB").resize((760, 760), Image.LANCZOS).save(os.path.join(dst, n + ".jpg"), quality=74, optimize=True, progressive=True)
        continue
    im = im.convert("RGBA"); b = im.getbbox(); im = im.crop(b)
    im.quantize(256, method=Image.Quantize.FASTOCTREE, dither=Image.Dither.FLOYDSTEINBERG).save(os.path.join(dst, n + ".png"), optimize=True)
    print(n, im.size, "offset", b[:2])
