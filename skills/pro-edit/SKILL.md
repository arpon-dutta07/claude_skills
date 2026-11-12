---
name: pro-edit
description: Turn raw footage into a professional edit through a staged pipeline (watch, transcript, asset plan, optional rough cut, cut audit, take geometry, assets, build, captions and sound, render, review gate). By default the owner's footage is edited like his দূরের ফোঁটা reel - hook on top from frame 0, bold changing captions at the bottom, pen marks and stamped wall graphics that act out each line, cartoons composited into the site, Comment KEYWORD CTA. Use when the user hands over a raw video or footage file and says "edit this", "make this a professional edit", "make these changes", "edit it like this reference", "learn this editing style", or wants a B-roll folder indexed. Routes to the right edit format and drives /hyperframes for the build.
---

# Pro edit

A raw take goes through fixed stages. Each stage writes a file and has a gate, so every edit is planned before it's built, checked before it's shown, and repeatable. HyperFrames composes and renders (load `/hyperframes` before stage 7), except in the default format `formats/site-footage-reel.md`, which builds a Remotion overlay and composites it with ffmpeg. This skill decides what goes where, and when.

The pipeline follows the one in Nishant Chahar's video "I Fully Automated My Video Editing Using Claude Code" (YouTube, 6 Oct 2026). His 25 skill files are behind a paid Substack, so nothing here is copied from them. Every stage is rebuilt on free local tools.

## House rules (they override every stage and every HyperFrames default)

1. **Never crop, punch-in, zoom or downscale the owner's footage.** Keep the full frame at source resolution and fps. Graphics composite on top of it.
2. **Keep the whole take uncut unless the user asks for cuts.** Stage 3 is opt-in.
3. **On-screen text is the speaker's own words, shown when they say them.** No invented hooks, titles, notes or CTAs unless asked.
4. **Captions match the audio word for word.** Check each word against speech.
5. **No music bed unless asked.** Sound effects only when asked (for motion-graphics edits, usually yes). Keep SFX 9–10 dB under the voice and measure it.
6. **No emoji and no stock AI-looking icons.** Use custom SVG in one consistent style, or nothing. Never fake premium art in code. Ask the user for real images or video instead.
7. **The speech is often Bangla or Banglish.** Transcribe it with `/video-use` (ElevenLabs Scribe, word-level). Never use the HyperFrames default `small.en`, which translates to English.
8. **Free path first.** Ask before any paid call (AI video generation, HeyGen avatar, Gemini video-to-video), with its cost.

## Where things live

```
<footage dir>/
  <raw file>              never modified
  edit/
    project.md            log: requests, decisions, versions; append every session
    watch/<name>/         frames, contact sheets, info.json, index.md (stage 0)
    transcript.json       [{id, text, start, end}] on the VIDEO timeline
    PLAN.md               asset plan (stage 2), approved before any build
    cut.mp4, edl.json     only if a rough cut was asked for (stage 3)
    geometry.json         subject boxes and free zones (stage 5)
    hf/                   the HyperFrames project (stages 7-9)
    out/v1.mp4 ...        renders, never overwritten
    REVIEW.md             review-gate result (stage 10)
```

On a new session in an existing `edit/`, read `project.md` and `PLAN.md` first. Then run `npx hyperframes history --since mine` in `edit/hf/` to see what the user changed by hand.

## Router: pick the format

**Default: `formats/site-footage-reel.md` (the দূরের ফোঁটা edit).** When the owner hands over raw footage and doesn't name another style, edit it that way:
- the hook on top from frame 0;
- bold one-line captions at the bottom;
- pen marks and wall graphics that act out each line;
- cartoons in the site's frames where the screen is empty;
- the Comment KEYWORD CTA.

