---
name: aesthetic-promo
description: Make an "aesthetic desk" promo reel of any website - a 9:16 video where the real site plays on a big curved monitor in a moody desk setup (stand, one gaming keyboard, mouse, plants, coloured backlight), the room's light changes colour with what is on the screen, a logo hook line on top ("Claude + Antigravity + ChatGPT = ...") and a "Comment KEYWORD" line under the screen. The user first picks the background from 5 or 6 photo mockups with their site already on the screen, then OKs a storyboard, then gets the MP4. The site scrolls through from its first screen to its last, captured frame by frame so WebGL, GSAP and videos never stutter. Use when the user says aesthetic promo, aesthetic promotion, aesthetic reel, desk setup reel, "site on a curved monitor", "my website on an aesthetic background", or shares a reference like the Gireesh / Higgsfield monitor-on-a-desk reels. The desktop + phone layout is responsive-reel; the Bangla hook-and-labels promo is website-promo; raw footage is pro-edit.
---

# Aesthetic promo

The look: one fixed camera on a dark, cinematic desk. A curved ultrawide fills the frame edge to edge (it may bleed off both sides), the real site plays on it, and the wall and desk glow takes the colour of the screen: green when the site is green, red when it is red, warm white on a white page. A small hook line with tool logos sits above the monitor from frame 0; a bold "Comment KEYWORD to get the link!" sits under the screen for the second half. First built for the Doom Clock (Avengers: Doomsday) fan site; `references/doomsday-example.md` has its numbers.

Three stops, in this order, each waiting for the user: **background picks**, **storyboard**, then the **video**.

## House rules

1. **The real site, the whole site.** Every screen frame is the site running locally, captured on a paused clock (`capture.mjs`), from its first screen (entrance included) to its last. Never screen-record, never redraw, never cut between sections.
2. **Stay off production for writes.** The user's own site runs locally with its database env blanked (names from the code; never read or print `.env*` values). Never edit the site's source.
3. **Backgrounds the user likes, not stock clutter.** The setup must have: a big monitor (curved ultrawide best) that fills the 9:16 frame, a **visible stand** (a floating monitor looks fake), **one** keyboard (a gaming one), **one** mouse, a few tasteful things (plants, mug, lamp, earbuds), a dark room with a coloured backlight. No laptops, no second keyboards, no bright white rooms, no people. Free licences only (Unsplash) unless the user pays for AI.
4. **Paid AI only on a yes.** An AI edit or generation costs credits: state the price and the balance, and wait for an explicit yes.
5. **No URL, handle or watermark in the frame.** The link lives behind the comment keyword. No emoji. Logos only for tools the user really used, at icon size beside their names.
6. **Silent** unless the user asks for sound. **Status lines short**, with a time estimate. Commit only when asked.

## Steps

### 0. Intake (one round, only what is missing)

The site (local folder or URL), the keyword, the hook line (default `[logos] Claude + Antigravity + ChatGPT` / `= a cinematic <site> website`; ask which tools they used), a reference reel if they have one (watch it: `yt-dlp` then a 2 fps contact sheet), and length (default: the whole site at a steady pace, usually 50 to 75 s; offer a faster cut if the reference is short).

### 1. Scaffold and learn the site

```bash
sh ~/.claude/skills/aesthetic-promo/scripts/init.sh videos/<site>-aesthetic-promo
```

Work from that folder. Fill `reel.json` exactly as in `/responsive-reel` step 1 (`mode` scroll or seek, `length`, `entrance`, `speed`, `slow`, `hideSelectors`); `node scripts/plan.mjs` prints the reel length. Start a local site with `run_in_background`. Python needs numpy, scipy and Pillow (`PYTHON=` the one that has them; on the author's PC that is the video-use venv).

### 2. Background picks, then STOP

Read `references/backgrounds.md`. Find 20 to 40 candidates, look at them as numbered contact sheets, keep the 5 or 6 that pass rule 3, download them full size into `picks/src/`. For each, read the screen's inner corners and edge middles off `python scripts/grid.py picks/src/*.jpg` and write `picks/setups.json`. Then:

```bash
python scripts/picks.py plan
```
Run the `shots.mjs` lines it prints with the site's best "cover" position (the title screen), e.g. `node scripts/shots.mjs 1528 720 1.5 picks/site-1528x720 50`, then:
```bash
python scripts/picks.py render 50
```
Look at every `picks/mock-*.jpg` at full size (edges clean, title readable, nothing important cut off). Build the page with `python scripts/page.py picks ...` and publish `picks/` as an Artifact (images in `files`). Recommend one, say why in two lines, and wait for the pick.

If the user likes a photo but not its props (no stand, extra keyboards, a laptop), offer the AI edit in `references/ai-edit.md` (price first, rule 4). Ask the edit to leave the screen **plain white**: then set `"whiteScreen": true` and the screen edge is found exactly.

### 3. Storyboard, then STOP

```bash
python scripts/picks.py choose <name>
```
This writes `bg/chosen.jpg` (1080x1920), the screen into `look.json` and the matching `screen` viewport into `reel.json`. Fill the rest of `look.json`: `head` (logos are `assets/logos/<name>.png`; the kit ships claude, antigravity and chatgpt; add others with `node scripts/logos.mjs <svgDir> assets/logos` from official SVGs), `cta`, `ctaIn` (fraction of the reel, 0.43 like the reference), `glowHue` (the hue range of the photo's backlight in degrees: orange 4 to 48, blue 190 to 250, purple 260 to 320, pink 300 to 350).

Stills at 8 to 10 film positions across the site, at the screen viewport:
```bash
node scripts/shots.mjs <w> <h> 1.5 stills/site entrance 3 10 18 26 31 36 44 50 56
```
Map each position to its reel time (`node -e "import('./scripts/plan.mjs').then(m=>{const f=m.build();console.log((f.findIndex(u=>u>=POS)/30).toFixed(1))})"`), then:
```bash
python scripts/render.py storyboard stills/site-entrance.png@0.5 stills/site-10.png@14.3 ... --total <reel seconds>
```
Look at every frame at full size: the hook fits, the CTA sits on the desk under the screen and reads, the glow colour suits each section. Build the page with `python scripts/page.py storyboard ...` (one line on what happens at each time), publish it, and wait for an explicit OK. Changes to the text or the glow are cheap here; redo and republish.

### 4. Capture and render

```bash
node scripts/capture.mjs screen
```
Run with `run_in_background`; about 0.45 s a frame (15 min for 68 s). It must report the full frame count (`node scripts/plan.mjs`). Then, also in the background (about 6 min for 2000 frames on 10 cores):
```bash
python scripts/render.py all
```

### 5. Deliver

- ffprobe `renders/9x16.mp4`: h264, 1080x1920, 30 fps, yuv420p, `color_range=tv`, the planned frame count, no audio. Decode it once (`ffmpeg -v error -i renders/9x16.mp4 -f null -`).
- Pull 10 frames from the MP4 itself across the reel and look at them. Say what was checked and what was not (for example, not watched at full speed).
- Send it with SendUserFile. Stop the local site. Offer `/ig-caption`.

## Changing things after delivery

Text, logos, CTA timing or glow: edit `look.json` and rerun `python scripts/render.py all` (no recapture). A different background: `picks.py choose` another one, delete `assets/map.npz`, re-render. Different pacing or length: edit `reel.json`, recapture, re-render.
