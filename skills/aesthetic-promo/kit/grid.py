# Draws a labelled 50 px grid on photos so screen corners can be read off them.
#   python scripts/grid.py bg/*.jpg        -> bg/grid-<name>.jpg (images over 1600 wide are shown at 1600; coords then x scale)
import sys
from PIL import Image, ImageDraw, ImageFont
f = ImageFont.load_default(22) if hasattr(ImageFont, 'load_default') else None
for p in sys.argv[1:]:
    im = Image.open(p).convert('RGB'); s = min(1, 1600 / im.width)
    if s < 1: im = im.resize((round(im.width * s), round(im.height * s)))
    d = ImageDraw.Draw(im)
    for x in range(0, im.width, 50):
        d.line([(x, 0), (x, im.height)], fill=(255, 255, 0) if x % 100 == 0 else (90, 90, 0))
        if x % 100 == 0: d.text((x + 2, 2), str(x), fill=(255, 255, 0), font=f)
    for y in range(0, im.height, 50):
        d.line([(0, y), (im.width, y)], fill=(255, 255, 0) if y % 100 == 0 else (90, 90, 0))
        if y % 100 == 0: d.text((2, y + 2), str(y), fill=(255, 255, 0), font=f)
    out = p.rsplit('/', 1); out = (out[0] + '/' if len(out) > 1 else '') + 'grid-' + out[-1]
    im.save(out, quality=82); print(out, 'scale', round(1 / s, 3))
