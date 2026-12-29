# Worked example: Doom Clock (Avengers: Doomsday fan site)

The first reel made this way (18 Dec 2026): a Next.js + three.js + GSAP site whose whole page is one scroll-driven film
(`t` from 0 to 57), with a MARVEL "click to enter" entrance and two press-and-hold gates. 68 s, 2047 frames, silent.

```json
{
  "url": "http://localhost:5270/",
  "mode": "seek",
  "length": 57,
  "seek": "window.__seek(x)",
  "entrance": { "click": "[aria-label=Entrance]", "seconds": 2.4, "glide": 2.2, "glideTo": 1.0, "readyWhen": "window.__cine?.ready" },
  "speed": 1.12,
  "slow": [[7.6, 11.2, 0.72], [28.6, 31.6, 0.7], [33.2, 36.2, 0.85], [39.5, 45.5, 0.8], [46, 50.5, 0.85], [54.5, 57, 0.8]],
  "endHold": 3.6,
  "layout": {
    "chips": ["Next.js", "Three.js 3D", "GSAP", "Scroll film"],
    "pill": "DESKTOP + MOBILE",
    "left": { "small": "Scroll-driven", "big": "FILM", "sub": "6 acts" },
    "right": { "small": "Interactive", "big": "3D", "sub": "clock + Doom" },
    "keyword": "DOOM",
    "accent": "#2FE08A", "accentDark": "#0E8F55", "ink": "#10201A",
    "headFont": "Cinzel", "bodyFont": "Inter"
  }
}
```

What it taught:
- The site exposed `__seek` only in dev builds (and with `?cinedebug` in production), so it was captured from `next dev`
  with only the MongoDB variables blanked; blanking the site-URL env crashed `metadataBase: new URL(...)`.
- Seeking past a gate opens it, so the gates' own animations (glass shatter, the DOOM reveal) play as the scroll passes.
- Slow zones over the reveals made it read as "smooth" rather than "fast"; the end eases to rest on the final interactive
  frame and the end card fades in over it.
- The user asked for no Bangla text on this one: the layout alone, like the reference.
