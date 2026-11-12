# Learn an editing style from a reference

The goal is a new `formats/<name>.md` that later edits follow. The output is the reference's editing grammar measured as numbers. Never copy its assets, logo, music, footage or the creator's branded look.

## 1. Get the reference

- A local file: use it where it is.
- A link: `yt-dlp -f "bv*[height<=1080]+ba/b" -o "<work dir>/edit/refs/<name>.%(ext)s" "<url>"`. It's for private study only and is never put into an edit.
- Several references of one style are better than one. Watch all of them, then write a single format.

## 2. Watch and listen

```bash
node <SKILL_DIR>/scripts/watch.mjs "<ref>" --fps 2
```

Read every sheet in order. Transcribe it too: `npx hyperframes transcribe "<ref>" --json` for English, `/video-use` for Bangla. Pacing lives in the words.

Then find the cuts: `ffmpeg -i "<ref>" -vf "select='gt(scene,0.3)',showinfo" -f null - 2>&1 | findstr pts_time` on Windows (`grep` elsewhere) lists scene changes. Their spacing is the cut rhythm.

## 3. Measure (numbers, not adjectives)

Fill every line. Write "none" when the reference doesn't do it.

- **Layout share:** % of runtime as full-frame face, split screen, full canvas with no face, B-roll or screen. Count sheet cells.
- **Cut rhythm:** average shot length in seconds, cuts per 10 s, and whether cuts land on words, on pauses or on beats.
- **Framing:** face height as % of frame height, its position, and whether it's ever cropped or zoomed. (We still never crop the owner's footage. Note it anyway, and get the energy another way.)
- **Captions:**
  - words per chunk, and position (% from the bottom);
  - case, weight, size as % of frame height, colours;
  - the highlight method (colour, box, scale) and the entrance and exit in frames.
- **Titles and labels:** when they appear relative to the spoken word (frames early or late), size, position, how long they stay, and the animation.
- **Motion graphics:** kinds (cards, charts, arrows, UI mockups, counters), how they enter and leave, ease feel, durations, and how many sit on screen at once.
- **Transitions:** kinds and lengths in frames, and which beats get one.
- **Colour:** contrast, saturation, warmth, and any canvas colour (for example a white "whiteout" canvas). Give hex values read from frames.
- **Sound:** which visual events get SFX (whoosh on slide, pop on text, click on cursor), and whether there's music (noted only, never copied).
- **Hook:** what happens in the first 3 s, frame by frame.
- **Ending:** the last 2 s, and whether it loops.

## 4. Write the format

Copy this template to `formats/<kebab-name>.md` and fill it from the measurements:

```md
# <Name>

Learned from: <title or file, link, date> (plus any other references)
Pick when: <footage + request that should route here>

- Layout mix: ...
- Captions: ...
- Titles and labels: ...
- Motion graphics: ...
- Cuts and transitions: ...
- Sound: ...
- Colour: ...
- Hook (first 3 s): ...
- Ending: ...
- Registry blocks that fit: <ids from `npx hyperframes catalog`>
- Don't: <what would break this style, plus any house rule it would clash with and how to resolve it>
```

Add a row for the new format to the router table in `SKILL.md`.

## 5. Show it

Give the user the style summary in six lines and two reference frames that show it best. Point out any place where the style clashes with a house rule (for example the reference punches in, and we don't), and how the edit gets that energy instead. Ask them to confirm the name before the first edit uses it.
