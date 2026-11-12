"""Scribe words -> caption pages for the দূরের ফোঁটা reel. Fixes confirmed with the storyboard.

    python build_captions.py           # writes src/compositions/PhotaCallReel/captions.json
"""
import json
from pathlib import Path
from edl import EDL_PATH, load_keep, to_out, total

EDIT = Path(__file__).resolve().parent
OUT = EDL_PATH.parent / "captions.json"
OFFSET = 0.008   # audio starts 8 ms after the video

d = json.loads((EDIT / "transcripts" / "VID20261105212029.json").read_text(encoding="utf-8"))
words = [dict(w) for w in d["words"] if w.get("type") == "word"]
for w in words:
    w["start"] += OFFSET
    w["end"] += OFFSET


def find(text, near):
    for i, w in enumerate(words):
        if w["text"] == text and abs(w["start"] - near) < 0.5:
            return i
    raise SystemExit(f"not found: {text} @ {near}")


def set_text(text, near, new):
    words[find(text, near)]["text"] = new


def glue(text, near, suffix, new):
    """Join the case ending Scribe split off: "call" + "এর" -> "call-এর"."""
    i = find(text, near)
    assert words[i + 1]["text"].rstrip("।,") == suffix, (words[i + 1]["text"], suffix)
    words[i]["text"] = new
    words[i]["end"] = words[i + 1]["end"]
    del words[i + 1]


set_text("তুবরো", 52.16, "দুব্বো")
set_text("ঘষ", 52.66, "ঘাস")
set_text('"video"', 89.08, "VIDEO")
set_text("Website", 90.30, "Website")
glue("call", 5.70, "এর", "call-এর")
glue("call", 19.82, "এ", "call-এ")
glue("WhatsApp", 33.64, "এ", "WhatsApp-এ")
glue("link", 34.74, "টা", "link-টা")
glue("screen", 46.12, "এর", "screen-এর")
glue("WhatsApp", 78.82, "এ", "WhatsApp-এ")
glue("video", 85.66, "টা", "video-টা")
glue("comment", 88.24, "এ", "comment-এ")
glue("Website", 90.30, "এর", "Website-এর")
glue("DM", 91.84, "এ", "DM-এ")

# Hand-picked page ends where the automatic split would cut a phrase in half.
for text, near in [
    ("হলো", 1.44), ("call", 2.28), ("ওপাশে", 5.94), ("থাকা", 6.48), ("কপালে", 7.10),
    ("সত্যিই", 8.10), ("থাকা", 10.68), ("হোক", 11.18), ("শহরে", 12.46), ("থাকলেও", 14.10), ("তো", 15.10),
    ("কাটানো", 16.10), ("যদি", 20.06), ("মতো", 20.80), ("যায়", 21.68), ("ফেললাম", 25.40),
    ("প্রথমে", 28.12), ("তোমার", 29.50), ("দিয়ে", 30.42), ("link", 31.10), ("তারপর", 32.78), ("ভাইকে", 34.38),
    ("দুজনে", 38.90), ("গেলেই", 39.82), ("যাবে", 40.52), ("পর্ব।", 43.26), ("সামনে", 46.58), ("ফোঁটা", 49.08),
    ("ঘাস", 52.66), ("পারবে,", 53.00), ("এমনকি", 58.48), ("তুমি", 60.08), ("পারবে", 60.70), ("হলো", 66.28),
    ("নাড়ালেও", 69.48), ("কিন্তু", 70.50), ("ছেড়ে", 71.18), ("আমাদের", 74.54), ("ভাইফোঁটা", 76.00), ("ready", 76.68),
    ("তোমরা", 77.48), ("Instagram,", 77.74), ("Facebook,", 78.34), ("ভাইফোঁটা", 82.04), ("কারণে", 83.22), ("কাটানো", 83.92), ("না", 84.58), ("সঙ্গে", 85.30),
    ("video-টা", 85.66), ("share", 86.88), ("link", 90.86), ("তোমরা", 91.46), ("যাবে।", 92.38),
]:
    words[find(text, near)]["brk"] = True

keep = load_keep()
END = total(keep)

out_words = []
for w in words:
    s = to_out(w["start"], keep)
    if s is None:
        raise SystemExit(f'word in a cut: {w["text"]} @ {w["start"]}')
    e = to_out(w["end"], keep)
    if e is None:
        e = s + 0.4
    seg = next(k for k, (a, b) in enumerate(keep) if a <= w["start"] <= b)
    out_words.append({"text": w["text"], "start": s, "end": min(e, s + 0.75), "seg": seg, "brk": w.get("brk", False)})

clauses, cur = [], []
for i, w in enumerate(out_words):
    cur.append(w)
    nxt = out_words[i + 1] if i + 1 < len(out_words) else None
    if (
        nxt is None
        or w["brk"]
        or w["text"].endswith(("।", "?", "!", "."))
        or (w["text"].endswith(",") and len(cur) >= 2)
        or nxt["seg"] != w["seg"]
        or nxt["start"] - w["end"] > 0.35
    ):
        clauses.append(cur)
        cur = []

# One line per page: 3 words at most, and the width has to fit (measured in the overlay check).
LIMIT = 23
pages = []
for c in clauses:
    if len(c) == 4 and sum(len(w["text"]) for w in c) <= 16:
        pages.append(c)
        continue
    k = -(-len(c) // 3)
    while True:
        base, extra = divmod(len(c), k)
        parts, i = [], 0
        for j in range(k):
            n = base + (1 if j < extra else 0)
            parts.append(c[i:i + n])
            i += n
        if all(sum(len(w["text"]) for w in p) + len(p) - 1 <= LIMIT for p in parts) or k == len(c):
            break
        k += 1
    pages += parts

LEAD, HOLD, MIN_PAGE = 0.05, 0.35, 0.4
out = []
for k, p in enumerate(pages):
    start = max(0.0, p[0]["start"] - LEAD)
    if out:
        start = max(start, out[-1]["end"])
    end = min(p[-1]["end"] + HOLD, END)
    if k + 1 < len(pages):
        end = min(max(end, start + MIN_PAGE), pages[k + 1][0]["start"] - LEAD)
    out.append({
        "start": round(start, 3),
        "end": round(end, 3),
        "words": [{"text": w["text"], "start": round(w["start"], 3), "end": round(w["end"], 3)} for w in p],
    })

OUT.write_text(json.dumps(out, ensure_ascii=False, indent=1), encoding="utf-8")
for p in out:
    print(f'{p["start"]:6.2f}-{p["end"]:6.2f}  ' + " ".join(w["text"] for w in p["words"]))
print(len(out), "pages,", f"reel {END:.3f} s")
