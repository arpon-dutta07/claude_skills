# Caption edit

Starter.
Pick when: a talking head or phone-to-camera take where the words carry it. "Add captions", "make it clean".

- Layout mix: 100% the full original frame. Nothing covers the face.
- Captions:
  - 2–4 words per chunk, cut at natural phrase breaks, in the lower free zone (about 70–82% down).
  - Size 4.2–5% of frame height, weight 700–800, sentence case.
  - Dark text stroke or soft shadow, never a box band.
  - The current word is highlighted with one accent colour. Each chunk pops in over 4–6 frames with a 0.92→1 scale.
- Titles and labels: none by default. A label only quotes the speaker, appears on the word, stays 1.5–2.5 s and sits in the top free zone.
- Motion graphics: none, or one per 15 s at most, only where the speaker names a thing.
- Cuts and transitions: none (whole take). If cuts were asked for, use hard cuts on words with no transition.
- Sound: original audio levelled. SFX only if asked: a soft pop on a label entrance.
- Colour: untouched, unless the footage is dark or flat. Then use `npx hyperframes media-treatment` (`/media-use`), gently.
- Hook (first 3 s): the first caption is on screen by frame 3. Nothing invented.
- Ending: the last caption leaves 6–10 frames before the end, and the last frame is the clean original footage.
- Registry blocks that fit: caption styles from `npx hyperframes catalog` (search "captions").
- Don't: use emoji captions, all-caps paragraphs or a coloured band across the frame, or cover the face.