That format file overrides house rules 2 and 3 and stages 7 to 9 (it's built in Remotion), and it says how. Use the other formats below only when he asks for them, or when the footage clearly isn't his kind (a long YouTube talk, for example).

Otherwise, read the request and the watch sheets, then pick one file from `formats/` (two at most, one as the base). If the user names a style that has no file, or gives a reference video or link, run `references/learn-style.md` first. That saves the new style as a format, so the next edit can reuse it.

| Footage and request | Format |
| --- | --- |
| **Default.** His phone footage, usually of a site or app he built, with VO; "edit this", "like the ফোঁটা / বিজয়া reel" | `formats/site-footage-reel.md` |
| Talking head, "add captions", "make it clean" | `formats/caption-edit.md` |
| Talking head with a few headline words worth landing big | `formats/layered-head.md` (text behind the head) |
| Talking about a website, app or tool | `formats/screen-split.md` |
| A list: "5 tools", "3 mistakes", steps | `formats/card-list.md` |
| Talk that needs pictures of what's said; vlog; travel | `formats/broll-cutaway.md` |
| YouTube long-form, over 3 minutes | `formats/long-form.md` |
| "Like this reference" or a named learned style | `formats/<learned-name>.md` |

Formats marked "Starter" are generic starting points. A learned format always wins over a starter.

## Stages

**0. Watch.** Run `node <SKILL_DIR>/scripts/watch.mjs "<raw>"` (1 frame/s; use `--fps 2` for fast references). Read `index.md` and every contact sheet before planning anything. `info.json` gives the source size, fps, rotation and the **audio offset**. Phone footage often starts its audio later than the video (0.666 s has been seen). Add that offset to every transcript time.

**1. Transcript.** Bangla or Banglish: use the `/video-use` transcribe helper (Scribe, word-level, cached per source). English only: `npx hyperframes transcribe "<raw>" --json --model small.en` (free, local). Save `edit/transcript.json` with the offset already added. Re-transcribe only if the source changed.

**2. Asset plan, then stop.** Split the transcript into beats (one sentence or idea each). Write `PLAN.md` as a table, one row per beat:
- time range and the exact words;
- what the viewer sees: frame only, caption, label quoting the speaker, motion graphic, B-roll cutaway, screen capture, text behind head, or generated (paid);
- where each asset comes from: registry block id, B-roll file from `index.md`, the user's screen recording, `capture <url>`, or "user to supply";
- the SFX cue, if SFX was asked for.

Fact-check every number, price, date and product name against its live page, and mark it checked. State the format chosen and why. Show the table in short form and **wait for the user's OK.**

**3. Rough cut (only when asked).** Cut with `/video-use` on word boundaries: dead air, fumbles and retakes the user agreed to lose. Pad edges 30–200 ms and add 30 ms audio fades. Render `edit/cut.mp4` at source resolution and fps (CRF 16 or lower) with `edl.json`. Re-time the transcript to the cut.

**4. Cut audit (after any cut).** Don't trust the transcript: listen through the audio. Transcribe `cut.mp4` again and diff its words against the words the plan keeps. A missing, doubled or half word means an edge clipped speech. Fix the edge, re-render and diff again until clean. Also check each edge for pops: `ffmpeg -ss <edge-0.3> -t 0.6 ... -af astats`.

**5. Take geometry.** Run `node <SKILL_DIR>/scripts/watch.mjs "<raw or cut>" --fps 0.5 --grid 6 --cell 360 --cols 4 --rows 2 --out edit/watch/geometry`. For each stretch where the framing holds, write the boxes as fractions of the frame (`[x0, y0, x1, y1]`) into `edit/geometry.json`:

```json
{ "spans": [ { "from": 0, "to": 14.5, "face": [0.32, 0.10, 0.68, 0.38], "hands": [0.25, 0.55, 0.75, 0.80],
               "object": { "what": "laptop screen", "box": [0.02, 0.28, 0.98, 0.62] },
               "free": { "top": [0.06, 0.04, 0.94, 0.10], "lower": [0.06, 0.66, 0.94, 0.86] } } ] }
```

Every caption, label and graphic in stage 7 sits inside a `free` zone of its span, never over the face or the object being talked about. If a span shows the subject moving, sample that stretch again at 2 fps.

**6. Assets.** Load `/hyperframes`, `/hyperframes-registry`, `/media-use` and `/motion-doctrine`. Prefer, in this order:
1. a registry block (`npx hyperframes catalog`, then `add`), restyled to the format;
2. the user's own material: screen recordings, or B-roll picked from the library index (`references/broll-library.md`);
3. a website capture: `npx hyperframes capture <url> --json`;
4. a motion graphic built in the composition, with custom SVG icons;
5. text behind the head: cut out only that window, then run `npx hyperframes remove-background <window.mp4> -o cutout.webm` (free and local, about 2 fps on CPU). Stack video, then the word, then the cutout (see `/hyperframes` `references/captions.md`). This replaces the paid Gemini restyle used in the source pipeline;
6. generated images or video: only after the user approves the cost. Otherwise, write the prompt and ask the user to generate it.

**Before stage 7, read `references/build-notes.md`.** It covers the 4K overlay-and-composite path for phone footage, a worked example project, and the gotchas already paid for.

**7. Build.** Run `npx hyperframes init edit/hf --skip-skills`, then copy the source (or `cut.mp4`) into `assets/`. The root matches the source's width, height and fps. The footage is the base layer at full size, with `data-has-audio="true"`. Each overlay beat is a sub-composition, and every `data-start` comes from a transcript word time. Follow the format file for look and motion, and `/motion-doctrine` for how scenes connect.

**8. Captions and sound.** Use the `/captions-overlay` model with words copied from `transcript.json`, unedited. Captions go in the lower free zone from `geometry.json`. Add SFX only if asked, placed from the same beat times as the visuals. Then measure: voice integrated loudness about -14 LUFS, SFX peaks 9–10 dB under the voice (`ffmpeg -af ebur128` on stems or the draft).

**9. Check and draft.** Run `npx hyperframes check --json` and fix every error. Run `npx hyperframes snapshot --review` and read it. Render a draft with `npx hyperframes render --quality draft --output ../out/vN-draft.mp4`. Confirm with ffprobe that the duration, size, fps and audio stream match the source.

**10. Review gate (before the user sees anything).**
- Run `watch.mjs` on the draft at `--fps 2 --out edit/watch/review`.
- Hand a fresh reviewer agent on a different model (`model: "sonnet"`) only these: the house rules, `PLAN.md`, `geometry.json` and the review contact sheets.
- The reviewer lists defects with timestamps:
  - text over a face or the subject;
  - unspoken text;
  - a cropped or zoomed frame;
  - emoji or AI-looking art;
  - clutter;
  - a flash or jump at a seam;
  - an entrance cut off;
  - a dirty last frame.
- Check the audio yourself: caption words against `transcript.json`, and the loudness numbers.
- Fix, re-render and re-review until the reviewer finds nothing. Write `REVIEW.md` (findings, fixes, final verdict).
- Only then show the draft or the HyperFrames preview. Render `--quality delivery` to `edit/out/vN.mp4` after the user approves.

Log every request, decision and version in `project.md` as you go.
