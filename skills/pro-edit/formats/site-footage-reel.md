# Format: site footage reel (the দূরের ফোঁটা edit)

**The default format for the owner's raw footage.** Learned from two finished reels he liked:
- `videos/reel-20261021-bijoya`: বিজয়ার চিঠি, the first one;
- `videos/reel-20261105-phota-call`: দূরের ফোঁটা, the reference. It's the same look, plus cartoons composited into the call tiles.

Both folders are in the Remotion project on the author's PC. Read `edit/project.md`, `edit/PLAN.md` and `edit/REVIEW.md` there before the first build. Copies of every script and overlay part are in `templates/site-footage-reel/`.

**What the footage is:** a phone on a tripod filming a laptop that shows a website or app the owner built. The VO is in the take, in Bangla or Banglish. It's portrait 2160x3840 (stored 3840x2160 with -90 rotation), about 60 fps. The frame has three zones:
- the **wall** above the laptop;
- the **screen**;
- the dark **keyboard** below.

The same format works for other footage. Keep the hook, the captions, the wall graphics, the pen marks and the CTA. Drop the parts that need a screen.

**What the viewer sees:**
1. A bold two-line **hook** on top, readable on frame 0.
2. **Captions** at the bottom: bold, one line, changing as he speaks, the current word popping.
3. **Hand-drawn pen marks** on the screen at the moment he names a thing.
4. **Wall graphics** that act out what he says: stickers, paper tags with red rubber stamps, a postal route of stamps for the site's steps.
5. The real site doing the thing on the word he says it. If the cameras were off or a tile is empty, his cartoon images go into the site's own frames.
6. A yellow **Comment করো KEYWORD** pill when he asks for comments. The last frame is clean.

No music and no SFX unless he asks. Full frame at source resolution, never cropped or zoomed (house rule 1).

## How this format changes the house rules

- **Rule 2 (uncut):** this format cuts **silences and fillers (উম, আ) only. Every spoken word stays**, including repeats he didn't ask to lose. The Bijoya reel restored a cut phrase for this reason.
- **Rule 3 (no invented text):** the **hook on top** and the **wall graphics** belong to this format, and he wants them. The hook comes from his own first sentence. Offer 2 or 3 options in the plan, and mark your pick. Stamps, tags and notes quote his words, or name the thing on screen.
- **Build tool:** this format is built in **Remotion** (the `remotion-motion-graphics` project), not HyperFrames. A Remotion overlay goes out as a PNG sequence, ffmpeg composites it over the 4K footage, and Python handles the cut lists, captions and plate. Stages 7 to 9 of `SKILL.md` follow the steps below instead.

## Pipeline

Set up the folder as `videos/reel-<yyyymmdd>-<slug>/` with the raw file and `edit/`. Put the overlay in `src/compositions/<Name>Reel/`. Copy the scripts from `templates/site-footage-reel/scripts/` into `edit/`, and set the names at the top of each.

### 1. Watch and measure
- Run `watch.mjs` at 1 fps. From `info.json`, note the size, rotation, fps and **audio start offset**. Add the offset to every transcript time; it was 0.008 s here and 0.666 s on another clip.
- Split the take into the site's sections, by source seconds, in `project.md` (hero, form, link, WhatsApp, preview parts, CTA, end).
- Measure the layout on gridded frames, in the 1080x1920 design space:
  - **wall** at y < 540: hook, route, tags, CTA;
  - **screen** at about 560 to 1460: pen marks only;
  - **captions** on the keyboard, at y of about 1486 (`CAPTION_TOP`).
- Measure the targets the pen will point at, such as buttons, name fields and the forehead in a drawing, on these frames too. Check them in stills later.
- Is it a tripod shot? Measure the drift: 1 to 3 px at 1080 is fine. A tripod shot lets the picture move under the voice (step 4).

### 2. Transcript and the words
- Run Scribe, word-level, through `/video-use`. Save the raw output as `edit/transcripts/<raw>.json`.
- In `build_captions.py`, Scribe splits case endings off English words. Glue them back: `call` + `এর` gives `call-এর`, and the same for `link-টা`, `WhatsApp-এ` and `DM-এ`.
- Apply spelling fixes: কি to কী when it's a question, কিরকম to কীরকম, ইচ্ছামত to ইচ্ছেমতো.
- The comment keyword goes in English capitals (`VIDEO`, `BIJOYA`), because the DM automation only answers that spelling.
- **Any word you aren't sure of becomes a question in the plan, with its time** (example: "0:43 তুবরো = দুব্বো?"). Never guess silently. If his memory and the audio disagree, the captions follow the audio, and you tell him.
- To break a tie on a suffix, run Scribe again on clips of 2 to 4 s. Clips of 1 s come back as nonsense.

