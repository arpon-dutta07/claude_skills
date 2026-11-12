"""The 4K picture: source frames cut to picture.json, cartoons composited INTO the call tiles and
polaroids under the site's own effects, private text blurred. Output goes under the overlay.

    python build_plate.py --probe 34.2 42 57        # 1080 test frames at reel seconds -> chk/probe
    python build_plate.py --workers 3               # every part into build/, skips finished ones
    python build_plate.py --redo 47.6 50.6          # drop the parts touching that reel range
    python build_plate.py --concat                  # build/plate.mp4
"""
import argparse
import json
import math
import subprocess
import time
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy.ndimage import gaussian_filter, maximum_filter

import pose
from edl import EDL_PATH

EDIT = Path(__file__).resolve().parent
SRC = str(EDIT.parent / "VID20261105212029.mp4")
BUILD = EDIT / "build"
ART = "E:/WEBDEV PROJECTS/Bhai-phota-quiz/public/img/"
W, H = 2160, 3840
Y0, Y1 = 1240, 2480          # rows of the call tiles
RH = Y1 - Y0
FRAME = W * H * 3
PIC = json.loads((EDL_PATH.parent / "picture.json").read_text(encoding="utf-8"))
SEGS = PIC["segments"]
END = PIC["end"]
NFRAMES = round(END * 60)

# Screen plane: canvas px -> image px at 1080 wide. One homography, tripod shot.
CANVAS = [(0, 0), (715, 0), (715, 560), (0, 560)]
IMG = [(0, 630), (697, 697), (716, 1229), (18, 1226)]


def solve(src, dst):
    a, b = [], []
    for (x, y), (u, v) in zip(src, dst):
        a.append([x, y, 1, 0, 0, 0, -u * x, -u * y])
        b.append(u)
        a.append([0, 0, 0, x, y, 1, -v * x, -v * y])
        b.append(v)
    h = np.linalg.solve(np.array(a, float), np.array(b, float))
    return np.append(h, 1).reshape(3, 3)


def mapped(h, x, y):
    v = h @ np.array([x, y, 1.0])
    return v[0] / v[2], v[1] / v[2]


C2I = solve(CANVAS, IMG)
I2C = np.linalg.inv(C2I)
DOT = mapped(I2C, 322, 825)                     # forehead, in canvas px
HEAD_PIVOT = (DOT[0], DOT[1] + 290)
TO4K = np.diag([2.0, 2.0, 1.0])
BH = dict(file="bhai.webp", k=0.8, anchor=(305, 262), at=DOT)
DI = dict(file="didi.webp", k=0.60, anchor=(300, 250), at=(1012, 300))


def tr(x, y):
    return np.array([[1, 0, x], [0, 1, y], [0, 0, 1.0]])


def rot(deg):
    """PIL sense: + turns counter-clockwise on screen (y runs down)."""
    r = math.radians(-deg)
    return np.array([[math.cos(r), -math.sin(r), 0], [math.sin(r), math.cos(r), 0], [0, 0, 1.0]])


def scl(k):
    return np.diag([k, k, 1.0])


def smooth(x, lo, hi):
    t = np.clip((x - lo) / (hi - lo), 0, 1)
    return t * t * (3 - 2 * t)


_art = {}


def art(name):
    if name not in _art:
        _art[name] = Image.open(ART + name).convert("RGBA").convert("RGBa")
    return _art[name]


