# Build notes (learned on real edits)

Worked example, start to finish (on the author's PC only, not shipped with the skill): `C:\Users\arpan\remotion-motion-graphics\videos\reel-20261026\pro-edit\`. If it is missing, follow the structure described here. It has PLAN.md, `gen.mjs` (transcript → HyperFrames scenes + SFX cues), `mix.mjs`, `export.mjs` and REVIEW.md. Copy its structure for the next explainer-style edit.

## 4K phone footage: render an overlay, composite with ffmpeg

Chrome decoding 4K60 footage inside the composition is slow and heavy. For the owner's phone footage (2160x3840, about 60 fps):

1. **Composition:** 1080x1920, 30 fps. The root carries a `baseOpacity` number variable on the footage `<video>` (a 1080p proxy, for preview and the draft only) and a transparent `html, body` background.
2. **Draft for review:** `npx hyperframes render --quality draft --fps 30 --workers 2 --output out/vN-draft-hf.mp4`. Then mux the real mix onto it.
3. **Final overlay**, run from bash because PowerShell eats the quotes, and `--variables-file` is broken in 0.8.208 ("io.readFile is not a function"):
   `npx hyperframes render --format png-sequence --resolution portrait-4k --fps 30 --workers 2 --variables '{"baseOpacity":0}' --output out/overlay-vN`
   This gives 2160x3840 RGBA PNGs named `frame_000001.png`, about 6.5 min for 86 s.
4. **Composite:** `export.mjs` lays the overlay over the untouched source at its own fps (each overlay frame held for two source frames), encodes with NVENC in parallel chunks and concats losslessly. It writes a 4K master and a 1080x1920 phone copy. Check an overlay frame over a flat colour first, to confirm alpha and that no footage leaked in.

## Things that bit

- **Line-draw dots.** `stroke-dasharray:1` with `pathLength=1`, round caps and offset 1 leaves a dot at the end of every undrawn path. Use `stroke-dasharray:1 2`.
- **Glass over chips.** A semi-transparent panel later in the DOM dims whatever it covers. Give chips and tags inside it `z-index`.
- **Initial hidden state:** `gsap.set(...)` outside the timeline, never `tl.set(..., 0)`, which doesn't render at t = 0.
- **Overlay-safe styling only.** No `backdrop-filter` or `mix-blend-mode`. The footage isn't in the overlay render, so they'd look different in the final. Plain alpha, shadows and drop-shadow filters composite correctly.
- **Real site screenshots.** `hyperframes capture` can crash on low memory, and WebGL sites screenshot as their loader. Fallback: flatten the site's window from the owner's own footage with `ffmpeg perspective=…:sense=source` using the measured window corners. It's real, and it's what viewers saw.
- **Standalone headless Chrome on this PC** needs `--no-sandbox --in-process-gpu --use-angle=swiftshader`, or the GPU process dies.
- **PowerShell** splits `--at=1,2,3`. Quote the whole flag: `'--at=1,2,3'`.
- **Node 22:** nvm here only has 20.x. Prefix commands with `C:\Program Files\nodejs` (the winget Node 22) on PATH.
- **Low RAM** (about 1 GB free): `--workers 2`. After stopping a render, kill leftover `chrome-headless-shell` processes.

## Sound design (the owner called synthesized SFX "not professional, not soothing")

- **Source:** use the Pixabay library bundled with media-use (`~/.claude/skills/media-use/audio/assets/sfx`, free for commercial use, no credit needed), never code-synthesized beeps. The worked example's `prep-sfx.mjs` turns it into a soft kit:
  - lowpass at 4.5–9.5 kHz, highpass at about 90 Hz;
  - pitch variants (pops climb in pitch for ১২৩, steps and stacks);
  - fades;
  - **equal perceived loudness** (max momentary -14 LUFS, peaks capped at -1 dBFS). Peak normalization is not enough: bass hits and risers come out far too loud.
- **The manifest lies about the riser:** it crests at about 3.0 s and is silent after 4.5 s, not "at the end". Measure the envelope; `kit.json` stores each sound's hit time, and cues land the hit on the visual.
- **Fewer cues:** about 80 for 86 s, not 125, with no per-letter or per-card ticks. One sound per meaningful event. Features: a bell on ধন্যবাদ, one long sweep when the board opens, a riser cresting on the CTA word.
- **Mix (`mix.mjs`):** shared warm room reverb (a synthetic 1.6 s IR via `afir`, -9 dB send), a high-shelf cut, and slow 2:1 glue compression. The bus integrated level sits **13 LU under the voice**. Check per-sound loudest momentary against the voice's speaking momentary (median about -17): features about 6 LU under, transitions about 9, UI touches about 11. A `LEVEL` table in `gen.mjs` holds the calibration.
- If only the audio changes, remux the new mix into the existing video (`-c:v copy`). No re-render needed.

## Review gate

- Tell the reviewer the sheet cells are 216 px thumbnails of a 1080 canvas. Otherwise its pixel sizes come out about 5x too small, though its layout findings still hold.
- Resume the same reviewer with SendMessage for round 2, listing what changed.
- Also look yourself, at full resolution, at one overlay frame over a flat colour. Specks and edge artifacts don't show in thumbnails.
- Common first-round findings: overlapping screenshot piles (crop each to its one meaningful line), diagrams too small for the board, crowded hand-overs (finish the exit before the next entrance), and a panel left empty for more than about 0.5 s (tie it to the first element).