### 3. Plan and storyboard, then stop
`edit/PLAN.md` holds:
- the format line;
- the length after silence trims;
- the audio keep list;
- one table row per sentence: `| Reel | Source | Words | On screen | Flags |`.

Write "On screen" in plain Bangla: what lands, and on which word. Use Flags for questions, and "ছবি সরানো" where the picture moves under the voice.

Then build the **storyboard**:
1. Make a stills-only Remotion composition (`<Name>Board`) from frames at each beat (`edit/board/make_storyboard.py`).
2. Render a sheet.
3. Publish the sheet and the table as a private Artifact page.

Ask, in one go:
- the unclear words;
- the hook (2 or 3 options);
- picture moves;
- privacy blurs: GitHub tab, address bar, his name or email.

**Wait for his OK.** If he OKs ("ঠিক আছে, বানাও") without answering each question, take your recommended defaults and log them in `project.md`.

### 4. Cut lists (one source of truth)
`src/compositions/<Name>Reel/edl.json` holds two lists:
- **`keep`**: source ranges of the **voice**, in order. Only silences and fillers go. Snap every boundary to 1/60 s. `edl.py` reads it, and so does the overlay's `timeline.ts`.
- **`picture`**: on a tripod shot, the picture can be cut separately from the voice (`picture.json`, `picture.py`). The voice never moves. The footage under it is chosen so the site acts *on the word*: the chandan dot lands on "ফোঁটা", the card flips on "ready", the sweet stops at his mouth on "খাইয়ে". A short segment can be slowed, or played backwards, to hold to the end of a line.

Every overlay cue in `timeline.ts` is in **source seconds of the voice**, and `out()` maps it onto the reel. Never hand-type reel times.

### 5. Audio
`cut_audio.py` does the following:
- joins the keep ranges with 20 ms equal-power crossfades (the total length stays exact);
- highpass at 70 Hz;
- compression at 2.5:1 from -27 dB;
- gain (about 11 to 13 dB, adjusted until it measures right);
- limiter at 0.8;
- a 0.35 s fade at the end.

The target is **-14 LUFS integrated, true peak at or below -1.5 dBTP**. Then run the **cut audit**: transcribe `audio_cut.wav` again and diff its words against the caption words. Every difference has to be an intended fix.

### 6. Plate (only when the screen needs changing)
`build_plate.py` and `board/plates.py` handle two jobs.

**Cartoons in the site's frames.** Use this when the call cameras were off or a photo slot is empty:
1. Use the owner's own images or the site's own art (`public/board/<slug>/*.webp`). Never code-drawn people.
2. Fit one homography for the screen plane, and build a clean plate from a median of idle frames.
3. Build a per-frame difference matte at the 1080 grid. Hard sprites (diff 62 to 120) replace the cartoon. Soft glow is added with a screen blend, so the site's real shimmer, diya light, chandan and sweets land *on* the cartoon.
4. Composite at 4K, in parts of 150 frames (`build/p_NNNNN.mp4`), then concatenate them into `build/plate.mp4`.

A cartoon may breathe a little and turn about the anchor point (`pose.py`). Any animation you invent because there was no camera is named as such in `project.md`.

**Privacy.** Blur the GitHub tab, the address bar and any name or email on **every frame**, before the overlay. In the Bijoya reel that was box (552, 1398, 200x68). Check the blur at about 8 points, including the chunk joins.

### 7. Overlay (Remotion, 1080x1920 at 30 fps, rendered at `--scale=2`)
Start from `templates/site-footage-reel/overlay/`, and keep the look.

**Colours and type:**
- Pen yellow `#FFC72C`, ink `#120A18`, paper `#FBF4E4`, stamp red `#C8202F`, cream `#FFF6DF`.
- Display font: Baloo Da 2 at 700 or 800. Handwriting: Galada.
- Pen strokes "boil" (redraw with small noise) every 4 frames.

These are the parts, in the order they stack:

