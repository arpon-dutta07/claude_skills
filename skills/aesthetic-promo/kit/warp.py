# Shared geometry: a (possibly curved) screen as two quadratic edges, top and bottom, each through left, middle, right points.
import numpy as np
from PIL import Image, ImageDraw

def bez(p0, pm, p2, u):
    p0, pm, p2 = (np.asarray(p, float) for p in (p0, pm, p2)); u = np.atleast_1d(np.asarray(u, float))
    c = 2 * pm - (p0 + p2) / 2
    return (1 - u)[:, None] ** 2 * p0 + 2 * ((1 - u) * u)[:, None] * c + (u ** 2)[:, None] * p2

def sub(P, ua, ub):
    """The same screen cut to ua..ub along its width, as six points again."""
    um = (ua + ub) / 2
    return [bez(*P[:3], u)[0].tolist() for u in (ua, um, ub)] + [bez(*P[3:], u)[0].tolist() for u in (ua, um, ub)]

def polygon(P, n=80):
    u = np.linspace(0, 1, n)
    return [tuple(p) for p in bez(*P[:3], u)] + [tuple(p) for p in bez(*P[3:], u)[::-1]]

def inverse_map(P, W, H, sw, sh):
    """For every output pixel inside the screen, where it reads from a sw x sh site frame (NaN outside)."""
    from scipy.interpolate import griddata
    us = np.linspace(0, 1, 1200); vs = np.linspace(0, 1, 600)
    top, bot = bez(*P[:3], us), bez(*P[3:], us)
    pts = (top[None] * (1 - vs)[:, None, None] + bot[None] * vs[:, None, None]).reshape(-1, 2)[::7]
    U = np.tile(us, 600)[::7]; V = np.repeat(vs, 1200)[::7]
    y0 = int(max(0, min(p[1] for p in P) - 40)); y1 = int(min(H, max(p[1] for p in P) + 40))
    ys, xs = np.mgrid[y0:y1, 0:W]; q = np.stack([xs.ravel(), ys.ravel()], 1)
    mx = np.full((H, W), np.nan, np.float32); my = np.full((H, W), np.nan, np.float32)
    mx[y0:y1] = (griddata(pts, U, q, method='linear') * (sw - 1)).reshape(ys.shape)
    my[y0:y1] = (griddata(pts, V, q, method='linear') * (sh - 1)).reshape(ys.shape)
    return mx, my

def sample(S, mx, my):
    from scipy.ndimage import map_coordinates
    x = np.nan_to_num(mx); y = np.nan_to_num(my)
    return np.stack([map_coordinates(S[..., c], [y, x], order=1, mode='nearest') for c in range(3)], -1)
