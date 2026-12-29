---
name: toon-reel
description: Turn a Bangla story script into a finished 9:16 cartoon reel in the soft-shaded "story toon" look of popular Bangla story pages - real-looking cartoon people (big glossy eyes, wavy hair, sarees, kurtis), homes, offices and streets, lip-sync to the voice, speaker-tagged bold captions with a lit-up word, dissolves and a slow camera push - end to end with no approval stops - voice, word timing, who-says-what, shot plan, animation, checks, MP4, caption. Use when the user wants a story reel "like the MB Tales / cartoon story reels", "toon style", "cartoon reel", "এই কার্টুন স্টাইলে বানাও", "faces like the reel", asks to build a numbered story from the ১০০ গল্প calendar ("#3 reel বানাও"), or says "toon reel". Not the paper-puppet look (story-reel), not 3D clay blocks (block-town), not raw footage (pro-edit), not site promos (website-promo).
---

# Toon reel

Script in, MP4 out, in the cartoon look the user approved on 2026-12-24 (faces measured off real reels, `references/faces.md`). Always work in the user's Remotion project and run every command from its root. On the author's PC that is `C:\Users\arpan\remotion-motion-graphics`. Anywhere else, use the Remotion project the user names, or the one in the current folder (it has `remotion.config.ts`).

**First run on a new machine.** The kit ships with this skill in `kit/`. If the project has no `src/toon-kit/reel.tsx`:

1. No Remotion project yet: `npx create-video@latest --blank`, then `npm i @remotion/media @remotion/google-fonts` at the same exact version as `remotion` in `package.json`.
2. Copy this skill's `kit/` folder to `src/toon-kit/`.
3. Make sure `src/Root.tsx` has the `// @new-imports` and `{/* @new-compositions */}` markers; `scripts/new-reel.mjs` adds the `TOON_FPS` import itself.
4. A `ToonOne` composition (one figure, 720x1280, props `{who, x, y, s}`) is only needed to re-measure faces; build it from `Bust` if you need it.
5. Voice: the default is ElevenLabs Eleven v4 in the user's own account. Ask which voice if the user has not named one; never reuse the author's voice without checking it exists on this account.

Run straight through: **no approval stops** between steps. Stop only when there is no script and no topic, ElevenLabs credits are short or Chrome is not connected and there is no audio file, or the user said "storyboard first".

## House rules

1. 1080x1920, 30 fps, Bangla, every word of the user's script (even past 2 minutes), 2 review rounds (1 if "urgent"). State the round count at the start.
2. VO only. No music, no sound effects unless asked.
3. One narrator voice reads everything, character lines included. Who is talking is shown by the caption's speaker tag and the lip-sync.
4. Hook readable on frame 0. Captions are the VO's own words as spoken.
5. Keep the approved faces. No emoji, no watermark, no handles or links in the frame. No real people.
6. Never buy anything or enter payment details. Never print API keys. Commit only when asked.
7. Every frame is a pure function of the frame number, per the repo's `AGENTS.md`.

## Steps

### 0. Name it

A PascalCase name from the Latin spelling of the title (`TirishtaCake`); the slug is its kebab-case form (`tirishta-cake`). Say the plan in one Bangla line with the round count and rough time (about an hour for a 2.5-minute reel, voice included).

### 1. Script and scaffold

Save the script with its voice tags (`[পিউ, খুশিতে চেঁচিয়ে] সৌম্য! ...`, `[থামো ১ সেকেন্ড]`) to a file, then:

```bash
node ~/.claude/skills/toon-reel/scripts/new-reel.mjs <Name> --script <tagged-script>
```

It keeps the tagged copy as `videos/<slug>/script-tagged.txt`, writes the reading copy without tags to `videos/<slug>/vo/script.txt`, creates the composition and registers it. A story from the user's ১০০ গল্প calendar is in `story-scripts/100-golpo/<range>.md` under its number: copy its Script section exactly.

### 2. Voice and word times

Read `references/vo.md` and follow it: two takes, word times for both (Scribe, or this skill's `scripts/align_bn.py` offline), compare with `--dry`, then write the chosen one. `[থামো ১ সেকেন্ড]` becomes `--pause "<the word before it>=0.9"`.

```bash
node ~/.claude/skills/toon-reel/scripts/vo.mjs <Name> <take> --pause "<word>=0.9"
node ~/.claude/skills/toon-reel/scripts/lines.mjs <Name>
```

`lines.mjs` maps each voice tag to its word range in `src/compositions/<Name>/lines.json`, and stops if the tagged script and the voice differ by even a word. It prints the speaker names: they must be keys in the reel's CAST.

### 3. Cast and shot plan

Build the CAST in `<Name>.tsx` (`references/faces.md`), and pick the caption KEYS: the few words that carry the story (a number, the object, the turn), one or two per sentence at most.

Read `videos/<slug>/vo/words.txt`. One shot per sentence or beat, 2 to 5 s, each opening on a word; put the opening word indexes in `SHOT_WORDS` in `timeline.ts`. Plan the picture for each, in one line each, in `videos/<slug>/shots.md`.

### 4. Build

Read `references/shots.md`, then write every shot in `Shots.tsx` (`S01`, `S02` ... and `export const SHOTS = [...]`). Reuse the closest shots in this skill's `examples/`: `TirishtaCake` (home, kitchen, phone orders, office, cab, gate, flashbacks) and `SantarChithi` (bedroom at night, sleepers and covers, letters, clocks, alarms). Each folder holds the reel's Shots, component and timeline. A set or prop the story needs and the kit lacks goes into `src/toon-kit/props.tsx`, drawn in the same flat-shaded style.

### 5. Check, round 1

```bash
node ~/.claude/skills/toon-reel/scripts/check.mjs <Name>
npm run lint
node ~/.claude/skills/toon-reel/scripts/stills.mjs <Name> <scratchpad>/stills <middle frame of each shot>
```

Compute the middle frames from the timeline (`shotStart` midpoints, first shot at frame 0's shot). Read every sheet against "Mistakes already made" in `references/shots.md`: faces and key objects above the captions, nothing hidden behind a prop, no body poking out of a bed, no empty band at an edge, the right person talking. Fix, then re-render only those frames.

### 6. Render, round 2

```bash
npx remotion render <Name> out/<slug>.mp4 --crf=18
```

Run it in the background; two reels go one after the other in one command. Pull frames from the MP4 at the hook, a dissolve, the silent beat and the last frame, and fix what they show. Stop at the round count; list anything left instead of starting another round.

### 7. Verify, caption, send

```bash
ffprobe -v error -show_entries stream=codec_type,codec_name,width,height,r_frame_rate,duration -of csv=p=0 out/<slug>.mp4
```

Expect h264 1080x1920 30/1, the duration of the composition, and an aac stream. Write the Instagram caption per `references/caption.md` into `videos/<slug>/caption.md`. Send the MP4 with `SendUserFile`.

### 8. Close

If the kit changed, copy the changed files from `src/toon-kit/` into this skill's `kit/` and add any new mistake to `references/shots.md`. Add a project memory for the reel. The closing message, in Bangla mixed with English, says:

- what was checked, and that sync was measured, not heard;
- which take was used, and that the other is available;
- if the ElevenLabs account is on the free plan: the voice is a working take, non-commercial, and must be regenerated after the user subscribes (`vo.mjs`, `lines.mjs`, render);
- the Instagram AI info label is needed;
- the caption, in a code block, with any "post before" note;
- nothing was committed.
