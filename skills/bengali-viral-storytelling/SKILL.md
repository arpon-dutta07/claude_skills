---
name: bengali-viral-storytelling
description: "Bengali Viral Storytelling & ElevenLabs Voice Direction: write an original Bangla story script and direct its voiceover for one signature narrator, a warm adult Bengali woman, in ElevenLabs Eleven v4. Each story is a full sheet: overview, script, voice direction per section, paste-ready ElevenLabs text, scenes, quality audit. Subjects go beyond family and love: friendship, office, school, neighbours, vendors, money, animals, regret, mystery. Use when the user says \"signature narrator\", \"signature story\", \"ওমেন ভয়েসে গল্প\", \"মহিলা কণ্ঠে script\", \"voice direction দাও\", \"ElevenLabs-এর জন্য script\", asks which ElevenLabs voice or settings suit Bangla stories, or wants a finished script prepared for the voice. Not the #Lessons or dearlife formats (/story-script), the 60-75 s cruel-act shape (/viral-stories) or moral shorts (/lesson-short); making the video is /story-reel or /toon-reel."
---

# Bengali Viral Storytelling & ElevenLabs Voice Direction

The script and the voice are designed together. Pictures come second. This skill ends at the finished sheet and, when asked, tested voice takes. It never builds the video.

## What to read

| For | Read |
| --- | --- |
| Writing any story | `references/craft.md` (hooks, holding attention, shapes, language, checklist) |
| Narrator, settings, testing a voice | `references/voice.md` |
| Direction per line, tags, pauses, pronunciation | `references/direction.md` |

## Where things live

Work in the user's story project; on the author's PC that is `C:\Users\arpan\remotion-motion-graphics`, anywhere else the current folder.

- `signature-stories/log.md`: one row per story. Create it from `references/log-template.md` if missing.
- `signature-stories/<YYYY-MM-DD>-<slug>.md`: the sheet. `<same name>.vo.txt`: the text to paste.
- `signature-stories/samples/`: generated takes.

Before writing, read this log and any other story logs in the project (`story-scripts/log.md`, `viral-stories/log.md`, `lesson-shorts/log.md`). Never reuse a central situation, a key object, a twist or a last line.

## Modes

| The user says | Do |
| --- | --- |
| "একটা গল্প দাও" | One full sheet. Category and shape both different from the last three rows. |
| A topic | One sheet on it, from an angle they'd not expect. |
| "৫টা দাও" | That many, no two sharing a category, shape or ending type. |
| "আইডিয়া দাও" | 5 one-line situations, each with its first line and the question it leaves open. No full scripts. |
| Gives a finished script, "voice direction দাও" | Keep every word. Do sections 3 and 4 only; list wording problems separately. |
| "voice বানাও", "sample দাও" | Follow "Generate" in `references/voice.md`. |
| "এটা বদলাও" | Edit in place, log `revised`. |
| "reel বানাও" | Mark `approved`; hand over to the video skill the user names, or `/story-reel`. |

## Steps

1. **Situation.** One sentence with a contradiction in it. If it needs a second sentence to be interesting, find another.
2. **The true thing.** Write in one plain line what people feel but rarely say. The story exists to show that line and never says it outright.
3. **Shape and ending.** Choose from `craft.md`. Don't repeat the last three in the log.
4. **Write it** in the narrator's mouth: one woman telling a friend. Read each line as if spoken. Every line of dialogue must be clear by ear, with no labels, because one voice reads everything.
5. **Direct it** section by section. Tags on two or three lines at most.
6. **Build the sheet** with `scripts/make_sheet.py`, so the script, the direction table and the paste text can't drift apart.
7. **Audit** against the checklist in `craft.md` and fix what fails. Then show the script and stop for the user's OK.

`make_sheet.py story.json <outdir>` takes one story as JSON; the header of the script lists the fields. A `{{tag}}` inside the text becomes `[tag]` in the ElevenLabs text and disappears from the reading copy.

## Rules that hold every time

- Original stories only. References teach technique; their plots, names, objects and lines stay theirs.
- Fiction, no real private people, no self-harm, nothing that can be read two ways.
- Never say audio was made, heard or tested unless it was. Measurements are not listening: say "measured", and leave the final choice of take to the user's ear.
- Never promise that a story will go viral. Ask for the 48-hour views and log them.
- Never buy, upgrade or enter payment details. Say so when a plan's licence doesn't cover the use.
