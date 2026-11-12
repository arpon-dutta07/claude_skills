"""Storyboard page + PLAN.md + transcript.json for the দূরের ফোঁটা reel.

    python board/make_storyboard.py <out.html>     (run from edit/)

Stills come from `npx remotion render PhotaCallBoard edit/board/stills --sequence`.
"""
import base64, io, json, sys
from pathlib import Path
from PIL import Image

EDIT = Path(__file__).resolve().parent.parent
OUT = Path(sys.argv[1])

# Silences go, words stay. Same list will become edl.json.
KEEP = [(0.84, 4.94), (5.30, 9.44), (9.96, 13.36), (13.68, 17.54), (17.94, 23.50), (23.98, 32.18),
        (32.66, 35.94), (38.16, 43.90), (44.84, 45.64), (46.00, 47.62), (47.94, 50.10), (51.40, 54.48),
        (55.36, 57.08), (58.36, 61.78), (64.86, 73.56), (73.84, 96.00)]


def out(src):
    acc = 0.0
    for a, b in KEEP:
        if src < a:
            return acc
        if src <= b:
            return acc + src - a
        acc += b - a
    return acc


def clock(t):
    return f"{int(t) // 60}:{int(t) % 60:02d}"


TOTAL = out(96.0)

# (section, still, source seconds of the first word, words, what happens, flags)
B = [
    ("শুরু", 0, 0.96, "অনেক তো হলো normal video call করে ভাইফোঁটা দেওয়া। কিন্তু একটা কথা বলো তো",
     "ফ্রেম ০ থেকেই হুক। পেনের তির “কপালে” শব্দ থেকে সাইটের ভাইয়ের কপালে নেমে আসে।", ["প্রশ্ন ২"]),
    ("শুরু", 1, 5.42, "video call-এর ওপাশে বসে থাকা ভাইটার কপালে ফোঁটাটা কি সত্যিই কখনো গিয়ে পড়েছে?",
     "দেয়ালে normal video call কার্ড। চন্দন কাচেই আটকে থাকে, কপালে পৌঁছয় না। “পড়েছে?” বলার সময় স্ট্যাম্প পড়ে।", []),
    ("শুরু", 2, 10.08, "বাড়ি থেকে দূরে থাকা ভাই হোক কিংবা অন্য শহরে থাকা দিদি, ইচ্ছে থাকলেও প্রত্যেক বছর তো আর একসঙ্গে ভাইফোঁটা কাটানো সম্ভব হয়ে ওঠে না, না?",
     "ভাই আর দিদি দেয়ালের দুই মাথায়, মাঝে ডটেড লাইন। “সম্ভব হয়ে ওঠে না” শব্দে স্ট্যাম্প।", []),
    ("শুরু", 3, 18.06, "তাই এবার ভাবলাম video call-এ যদি সত্যিকারের মতো ভাইফোঁটা দেওয়া যায় তাহলে কেমন হবে ব্যাপারটা?",
     "পেনে লেখা “সত্যিকারের মতো”, সাইটের লাইনটায় রিং।", []),
    ("শুরু", 4, 24.10, "তাই সেই ভাবনা থেকেই বানিয়ে ফেললাম একটা নতুন website।",
     "ওপরে ছটা স্ট্যাম্পের সারি নামে, বিজয়ার route-এর মতো। তির যায় সাইটের নামে।", []),
    ("Link", 5, 27.38, "এখানে প্রথমে তোমার আর তোমার ভাইয়ের নাম দিয়ে একটা link তৈরি করে নাও।",
     "Link স্ট্যাম্প ওঠে। নামের ঘরে রিং, তারপর Create link বোতামে।", []),
    ("Link", 6, 32.78, "তারপর WhatsApp-এ ভাইকে link-টা পাঠিয়ে দাও।",
     "সবুজ WhatsApp বোতামে রিং।", []),
    ("কল", 7, 38.28, "এবার দুজনে connect হয়ে গেলেই শুরু হয়ে যাবে তোমাদের virtual ভাইফোঁটার পর্ব। এবার শুধু screen-এর সামনে বসে থাকা নয়,",
     "“connect” শব্দে দুই টাইলে ভাই আর দিদি চলে আসে। ক্যামেরা-অফের ফাঁকা টাইল আর দেখা যাবে না।", []),
    ("কল", 8, 48.06, "কপালে চন্দনের ফোঁটা দিতে পারবে,",
     "সাইটের আসল ফোঁটা আর ঝিলিক, কার্টুনের কপালে। “ফোঁটা” শব্দেই পড়ে।", ["ছবি সরানো"]),
    ("কল", 9, 51.52, "মাথায় দুব্বো ঘাস দিতে পারবে, ছোঁয়াতে পারবে,",
     "সাইটের আসল দুব্বো ওর মাথায় পড়ে।", ["প্রশ্ন ১", "ছবি সরানো"]),
    ("কল", 10, 55.48, "প্রদীপটা তুমি ঘোরাতে পারবে,",
     "সাইটের আসল প্রদীপ ঘোরে, আলো কার্টুনের গায়ে পড়ে।", ["ছবি সরানো"]),
    ("কল", 11, 58.48, "এমনকি মিষ্টিটাও তুমি খাইয়ে দিতে পারবে তোমার ভাইকে।",
     "সাইটের আসল মিষ্টি উঠে এসে ওর মুখের কাছে থামে।", ["ছবি সরানো"]),
    ("Face tracking", 12, 64.98, "আর সবথেকে মজার ব্যাপার হলো এখানে রয়েছে face tracking। তাই ভাই মাথা নাড়ালেও",
     "ভাই মাথা নাড়ে, হলুদ ফ্রেম মুখের সঙ্গে চলে। ক্যামেরা অফ ছিল, তাই এই নাড়ানো আর চলন্ত ফোঁটা আমার অ্যানিমেশন।", ["ছবি সরানো"]),
    ("Face tracking", 13, 70.18, "ফোঁটাটা কিন্তু কপাল ছেড়ে কোথাও যাবে না।",
     "মাথা অন্য দিকে, ফোঁটা তবু কপালে। পেনের লেখা আর তির।", ["ছবি সরানো"]),
    ("Face tracking", 14, 72.68, "So no tension.",
     "কাগজের ট্যাগে স্ট্যাম্প পড়ে।", ["ছবি সরানো"]),
    ("Card", 15, 73.96, "তো সবশেষে আমাদের কী হয়ে গেল?",
     "সাইটের আসল ৩, ২, ১।", ["ছবি সরানো"]),
    ("Card", 16, 75.64, "Special ভাইফোঁটা card ready",
     "“ready” শব্দে কার্ড উল্টে আসে। দুটো ফাঁকা ছবিতে এখন দিদি আর ভাই।", ["ছবি সরানো"]),
    ("Card", 17, 77.32, "যেটা তোমরা Instagram, Facebook, WhatsApp-এ share করতে পারবে। তাহলে আর দেরি কিসের? যাদের ভাইফোঁটা এবার দূরত্বের কারণে একসঙ্গে কাটানো হচ্ছে না",
     "তিনটে নাম বলার সঙ্গে সঙ্গে দেয়ালে আসে। Share বোতামে রিং।", []),
    ("শেষ", 18, 85.04, "তাদের সঙ্গে এই video-টা চটজলদি share করে দাও তো।",
     "কার্ড বন্ধ হয়ে কলে ফেরে, ভাইয়ের কপালে ফোঁটা।", []),
    ("শেষ", 19, 88.06, "আর comment-এ VIDEO লিখে দাও। Website-এর link সরাসরি তোমরা DM-এ পেয়ে যাবে।",
     "বিজয়ার মতো হলুদ পিল: Comment করো VIDEO, নিচে Follow-এর কথা।", []),
    ("শেষ", 20, 93.10, "এবার দূরে থেকেও ভাইফোঁটাটা একটু কাছের হোক।",
     "স্ট্যাম্পের সারি সরে যায়, ভাই-দিদির একসঙ্গের স্টিকার নেমে আসে। শেষ ফ্রেম পরিষ্কার।", []),
]


