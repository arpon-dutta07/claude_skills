---
name: website-promo
description: Make an Instagram promo reel for a website or web app the user built. The picture is the real site, run locally and stepped frame by frame with a scripted finger; on-screen Bangla lines, a hook on frame 0, silent by default, ending in "Comment KEYWORD to get the link". Storyboard first, capped review rounds, parallel final render. Use when the user says website promo, website promotion, site promo, promo reel for this site, make a reel for my website, or asks for a reel similar to the Kali Puja, ফোঁটা লিস্ট or দূরের ফোঁটা reels. Raw footage goes to pro-edit instead, and launch films for other people's products go to motion-reel.
---

# Website promo

Turn one of the user's sites into a 9:16 reel. The project runs on the motion-reel engine (`window.seek(t)`, `~/.claude/skills/motion-reel`). This skill replaces motion-reel's process and adds a kit for driving a real site. Where the two disagree, this file wins.

Work in `videos/<site>-promo-reel/` of the Remotion repo. Earlier reels to copy from: `kali-puja-promo-reel` (WebGL site), `phota-list-quiz-reel` (flow site), `phota-call-promo-reel` (two-phone call, the richest).

## House rules

1. **Real site only.** Every screen comes from the site running locally. Never redraw UI that exists.
2. **Stay off production.** Capture on a local run with the database and relay blanked. Never read or print `.env*` values. Never edit the site's source; capture-only changes go through Playwright routes.
3. **No real faces.** The site's stickers stand in as the cameras.
4. **Silent.** No music, no synthesized sound. Sound effects only when asked, using the recipe in `/pro-edit` `references/build-notes.md`.
5. **The link stays behind the comment.** No site URL anywhere in the frame. No watermark. No emoji. No app's look on a chat bubble.
6. **Hook readable on frame 0**, and the hook's line and picture mean the same thing.
7. **Every Bangla line passes the line test** in `references/copy.md`.
8. **Say the round count at the start.** The user's number wins. "Urgent" or "one round" means step 7's one-pass route.
9. **Status lines are short Bengali with a time estimate, every time.** Ask everything in one round. Commit only when asked.

## Steps

### 0. Intake

One question round, only for what is missing: the site and its local path, length (default 60 to 90 s), the keyword (`references/copy.md` lists the taken ones), review rounds, demo names, the post date. Defaults: 9:16 only, 30 fps, silent.

### 1. Learn the site

Read the source: routes, features, tokens, fonts. Use the flow once. Read every visible word now and list what looks wrong, spelling and bugs alike, and show the user before capture. Fixing text after capture means frame surgery and a near-full re-render.

### 2. Scaffold

From the Remotion repo root:

```bash
sh ~/.claude/skills/website-promo/scripts/init.sh videos/<site>-promo-reel
```

It refuses a folder that has files in it. Work from the project root after this. Fill `brief.md`, set the colours in `film/index.html` `:root` and `config()` in `film/film.js`, and swap the font if the site's headline face is not Baloo Da 2. Fill `docs/style_guide.md` with measured values.

### 3. Hook and shotlist

Read `references/copy.md`. Offer 2 or 3 hooks. Write `docs/shotlist.md` in beats: shot, time, exact on-screen text, motion, 9:16 note. A new thing every 2 to 4 s, every section of the site, the ask at the end.

### 4. Storyboard, then STOP

Run the flow once and save stills with `K.still(phone, name)`. Put the shots in `scripts/storyboard_acts.py`, set the page colours in `scripts/storyboard.py`, and run:

```bash
python3 scripts/storyboard.py
```

Publish `storyboard/index.html` as an Artifact with `storyboard/shots/` in `files`, and send the link. Wait for an explicit OK. Mark the shotlist APPROVED. Build nothing before that.

### 5. Capture

Read `references/capture.md`. Start `scripts/site-dev.mjs` (set its folder and env names first), write `scripts/capture-clips.mjs` on the kit, then:

```bash
node scripts/capture-clips.mjs
```
```bash
node scripts/clips-manifest.mjs
```

### 6. Build

Read `references/film.md`. Replace the starter in `film/film.js`, keeping the two scenes and `mount()`. Check with `node scripts/render.mjs --sheet --all` and look at the sheets.

### 7. Review

- **One pass (urgent or "one round"):** no draft, no critic. Read every beat on the sheet yourself, fix everything at once, go to step 8.
- **Rounds:** `node scripts/render.mjs --draft --all`, `python3 scripts/review.py <N> --draft`, then a fresh critic subagent with `~/.claude/skills/motion-reel/reference/CRITIQUE.md`. Fix the 3 worst. Log in `docs/review_log.md`. Stop at the number agreed, 3 at most unless the user asks for more.

Then, either way, read every Bangla line aloud against `references/copy.md` and look at each label at full size.

### 8. Final

Ask for keep-awake (`until: "session_idle"`) and tell the user not to close the lid. Run this with `run_in_background`, about 20 minutes for 75 s on 12 cores:

```bash
sh scripts/final.sh
```

It renders 10 slices at once, checks each clip's frame count and joins them losslessly. `NOT JOINED, re-run: ...` names the slices to run again, usually after a sleep or a closed session.

### 9. Deliver

- Confirm from ffprobe: h264, 1080x1920, 30 fps, yuv420p, the expected frames and length, no audio stream.
- Pull 8 to 10 frames from the final file itself and look at them. Say what was checked and what was not.
- Send `renders/9x16.mp4` with SendUserFile. Offer `/ig-caption`.
- Note the reel in the site's project memory: folder, keyword, open decisions.

## Changes after delivery

Edit `film/film.js`, find the slices those beats fall in (beat ÷ 2 = seconds), check with `--at` stills, and re-render only those:

```bash
sh scripts/final.sh 22.5,30 30,37.5
```

A word inside the site's footage: re-capture that clip with the text swapped in the page. If the capture is too long to redo, patch the frames with `scripts/footage_text_fix.py` (an example: set its boxes for the new label, keeps originals for `--restore`). Search the whole film first, because the same word may sit in more than one clip.
