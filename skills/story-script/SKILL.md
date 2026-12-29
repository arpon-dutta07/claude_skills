---
name: story-script
description: Write a new Bangla emotional story-reel script in the viral "#Lessons" format - a family-fight cold open, a planted mystery, a reveal, a famous film/series/book as the late explanation, the "next time ask yourself" line and a follow ask - and stop for the user's OK before anything is built. Also writes the quiet "little things" format (dearlife style): a small daily ritual that stopped, love that kept going in secret, a tiny repair and a role-swap ending, with no film reference. Short 30 to 60 s lesson shorts are a separate skill, /lesson-short. Rotates themes (parents, a father or mother understood too late, love and breakup, the unemployed para boy, social pressure, psychological) and never repeats a twist or reference. Use when the user says "আজকের script", "নতুন script দাও", "script লিখে দাও", "story idea দাও", "daily script", "5টা script", "আইডিয়া দাও", or asks for a script "like the Hold the Door / Tumbbad / chirkut reel", or "like পৌঁছেছি", "dearlife-এর মতো", "এইরকম story দাও", a quiet love or family story. Building the reel from an approved script is /story-reel; scripts the user will speak on camera are /ig-reel.
---

# Story script

Writes the script only. The user reads it, asks for changes, and when they say "এটা দিয়ে reel বানাও" (or similar) the script goes to `/story-reel` as the user's own script, word for word. **Never start the voice or the build from this skill**, even if another instruction says to load `/story-reel` after writing a script.

## Where things live

Work in the user's project folder. On the author's PC that is `C:\Users\arpan\remotion-motion-graphics`; anywhere else, the current folder.

- `story-scripts/log.md`: one row per script ever written (date, slug, theme, reference, hook, plant, twist, status). Create it from the header in `references/log-template.md` if missing.
- `story-scripts/<YYYY-MM-DD>-<slug>.md`: each script, in the output format below.

Read the log before writing anything. It is what keeps the scripts from repeating.

## Modes

| The user says | Do |
| --- | --- |
| "script দাও", "আজকের script" | One full script. Theme by rotation (below). |
| A theme or topic ("বাবাকে নিয়ে", "breakup", "বেকার ছেলে") | One full script on that theme. |
| "আইডিয়া দাও", "কয়েকটা idea" | 5 one-line premises from different themes, each with hook line, twist and reference. No full scripts. The user picks one. |
| "5টা script", "এই সপ্তাহের" | That many full scripts, all different themes and references, saved as separate files. |
| "পৌঁছেছি-র মতো", "dearlife style", "এইরকম story দাও", a quiet love story | Little-things format: read `references/dearlife.md` and follow it instead of `formula.md` (its beat map, checklist, output changes and rotation rule). |
| "এটা বদলাও", "hook টা আরো strong" | Edit the saved file in place, keep the rest, log the status as `revised`. |
| "এটা দিয়ে reel বানাও", "ok final" | Mark `approved` in the log, then load `/story-reel` with the script file. Tell it this is the user's own script, and pass the handoff notes below. |

### Handoff to /story-reel

- The reading copy (`videos/<slug>/vo/script.txt`) is the Script section with every `[...]` tag removed. Tags are directions, never words to speak.
- `[থামো ১ সেকেন্ড]` becomes `vo.mjs --pause "<the word before it>=0.9"`.
- Character lines (`[বাবা]` etc.) want a second voice. /story-reel generates one narrator voice, so either read them in the narrator's voice, or generate the character lines separately with another voice and say so in the closing message. Ask the user which only if they haven't said.
- 220 to 280 words runs past /story-reel's 90 s default. That is intended for this format; /story-reel keeps every word of a user's script.

## Theme rotation

Themes and their seeds are in `references/themes.md`. When no theme is named, pick the theme used least recently in the log, and never the same theme two days running. Inside a theme, skip any reference, twist or plant already in the log.

## Write it

Two formats. The #Lessons format below is the default. For the little-things format, read `references/dearlife.md` and follow it instead; steps 4, 6 (where it applies) and 7 here still hold.

Read `references/formula.md` first; it is the beat map measured from reels with 2 to 4.5 million views. Then:

1. **Premise in one line**: who, which sacred or public day, what shameful thing is said, what the viewer misjudges, what the reveal shows.
2. **Pick the reference**: a film, series or book that most Bengali and Indian viewers know, with one clear lesson that the story acts out. Check every claim you make about it (plot point, character, author, the quote's meaning) with a web search when you're not certain. Never put a wrong plot detail in.
3. **Write to the beat map**, 220 to 280 words (about 1:45 to 2:10 at 130 wpm).
4. **Language**: everyday Kolkata Bangla, the way people talk at home. Short sentences, dandas, commas where the voice should breathe. No sadhu bhasha, no stock idioms, no "আসুন জেনে নিই", no rhetorical triplets. Numbers written as spoken ("বিরাশি পার্সেন্ট", "আশি টাকা"). English titles spelled in Bangla for the voice ("টুয়েলভথ ফেল"), and in Latin in the caption.
5. **Mark voices**: narrator lines plain; character lines prefixed `[বাবা]`, `[মা]`, `[মেয়েটা]` etc. The cold open is always a character line. Mark one silent beat with `[থামো ১ সেকেন্ড]` after the turn.
6. **Self-check before showing it** (fix, don't just report):
   - Line 1 works with no context and makes someone angry, ashamed or curious in 3 seconds.
   - The plant appears in the first third and is paid off by the reveal.
   - At least 3 concrete numbers or objects.
   - Reference arrives at 65 to 80 percent, never in the first half.
   - The last scene echoes the first (same place, same people, flipped meaning).
   - Every line carries a fact or a feeling; a line that only sets mood goes.
   - Nothing in the story repeats a row in the log.
   - Read every line aloud in your head. A line nobody would say at home goes.
7. **Safety**: fiction only, no real private people. Death, illness and grief are fine. Do not show or describe suicide or self-harm methods; if a story touches depression, the turn is someone noticing and helping, not a death.

## Output format

Save to the file and show the same in chat:

```markdown
# <Bangla title> (<slug>)
Theme: <theme> · Reference: <film/book> · <word count> words, about <m:ss>

## Script
<the reading copy, voice tags included>

## Why it should work
- Hook: <why line 1 stops the scroll>
- Plant and payoff: <what, where>
- Reference link: <the lesson in one line>

## Voice notes
<which lines in a second voice, where the silent beat is, any word the TTS may misread>

## Fact check
| Claim about the reference | Status | Source |

## Caption seed
<one hook line for the caption, the reference title in Latin>
```

Then append the row to `story-scripts/log.md` with status `draft`. In chat, end with one short line: change anything, or say "reel বানাও".
