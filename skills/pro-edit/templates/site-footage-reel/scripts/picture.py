"""Picture cut list for the দূরের ফোঁটা reel. The voice (edl.json keep) never moves; this file says
which source frames sit under it. Tripod shot, so a segment can come from anywhere in the take.

Every cue is in REEL seconds. picture.json is what the overlay and build_plate.py read.
"""
import json
import math
from edl import EDL_PATH, load_keep, snap, total
import pose

keep = load_keep()
END = total(keep)
segs = [(a, b) for a, b in keep[:7]]            # hero, form, link, WhatsApp: picture = voice
segs += [
    (38.0, 41.0),                                # the call opens, tiles empty until "connect"
    (44.59, 49.0),
    (49.0, 51.45),                               # chandan: dot lands on the word "ফোঁটা"
    (53.08, 58.34),                              # dubbo on "দুব্বো", then diya
    (59.76, 62.20),                              # diya, then the sweet reaches his mouth on "খাইয়ে"
    (62.20, 61.75),                              # sweet holds (played back) to the end of the line
    (84.5, 93.383),                              # idle with the dot: face tracking
    (59.03, 67.5),                               # 3-2-1, card lands on "ready"
]
out, t = [], 0.0
for a, b in segs:
    a, b = snap(a), snap(b)
    out.append({"a": a, "b": b, "t": round(t, 4)})
    t += abs(b - a)
out.append({"a": snap(79.55), "b": snap(79.55 + END - t), "t": round(t, 4)})   # card, closes, call to the end
EDL_PATH.parent.joinpath("picture.json").write_text(json.dumps({"segments": out, "end": round(END, 4)}, indent=0), encoding="utf-8")
for s in out:
    print(f'{s["t"]:7.3f}  src {s["a"]:7.3f} -> {s["b"]:7.3f}')
print("end", END)

# Where the forehead is during the shake, for the overlay's tracking corners. Same maths as the plate.
import numpy as np


def _solve(src, dst):
    a, b = [], []
    for (x, y), (u, v) in zip(src, dst):
        a.append([x, y, 1, 0, 0, 0, -u * x, -u * y])
        b.append(u)
        a.append([0, 0, 0, x, y, 1, -v * x, -v * y])
        b.append(v)
    return np.append(np.linalg.solve(np.array(a, float), np.array(b, float)), 1).reshape(3, 3)


C2I = _solve([(0, 0), (715, 0), (715, 560), (0, 560)], [(0, 630), (697, 697), (716, 1229), (18, 1226)])


def _map(h, x, y):
    v = h @ np.array([x, y, 1.0])
    return v[0] / v[2], v[1] / v[2]


DOT = _map(np.linalg.inv(C2I), 322, 825)
PIV = (DOT[0], DOT[1] + 290)
pts = []
n = int((pose.SHAKE1 - pose.SHAKE0) * 30) + 2
for i in range(n):
    t = pose.SHAKE0 + i / 30
    deg, dx, dy = pose.shake(t)
    deg += pose.sway_bhai(round(t * 30) / 30) * 0.5 if deg else 0
    th = math.radians(-deg)
    ax, ay = DOT[0] + dx - PIV[0], DOT[1] + dy - PIV[1]
    px, py = PIV[0] + ax * math.cos(th) - ay * math.sin(th), PIV[1] + ax * math.sin(th) + ay * math.cos(th)
    ix, iy = _map(C2I, px, py)
    pts.append([round(ix, 1), round(iy, 1), round(deg, 2)])
EDL_PATH.parent.joinpath("track.json").write_text(json.dumps({"from": pose.SHAKE0, "fps": 30, "rest": [322, 825, 0], "pts": pts}), encoding="utf-8")