def still(i):
    im = Image.open(EDIT / f"board/stills/element-{i:02d}.jpeg").convert("RGB").resize((540, 960), Image.LANCZOS)
    buf = io.BytesIO()
    im.save(buf, "JPEG", quality=80, optimize=True)
    return "data:image/jpeg;base64," + base64.b64encode(buf.getvalue()).decode()


CSS = """
/* Layout: questions first, then the reel in order as a wall of phone-shaped frames, grouped by part. */
:root{
  --bg:#150C10;--panel:#22151A;--line:#3A262C;--fg:#FFF6DF;--muted:#C4B3A4;
  --accent:#FFC72C;--stamp:#C8202F;--paper:#FBF4E4;--ink:#120A18;
  --display:'Baloo Da 2','Noto Sans Bengali',system-ui,sans-serif;
  --body:'Hind Siliguri','Noto Sans Bengali',system-ui,sans-serif;
  color-scheme:dark;
}
body{background:var(--bg);color:var(--fg);font-family:var(--body);font-size:16px;line-height:1.6}
.wrap{max-width:1180px;margin:0 auto;padding-block:32px 64px;padding-left:max(16px,env(safe-area-inset-left,0px));padding-right:max(16px,env(safe-area-inset-right,0px));display:grid;gap:40px}
header{display:grid;gap:8px}
h1{font-family:var(--display);font-weight:800;font-size:clamp(32px,5vw,46px);line-height:1.15;margin:0;text-wrap:balance}
.facts{color:var(--muted);margin:0;font-variant-numeric:tabular-nums}
.lead{margin:0;max-width:62ch}
h2{font-family:var(--display);font-weight:800;font-size:26px;line-height:1.2;margin:0}
section{display:grid;gap:18px;min-width:0}
.qs{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr));gap:14px}
.q{background:var(--panel);border:1px solid var(--line);border-radius:10px;padding:16px 18px;display:grid;gap:8px;align-content:start;min-width:0}
.q b{font-family:var(--display);font-weight:800;font-size:19px;line-height:1.3;color:var(--accent)}
.q p{margin:0}
.q ul{margin:0;padding-left:20px;display:grid;gap:4px}
.pick{color:var(--accent);font-size:13px;white-space:nowrap}
.tag{justify-self:start;background:var(--paper);color:var(--stamp);font-family:var(--display);font-weight:800;font-size:22px;line-height:1;padding:9px 16px 7px;border-radius:6px;border:2px solid var(--stamp);outline:4px solid var(--paper);rotate:-1.2deg;margin:4px 0 2px 4px}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,250px),1fr));gap:22px 18px}
figure{margin:0;display:grid;gap:8px;align-content:start;min-width:0}
figure img{display:block;width:100%;aspect-ratio:9/16;border-radius:8px;border:1px solid var(--line);background:#000}
.time{display:flex;flex-wrap:wrap;align-items:center;gap:6px;font-family:var(--display);font-weight:800;font-size:18px;font-variant-numeric:tabular-nums}
.flag{font-family:var(--body);font-weight:600;font-size:12px;line-height:1;padding:4px 7px 3px;border-radius:4px;background:var(--line);color:var(--fg)}
.flag.ask{background:var(--accent);color:var(--ink)}
.say{margin:0;font-weight:600}
.do{margin:0;color:var(--muted);font-size:15px}
.notes{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,320px),1fr));gap:24px}
.notes h3{font-family:var(--display);font-weight:800;font-size:19px;margin:0 0 6px}
.notes ul{margin:0;padding-left:20px;display:grid;gap:6px}
.notes>div{min-width:0}
@media (max-width:520px){.grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:18px 10px}.do{font-size:14px}}
"""


