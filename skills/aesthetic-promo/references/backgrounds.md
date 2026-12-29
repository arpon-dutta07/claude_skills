# Finding background photos

## What wins (from the user's picks on the Doomsday reel)

- Kept: a curved ultrawide filling the frame, warm or coloured backlight, dark room, one RGB keyboard and mouse, small plants, a mug.
- Rejected: monitor with no visible stand ("floating"), two extra keyboards and a closed MacBook on a shelf, small monitors far away (site unreadable on a phone), bright white rooms, busy gaming rigs.
- Colour: pick a backlight that does not fight the site's main colour; the glow is retinted by the screen in the video anyway, so the photo's own colour matters most on the stills.

## Unsplash, free licence

Search pages can be read without the API. In the built-in browser, open `https://unsplash.com/s/photos/ultrawide-monitor-setup`, then run in the page:

```js
const qs=['ultrawide-monitor-setup','curved-monitor-desk','desk-setup-night','monitor-setup-aesthetic','minimal-desk-setup-dark','gaming-desk-setup','desk-setup-rgb','pc-setup','battlestation','curved-monitor','desk-setup-led','monitor-light-bar'];
const out=[];for(const q of qs){const h=await (await fetch('/s/photos/'+q+'?license=free')).text();out.push(...[...h.matchAll(/https:\/\/images\.unsplash\.com\/photo-([0-9a-f-]+)/g)].map(x=>x[1]));}
[...new Set(out)].join(' ')
```

`?license=free` drops Unsplash+ images. Thumbnails: `https://images.unsplash.com/photo-<id>?w=260&h=260&fit=crop&q=65`; full size: `?w=3200&q=90`. Tile thumbnails into numbered sheets with ffmpeg (`tile=8x7` plus a `drawtext` index) and look at them; re-download the likely ones at `w=900` for a closer look before measuring.

## Measuring a screen

`python scripts/grid.py picks/src/x.jpg` writes a 50 px grid (shown at 1600 wide; multiply by the printed scale for full-size pixels). In `setups.json` give six points in full-image pixels: top-left, top-middle, top-right, bottom-left, bottom-middle, bottom-right of the lit screen area (inside the bezel). For a flat monitor the middles are just midpoints; for a curved one read where the edge actually is at the centre (the curve bows up or down). `x0` (crop left) is optional; by default the 9:16 crop centres on the screen. A screen wider than the crop bleeds off the sides, which is the look; `picks.py` then fits the site to the visible part only, so the title is never cut.
