"""1080x1920 30 fps proxy for Remotion Studio and stills only -> public/footage/phota-proxy.mp4.
    python make_proxy.py          # from build/plate.mp4
    python make_proxy.py --raw    # quick version straight from the source, no cartoons
"""
import json
import subprocess
import sys
from pathlib import Path

from edl import EDL_PATH, ROOT

EDIT = Path(__file__).resolve().parent
OUT = ROOT / "public" / "footage" / "phota-proxy.mp4"
ENC = ["-an", "-c:v", "libx264", "-preset", "veryfast", "-crf", "22", "-pix_fmt", "yuv420p", "-r", "30"]
if "--raw" in sys.argv:
    pic = json.loads((EDL_PATH.parent / "picture.json").read_text(encoding="utf-8"))
    segs, tmp = pic["segments"], EDIT / "seg" / "proxy"
    tmp.mkdir(parents=True, exist_ok=True)
    names = []
    for i, s in enumerate(segs):
        nxt = segs[i + 1]["t"] if i + 1 < len(segs) else pic["end"]
        a = min(s["a"], s["b"])
        d = nxt - s["t"]
        rev = ",reverse" if s["b"] < s["a"] else ""
        n = tmp / f"s{i:02d}.mp4"
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", f"{a:.3f}", "-t", f"{d:.3f}", "-i", str(EDIT.parent / "VID20261105212029.mp4"),
                        "-vf", f"scale=1080:1920{rev}", *ENC, str(n)], check=True)
        names.append(n.name)
    (tmp / "list.txt").write_text("".join(f"file '{n}'\n" for n in names))
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", str(tmp / "list.txt"), "-c", "copy", str(OUT)], check=True)
else:
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(EDIT / "build" / "plate.mp4"), "-vf", "scale=1080:1920", *ENC, str(OUT)], check=True)
print(OUT)
