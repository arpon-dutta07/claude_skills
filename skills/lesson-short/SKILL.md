---
name: lesson-short
description: Write short Bangla lesson shorts for adults, 40 to 55 seconds, where one picture carries the moral - a perspective montage (your everyday annoyance is someone else's lost dream), a visual demo (one physical action that is the lesson) or a hidden-test fable in a real Bengali setting - built on a study of lesson shorts with 10M to 26M views. Writes scripts with a shot list and waits for the user's OK. Use when the user asks for "ছোট গল্প মোরাল সহ", "৩০-৬০ সেকেন্ডের গল্প", "lesson short", "moral story short", "কেন এমন হয়", "Zack D. Films-এর মতো", "খরগোশ-কচ্ছপের মতো কিন্তু বড়দের জন্য", or a short story with a lesson for YouTube Shorts or Reels. Not children's fables. Long 2-minute story scripts are /story-script; building the video is /story-reel.
---

# Lesson short

Writes the script only, then stops for the user's OK. When they say "reel বানাও" (or similar), mark it `approved` in the log and load `/story-reel` with the script file as the user's own script, word for word, and pass the shot list along.

## Where things live

Work in the user's project folder. On the author's PC that is `C:\Users\arpan\remotion-motion-graphics`; anywhere else, the current folder.

- `lesson-shorts/log.md`: one row per script (date, slug, shape, picture, first line, last line, status, views). Create it from `references/log-template.md` if missing.
- `lesson-shorts/<YYYY-MM-DD>-<slug>.md`: each script.

Read the log before writing. Never reuse a picture, an example pair or a last line that is already in it.

## Before writing

Read `references/format.md`: the one rule (one picture carries the lesson), the shapes, the beat map, the language rules and the checklist. `references/research.md` has the data behind it; read it when the user asks why, or before changing the format.

## Modes

| The user says | Do |
| --- | --- |
| "একটা দাও", a topic ("breakup", "বাবা", "লোকে কী বলবে") | One script. Pick the shape that fits the topic best and that was used least recently in the log. |
| "কয়েকটা", "৫টা", "এই সপ্তাহের" | That many, rotating the shapes, all different topics. |
| "আইডিয়া দাও" | 5 one-line premises: shape, picture, last line. No full scripts. |
| "এটা বদলাও" | Edit the file in place, keep the rest, log status `revised`. |
| "reel বানাও", "ok final" | Mark `approved`, then load `/story-reel` as above. |

## Rules that hold every time

- Adults are the audience: parents, partners, exes, jobs, self-worth, what people think. No talking animals or objects lecturing each other.
- 80 to 115 spoken words, about 40 to 55 s at 129 wpm. Count the words; don't estimate them.
- A scientific or psychology claim is optional and comes after the picture, in one line. Check it with a search first, and add a Fact check table.
- Fiction only, no real private people. Death and loss can be the quiet lever, never graphic. No suicide or self-harm methods; if the topic is depression, the turn is someone noticing and helping.
- Never promise a script will go viral. Say what raises the odds, and ask for the views later so the log learns.

## Output format

Save to the file and show the same in chat:

```markdown
# <Bangla title> (<slug>)
Shape: <shape> · <words> words, about <m:ss> at 129 wpm

## Script
<the reading copy; character lines tagged [মা], [দাদু]; one [থামো ১ সেকেন্ড] before the meaning>

## Why it should work
- Picture: <what the viewer sees that carries the lesson>
- Turn: <the line that re-reads the first half>
- Last line: <and who people will send it to>

## Shot list (not spoken)
| Line | On screen |

## Voice notes
<second voices, the silent beat, words the TTS may misread>

## Fact check
<table, or "Fiction, with no reference to check.">

## Caption seed
<one line>
```

Then append the row to `lesson-shorts/log.md` with status `draft`. End in chat with one short line: change anything, or say "reel বানাও".