def warp(im, m, blur=0.65):
    """Sticker -> 4K image through matrix m. Returns (x0, y0, premultiplied rgb, alpha), floats.

    The art is smaller than the tile, so it is warped on the 1080 grid and scaled up: same detail,
    a quarter of the work."""
    w, h = im.size
    pts = np.array([mapped(m, x, y) for x, y in [(0, 0), (w, 0), (w, h), (0, h)]])
    x0 = max(0, int(pts[:, 0].min()) - 6) // 2 * 2
    x1 = min(W, int(pts[:, 0].max()) + 8) // 2 * 2
    y0 = max(Y0, int(pts[:, 1].min()) - 6) // 2 * 2
    y1 = min(Y1, int(pts[:, 1].max()) + 8) // 2 * 2
    if x1 <= x0 or y1 <= y0:
        return None
    inv = np.linalg.inv(np.diag([0.5, 0.5, 1.0]) @ m) @ tr(x0 / 2, y0 / 2)
    inv = inv / inv[2, 2]
    o = im.transform(((x1 - x0) // 2, (y1 - y0) // 2), Image.PERSPECTIVE, tuple(inv.flatten()[:8]), Image.BICUBIC)
    if blur:
        o = o.filter(ImageFilter.GaussianBlur(blur))
    a = np.asarray(o.resize((x1 - x0, y1 - y0), Image.BICUBIC), dtype=np.float32)
    return x0, y0, a[..., :3], a[..., 3:] / 255


def sticker_matrix(spec, deg=0.0, pivot=None, dx=0.0, dy=0.0, k=1.0):
    ax, ay = spec["anchor"]
    cx, cy = spec["at"]
    m = tr(cx + dx, cy + dy) @ scl(spec["k"] * k) @ tr(-ax, -ay)
    if deg:
        px, py = pivot
        m = tr(px, py) @ rot(deg) @ tr(-px, -py) @ m
    return TO4K @ C2I @ m


class Ctx:
    """Static layers, built once per worker."""

    def __init__(self):
        self.plate4 = np.asarray(Image.open(BUILD / "plate.png").convert("RGB"))[Y0:Y1]
        half = self.plate4.astype(np.float32).reshape(RH // 2, 2, W // 2, 2, 3).mean((1, 3))
        self.plate_h = half
        self.plate_g = gaussian_filter(half, (1.1, 1.1, 0))
        m = Image.new("L", (W, RH), 0)
        d = ImageDraw.Draw(m)
        for poly in ([(-5, 632), (692, 698), (712, 1224), (-5, 1223)], [(706, 700), (1085, 737), (1085, 1234), (725, 1229)]):
            d.polygon([(x * 2, y * 2 - Y0) for x, y in poly], fill=255)
        for (a, b, c, e) in ((566, 690, 660, 735), (728, 1186, 772, 1226)):   # the site's status pill, তুমি label
            d.rectangle([a * 2, b * 2 - Y0, c * 2, e * 2 - Y0], fill=0)
        self.tile = np.asarray(m.filter(ImageFilter.GaussianBlur(2)), dtype=np.float32) / 255
        sel = self.tile[::2, ::2] > 0.5
        sel &= np.indices(sel.shape)[0] % 6 == 0
        self.gain_sel = sel
        # Paint-out of the 3-2-1 for the sweet line.
        c = Image.new("L", (W // 2, RH // 2), 0)
        ImageDraw.Draw(c).rectangle([520, 915 - Y0 // 2, 730, 1140 - Y0 // 2], fill=255)
        c = c.filter(ImageFilter.GaussianBlur(9))
        self.count_h = np.asarray(c, dtype=np.float32) / 255
        pl = Image.new("L", (W // 2, RH // 2), 0)
        ImageDraw.Draw(pl).rounded_rectangle([536, 1086 - Y0 // 2, 708, 1118 - Y0 // 2], 10, fill=255)
        self.pill_h = np.asarray(pl.filter(ImageFilter.GaussianBlur(2.5)), dtype=np.float32) / 255
        # Polaroid layers, on a 480x620 paper so the minification is clean.
        self.P1 = [(304, 892), (424.5, 885.5), (434, 1039.5), (323.5, 1047.5)]
        self.P2 = [(447.5, 911), (563.5, 928), (558, 1078.5), (440.5, 1063)]
        self.pol = [self.polaroid(self.P1, "didi.webp", 0.62, (300, 250), (240, 200)), self.polaroid(self.P2, "bhai.webp", 0.72, (305, 262), None)]
        self.cache = {}

    def polaroid(self, quad, name, k, anchor, uv):
        pw, ph = 480, 620
        q = [(x * 2, y * 2) for x, y in quad]
        h = solve([(0, 0), (pw, 0), (pw, ph), (0, ph)], q)
        if uv is None:   # the site's dot sits at (1008, 1935): his forehead goes there
            uv = mapped(np.linalg.inv(h), 1008, 1935)
        src = Image.open(ART + name).convert("RGBA")
        s = src.resize((int(src.width * k), int(src.height * k)), Image.LANCZOS)
        c = Image.new("RGBA", (pw, ph), (0, 0, 0, 0))
        c.paste(s, (int(uv[0] - anchor[0] * k), int(uv[1] - anchor[1] * k)))
        x0 = int(min(p[0] for p in q)) - 2
        y0 = int(min(p[1] for p in q)) - 2
        x1 = int(max(p[0] for p in q)) + 3
        y1 = int(max(p[1] for p in q)) + 3
        inv = np.linalg.inv(h) @ tr(x0, y0)
        inv = inv / inv[2, 2]
        im = c.convert("RGBa").transform((x1 - x0, y1 - y0), Image.PERSPECTIVE, tuple(inv.flatten()[:8]), Image.BICUBIC)
        win = Image.new("L", (x1 - x0, y1 - y0), 0)
        ImageDraw.Draw(win).polygon([(a - x0, b - y0) for a, b in q], fill=255)
        win = win.filter(ImageFilter.GaussianBlur(1.2))
        return dict(x0=x0, y0=y0, x1=x1, y1=y1, im=im, win=np.asarray(win, dtype=np.float32)[..., None] / 255)

    def layer(self, key, build):
        if key not in self.cache:
            if len(self.cache) > 12:
                self.cache.pop(next(iter(self.cache)))
            self.cache[key] = build()
        return self.cache[key]


def blend(o, lay, tile, hard, light):
    """o: float region starting at row Y0. Sprites stay in front, glow lands on the cartoon."""
    if lay is None:
        return
    x0, y0, p, a = lay
    r = slice(y0 - Y0, y0 - Y0 + a.shape[0])
    c = slice(x0, x0 + a.shape[1])
    m = (tile[r, c] * (1 - hard[r, c]))[..., None]
    lt = light[r, c].astype(np.float32)
    p = p * 0.97
    sub = o[r, c]
    sub *= 1 - a * m
    sub += (p + a * lt - p * lt * (1 / 255)) * m


PRIV = [
    # GitHub tab (his name) and the address bar (the link goes out by DM only). Tilted bands at 4K.
    [(316, 1112), (700, 1148), (700, 1212), (316, 1176)],
    [(84, 1168), (590, 1216), (590, 1296), (84, 1248)],
]
_mask = {}


def privacy(fr):
    if "m" not in _mask:
        m = Image.new("L", (760, 240), 0)
        d = ImageDraw.Draw(m)
        for p in PRIV:
            d.polygon([(x, y - 1090) for x, y in p], fill=255)
        _mask["m"] = np.asarray(m.filter(ImageFilter.GaussianBlur(7)), dtype=np.float32)[..., None] / 255
    r = fr[1090:1330, :760].astype(np.float32)
    small = gaussian_filter(r[::4, ::4], (6, 6, 0))
    b = Image.fromarray(np.clip(small, 0, 255).astype(np.uint8)).resize((760, 240), Image.BILINEAR)
    b = np.asarray(b, dtype=np.float32)
    m = _mask["m"]
    fr[1090:1330, :760] = (r * (1 - m) + b * m + 0.5).astype(np.uint8)


def is_card(fr):
    s = fr[1300:1380:4, 200:1200:4].astype(np.float32)
    return float((s[..., 0] - s[..., 2]).mean()) > 0


def card(ctx, fr, src_t):
    dev = pose.sstep((src_t - 62.52) / 0.62)
    if dev <= 0:
        return
    blur = max(0.0, 11 * (1 - (src_t - 62.45) / 0.55))
    dy = 2 if src_t < 70 else 0
    for p in ctx.pol:
        im = p["im"].filter(ImageFilter.GaussianBlur(max(blur, 0.9)))
        a = np.asarray(im, dtype=np.float32)
        al = a[..., 3:] / 255
        y0, y1, x0, x1 = p["y0"] + dy, p["y1"] + dy, p["x0"], p["x1"]
        sub = fr[y0:y1, x0:x1].astype(np.float32)
        keep = smooth(sub.max(axis=2, keepdims=True), 125, 195)      # site dot, petals, glare stay on top
        m = p["win"] * (1 - keep) * dev
        sub = sub * (1 - al * m) + a[..., :3] * 0.96 * m
        fr[y0:y1, x0:x1] = np.clip(sub + 0.5, 0, 255).astype(np.uint8)


def forehead(deg, dx, dy):
    """4K image position of the forehead for a head pose."""
    m = tr(*HEAD_PIVOT) @ rot(deg) @ tr(-HEAD_PIVOT[0], -HEAD_PIVOT[1])
    p = mapped(m, DOT[0] + dx, DOT[1] + dy)
    return mapped(TO4K @ C2I, *p)


def fade(lay, p):
    if lay is None or p >= 1:
        return lay
    k = min(1.0, p * 1.6)
    return lay[0], lay[1], lay[2] * k, lay[3] * k


def call(ctx, fr, t, count_out):
    pb = pose.pop(t, pose.CONNECT)
    pd = pose.pop(t, pose.CONNECT + 0.13)
    if pb <= 0:
        return
    o = fr[Y0:Y1].astype(np.float32)
    half = (o[::2, ::2] + o[1::2, ::2] + o[::2, 1::2] + o[1::2, 1::2]) * 0.25
    sel = ctx.gain_sel
    g = float(np.median(half[sel].mean(axis=1) / np.maximum(ctx.plate_h[sel].mean(axis=1), 1)))
    pg = ctx.plate_g * g
    diff = gaussian_filter(half, (1.1, 1.1, 0)) - pg
    hard = gaussian_filter(smooth(np.abs(diff).max(axis=2), 62, 120), 0.8)
    light = np.clip(diff, 0, 255)
    light *= smooth(light.max(axis=2), 10, 26)[..., None]

    deg, dx, dy = pose.shake(t)
    moved = bool(deg or dx)
    patch = None
    r = 54
    if moved:
        # The real dot is lifted off the empty tile and re-laid on the moved forehead.
        cx, cy = 644, 1650 - Y0
        patch = o[cy - r:cy + r, cx - r:cx + r].copy()
        yy, xx = np.ogrid[:RH // 2, :W // 2]
        spot = np.clip(1 - (np.hypot(xx - 322, yy - (825 - Y0 // 2)) - 26) / 8, 0, 1).astype(np.float32)
        hard *= 1 - spot
        light *= (1 - spot)[..., None]
    if count_out:
        # Lift only the white 3-2-1 strokes and the dark label pill; the warm diya glow stays.
        ys, xs = slice(915 - Y0 // 2, 1140 - Y0 // 2), slice(520, 730)
        st = smooth(np.abs(diff[ys, xs]).min(axis=2), 16, 34)
        st = gaussian_filter(maximum_filter(st, size=9), 1.5)
        st = np.maximum(st, ctx.pill_h[ys, xs])
        st *= ctx.count_h[ys, xs]
        w = 1 - st
        den = gaussian_filter(w, 12)[..., None] + 1e-3
        fill = gaussian_filter(light[ys, xs] * w[..., None], (12, 12, 0)) / den
        dfill = gaussian_filter(diff[ys, xs] * w[..., None], (12, 12, 0)) / den      # what the tile really did here
        light[ys, xs] = light[ys, xs] * w[..., None] + fill * st[..., None]
        hard[ys, xs] *= w
        s4 = np.asarray(Image.fromarray(st.astype(np.float32)).resize((420, 450), Image.BILINEAR))[..., None]
        f4 = np.stack([np.asarray(Image.fromarray(dfill[..., c].astype(np.float32)).resize((420, 450), Image.BILINEAR)) for c in range(3)], axis=2)
        y4, x4 = slice(915 * 2 - Y0, 1140 * 2 - Y0), slice(1040, 1460)
        o[y4, x4] = o[y4, x4] * (1 - s4) + (ctx.plate4[y4, x4].astype(np.float32) * g + f4) * s4

    hard4 = np.asarray(Image.fromarray(hard.astype(np.float32)).resize((W, RH), Image.BILINEAR))
    light4 = np.asarray(Image.fromarray(np.clip(light, 0, 255).astype(np.uint8)).resize((W, RH), Image.BILINEAR))

    # Bhai. Rest pose breathes about the forehead; the shake turns about the neck.
    tq = round(t * 30) / 30
    sw = round(pose.sway_bhai(tq) / 0.05) * 0.05      # coarse steps: a warp is reused until the pose really moves
    if moved:
        lay = warp(art(BH["file"]), sticker_matrix(BH, deg=deg + sw * 0.5, pivot=HEAD_PIVOT, dx=dx, dy=dy))
    else:
        mb = sticker_matrix(BH, deg=sw, pivot=DOT, dy=(1 - pb) * 46, k=0.9 + 0.1 * pb)
        lay = ctx.layer(("b", round(sw, 2), round(pb, 3)), lambda: warp(art(BH["file"]), mb))
    blend(o, fade(lay, pb), ctx.tile, hard4, light4)

    # Didi.
    if pd > 0:
        sd, ds = pose.sway_didi(tq)
        sd, ds = round(sd / 0.05) * 0.05, round(ds * 4) / 4
        md = sticker_matrix(DI, deg=sd, pivot=(1012, 560), dy=ds + (1 - pd) * 46, k=0.9 + 0.1 * pd)
        lay = ctx.layer(("d", round(sd, 2), round(ds, 1), round(pd, 3)), lambda: warp(art(DI["file"]), md))
        blend(o, fade(lay, pd), ctx.tile, hard4, light4)

    if moved:
        hx, hy = forehead(deg + sw * 0.5, dx, dy)
        hx, hy = int(round(hx)), int(round(hy)) - Y0
        pm = smooth(patch.max(axis=2), 120, 190)[..., None]
        ys, xs = slice(hy - r, hy + r), slice(hx - r, hx + r)
        o[ys, xs] = o[ys, xs] * (1 - pm) + patch * pm

    fr[Y0:Y1] = np.clip(o + 0.5, 0, 255).astype(np.uint8)


def seg_at(t):
    for s, nxt in zip(SEGS, SEGS[1:] + [None]):
        if nxt is None or t < nxt["t"]:
            return s


def src_time(s, t):
    return s["a"] + (t - s["t"]) * (1 if s["b"] >= s["a"] else -1)


def process(ctx, fr, n):
    """fr: writable (H, W, 3) uint8 for reel frame n (60 fps)."""
    t = n / 60
    s = seg_at(t)
    st = src_time(s, t)
    if s["a"] >= 38.0:
        if is_card(fr):
            card(ctx, fr, st)
        else:
            count_out = 58.4 <= st < 62.25 and s["t"] < 55     # the sweet line only; the real 3-2-1 plays later
            call(ctx, fr, t, count_out)
    privacy(fr)
    return fr


def decode(a, count):
    """Yield `count` frames from source time a at 60 fps."""
    pre = 0.5
    cmd = ["ffmpeg", "-v", "fatal", "-ss", f"{max(0, a - pre):.4f}", "-i", SRC, "-an", "-vf",
           "fps=60,scale=in_range=tv:out_range=pc:in_color_matrix=bt709,format=rgb24", "-f", "rawvideo", "-"]
    p = subprocess.Popen(cmd, stdout=subprocess.PIPE, bufsize=FRAME)
    for _ in range(round(min(pre, a) * 60)):
        p.stdout.read(FRAME)
    for _ in range(count):
        b = p.stdout.read(FRAME)
        if len(b) < FRAME:
            break
        yield b
    p.stdout.close()
    p.kill()
    p.wait()


def encoder(path):
    cmd = ["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", "60", "-i", "-",
           "-vf", "scale=in_range=pc:out_range=tv:out_color_matrix=bt709,format=yuv420p",
           "-c:v", "h264_nvenc", "-preset", "p4", "-rc", "constqp", "-qp", "14", "-profile:v", "high",
           "-color_primaries", "bt709", "-color_trc", "bt709", "-colorspace", "bt709", "-color_range", "tv", str(path)]
    return subprocess.Popen(cmd, stdin=subprocess.PIPE, bufsize=FRAME)


_ctx = None


def job(j):
    """NVENC sometimes refuses to open while the 4 GB GPU is busy, so a part gets retried."""
    for attempt in range(6):
        try:
            return run_job(j)
        except (BrokenPipeError, OSError):
            time.sleep(8 + attempt * 6)
    return run_job(j)


def run_job(j):
    global _ctx
    if _ctx is None:
        _ctx = Ctx()
    n0, n1, a, rev = j["n0"], j["n1"], j["a"], j["rev"]
    t0 = time.time()
    tmp = BUILD / f".p_{n0:05d}.mp4"
    enc = encoder(tmp)
    count = n1 - n0
    if rev:
        raw = BUILD / f"rev_{n0}.raw"
        with open(raw, "wb") as f:
            for b in decode(a - (count - 1) / 60, count):
                f.write(b)
        with open(raw, "rb") as f:
            for i in range(count):
                f.seek((count - 1 - i) * FRAME)
                fr = np.frombuffer(f.read(FRAME), np.uint8).reshape(H, W, 3).copy()
                enc.stdin.write(process(_ctx, fr, n0 + i).tobytes())
        raw.unlink()
    else:
        i = 0
        for b in decode(a, count):
            fr = np.frombuffer(b, np.uint8).reshape(H, W, 3).copy()
            enc.stdin.write(process(_ctx, fr, n0 + i).tobytes())
            i += 1
        assert i == count, (n0, i, count)
    enc.stdin.close()
    enc.wait()
    tmp.replace(BUILD / f"p_{n0:05d}.mp4")
    return n0, count, round(time.time() - t0)


def jobs():
    out = []
    for s, nxt in zip(SEGS, SEGS[1:] + [None]):
        n0 = round(s["t"] * 60)
        n1 = NFRAMES if nxt is None else round(nxt["t"] * 60)
        if s["b"] < s["a"]:
            out.append(dict(n0=n0, n1=n1, a=s["a"], rev=True))
            continue
        for k in range(n0, n1, 150):
            out.append(dict(n0=k, n1=min(n1, k + 150), a=s["a"] + (k - n0) / 60, rev=False))
    return out


def make_plate():
    p = BUILD / "plate.png"
    if p.exists():
        return
    fr = []
    for t in [39.6, 40.6, 41.6, 42.6, 43.6, 44.6, 45.6, 46.6, 47.6]:
        b = subprocess.run(["ffmpeg", "-v", "error", "-ss", str(t), "-i", SRC, "-frames:v", "1", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], capture_output=True).stdout
        fr.append(np.frombuffer(b, np.uint8).reshape(H, W, 3)[Y0:Y1])
    med = np.median(np.stack(fr), axis=0).astype(np.uint8)
    full = np.zeros((H, W, 3), np.uint8)
    full[Y0:Y1] = med
    Image.fromarray(full).save(p)


def probe(times):
    ctx = Ctx()
    out = EDIT / "chk" / "probe"
    out.mkdir(exist_ok=True)
    for t in times:
        n = round(t * 60)
        s = seg_at(n / 60)
        st = src_time(s, n / 60)
        b = next(decode(st, 1))
        fr = np.frombuffer(b, np.uint8).reshape(H, W, 3).copy()
        t0 = time.time()
        process(ctx, fr, n)
        dt = time.time() - t0
        Image.fromarray(fr).resize((1080, 1920), Image.LANCZOS).save(out / f"r{t:06.2f}.jpg", quality=92)
        print(f"{t:6.2f} src {st:6.2f}  {dt:.2f}s", flush=True)


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--probe", nargs="*", type=float)
    ap.add_argument("--workers", type=int, default=0)
    ap.add_argument("--redo", nargs=2, type=float)
    ap.add_argument("--concat", action="store_true")
    a = ap.parse_args()
    BUILD.mkdir(exist_ok=True)
    make_plate()
    if a.probe:
        probe(a.probe)
    if a.redo:
        lo, hi = a.redo[0] * 60, a.redo[1] * 60
        for j in jobs():
            if j["n0"] < hi and j["n1"] > lo:
                (BUILD / f'p_{j["n0"]:05d}.mp4').unlink(missing_ok=True)
    if a.workers:
        todo = [j for j in jobs() if not (BUILD / f'p_{j["n0"]:05d}.mp4').exists()]
        todo.sort(key=lambda j: -(j["n1"] - j["n0"]))
        print(len(todo), "parts,", sum(j["n1"] - j["n0"] for j in todo), "frames", flush=True)
        t0 = time.time()
        with ProcessPoolExecutor(a.workers) as ex:
            done = 0
            for n0, c, sec in ex.map(job, todo):
                done += c
                print(f"{n0:5d} {c:4d} frames {sec:4d}s  total {done}  {round(time.time() - t0)}s", flush=True)
    if a.concat:
        parts = sorted(BUILD.glob("p_*.mp4"))
        (BUILD / "list.txt").write_text("".join(f"file '{p.name}'\n" for p in parts))
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", str(BUILD / "list.txt"), "-c", "copy", str(BUILD / "plate.mp4")], check=True)
        print(subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v", "-count_packets", "-show_entries", "stream=nb_read_packets,width,height,r_frame_rate", "-of", "compact", str(BUILD / "plate.mp4")], capture_output=True, text=True).stdout)