def html():
    secs = []
    order = []
    for row in B:
        if row[0] not in order:
            order.append(row[0])
    for name in order:
        cards = []
        for sec, i, src, say, do, flags in B:
            if sec != name:
                continue
            fl = "".join(f'<span class="flag{" ask" if f.startswith("প্রশ্ন") else ""}">{f}</span>' for f in flags)
            cards.append(
                f'<figure><img src="{still(i)}" alt="{clock(out(src))} এর ফ্রেম">'
                f'<figcaption style="display:grid;gap:6px"><div class="time">{clock(out(src))}{fl}</div>'
                f'<p class="say">{say}</p><p class="do">{do}</p></figcaption></figure>'
            )
        secs.append(f'<section><div class="tag">{name}</div><div class="grid">{"".join(cards)}</div></section>')
    return f"""<title>দূরের ফোঁটা Storyboard</title>
<meta name="claude:viewport-fit-sides" content="cover">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Baloo+Da+2:wght@700;800&family=Hind+Siliguri:wght@400;600&family=Noto+Sans+Bengali:wght@400;700&display=swap">
<style>{CSS}</style>
<div class="wrap">
<header>
<h1>দূরের ফোঁটা reel: storyboard</h1>
<p class="facts">{clock(round(TOTAL))} · 2160×3840 · 60 fps · {len(B)}টা ফ্রেম</p>
<p class="lead">বিজয়ার চিঠির স্টাইলে। ওপরে হুক, নিচে বোল্ড চলন্ত ক্যাপশন, কলের ফাঁকা টাইলে তোমার কার্টুন। ফ্রেমগুলো টেস্ট মকআপ, তবে কার্টুন তোমার আসল ফুটেজের ফ্রেমের ওপরেই বসানো। এখনও ভিডিও বানানো হয়নি।</p>
</header>
<section>
<h2>তোমার উত্তর লাগবে</h2>
<div class="qs">
<div class="q"><b>১. 0:43-এর ক্যাপশন</b><p>এই একটা শব্দ ধরা যায়নি। দু'বার ট্রান্সক্রিপ্ট করেও এসেছে “মাথায় তুবরো ঘাস দিতে পারবে”। আমি ধরেছি <b style="font-size:inherit">“মাথায় দুব্বো ঘাস দিতে পারবে”</b>, কারণ তোমার ব্রাউজারের ট্যাবেও dhan dubbo সার্চ খোলা। ঠিক আছে, না অন্য কিছু?</p></div>
<div class="q"><b>২. হুক কোনটা?</b><ul>
<li>Video call-এর ফোঁটা, এবার সত্যিই কপালে <span class="pick">(আমার পছন্দ, ফ্রেমে এটাই)</span></li>
<li>Normal video call না, এবার এটায় ফোঁটা দাও</li>
<li>ফোঁটা এবার স্ক্রিনে না, কপালে</li>
</ul><p>বিজয়ার মতো প্রথম ৪ সেকেন্ড থাকবে। পুরো ভিডিও জুড়ে রাখতে চাইলে বলে দিও।</p></div>
<div class="q"><b>৩. ছবি সরানো চলবে?</b><p>ফুটেজে কথা আর ছবি মেলেনি। face tracking বলার সময় স্ক্রিনে কার্ড, মিষ্টি বলার সময় ৩-২-১, আর চন্দন, দুব্বো, প্রদীপ ১ থেকে ৩ সেকেন্ড দেরিতে আসে। তাই ছবিগুলো কথার নিচে সরিয়েছি, কথা একটুও সরেনি। “ছবি সরানো” লেখা ফ্রেমগুলো এই কারণে। কাজলের অংশ বাদ পড়েছে, কথায় কাজল নেই।</p></div>
<div class="q"><b>৪. Address bar ঝাপসা করব?</b><p>bhaiphotavcall.vercel.app স্পষ্ট পড়া যাচ্ছে, তাই কেউ comment না করেও সাইটে যেতে পারবে। বিজয়াতে এটা খোলাই ছিল। আমি ঝাপসা করার পক্ষে।</p></div>
</div>
</section>
{"".join(secs)}
<section class="notes">
<div><h3>বিজয়া থেকে যা থাকছে</h3><ul>
<li>পুরো ফ্রেম, কোনও crop বা zoom নেই</li>
<li>শুধু নীরবতা ছাঁটা, 1:37 থেকে {clock(round(TOTAL))}। একটা কথাও বাদ যাবে না</li>
<li>ক্যাপশন শব্দ ধরে ধরে, বলা শব্দটা হলুদ</li>
<li>Route, কাগজের ট্যাগ, পেনের রিং আর তির, স্ট্যাম্প</li>
<li>GitHub ট্যাব ঝাপসা, যেমন বিজয়াতে ছিল</li>
<li>Music বা sound effect নেই, শুধু তোমার ফুটেজের ভয়েস</li>
</ul></div>
<div><h3>দেখে নিও</h3><ul>
<li>“Follow না করলে link DM-এ যাবে না” ভয়েসে নেই। বিজয়াতে ছিল বলে রেখেছি।</li>
<li>ফর্মে ভাইয়ের নাম Arpita, কিন্তু কার্ডে ফোঁটা Arpon-এর কপালে। ফুটেজে যেমন আছে তেমনই থাকবে। কার্ডের ছবিতে আমি লেবেল মেনেছি: Arpita দিদি, Arpon ভাই।</li>
<li>কথা অনুযায়ী ক্যাপশনে “video” থাকবে হলুদ ট্যাগে VIDEO হয়ে, যাতে DM automation ঠিক শব্দটা পায়।</li>
</ul></div>
</section>
</div>"""


