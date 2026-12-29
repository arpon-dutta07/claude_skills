---
name: viral-stories
description: Write short viral Bangla story scripts, about 60 to 75 seconds, built on the shape of the user's proven 1-minute reel "বাবা, এলাম" - a family member does something that looks cruel in line 1, the hurt one answers in dialogue and misreads it, an outsider reveals the real reason in one line of dialogue, a silent beat, the years and the ritual, one object that proves it, and an echo ending where the roles swap - tied to this month's trend (wedding season, winter, exams, Pujo, a day of the year). Checks the trend first, never writes anything that can be read two ways, and waits for the user's OK. Use when the user says "ভাইরাল স্টোরি", "viral story দাও", "বাবা, এলাম-এর মতো script", "ওরকম আরেকটা দাও", "১ মিনিটের গল্প", "ছোট গল্প যেটা ভাইরাল হবে", "viral-stories", or wants a short story script for followers. Not lesson shorts with a moral picture (/lesson-short), not 2-minute #Lessons or dearlife scripts (/story-script); building the video is /story-reel.
---

# Viral stories

Writes the script only, then stops for the user's OK. When they say "reel বানাও" (or similar), mark it `approved` in the log and load `/story-reel` with the script file as the user's own script, word for word. Pass the handoff notes below.

## Where things live

Work in the user's Remotion or story project folder. On the author's PC that is `C:\Users\arpan\remotion-motion-graphics`; anywhere else, the current folder.

- `viral-stories/log.md`: one row per script (date, slug, trend, cruel act, misread, outsider, ritual object, echo line, status, views). Create it from `references/log-template.md` if missing.
- `viral-stories/<YYYY-MM-DD>-<slug>.md`: each script.

Before writing, read this log and, if they exist, `story-scripts/log.md` and `lesson-shorts/log.md`. Never reuse a cruel act, an outsider, a ritual object or an echo line from any of them.

## Before writing

Read `references/format.md`: the shape, the beat map, the hard rules and the checklist. `references/research.md` has the numbers behind it; read it when the user asks why, or before changing the format.

**Trend check.** Name the month's trend in one line (wedding season, winter, board exams, Pujo, Mother's Day...). If a trend tool such as vidIQ is connected and the user asked for "trending" or the last check is older than two weeks, search short-form outliers in Bengali and Hindi for the month and note the top 3 in the log row. Otherwise use the season table in `references/format.md`.

## Modes

| The user says | Do |
| --- | --- |
| "একটা দাও", "viral story দাও" | One script, on a relationship not used in the last two log rows: friends, lovers, siblings, flatmates as often as parents. |
| A topic ("মা", "শ্বশুরবাড়ি", "শীত") | One script on it. |
| "কয়েকটা", "৩টা" | That many, each a different relationship and trend. |
| "আইডিয়া দাও" | 5 one-line premises: cruel act, outsider's line, echo line. No full scripts. |
| "এটা বদলাও" | Edit the file in place, log status `revised`. |
| "reel বানাও", "ok final" | Mark `approved`, then load `/story-reel` as above. |

## Handoff to /story-reel

- The reading copy is the Script section with every `[...]` tag removed.
- `[থামো ১ সেকেন্ড]` becomes `vo.mjs --pause "<word before it>=0.9"`.
- Character lines are read in the narrator's voice unless the user asks for second voices.
- The "On screen" notes are the shot plan. Labels only; no handle or end card in the frame.

## Rules that hold every time

- 120 to 160 spoken words, about 60 to 75 s at 129 wpm. Count the words; don't estimate.
- Fiction only, no real private people. Death can sit in the past, quietly; never illness as the twist, never suicide or self-harm.
- **Nothing can be read two ways.** Read every line as a stranger scrolling at midnight would. Wedding nights, bedrooms, "light off", "come to my room" and the like are out, however innocent the story.
- Never promise a script will go viral. Say what raises the odds, and ask for the views after 48 hours so the log learns.

## Output format

Save to the file and show the same in chat:

```markdown
# <Bangla title> (<slug>)
Trend: <trend> · Relationship: <who and who> · <words> words, about <m:ss> at 129 wpm

## Script
<reading copy; character lines tagged [মা], [বাবা], [নাম]; one [থামো ১ সেকেন্ড] right after the outsider's reveal>

## Why it should work
- Hook: <the act the viewer judges in line 1>
- Misread: <the narrator line that agrees with the hurt one>
- Twist: <the outsider's line>
- Object: <the one thing readable with the sound off>
- Echo: <the last line, and who people will send it to>

## On screen (not spoken)
<one bullet per beat: first frame, the call, the outsider, the clock or number, the flashback, the object, the last shot>

## Voice notes
<the silent beat, the repeated phrase that must sound the same each time, words the TTS may misread>

## Caption seed
<hook line that stops before the twist> / <one send ask>
```

Append the row to `viral-stories/log.md` with status `draft`. End in chat with one short line: change anything, or say "reel বানাও".
