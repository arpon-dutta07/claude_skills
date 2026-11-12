#!/usr/bin/env python3
"""Example: rewrite a word that the site shows in already-captured frames, here ধান-দূর্বা to ধান দূর্ব.

Re-capturing with the text swapped in the page is simpler; use this when the capture is too long to redo.
It finds the label in each phone frame by correlation (BOX, on a resting frame REF), paints the unwanted strokes out with
the colour around them (HYPHEN, AA), and keeps every original it touches in assets/clips_before_tray/, so --restore undoes it.
Set REF, BOX and the paint boxes for the new word; steps() shows how to follow a word that scrolls.

  python3 scripts/footage_text_fix.py            patch all clips
  python3 scripts/footage_text_fix.py --restore  put the originals back
"""
import shutil
import sys
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

import numpy as np
from PIL import Image

CLIPS, KEEP = Path('assets/clips'), Path('assets/clips_before_tray')
REF = CLIPS / 'land_sis' / '00090.jpg'
SIZE = (1215, 2160)
BOX = (645, 1852, 762, 1898)        # the whole label on a resting tray
HYPHEN = (698, 1871, 708, 1883)     # painted out
AA = (749, 1861, 763, 1893)         # the া, painted out below the reph
DYS = range(-14, 5)                 # how far the label can sit from rest
MATCH = 0.72


def gray(a):
    return a[..., :3].astype(np.float32).mean(axis=2)


def template():
    kept = KEEP / REF.parent.name / REF.name
    t = gray(np.asarray(Image.open(kept if kept.exists() else REF).convert('RGB')))[BOX[1]:BOX[3], BOX[0]:BOX[2]]
    return t - t.mean()


def locate(a, t):
    """The label's vertical offset in this frame, or None when it is not there."""
    g = gray(a)
    best, at = -1.0, None
    for dy in DYS:
        c = g[BOX[1] + dy:BOX[3] + dy, BOX[0]:BOX[2]]
        c = c - c.mean()
        d = float(np.sqrt((c * c).sum() * (t * t).sum()))
        s = float((c * t).sum() / d) if d else 0.0
        if s > best:
            best, at = s, dy
    return (at, best) if best >= MATCH else (None, best)


def fix(a, dy):
    """Paint the hyphen and the া out with the panel colour just under the label."""
    a = a.copy()
    bg = np.median(a[BOX[3] + dy + 1:BOX[3] + dy + 5, BOX[0]:BOX[2]].reshape(-1, 3), axis=0)
    for x0, y0, x1, y1 in (HYPHEN, AA, (752, 1854, 763, 1862)):     # the last one: the headline's tip beside the reph
        a[y0 + dy:y1 + dy, x0:x1] = bg
    return a


def one(p):
    p = Path(p)
    with Image.open(p) as im:
        if im.size != SIZE:
            return (str(p), None, 0.0)
        a = np.asarray(im.convert('RGB'))
    dy, s = locate(a, TEMPLATE)
    if dy is None:
        return (str(p), None, s)
    keep = KEEP / p.parent.name / p.name
    keep.parent.mkdir(parents=True, exist_ok=True)
    if not keep.exists():
        shutil.copy2(p, keep)
    Image.fromarray(fix(a, dy)).save(p, quality=94, subsampling=0)
    return (str(p), dy, s)


TEMPLATE = template()


def test():
    rows = []
    for name in sys.argv[2:] or ['land_sis/00090.jpg', 'armed/00045.jpg', 'durba/00045.jpg']:
        a = np.asarray(Image.open(CLIPS / name).convert('RGB'))
        dy, s = locate(a, TEMPLATE)
        print(name, 'dy', dy, 'score', round(s, 3))
        b = fix(a, dy) if dy is not None else a
        y = BOX[1] + (dy or 0) - 10
        crops = [Image.fromarray(x[y:y + 66, 630:780]).resize((600, 264), Image.LANCZOS) for x in (a, b)]
        row = Image.new('RGB', (1210, 264), (90, 90, 90))
        row.paste(crops[0], (0, 0)); row.paste(crops[1], (610, 0))
        rows.append(row)
    out = Image.new('RGB', (1210, 270 * len(rows)), (90, 90, 90))
    for i, r in enumerate(rows):
        out.paste(r, (0, i * 270))
    out.save('review/cal/tray_test.png')


def steps():
    """The same word in the site's step 3 text, which scrolls: follow it down the clip, and pull the comma back."""
    last = CLIPS / 'promise' / '00083.jpg'
    if (KEEP / 'promise' / last.name).exists():
        sys.exit('steps already patched: run --restore first')
    x0, y0, x1, y1 = 275, 806, 442, 866
    t = gray(np.asarray(Image.open(last).convert('RGB')))[y0:y1, x0:x1]
    t = t - t.mean()
    n = 0
    for p in sorted((CLIPS / 'promise').glob('*.jpg')):
        a = np.asarray(Image.open(p).convert('RGB'))
        g = gray(a)[:, x0:x1]
        win = np.lib.stride_tricks.sliding_window_view(g, y1 - y0, axis=0).transpose(0, 2, 1)
        win = win - win.mean(axis=(1, 2), keepdims=True)
        score = (win * t).sum(axis=(1, 2)) / np.sqrt((win * win).sum(axis=(1, 2)) * (t * t).sum() + 1e-6)
        at = int(score.argmax())
        if score[at] < 0.8:
            continue
        dy = at - y0
        b = a.copy()
        bg = np.median(b[y0 + dy:y1 + dy, x0:x1].reshape(-1, 3), axis=0)
        comma = b[840 + dy:861 + dy, 429:441].copy()
        for rx0, ry0, rx1, ry1 in ((347, 833, 360, 844), (418, 816, 442, 862), (421, 806, 442, 817)):
            b[ry0 + dy:ry1 + dy, rx0:rx1] = bg
        b[840 + dy:861 + dy, 418:430] = comma
        keep = KEEP / 'promise' / p.name
        keep.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(p, keep)
        Image.fromarray(b).save(p, quality=94, subsampling=0)
        n += 1
    print('steps text patched in', n, 'frames')


def restore():
    n = 0
    for k in KEEP.glob('*/*.jpg'):
        shutil.copy2(k, CLIPS / k.parent.name / k.name)
        n += 1
    print('restored', n)


def main():
    if '--restore' in sys.argv:
        return restore()
    if '--test' in sys.argv:
        return test()
    if '--steps' in sys.argv:
        return steps()
    if (KEEP / REF.parent.name / REF.name).exists():
        sys.exit('already patched: run --restore first')
    files = sorted(str(p) for p in CLIPS.glob('*/*.jpg'))
    done = {}
    with ProcessPoolExecutor(max_workers=8) as ex:
        for f, dy, s in ex.map(one, files, chunksize=16):
            if dy is not None:
                done.setdefault(Path(f).parent.name, []).append(dy)
    for k, v in sorted(done.items()):
        print(k, len(v), 'frames, dy', min(v), 'to', max(v))
    print('patched', sum(len(v) for v in done.values()), 'of', len(files))


if __name__ == '__main__':
    main()