page = html()
OUT.write_text(page, encoding="utf-8")
OUT.with_name("preview.html").write_text('<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">' + page, encoding="utf-8")

# PLAN.md (stage 2 of /pro-edit) and the transcript on the video timeline
rows = ["| Reel | Source | Words | On screen | Flags |", "| --- | --- | --- | --- | --- |"]
for sec, i, src, say, do, flags in B:
    rows.append(f"| {clock(out(src))} | {src:.2f} | {say} | {do} | {', '.join(flags)} |")
(EDIT / "PLAN.md").write_text(
    "# PLAN: দূরের ফোঁটা reel (VID20261105212029)\n\n"
    "Format: same as videos/reel-20261021-bijoya (phone footage of the site, Remotion overlay, ffmpeg composite).\n"
    f"Length after silence trims: {TOTAL:.2f} s. Waiting for the owner's OK on the storyboard.\n\n"
    "Audio keep list: " + json.dumps(KEEP) + "\n\n" + "\n".join(rows) + "\n",
    encoding="utf-8",
)
d = json.loads((EDIT / "transcripts/VID20261105212029.json").read_text(encoding="utf-8"))
words = [w for w in d["words"] if w.get("type") == "word"]
tr = [{"id": i, "text": w["text"], "start": round(w["start"] + 0.008, 3), "end": round(w["end"] + 0.008, 3)} for i, w in enumerate(words)]
(EDIT / "transcript.json").write_text(json.dumps(tr, ensure_ascii=False, indent=0), encoding="utf-8")
print("total", round(TOTAL, 2), "bytes", len(page))
