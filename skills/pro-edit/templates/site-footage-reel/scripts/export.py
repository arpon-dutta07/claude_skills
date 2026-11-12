"""Final export: build/plate.mp4 (the 4K picture with the cartoons in it), the overlay PNGs on top,
and the levelled audio. Three NVENC chunks on the reel timeline run in parallel, then a lossless
concat. Run only once the overlay sequence is complete (a missing PNG silently ends it).

    python export.py          # -> out/final.mp4, out/final-phone.mp4
"""
import math
import subprocess
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

from edl import load_keep, total

EDIT = Path(__file__).resolve().parent
PLATE = EDIT / "build" / "plate.mp4"
OV = EDIT / "overlay"
SEG = EDIT / "seg"
OUT = EDIT / "out"

END = total(load_keep())
n_ov = math.ceil(END * 30 - 1e-6)
pngs = sorted(OV.glob("element-*.png"))
assert len(pngs) == n_ov, f"overlay incomplete: {len(pngs)}/{n_ov}"
digits = len(pngs[0].stem.split("-")[1])


def encode(job):
    name, o0, o1 = job
    frames = round((o1 - o0) * 60)
    fc = "[1:v]fps=60,format=rgba[ov];[0:v][ov]overlay=0:0:format=auto:eof_action=pass,format=yuv420p[v]"
    cmd = [
        "ffmpeg", "-v", "error", "-y", "-ss", f"{o0:.5f}", "-i", str(PLATE),
        "-framerate", "30", "-start_number", str(round(o0 * 30)), "-i", str(OV / f"element-%0{digits}d.png"),
        "-filter_complex_threads", "4", "-filter_complex", fc, "-map", "[v]", "-frames:v", str(frames), "-an",
        "-c:v", "h264_nvenc", "-preset", "p6", "-tune", "hq", "-rc", "vbr", "-cq", "20", "-b:v", "0",
        "-maxrate", "80M", "-bufsize", "160M", "-profile:v", "high", "-pix_fmt", "yuv420p",
        "-color_primaries", "bt709", "-color_trc", "bt709", "-colorspace", "bt709", str(SEG / f"{name}.mp4"),
    ]
    subprocess.run(cmd, check=True)
    return name, frames


SEG.mkdir(exist_ok=True)
OUT.mkdir(exist_ok=True)
cuts = [0.0, round(END / 3 * 30) / 30, round(2 * END / 3 * 30) / 30, END]
jobs = [(n, cuts[i], cuts[i + 1]) for i, n in enumerate("abc")]
with ThreadPoolExecutor(3) as ex:
    for name, frames in ex.map(encode, jobs):
        print(name, frames, "frames", flush=True)

(SEG / "list.txt").write_text("".join(f"file '{n}.mp4'\n" for n in "abc"))
subprocess.run([
    "ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", str(SEG / "list.txt"),
    "-i", str(EDIT / "audio_leveled.wav"), "-map", "0:v", "-map", "1:a", "-c:v", "copy",
    "-c:a", "aac", "-b:a", "256k", "-ar", "48000", "-shortest", "-movflags", "+faststart", str(OUT / "final.mp4"),
], check=True)
subprocess.run([
    "ffmpeg", "-v", "error", "-y", "-i", str(OUT / "final.mp4"),
    "-c:v", "h264_nvenc", "-preset", "p6", "-rc", "vbr", "-b:v", "22M", "-maxrate", "30M", "-bufsize", "60M",
    "-profile:v", "high", "-pix_fmt", "yuv420p", "-color_primaries", "bt709", "-color_trc", "bt709", "-colorspace", "bt709",
    "-c:a", "copy", "-movflags", "+faststart", str(OUT / "final-phone.mp4"),
], check=True)
for f in ("final.mp4", "final-phone.mp4"):
    subprocess.run(["ffprobe", "-v", "error", "-show_entries",
                    "stream=codec_name,width,height,r_frame_rate,nb_frames,duration:format=duration,size",
                    "-of", "compact", str(OUT / f)])
