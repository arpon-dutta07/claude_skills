---
name: story-reel
description: Turn a script into a finished animated 9:16 voiceover reel, end to end with no approval stops - voice, word timing, shot plan, paper-puppet animation, checks, MP4. Writes the script first when the user only gives a topic. Use whenever the user gives a script or VO text and wants it made ("here is the script", "make this into a reel", "animate this", "এই script দিয়ে reel বানাও", "script ta banao"), asks for a story reel, true-story reel, Bangla voiceover or explainer reel, or a reel like the dearlife or আট দিনের কল ones, or when Claude has just written a script for such a reel (except a /story-script draft, which waits for the user's OK first). Not for scripts the user will speak on camera (ig-reel), raw footage (pro-edit), the user's own sites (website-promo) or product promos (motion-reel).
---

# Story reel

Script in, MP4 out. Always work in the user's Remotion project, whatever folder the session started in, and run every command from its root. On the author's PC that is `C:\Users\arpan\remotion-motion-graphics`. Anywhere else, use the Remotion project the user names, or the one in the current folder (it has `remotion.config.ts`).

**First run on a new machine.** The puppet kit ships with this skill in `kit/`. If the project has no `src/story-kit/reel.tsx`:

1. No Remotion project yet: `npx create-video@latest --blank`, then `npm i @remotion/media @remotion/google-fonts` with the same exact version as `remotion` in `package.json`.
2. Copy this skill's `kit/` folder to `src/story-kit/`.
3. In `src/Root.tsx` add `import { FPS as STORY_FPS } from "./story-kit/reel";` (new reels register with `fps={STORY_FPS}`, and `scripts/new-reel.mjs` checks for that import).
4. Voice: the default is ElevenLabs Eleven v4 in the user's own ElevenLabs account. Ask which voice to use if the user has not named one; never reuse the author's voice settings without checking they exist on this account.

The user asked for this to run straight through: **do not stop for approval between steps.** Stop only when:

- there is no script and no topic;
- sources contradict a fact in the script (`references/script.md`);
- ElevenLabs credits are short, or Chrome is not connected and there is no audio file;
- the user said "storyboard first" or similar in this request. Then stop after the first sheets in step 5.

## House rules

1. Defaults, no questions: 1080x1920, 30 fps, 60 to 90 s, Bangla, the Eleven v4 voice, the paper-puppet look, 2 review rounds. The user's number wins; "urgent" means 1 round. State the round count at the start.
2. VO only. No music, no sound effects, unless the request asks. Then use recorded, soft ones (recipe in `/pro-edit` `references/build-notes.md`), never synthesized.
3. Hook readable on frame 0. On-screen text is the VO's own words as they are spoken; labels are the only exception.
4. Never invent a detail in a true story, in words or in the picture. Never draw a real person.
5. No emoji, no watermark, no handles or links in the frame.
6. Never clone a real narrator. Never buy anything or enter payment details. Never print API keys.
7. Status lines are short Bangla with a time estimate. Commit only when asked.
8. Every frame is a pure function of `useCurrentFrame()`, per the repo's `AGENTS.md`.

## Steps

### 0. Name it

Pick a PascalCase name from the Latin spelling of the title, such as `AatDinerCall`. The slug is its kebab-case form, `aat-diner-call`. Say the plan in one Bangla line, with the round count and rough time: about 45 minutes for a 90 s reel.

### 1. Script

Given a script: save it as is, every word, even past 90 s, and say the real length in the closing message. Given a topic: read `references/script.md`, research, and write it. Either way read that file's fact-check section if the script states real facts, and keep the table in `references/<slug>-reel-script.md`. Estimate length at 130 wpm.

```bash
node ~/.claude/skills/story-reel/scripts/new-reel.mjs <Name> --script <file>
```

This creates the composition, registers it in `src/Root.tsx` and makes `videos/<slug>/`.

### 2. Voice

Read `references/vo.md` and follow it: generate 2 takes in Chrome, transcribe both, compare with `--dry`, then:

```bash
node ~/.claude/skills/story-reel/scripts/vo.mjs <Name> <take> --pause "<turn of the story>=1.0"
```

### 3. Shot plan

Read `videos/<slug>/vo/words.txt`. Split the story into one shot per idea, usually 3 to 6 s, each opening on a word. Put the opening word indexes in `SHOT_WORDS` in `src/compositions/<Name>/timeline.ts`. Add a table to `references/<slug>-reel-script.md`: shot, first word, on-screen line, picture, what moves and on which word. Aim for a new thing every 1.6 s. The last shot should echo the first, so the loop lands.

### 4. Build

Read `references/animation.md`, then write all shots in `Shots.tsx` and list them in `<Name>.tsx`. Reuse the kit and the closest shot in `src/compositions/AatDinerCall/Shots.tsx`. Add 1 or 2 small touches of your own that serve the story, and name them in the closing message.

### 5. Check, round 1

```bash
node ~/.claude/skills/story-reel/scripts/check.mjs <Name>
npm run lint
node ~/.claude/skills/story-reel/scripts/stills.mjs <Name> <scratchpad>/stills --auto
```

Fix every error. Read every sheet, and go through "Mistakes already made" in `references/animation.md`. Send the first sheets to the user with `SendUserFile` as progress, and keep going without waiting. Fix what you found, then re-render only those frames by number.

### 6. Render, round 2

Render in the background, then pull frames from the real MP4 around the dissolves, the impacts, the silent beat and the last frame:

```bash
npx remotion render <Name> out/<slug>.mp4 --crf=18
ffmpeg -v error -y -i out/<slug>.mp4 -vf "select=eq(n\,<frame>),scale=540:-1" -frames:v 1 -q:v 3 <scratchpad>/mp4/<frame>.jpg
```

Fix what they show. Render again only if something changed. Stop at the round count, and list anything left in the closing message rather than starting another round.

### 7. Verify and send

```bash
ffprobe -v error -show_entries stream=codec_type,codec_name,width,height,r_frame_rate,nb_frames,duration -of csv=p=0 out/<slug>.mp4
ffmpeg -hide_banner -i out/<slug>.mp4 -af "silencedetect=noise=-38dB:d=0.9" -f null - 2>&1 | grep silence_
```

Expect h264, 1080x1920, 30/1, the duration from `npx remotion compositions`, an aac stream, and a silence at each time `vo.mjs` printed. Send the MP4 with `SendUserFile`.

### 7b. Caption

Every render ends with its Instagram caption. Don't wait to be asked, and don't stop for approval. Follow `references/caption.md`. It has the shape (hook, one send ask, label, 5 tags), the tag check and the lint. Save the caption to `videos/<slug>/caption.md`. If the project has `references/story-reel-captions.md`, add it there too, newest first, with the date and any posting-time note. Put it in the closing message as a code block ready to paste. Post nothing.

### 8. Close

Update `references/<slug>-reel-script.md`, add a project memory for the reel, and append the date, hook and first line to `~/.claude/instagram/log.md` if that file exists. If the kit changed or a new mistake turned up, put the fix back in `src/story-kit/` and `references/animation.md`, and copy the changed kit files into this skill's `kit/` folder so the shared copy stays current.

The closing message says, in Bangla mixed with English:

- what was checked, and that sync was measured, not heard;
- which take was used and that the other is available;
- if the account is on the free plan: the VO is a working take and must be regenerated after the user subscribes, then `vo.mjs` and a render;
- the Instagram AI info label is needed;
- single-source facts and time words that depend on the post date;
- any draft saved from the ElevenLabs editor;
- the caption from step 7b, in a code block, with any "post before" note;
- nothing was committed.
