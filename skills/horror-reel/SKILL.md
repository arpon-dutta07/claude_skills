---
name: horror-reel
description: Turn a Bangla horror or ghost story script into a finished 9:16 cartoon horror reel, directed like a film - the soft-shaded story-toon characters with a moving film camera (orbit, crane, whip, dolly zoom, tilted frames, shock jolts), layered depth, side light and edge light, a hard cut every 1 to 2 seconds, acted voices with real fear, speaker-tagged captions - end to end - voice, word timing, camera plan, animation, checks, MP4, caption. Use when the user says "horror reel", "হরর রিল", "ভূতের গল্পের reel", "ভয়ের গল্প বানাও", "নিশির ডাক", "like তিন নম্বর ডাক", or gives a scary script to animate. Not for family, love or funny cartoon stories (toon-reel), the paper-puppet look (story-reel), 3D (block-town) or raw footage (pro-edit).
---

# Horror reel

Horror script in, MP4 out: flat cartoon people, filmed by a camera that behaves like a real one. It is a separate tool from /toon-reel, with its own kit (`src/horror-kit/`). Never change `src/toon-kit/` or the toon-reel skill from here, and never merge the two.

Work in the user's Remotion project and run every command from its root. On the author's PC that is `C:\Users\arpan\remotion-motion-graphics`.

**First run on a new machine.** If the project has no `src/horror-kit/reel.tsx`: make sure `@remotion/media` and `@remotion/google-fonts` are installed at the same exact version as `remotion`, copy this skill's `kit/` to `src/horror-kit/`, and check that `src/Root.tsx` has the `// @new-imports` and `{/* @new-compositions */}` markers.

Run straight through without approval stops. Stop only when there is no script and no topic, there is no audio and voice credits are short or Chrome is not connected, or the user asked for a storyboard first.

## House rules

1. 1080x1920, 30 fps, every word of the script, 2 review rounds. State the round count at the start.
2. Voices only. No music and no sound effects unless asked.
3. The picture carries the fear: no gore, no real people, no emoji, no watermark, no handle or link in the frame.
4. The hook is readable on frame 0, and captions are the spoken words. A caption never shows a twist before the voice says it (`BREAKS`).
5. It stays 2D. The depth comes from layers and the camera.
6. Never buy anything or enter payment details. Never print API keys. Commit only when asked.
7. Every frame is a pure function of the frame number.

## Steps

### 1. Script and scaffold

PascalCase name, kebab-case slug. Save the script with voice tags (`[মা, দূর থেকে] বিলু...`) and run:

```bash
node ~/.claude/skills/horror-reel/scripts/new-reel.mjs <Name> --script <tagged-script>
```

### 2. Voice and word times

Follow `references/vo.md`: acted voices, one per character. If the user already has approved audio, use it as `videos/<slug>/vo/take1.mp3` and go straight to the word times. Then:

```bash
node ~/.claude/skills/horror-reel/scripts/vo.mjs <Name> take1
node ~/.claude/skills/horror-reel/scripts/lines.mjs <Name>
```

### 3. Direct it

Read `references/camera.md` first. From `videos/<slug>/vo/words.txt`, write `videos/<slug>/shots.md`: one line per shot with its opening word, what is in the frame, where the fear is, and the camera move with its reason. Aim for a cut every 1 to 2 seconds. Put the opening words in `SHOT_WORDS`, the memory shots in `DISSOLVE`, the caption stops in `BREAKS` (passed as `breaks={BREAKS}`), and the cast in `<Name>.tsx` (`references/faces.md`).

### 4. Build

Write `Shots.tsx` on `Cine`, `L` and `Act`. Start from the closest shots in `examples/TinNomborDakCine/` (bed from above, someone at the door, hands, a memory in lamp light, the reveal, the ghost). Night rooms, doors, hands and the ghost are in `kit/horror.tsx`; new sets go there, drawn past the frame edges.

### 5. Check, round 1

Run the three together, then the stills:

```bash
node ~/.claude/skills/horror-reel/scripts/check.mjs <Name>
npx eslint src/horror-kit src/compositions/<Name>
npx tsc --noEmit
node ~/.claude/skills/horror-reel/scripts/stills.mjs <Name> <scratchpad>/stills <a middle frame of each shot>
```

Then judge the movement, which stills cannot show: render a small muted test and look at the start, middle and end of every shot, plus a run of neighbouring frames for each whip, jolt and dolly zoom.

```bash
npx remotion render <Name> <scratchpad>/test.mp4 --scale=0.35 --muted --crf=24
```

### 6. Render, round 2

```bash
npx remotion render <Name> out/<slug>.mp4 --crf=18
```

In the background. Look at the hook, the reveal, every changed shot and the last frame in the MP4 itself. Confirm h264 1080x1920 30/1 and an aac stream with `ffprobe`.

### 7. Caption, send, close

Caption per `references/caption.md` in `videos/<slug>/caption.md` (fiction: call it a গল্প, never a true event). Send the MP4 with `SendUserFile`. If the kit changed, copy `src/horror-kit/` back into this skill's `kit/`. The closing message, in Bangla mixed with English, says what was checked and that motion was judged from frames and sync measured, not heard; that a free-plan voice is non-commercial; that the Instagram AI info label is needed; and that nothing was committed.
