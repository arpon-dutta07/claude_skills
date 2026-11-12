"""Where the cartoons sit at reel time t. Shared by build_plate.py and the overlay's track.json."""
import math

# Reel seconds. "connect" is the word the tiles fill on; the shake runs from "মাথা" to "tension".
CONNECT = 33.60
SHAKE0, SHAKE1 = 55.32, 59.26


def sstep(x):
    x = min(1.0, max(0.0, x))
    return x * x * (3 - 2 * x)


def shake(t):
    """Head rotation (deg, + = counter-clockwise), and head shift in canvas px."""
    if not SHAKE0 < t < SHAKE1:
        return 0.0, 0.0, 0.0
    u = t - SHAKE0
    env = sstep(u / 0.28) * sstep((SHAKE1 - t) / 0.42)
    s = math.sin(2 * math.pi * 0.635 * u)
    return 9.5 * s * env, -36 * s * env, 7 * abs(s) * env


def sway_bhai(t):
    """Small breathing tilt about the forehead, so the real dot stays on him."""
    return 0.55 * math.sin(2 * math.pi * 0.23 * t) + 0.28 * math.sin(2 * math.pi * 0.41 * t + 1)


def sway_didi(t):
    return 0.75 * math.sin(2 * math.pi * 0.19 * t + 2) + 0.3 * math.sin(2 * math.pi * 0.37 * t), 2.5 * math.sin(2 * math.pi * 0.31 * t)


def pop(t, at):
    """0 -> 1 with a small overshoot over 0.42 s: the camera comes on."""
    u = (t - at) / 0.42
    if u <= 0:
        return 0.0
    if u >= 1:
        return 1.0
    return 1 - math.exp(-5.2 * u) * math.cos(7.5 * u)
