# Building the film

Read before writing `film/film.js`. Engine API: `~/.claude/skills/motion-reel/reference/ENGINE.md`. Picture helpers: `film/film-kit.js` (`window.KIT`). The richest worked example is `videos/phota-call-promo-reel/film/film.js`: shots, sections pushing up on bars, labels, finger hops, mantra band.

## Grid

Nominal 120 BPM, no `beats.json`: 1 beat is 0.5 s, 1 bar is 2 s. Shotlist, labels and marks all count in beats. Time in seconds is beat ÷ 2, which is how to find the slice a change falls in.

## Frame (1080x1920)

Instagram covers the top 14 % and the bottom 20 %. Type sits at x = 96, y ≥ 278. `KIT` has the tested rects: `PHONE`, `SITE`, `STORY`, `SHEET`, `PAIR_L`, `PAIR_R`, `ENDC`.

| Item | Rule |
|---|---|
| A site page | `SITE`, 920 wide, foot off the frame, and the view pans to what matters. An 800 px card on a dark field reads as dead air |
| Label | Gold, 88 to 100 px, one per moment |
| Long label | At x = 96 a line fits about 888 px, about 15 Bangla letters at size 90. Past that, break it into two `LABELS` rows 102 px apart, second row 0.2 beat later, shade on the first row only |
| Label on a face | Never. Use hair, the band above a tile, or an empty strip. Add a `labelShade` on busy pictures |
| Small line | 60 px minimum, two lines rather than one long one |
| Plate | `.plate`, 50 px, for one note over a busy picture |
| End card | Card in `ENDC` with a slow push, `Comment করো` at y 1040, keyword 180 to 205 px with a moving gold sweep, small lines ending near 78 % |

## Rhythm

- Something new every 2 to 4 s. A hold over 2 s gets an event: a pan, a finger hopping over options, a warm band walking down a long text one line per beat, `pulse` rings.
- Sections change by pushing up on a bar. Inside a section use camera moves and hard cuts on beats. List hard cuts in `window.CUTS` so motion blur never straddles one.
- A shutter is two pure white frames at the end of the picture scene, then gone. A grey veil reads as a glitch.
- Draw `backdrop` from the same clip, so a card sits in its own light.
- Keep the opening frame busy with the hook. It is also the thumbnail.

## Bangla type

`kit/type.js` and `kit/index.html` already carry the fixes: masks with room for ি ী ৈ above and ু ূ ৃ below, words entering from 95 % of the size, an accelerating exit that clears the descenders. Keep them. Mid-rise frames in a beat sheet are normal; judge a label after it lands.

Load fonts with Bangla text in the probe (`mount([...])`), or the first frames fall back.

## Check as you build

```bash
node scripts/render.mjs --sheet --all
```
```bash
node scripts/render.mjs --at 12.5,13
```
Look at `review/sheets/*.jpg` and `review/stills/9x16/`. A line cut off at the right edge only shows up here, so look at every label at full size.