| Part | Rule |
| --- | --- |
| `HookTitle` | Two lines at 88 and 100 px, 800 weight. Cream with a 14 px ink outline; the accent word gets an orange brush underline. The words already land on frame 0 (`firstWordFrame={-6}`). It ends with his first sentence (`HOOK_END_SRC`). A pen arrow runs from the key hook word to the thing on screen. |
| Wall illustrations | Act out the problem sentence. Examples: an ordinary video-call card where the chandan stays on the glass; the two people as stickers at the two ends of the wall, joined by a dotted pen line, with Galada notes ("বাড়ি থেকে দূরে", "অন্য শহরে"). Stickers pop in with a spring (damping 13, stiffness 190) and a drop shadow. |
| `PaperTag` + `InkStamp` | A parcel tag with a string hole. The red rubber stamp slams on a key phrase as he says it ("পড়েছে?", "সম্ভব হয়ে ওঠে না", "So no tension", BORING). Keep it clear of faces: hang it off a card's edge. |
| `Route` | 5 or 6 perforated stamps along a dotted line, one per step the site does (link, chandan, grass, diya, sweet, card), with custom line icons. It drops in when he names the site. The current stamp lifts, tilts straight and gets a yellow label. Done stamps get an ink tick, and upcoming ones are greyed. It leaves with the CTA. |
| `Marks` | On the screen: a pen ring around the button or field he names, an arrow, and a Galada note in pen yellow with an 11 px ink outline. They draw in about 0.4 s and fade over 6 frames. Use one per action word. |
| Extras when the VO calls for them | Chips (dark pill, yellow border) for named lists such as "Instagram, Facebook, WhatsApp", one per word. Yellow tracking corners that follow a moving head. A card flip. |
| `Cta` | Shown when he says the comment line. A yellow pill reads "Comment করো **KEYWORD**", with the keyword in an ink tag, pulsing gently. Under it, a dark pill reads "Follow না করলে link DM-এ যাবে না". |
| End | The route leaves first. Then a closing sticker or loop (the two together, the chat answered), after the stamps have gone. The **last frame is clean**. |
| `Captions` | At `CAPTION_TOP`, Baloo Da 2 at 800 weight, 82 px, cream with an ink outline. The current word pops (from 0.86 scale). The comment keyword is drawn as a yellow tag. The words are `transcript.json` after the agreed fixes and nothing else. |

**Caption pages** (`build_captions.py`):
- one line each, 3 words at most, about 23 characters at most (4 short words are allowed);
- break at punctuation, at cut joins and at gaps over 0.35 s;
- choose page ends by hand where the automatic split would cut a phrase in half;
- each page starts 0.05 s early and holds 0.35 s, with a 0.4 s minimum.

**Studio and stills:**
1. Run `make_proxy.py` to put a 1080p proxy of the plate (or of the raw, with `--raw`) under the overlay, using `withFootage: true`.
2. Run `stills.mjs <reel seconds...>` at every entrance, mid-move and on the last frame.
3. Look at them: text inside its zone, nothing over a face, entrances finished.

### 8. Render and export
1. Render the overlay:
   ```
   npx remotion render <Name>Reel videos/<folder>/edit/overlay --sequence --image-format=png --scale=2 --props='{"withFootage":false}'
   ```
   It writes 30 fps PNGs at 2160x3840.
2. Run `export.py`. It overlays the PNGs on `build/plate.mp4` (or on the raw, when there's no plate) at 60 fps, in **3 parallel NVENC chunks**, then concatenates them losslessly, then adds the levelled audio. It writes:
   - `out/final.mp4`: H.264 High, about 80 Mbps, AAC 256k, bt709;
   - `out/final-phone.mp4`: 22 Mbps, for sending to the phone.
3. Check both with `ffprobe`: 2160x3840, 60 fps, the duration, an AAC stream. Check the loudness of the final file.

### 9. Review
Run **one round**, unless he asks for more. Say the count before you build.
1. Make 2 fps sheets of `final-phone.mp4`.
2. Give a fresh Sonnet reviewer the house rules, `PLAN.md` and the sheets.
3. Check each finding on full-size frames, and decide it's real, kept by choice, or wrong. Fix the real ones as overlay-only re-renders of just those frames, then re-export.
4. Write `REVIEW.md`. It holds the findings table, the caption-against-audio diff, the loudness and the final file specs. It also says plainly that nobody watched or listened at full speed.

## Gotchas already paid for

- `export.py` asserts that the overlay is complete, because a missing PNG silently ends the video. Remotion drops the zero padding below frame 1000 when you re-render a range, so pad the names to 4 digits before copying them over.
- Right after an input seek, ffmpeg's fps filter puts its first frame at 1/60 s. Seek 0.5 s early, as `export.py` does.
- On a 4 GB GPU, 3 CUDA decoders plus 3 NVENC encoders failed to open. Decode on the CPU and retry a failed part.
- `-shortest` drops the last video frame, which is trailing picture after the last word. That's fine.
- Captions and stills are in reel seconds. Everything in `timeline.ts` is in source seconds through `out()`. Don't mix them.
- Keep the outputs, and never overwrite the raw file. Commit only when asked.
