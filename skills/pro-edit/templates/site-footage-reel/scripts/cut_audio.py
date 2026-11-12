"""Cut the source audio to the reel (edl.json) and level it for Instagram.

Joins get a 20 ms equal-power crossfade so no cut clicks. Then the same chain as
parts 1-2: highpass 70 Hz, gentle compression, gain, limiter, a short fade at the end.

    python cut_audio.py   # edit/source_audio.wav -> edit/audio_cut.wav -> edit/audio_leveled.wav
"""
import subprocess
import sys
import wave
from pathlib import Path

import numpy as np

from edl import load_keep

EDIT = Path(__file__).resolve().parent
XF = 0.020

w = wave.open(str(EDIT / "source_audio.wav"))
sr, ch = w.getframerate(), w.getnchannels()
x = np.frombuffer(w.readframes(w.getnframes()), np.int16).reshape(-1, ch).astype(np.float64) / 32768

keep = load_keep()
n_xf = int(XF * sr)
fade_in = np.sin(np.linspace(0, np.pi / 2, n_xf))[:, None]
fade_out = np.cos(np.linspace(0, np.pi / 2, n_xf))[:, None]

out = np.zeros((0, ch))
for k, (a, b) in enumerate(keep):
    seg = x[round(a * sr):round(b * sr)].copy()
    if k == 0:
        out = seg
        continue
    # Overlap the last XF of what we have with a lead-in taken from just before `a`,
    # so the total length stays exactly the sum of the kept ranges.
    pre = x[round(a * sr) - n_xf:round(a * sr)]
    out[-n_xf:] = out[-n_xf:] * fade_out + pre * fade_in
    out = np.concatenate([out, seg])

expected = sum(round(b * sr) - round(a * sr) for a, b in keep)
assert len(out) == expected, (len(out), expected)

pcm = (np.clip(out, -1, 1) * 32767).astype(np.int16)
with wave.open(str(EDIT / "audio_cut.wav"), "wb") as o:
    o.setnchannels(ch)
    o.setsampwidth(2)
    o.setframerate(sr)
    o.writeframes(pcm.tobytes())
dur = len(out) / sr
print(f"audio_cut.wav {dur:.3f} s")

gain = float(sys.argv[1]) if len(sys.argv) > 1 else 12.8
chain = (
    f"highpass=f=70,acompressor=threshold=-27dB:ratio=2.5:attack=8:release=180,volume={gain}dB,"
    f"alimiter=limit=0.8:attack=4:release=60:level=disabled,afade=t=out:st={dur - 0.35:.3f}:d=0.35"
)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(EDIT / "audio_cut.wav"), "-af", chain,
                "-c:a", "pcm_s16le", str(EDIT / "audio_leveled.wav")], check=True)
r = subprocess.run(["ffmpeg", "-hide_banner", "-i", str(EDIT / "audio_leveled.wav"), "-af",
                    "loudnorm=print_format=summary", "-f", "null", "-"], capture_output=True, text=True)
print("\n".join(l for l in r.stderr.splitlines() if "Input Integrated" in l or "Input True Peak" in l or "Input LRA" in l))
