"""Force-align a Bangla script to an audio take with torchaudio MMS_FA.

Usage: python -I align_bn.py <script.txt> <take.mp3> <out.json>
Writes Scribe-shaped JSON: {"words":[{"text","start","end","type":"word"}]}.
"""
import json
import re
import subprocess
import sys
import tempfile

import torch
import torchaudio

script_path, audio_path, out_path = sys.argv[1:4]

MAP = {
    "অ": "o", "আ": "a", "ই": "i", "ঈ": "i", "উ": "u", "ঊ": "u", "ঋ": "ri", "এ": "e", "ঐ": "oi", "ও": "o", "ঔ": "ou",
    "ক": "k", "খ": "kh", "গ": "g", "ঘ": "gh", "ঙ": "ng", "চ": "ch", "ছ": "chh", "জ": "j", "ঝ": "jh", "ঞ": "n",
    "ট": "t", "ঠ": "th", "ড": "d", "ঢ": "dh", "ণ": "n", "ত": "t", "থ": "th", "দ": "d", "ধ": "dh", "ন": "n",
    "প": "p", "ফ": "ph", "ব": "b", "ভ": "bh", "ম": "m", "য": "j", "র": "r", "ল": "l", "শ": "sh", "ষ": "sh",
    "স": "s", "হ": "h", "ড়": "r", "ঢ়": "rh", "য়": "y", "ৎ": "t", "ং": "ng", "ঃ": "h", "ঁ": "",
    "া": "a", "ি": "i", "ী": "i", "ু": "u", "ূ": "u", "ৃ": "ri", "ে": "e", "ৈ": "oi", "ো": "o", "ৌ": "ou",
    "্": "", "়": "",
}
CONS = set("কখগঘঙচছজঝঞটঠডঢণতথদধনপফবভমযরলশষসহড়ঢ়য়")
VOWEL_SIGNS = set("ািীুূৃেৈোৌ্")


SPOKEN = {"EMI": "iemai"}


def roman(word: str) -> str:
    key = re.sub(r"[^A-Za-z]", "", word)
    if key in SPOKEN:
        return SPOKEN[key]
    out = []
    chars = list(word)
    for i, c in enumerate(chars):
        out.append(c.lower() if c.isascii() and c.isalpha() else MAP.get(c, ""))
        if c in CONS:
            nxt = chars[i + 1] if i + 1 < len(chars) else ""
            if nxt not in VOWEL_SIGNS and nxt != "়" and i + 1 < len(chars):
                out.append("o")
    r = re.sub(r"[^a-z]", "", "".join(out).lower())
    return r or "a"


words = open(script_path, encoding="utf8").read().split()
tmp = tempfile.mktemp(suffix=".wav")
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", audio_path, "-ac", "1", "-ar", "16000", tmp], check=True)
wave, sr = torchaudio.load(tmp)

bundle = torchaudio.pipelines.MMS_FA
device = "cuda" if torch.cuda.is_available() else "cpu"
model = bundle.get_model(with_star=False).to(device)
tokenizer = bundle.get_tokenizer()
aligner = bundle.get_aligner()

with torch.inference_mode():
    emission, _ = model(wave.to(device))
    romans = [roman(w) for w in words]
    spans = aligner(emission[0], tokenizer(romans))

ratio = wave.size(1) / emission.size(1) / sr
res = []
for w, sp in zip(words, spans):
    res.append({"text": w, "start": round(sp[0].start * ratio, 3), "end": round(sp[-1].end * ratio, 3), "type": "word", "score": round(sum(x.score for x in sp) / len(sp), 3)})
json.dump({"language_code": "ben", "text": " ".join(words), "words": res}, open(out_path, "w", encoding="utf8"), ensure_ascii=False)
print(f"{len(res)} words, last ends {res[-1]['end']:.2f}s; sample:", [(r['text'], r['start']) for r in res[:4]])
