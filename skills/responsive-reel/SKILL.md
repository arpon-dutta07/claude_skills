---
name: responsive-reel
description: Make a "desktop + mobile" showcase reel of any website - a 9:16 video with the site in a browser window on top and the same site in a phone below, both scrolling through the WHOLE site from the first screen to the last, perfectly smooth (captured frame by frame on a paused clock, so WebGL, GSAP, three.js, CSS animations and background videos never stutter), framed by tech chips, side labels, a "Comment KEYWORD" sticker and an end card. Works for a plain scrolling page or a scroll-driven film site with its own timeline. Use when the user says responsive reel, responsive edit, desktop + mobile reel, "make a reel like this" for a site with a desktop-and-phone reference, "show my site on laptop and phone", or wants the Doomsday promo look for another site. Raw footage goes to pro-edit; the Bangla hook-and-labels site promo is website-promo.
---

# Responsive reel

One fixed layout for the whole reel, the way the @genz.webdeveloper "DESKTOP + MOBILE BUILD" reels look: chips on top, a pill, a browser window, a phone, a label on each side, a comment sticker. The only thing that moves is the site itself, on both screens at once, scrolled smoothly from start to end. First made for the Doom Clock (Avengers: Doomsday) fan site; `references/doomsday-example.md` has that reel's config and what was learned.

## House rules

1. **The real site, the whole site.** Every frame is the site running, never redrawn. Start at the first screen (the entrance, if it has one) and end on the last.
2. **Smooth is the product.** Capture frame-exact on the paused clock (`capture.mjs`). Never screen-record in real time, never seek in jumps, never cut between sections.
3. **Stay off production for writes.** For the user's own sites run them locally with the database blanked (empty env values; take the names from the code, never read `.env*` values). A public site can be captured from its live URL only if it is read-only (no forms submitted, no accounts).
4. **No URL, handle or watermark in the frame.** The link is behind the comment keyword. Hide on-page URLs with `hideSelectors`.
5. **Silent.** No music or sound effects unless asked; the user adds a trending sound in Instagram.
6. **No on-screen copy beyond the layout** (chips, pill, labels, sticker, end card) unless asked. Text is in the language the user asks for; default English. No emoji.
7. **Storyboard first, then STOP for an explicit OK.** Status lines short, with a time estimate. Commit only when asked.

## Steps

### 0. Intake (one round, only what is missing)

The site (local folder or URL), the keyword (one per reel; the DM automation answers on it), the chips (the real stack, from `package.json`), the two side labels, colours if the site has a brand, length if they care (default: whatever the site needs at a steady pace, usually 50 to 75 s).

### 1. Learn how the site scrolls

Read the source or the page before choosing a mode:

| The site | `mode` | Notes |
|---|---|---|
| A normal page, native scroll | `scroll` | `length` = page height in screens (`node scripts/capture.mjs measure`) |
| Lenis / Locomotive / smooth-scroll library | `scroll` + `scrollFn` | e.g. `"window.lenis?.scrollTo(y,{immediate:true,force:true})"` if the instance is exposed; else plain `scrollTo` usually works because the library syncs to native scroll |
| A scroll-driven film with its own timeline (GSAP master timeline, a `t` the page renders from) | `seek` | Find or expose a seek hook (`window.__seek(x)` in dev builds). `length` = timeline end. Never edit the site's source for the capture; use a dev-only hook that exists, or a Playwright route |
| An entrance screen (click to enter, loader) | `entrance` | `{ "click": "<selector>", "seconds": 2.4, "glide": 2.2, "glideTo": 1.0, "readyWhen": "<js expression>" }`. The real click plays the site's own transition; capture lets it glide by itself for `glide` s, then drives from `glideTo` |

Also note: pinned sections and gates (seek past them, the hook usually opens them), lazy images (the warm-up pass loads them), autoplay videos (stepped by hand), cookie banners and dev overlays (`hideSelectors`).

### 2. Scaffold and configure

```bash
sh ~/.claude/skills/responsive-reel/scripts/init.sh videos/<site>-responsive-reel
```

Work from that folder. Fill `reel.json`: `url`, `mode`, `length`, `entrance`, `speed` (units per second; 1.0 to 1.15 reads well), `slow` (`[[from, to, factor]]` to ease off over the big reveals, factor 0.7 to 0.85), `hideSelectors`, and the `layout` block (chips, pill, labels, keyword, colours, Google Fonts names for `headFont` / `bodyFont`). `node scripts/plan.mjs` prints the resulting length; tune `speed` to land where you want.

For a local site, start it with `run_in_background` (its dev server, database env blanked) before capture.

### 3. Storyboard, then STOP

```bash
node scripts/layers.mjs
```
```bash
node scripts/stills.mjs entrance 2 6 11 20 31 44 56
```
```bash
sh scripts/compose.sh stills
```

Pick 6 to 9 positions that show every section. Look at `storyboard/shots/*.jpg` yourself first (text fits, nothing covers the screens, the screens show the right sections), then make a small page with the shots and their time ranges and publish it as an Artifact. Wait for an explicit OK.

### 4. Test the capture (5 s, always)

```bash
node scripts/capture.mjs desk --to 150
```

Tile the frames (`ffmpeg ... select='not(mod(n\,10))',tile=5x3`) and check: the entrance plays its transition (no hard cut), the scroll moves a little every frame, nothing pops in late. Check timing if in doubt: `performance.now()` must step exactly 1000/fps per frame. Delete `assets/clips/desk` after.

### 5. Capture both devices

Run each with `run_in_background`, at the same time (about 0.45 s per frame each, so roughly 15 to 20 min for a 65 s reel):

```bash
node scripts/capture.mjs desk
```
```bash
node scripts/capture.mjs phone
```

Re-record a stretch with `--from N --to M` (it still plays the frames before N, so the state is right).

### 6. Compose and check

```bash
sh scripts/compose.sh
```

Then: ffprobe shows h264, 1080x1920, the fps, `yuv420p`, `color_range=tv`, the frame count and no audio; the file decodes clean (`ffmpeg -v error -i renders/9x16.mp4 -f null -`); pull 8 to 12 frames from the final file, one at full size, and look at them. Say what was checked and that nobody watched it at full speed. Send `renders/9x16.mp4` with SendUserFile. Stop the dev server you started.

## Traps already paid for

- **`page.clock.install()` alone lets time keep flowing** while screenshots are taken, so a 1.5 s transition finished in 2 frames. `capture.mjs` calls `pauseAt` right after; keep it.
- **Seeking at frame 0 of the film skips an entrance.** Click the entrance for real and let the site's own glide run (`entrance.glide`), then drive.
- **Looping background videos play in real time** unless paused and stepped; `__adv` does it, and the capture waits for `seeked` before each screenshot.
- **Full-range output.** ffmpeg overlaying PNG/JPEG gives `yuvj420p`; the compose script converts to TV range BT.709 for Instagram.
- **The warm-up pass matters**: without it models and lazy images load mid-film and pop in.
- **A Next.js site whose layout builds `new URL(env)`** crashes with that env blanked; blank only the database variables.
- In an id-based layout script, never use `top` as an element id: `window.top` wins.
- Headless WebGL needs `channel: 'chromium'` and `--use-angle=d3d11` (Windows); on macOS/Linux drop the angle flag if the canvas is blank.
