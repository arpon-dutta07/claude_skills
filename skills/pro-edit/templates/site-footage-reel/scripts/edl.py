"""Shared cut lists for the দূরের ফোঁটা reel.

src/compositions/PhotaCallReel/edl.json is the single source of truth (the overlay imports it too):
  keep    : source ranges of the VOICE, in order. Silences go, every word stays.
  picture : [source_start, source_end, reel_start] of the PICTURE. Tripod shot, so picture
            can be moved under the fixed voice; the ranges cover the reel with no gap.
Every boundary is snapped to 1/60 s.
"""
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]
EDL_PATH = ROOT / "src" / "compositions" / "PhotaCallReel" / "edl.json"
FPS = 60


def snap(t):
    return round(t * FPS) / FPS


def load_keep():
    return [(snap(a), snap(b)) for a, b in json.loads(EDL_PATH.read_text(encoding="utf-8"))["keep"]]


def total(keep):
    return sum(b - a for a, b in keep)


def to_out(t, keep):
    acc = 0.0
    for a, b in keep:
        if a <= t <= b:
            return acc + (t - a)
        acc += b - a
    return None
