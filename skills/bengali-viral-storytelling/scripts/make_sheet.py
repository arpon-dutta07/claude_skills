"""Turn one story (JSON) into a full sheet plus the text to paste into ElevenLabs.

make_sheet.py story.json <outdir> [YYYY-MM-DD]

story.json: slug, title, cat, central, journey, ask, ref, took, diff, retain, checked, secs
  ref/took/diff: which reference taught the technique, what was taken, why this isn't a copy
  checked: what was really compared with the logs, in one sentence
  secs: list of [name, text, emotion, intensity 1-5, pace, pitch, pause after in s (0 = end), delivery, scene]
In text, {{tag}} becomes [tag] in the ElevenLabs text and is removed from the reading copy.
"""
import re, sys, json, pathlib, datetime
sys.stdout.reconfigure(encoding="utf8")
S = [json.load(open(sys.argv[1], encoding="utf8"))]; out = pathlib.Path(sys.argv[2]); out.mkdir(parents=True, exist_ok=True)
DATE = sys.argv[3] if len(sys.argv) > 3 else str(datetime.date.today()); WPM = 122
VOICE = "Monika Sogam - Premium Hindi Commercial · Eleven v4 · stability 50 · similarity 75 · clone strength 0% · language Auto"
plain = lambda t: re.sub(r"\{\{[^}]*\}\}\s*", "", t)
eleven = lambda t: re.sub(r"\{\{([^}]*)\}\}", r"[\1]", t)
for s in S:
    secs = s["secs"]; read = "\n\n".join(plain(x[1]) for x in secs); vo = "\n\n".join(eleven(x[1]) for x in secs)
    w = len(read.split()); sec = round(w / WPM * 60); f = f"{DATE}-{s['slug']}"
    t = 0; D = []; V = []
    for i, (n, tx, em, it, pace, pitch, pause, deliv, scene) in enumerate(secs, 1):
        d = len(plain(tx).split()) / WPM * 60; tag = re.findall(r"\{\{([^}]*)\}\}", tx)
        D.append(f"| {i}. {n} | {em} | {it}/5 | {pace} | {pitch} | {str(pause)+' সে.' if pause else 'শেষ'} | {deliv} | {', '.join('`['+g+']`' for g in tag) or 'লাগবে না'} |")
        V.append(f"| {i}. {n} | {int(t//60)}:{int(t%60):02d} থেকে {int((t+d)//60)}:{int((t+d)%60):02d} | {scene} |"); t += d
    md = f"""# {s['title']} ({s['slug']})

Status: draft · {DATE}

## 1. Overview

- **বিভাগ:** {s['cat']}
- **দৈর্ঘ্য:** {w} শব্দ, আন্দাজ {sec//60} মিনিট {sec%60} সেকেন্ড ({WPM} শব্দ/মিনিট ধরে)
- **মূল পরিস্থিতি:** {s['central']}
- **অনুভূতির পথ:** {s['journey']}
- **ক্যাপশনের শেষ লাইন:** {s['ask']}

## 2. Script

{read}

## 3. ElevenLabs voice direction

কণ্ঠ: {VOICE}

| অংশ | অনুভূতি | তীব্রতা | গতি | পিচ | পরে বিরতি | কীভাবে বলবে | Tag |
|---|---|---|---|---|---|---|---|
{chr(10).join(D)}

গতি, পিচ আর বিরতির ঘরগুলো take বাছাই করার জন্য। v4-এ এগুলোর আলাদা সেটিং নেই। বড় বিরতিটা এডিটে বসবে।

## 4. ElevenLabs-ready text

`{f}.vo.txt` ফাইলে একই লেখা আছে, সোজা কপি করার জন্য।

```text
{vo}
```

## 5. Visual scenes

| অংশ | সময় (আন্দাজ) | দৃশ্য |
|---|---|---|
{chr(10).join(V)}

## 6. Quality audit

- **কেন লোকে থাকবে:** {s['retain']}
- **কোন রিল থেকে কৌশল:** {s['ref']}। নেওয়া হয়েছে: {s['took']}।
- **কেন এটা কপি নয়:** {s['diff']}
- **পুরনো স্ক্রিপ্টের সঙ্গে মিল:** {s['checked']}
"""
    (out / f"{f}.md").write_text(md, encoding="utf8", newline="\n"); (out / f"{f}.vo.txt").write_text(vo + "\n", encoding="utf8", newline="\n")
    print(s["slug"], w, "words", sec, "s", len(vo), "chars", "tags", len(re.findall(r"\{\{", "".join(x[1] for x in secs))))
