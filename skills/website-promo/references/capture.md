# Capturing the site

Read before writing `scripts/capture-clips.mjs`. `capture-kit.mjs` already handles every item marked (kit).

## Pick the clock

| Site | Clock | Earlier reel |
|---|---|---|
| Plain React or DOM, timers, CSS motion | Playwright fake clock plus `__adv` (kit) | ফোঁটা লিস্ট |
| Two people on a live call | Same, two `K.phone()`, `videoWait: 45`. WebRTC itself stays real time | দূরের ফোঁটা |
| WebGL, three.js, gsap with one site clock | Stub rAF with `addInitScript`, step the site's own `advance` under `?debug`. Write a small loop on `rec`'s pattern. Mouse, no touch emulation, CSS transitions off | Kali Puja, `videos/kali-puja-promo-reel/scripts/capture-clips.mjs` |

Before writing a flow, open that reel's capture script and copy what fits. Launch with `channel: 'chromium'` and `--use-angle=d3d11` for real GPU drawing (kit).

## Keep it off production

- Run the site from source on a local port, with the database and relay env vars blanked (`scripts/site-dev.mjs`). Empty values stop `.env.local` filling them in. Take the variable names from the code, never read their values.
- With no MongoDB URI or Supabase keys, the user's sites fall back to an in-memory or `.data/` store. Back the store file up before a capture and put it back after.
- Change the site's behaviour for the capture only, through `ctx.route` on `/_next/static/*.js` (replace a function body, lift a DPR cap) or `addStyleTag`. Never edit the site's source.
- A local link will show `localhost`. Keep URLs out of the frame: hide the element, scroll past it, or patch its text in the page.

## Faces and cameras

No real faces. Stub `navigator.mediaDevices.getUserMedia` with a canvas stream of the site's stickers (`captureStream(30)` plus a silent audio track), and move the sticker through a `window.__cam` object per frame from `K.onTick`. A face tracker reads a chibi forehead too high, so hook the site's pose function and hand it a pose measured off the sticker. Working code: `videos/phota-call-promo-reel/scripts/capture-clips.mjs`, `installCam` and `__pose`.

## Stubs that save a retry

- `navigator.vibrate = () => true`.
- `Object.defineProperty(navigator, 'canShare', { value: undefined })`, so Share falls back to the site's own sheet.
- A date chip: pass `now` to `kit()` with the post day, so the countdown reads right when the reel goes out.
- A blob image such as the Story card: `fetch(img.src)` in the page, turn it into a data URL, write it to `assets/card.jpg`.

## Traps already paid for

- CDP clip `scale` is in CSS px, not device px. 405x720 at scale 3 is 1215x2160 (kit).
- A CDP clip is in document coordinates. Add `window.scrollY` or a scrolled page comes out blank (kit).
- Two screenshots at once on one page garble the picture. One at a time per page, phones in parallel (kit).
- `( ... ) &` inside a background Bash call leaves an orphan that overwrites clips and fails with ENOTEMPTY. Use `run_in_background`.
- `--only` re-records one clip but still plays the whole flow, so the state before it stays right.
- Expect about 1 GB for a 75 s reel, 25 clips.

## Then

`node scripts/clips-manifest.mjs` writes `film/clips.js`. Stop the dev server.
