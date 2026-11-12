# Layered head (text behind the head)

Starter.
Pick when: a talking head against a plain enough background, with 1–4 headline words worth landing big. The source pipeline did this with paid Gemini video-to-video. Here it's done with the free local matte.

- Layout mix: the full original frame throughout. 1–4 "embed" moments, each 1.5–3 s.
- Captions: the caption-edit rail in front for the rest of the take. During an embed the rail hides, or sits in front and smaller.
- The embed:
  - One spoken word or a two-word phrase, at 18–28% of frame height.
  - Heavy display weight, in the free band around the head.
  - 30–55% of it covered by the head and shoulders (see `/hyperframes` `references/captions.md`).
  - It enters on the word with a 6–8 frame rise or scale and leaves in 5–6 frames.
- How:
  1. Cut the embed window plus 0.5 s each side from the source at full resolution.
  2. Run `npx hyperframes remove-background window.mp4 -o cutout.webm` on that window.
  3. Stack the footage, then the word, then the cutout at the same time and size. Any shake or push-in moves all three together in one wrapper.
- Titles and labels: none beyond the embeds.
- Motion graphics: none. The embeds are the graphics.
- Cuts and transitions: none.
- Sound: original audio. SFX only if asked: a low thump on each embed.
- Colour: the word colour is picked from the frame (the light in the room). Never pure white on a bright wall.
- Hook (first 3 s): the first embed may land in the first 3 s only if the speaker says that word there.
- Don't: embed more than one moment per 10 s, let a matte flicker on held objects show (check with `snapshot --range`), or embed a word that wasn't said.
