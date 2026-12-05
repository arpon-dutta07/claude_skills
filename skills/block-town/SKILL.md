---
name: block-town
description: Make a Bangla "এই শহরে / In this town" story reel end to end in a 3D clay-block toy style - first the script (one strange town rule, a narrator it does not work for, a quiet heart, the rule out of control, his weakness becomes the hero power, a flip ending), then, after the user's OK, voice, word timing, 3D block animation in Remotion (three.js), checks and MP4. Use when the user says "এই শহরে", "In this town", "in this town reel", "roblox style", "minecraft style", "block style reel", "3D clay reel", "block-town", "ওই 3D অ্যানিমেশনে বানাও", or wants a reel like the লোডশেডিং one. Not the paper-puppet look (story-reel), not real footage (pro-edit), not product promos (motion-reel).
---

# Block town

Two phases. **Phase A writes the script and stops for the user's OK. Phase B builds the reel straight through after that OK.** The look is our own: 3D clay-toy blocks (rounded edges, matte, soft light), Bengali clothes and a Kolkata para. Never copy Roblox or Minecraft assets, logos, faces or names.

Work in the user's Remotion project: the folder with `remotion.config.ts`.

## Save tokens (read this first)

The look comes from the kit, not from long code. Every rule here exists to keep a reel cheap.

1. **Build in a fresh session.** A long chat re-reads itself on every step. If this session already holds research or another build, finish Phase A here and tell the user to start Phase B in a new session ("block-town build <slug>").
2. Read only `references/kit.md` for the API. Do not open the kit source unless something breaks.
3. A shot is 10 to 25 lines: `Stage`, a `Cam` preset, a set, 1 to 4 `Person`s, maybe a `Meter` or one overlay. Reuse `CAST`, `CAMS` and the sets. Never draw a new set when an old one fits.
4. One review round by default, two at most: `stills3d.mjs --auto` gives one frame per shot. Fix, then re-render only the fixed frames by number. No full re-render to check one shot.
5. Write all shots in one pass, then lint once. Do not render after each shot.
6. Status lines: one short Bangla line each.

## First run on a machine

1. The story-reel skill must be installed (its kit in `src/story-kit/`, its `scripts/` and `references/vo.md`). block-town reuses its voice, timing and checks.
2. Copy this skill's `kit/` folder to `src/block3d/`.
3. Install 3D: `npx remotion add @remotion/three`, then `npm i three @react-three/fiber @types/three`.
4. `src/story-kit/reel.tsx` must export `TimelineContext` (story-reel's kit does from 2026-12-05).

## Phase A: script

Read `references/format.md`. Then:

1. Check `town-scripts/log.md` in the project (create it if missing) so no rule, twist or ending repeats.
2. Offer 3 one-line premises ("এই শহরে, ..."), pick the strongest yourself, and write that one in full. Bangla, first person, a 12 to 16 year old narrator, 230 to 370 words (90 to 150 s at about 151 wpm).
3. Run the format checks in `references/format.md`. Read the whole script once as a stranger: any line that can be read two ways gets rewritten.
4. Save `town-scripts/<date>-<slug>.md`: the premise list, the script in a code block, a 6 to 10 line shot idea list, the word count and length. Add a row to the log with status `draft`.
5. Show the script in chat and stop. Ask one question: build it as it is, or change something?

## Phase B: build (after the user's OK)

Say the plan in one Bangla line with the round count (default 1). About 30 to 40 minutes for a 2-minute reel, rendering included.

1. **Name.** PascalCase from the Latin title (`Loadshedding`), slug in kebab case.
2. **Scaffold.** Save the script's spoken text (only what the voice reads, numbers written as words) to a scratch file, then:
   ```bash
   node ~/.claude/skills/block-town/scripts/new-town-reel.mjs <Name> --script <file>
   ```
3. **Voice.** Follow story-reel's `references/vo.md` exactly (ElevenLabs Eleven v4 in the user's Chrome, 2 takes, Scribe or forced alignment), then `node ~/.claude/skills/story-reel/scripts/vo.mjs <Name> <take> [--pause "<turn>=0.9"]`. Same stop rules: short credits, no Chrome, no audio.
4. **Shot plan.** From `videos/<slug>/vo/words.txt`, one shot per idea, 1.5 to 4 s (this format cuts faster than story-reel). Put the opening word indexes in `SHOT_WORDS`. Plan the camera preset and caption position per shot in a short table in `town-scripts/<date>-<slug>.md`.
5. **Build.** Write every shot in `Shots.tsx` from `references/kit.md`, list them in `<Name>.tsx`, set `captionY` for shots where 1500 covers a face. Timing comes from `on(i)` / `off(i)` in `timeline.ts`: a meter counts on the word it is named, a stamp lands on the nickname, a shout runs while its words are spoken.
6. **Check.**
   ```bash
   node ~/.claude/skills/story-reel/scripts/check.mjs <Name>
   npm run lint
   node ~/.claude/skills/block-town/scripts/stills3d.mjs <Name> <scratchpad>/stills --auto
   ```
   Read the sheets against "Mistakes already made" in `references/kit.md`. Fix, re-render only those frames.
7. **Render** in the background (WebGL needs ANGLE):
   ```bash
   npx remotion render <Name> out/<slug>.mp4 --gl=angle --crf=18
   ```
   A 12 s test took 84 s on the author's PC, so a 2:30 reel takes about 15 to 20 minutes. Pull 3 or 4 frames from the MP4 with ffmpeg (hook, climax, last frame) and look once.
8. **Verify and send.** story-reel step 7 (ffprobe, silencedetect), then `SendUserFile`.
9. **Caption.** story-reel `references/caption.md`; save `videos/<slug>/caption.md`; paste it in the closing message.
10. **Close.** Update the log row to `built`, add a project memory for the reel. If you fixed something in `src/block3d/`, copy the changed files into this skill's `kit/` and add the lesson to `references/kit.md`.

The closing message (Bangla mixed with English): what was checked, sync measured not heard, which take, free-plan VO caveat if any, the Instagram AI label (voice is AI), the caption, nothing committed.

## House rules

- 1080x1920, 30 fps. VO only: no music, no sound effects unless asked (then recorded, soft ones).
- Hook readable on frame 0 (`HookCard`, captions off in that shot). On-screen words are the VO's words; labels, meters and the stamp are the only exceptions.
- No emoji, no watermark, no handles or links. Never draw a real person or a brand.
- Every frame is a pure function of the frame. Commit only when asked.
