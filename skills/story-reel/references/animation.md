# Animation

Contents: files, cues, text, motion helpers, puppet, props, layout, style, mistakes already made.

## Files

| Path | What |
| --- | --- |
| `src/story-kit/reel.tsx` | `reelTimeline`, `<Reel>`: paper, dissolves, the VO track |
| `src/story-kit/anim.tsx` | `Say`, entrances, loops |
| `src/story-kit/style.tsx` | `C` palette, `BN` font, `Stage`, `Art`, `Pill`, `Timer`, `Bubble`, `Card`, `Stamp`, `Hl` |
| `src/story-kit/Puppet.tsx` | The rig |
| `src/story-kit/Props.tsx` | Drawn objects |
| `src/compositions/<Name>/` | `timeline.ts`, `Shots.tsx`, `<Name>.tsx`, `vo-words.json` |

Worked examples: `src/compositions/AatDinerCall/Shots.tsx`, 16 shots, and `src/compositions/BapJayNa/Shots.tsx`, 30 shots with home, park, street, note and tiffin scenes as components. Read the closest shot before writing a similar one.

The kit is shared. Old reels get re-rendered when their VO is regenerated, so kit edits are additive only: a new prop with a default that keeps the old look, never a changed default. Art that only this story needs stays in its `Shots.tsx`. Art another story could use goes in `Props.tsx`.

## Cues

Shots read the absolute frame from `useCurrentFrame()`, with no `Sequence`. `on(i)` is the first frame of script word i, `off(i)` the last, `SHOT_START[k]` the start of shot k+1, from `./timeline`. Never write a frame number: derive it from a word index, so a new take moves everything with it.

`SHOT_WORDS` in `timeline.ts` lists the word that opens each shot. Shots are exported as `S1`, `S2`, ... and listed in `<Name>.tsx`. A shot starts 5 frames before its word, and the dissolve runs 4 frames either side of that.

## Text

```tsx
<Say from={40} y={318} size={80} text="তারপর *ভিডিও* *কল*" />
```

Each space-separated token is the next script word from index `from`, so the text must be the script's own words in order. `|` breaks the line. `*word*` wipes in a highlight, `~word` is teal, `^word` is brick. Words hold their final position while invisible, so nothing reflows. `still` shows the line at once: use it for the hook. `font` and `color` set a typeface and colour for the line, for a handwritten note: `font={HAND} weight={400} color={C.tealDeep}` with `loadFont` from `@remotion/google-fonts/Galada` in the reel's `Shots.tsx`. Galada keeps Bangla conjuncts readable down to size 64.

Labels are the only text that is not the VO's words: `Pill` for place and time, `Stamp`, `Timer`, a source line.

## Motion helpers (`anim.tsx`)

| Helper | Use |
| --- | --- |
| `PopG at x y soft?` | SVG object pops in with overshoot. `soft` for anything big. |
| `PopDiv at ox oy` | Same for HTML: pills, bubbles |
| `Rise at` | Cards fade and rise |
| `Fade from to?` | Text that leaves before the shot ends |
| `pop(f, at)`, `rise(f, at, n)`, `hit(f, at, amount, frames)` | Raw 0-to-1 values and a decaying shake |
| `blinking(f, seed)` | Boolean for `eyes` |
| `talking(f, from, to, seed)` | `"open"`/`"line"` for `mouth` |
| `sway(f, period, phase)` | -1 to 1 idle |
| `pulse(f)` | Opacity for rings and the live dot |
| `bn(n)` | Bangla digits, for counters |

`Art zoom cx cy` is the slow push. Keep it to 1.03 to 1.06 over a shot. Add a `hit()` offset to a wrapping div for impacts.

## Puppet

Hips are the origin. `rotate(+)` swings a down-pointing limb to screen left. `a` is the shoulder or hip, `b` the elbow or knee relative to it. Looks: `dadu`, `prof`, `wife`, `young`, `son` (teal office shirt, collar, belt, dark trousers), `boy` (school uniform, brick tie), `doctor` (white coat, stethoscope, same tie), `bou` (young wife: dark bun, sindoor, brick sari with a teal border, no glasses; `wife` is the older, grey-haired one), `girl` (a girl of about 10: mint frock, brick sash, two short bunches; use s 0.6 to 0.7 next to a grown-up), `hawker` (a man near fifty: salt-and-pepper hair, moustache, khaki half-shirt with a pocket, a terra jhola on a brick strap at the right hip with handkerchiefs in it; built for KemonAchhen); add a look to `Puppet.tsx` when a story needs a new person. `mouth`: line, open, o, worry, smile. `eyes`: dot, wide, down, closed. `brow`: calm, up, worry, angry. `front` draws before the arms, `over` on top, `handL`/`handR` in the hand.

Floor `y=1640`. Standing hip `y ≈ floor - 425 * s`. Seated: `seated`, chair `y=1360`, puppet `y=1352`, feet about 295 below `y`. Draw `Chair`, then `Puppet`, then `ChairArms`.

| Pose | Values |
| --- | --- |
| Arms down | `armL {a:12,b:-10}` `armR {a:-12,b:10}` |
| Holding a paper up, seated | `armL {a:34,b:-196}` `armR {a:-34,b:196}` |
| Holding a phone at the chest, seated | `armL {a:30,b:-134}` `armR {a:-30,b:134}` |
| Phone to ear | `armR` from `{a:-10,b:8}` to `{a:-126,b:247}`, the phone inside `handR` rotating 0 to -108 |
| Phone held out | `armR {a:-60,b:216}` |
| Reaching to screen left | `armL {a:62,b:-80}` |
| Walk right | `ph=(f-t)*0.48`, `swing=sin(ph)*22`, `legL {a:swing,b:max(0,-swing)*.9}`, `legR` mirrored, arms `±(6 - swing*.4)`, `y` plus `425*s*(1-cos(swing))` so the leading foot stays on the floor. See `walk()` in `BapJayNa/Shots.tsx`. |
| Run right | `ph=f*.62`, `s=sin`, `c=cos`, `armL {a:30+s*30,b:-60}`, `armR {a:-30-s*30,b:-60}`, `legL {a:-4-s*36,b:34+c*26}`, `legR {a:-4+s*36,b:34-c*26}`, `lean={9}`, `y` minus `abs(s)*22` |

The puppet is front-view. Keep each arm on its own side of the body or it reads as crossed arms.

A desk passed in `front`, in the puppet's own coordinates, sits over the legs and under the arms, so hands rest on it. An arm is 344 x `s` long. Folded hands: `armL {a:14,b:-114}` `armR {a:-14,b:114}`. A hand from above onto someone's head: `armL {a:148,b:-54}`. A bow does not work on the front-view puppet: cut to the feet and draw the bowing body by hand (`SheshBench` S11).

## Props

Room: `Floor`, `Chair`, `ChairArms`, `Table`, `Win` (night, grille), `Calendar`, `Cup`, `Steam`, `Files`, `Specs`. Phone and police: `Phone` (children are the screen), `MiniPhone`, `Rings`, `Officer`, `Sim`, `Lock` (closed). Money and medical: `FD` (tear), `Passbook`, `Saline`, `Topor`. Marks: `Cross` (a, b draw on), `QMark`, `Thought`, `Portrait`, `Tally` (n), `Impact`. Street: `Houses`, `Thana`. School: `Blackboard`, `SchoolDesk`, `Book` (open, sy), `Lantern` (flame, flicker), `School`, `Bunting` (show). Home and park: `Door` (open, sky, outside) with `DoorEdge` drawn after anyone walking through it, `WallClock` (h, m; m may run past 60 for a spin), `Bench`, `Tree`. A seated `Puppet` at `y=1360`, `s=.92` sits on the default `Bench`.

Hatch fills for new art: `url(#hMint)`, `hBrick`, `hDeep`, `hTerra`, `hCream`, `hFloor`, `hKhaki`, `hTeal`, `hWall`, `bricks`.

## Layout

- Canvas 1080x1920. Text between y 230 and 1440, and away from the right 230 px below y 1000.
- Title `Say y≈316`, size 72 to 96. Supporting line size 46 to 52. Nothing under 30.
- Pill `y≈230`. A title under a pill or `Timer` starts at y 324 or lower.
- A label that repeats across shots keeps the same size and place, or it doubles in the dissolve.
- Picture sits under the text. Bottom of the frame can stay plain; the app covers it.

## Style

Warm mottled paper through every shot, thick ink line, hatching, mint, teal and brick. Limbs on ball joints, small head tilt and sway, 2 or 3 mouth shapes, blink. Objects pop with a small overshoot, cards fade and rise. Text lands word by word, a pink wipe behind the key word, numbers count up. Red X and red ? as marks. Steam loops. Slow push. Dissolves of about 0.27 s, almost no hard cuts. Something changes every 1.6 s on average, longest hold under 6 s. Lines hold still: no line boil. Key phrases and dialogue on screen, not full captions. Full breakdown: `references/dearlife-animation-breakdown.md` in the repo. Borrow the method only: their characters, story, words and logo stay theirs.

For a night shot put a full-frame radial gradient over the `Art`, with a pool left open at the lamp, and set `color={C.cream}` on `Say` (`Night` in `SheshBench/Shots.tsx`). Use plain alpha, not a blend mode: a dissolve isolates the shot from the paper.

The paper is baked once to `public/images/story-paper.jpg`, because full-frame noise per frame is slow. Rebuild it with `npx remotion still StoryPaper public/images/story-paper.jpg --image-format=jpeg --jpeg-quality=95`.

## Mistakes already made

Look for these on every review round.

1. A big object's overshoot covered the title. Use `soft`.
2. An object behind the next one peeked out above it. Make it leave.
3. A shot's last word landed in the dissolve. Move it to the next shot's text (`check.mjs` warns).
4. Three seconds of half-empty frame while the voice talks. Give each stretch a picture.
5. Pills and the `Timer` touching the title.
6. Rings drawn over a face. Draw them before the puppet.
7. Motion lines left after the motion stopped.
8. Side-view run on a front-view puppet: crossed arms.
9. A running clock that claimed one unbroken 192-hour call, which no report said. Picture details are claims too.
10. A real person drawn. Name them in a pill, never a likeness.
11. `render --frames=a,b,c` with `<Audio>` fails on this Remotion version. Use `stills.mjs`.
12. Feet floating at full stride, from the old walk formula. Use the floor-contact one above.
13. A paper strip behind text drifting off it, because it sat inside an `Art` with `zoom`. Give anything text sits on its own `Art` with no zoom.
14. A person taller than the doorway, head over the frame, visible behind the shut door. In `Door` keep `s` at 0.74 or under and clip to the opening.
15. One puppet handing a cup into the other's face. Work out where the hand lands before posing it.
16. Long lines wrapping onto a fourth line and into the picture. Break lines by hand with `|`, three at most.
17. Something meant to be found, showing before the moment. Keep it behind what hides it until the cue.
12. Two story-reel sessions editing `src/story-kit/` at once. Check the kit file times and `ListAgents` before patching. If another session is on the kit, put new looks and props in the reel folder (`src/compositions/<Name>/Puppet.tsx`, a copy of the kit one, and `Props.tsx`) and leave the kit alone.
13. A plait or other hair drawn over the eye. `Hair` paints after the face, so keep it outside x ±90 near eye height.
14. The same word twice on one `Say` line: `Say` keys words by their text. Join a doubled word with a hyphen (`ছেঁড়া-ছেঁড়া`), in `script.txt` too. Found after the VO was made: hyphenate it in `script.txt`, re-run the aligner on the same take and `vo.mjs`; the audio stays (`KothaRakhchhilam`).
15. A full-frame box lid or strap rising into a two-line title. Two lines at size 84 end near y 555, so keep art below y 600 through the whole move.
18. Pointing arms crossed in an X over the person they pointed at.
19. A ruler tip ending on a neck reads as a threat. Stop it short.
20. `Impact` around a big figure ran into the title and across a face. Keep the radius small or leave it out.
21. An action for a silent beat started after the last word and never finished. Start it on the last word.
22. `*` highlights are unreadable under cream text on a night shot. Leave them out there.
23. A glow drawn before `Floor` is cut off at the horizon. Draw it after.
24. A shot with only one small drawing lost its thick strokes to a flat vertical cut. The `Art` filter clips to the bounding box without strokes. Add `<rect x={0} y={0} width={1080} height={1920} fill="none" />` to that shot.
25. Two front-view puppets side by side do not read as a hug. Put one with its back to the camera and keep the heads apart, so the face stays clear. See `Embrace` in `src/compositions/BabarHug/Shots.tsx`.
26. A prop held in a raised arm comes out upside down, because the hand turns with the arm. Counter-rotate it by the arm's total angle.
27. A cue one word off, seen only in the MP4. Check every cue index against `words.txt`, above all on the last shot.
28. A firework burst with a fixed-size centre flash read as a moon in a small window (and Kali Puja falls on Amavasya). Scale the flash with the burst radius and let it fade in the first fifth of the burst.
29. A grown figure standing behind a parapet with lamps on it lost his chest and hands to the wall. Raise the hip until the hands and anything they hold clear the parapet and the flames.
30. A lone raised finger in the middle of a fist read as a rude gesture. For "remember" or "one", put the index finger on the thumb side, the curled fingers beside it and the thumb across them (`PararAsolSompod` `Finger`).
31. `PopG` scales around `x y` but does not move its child. A prop drawn at its own origin (`Heart`, `Diya`) lands in the top-left corner: wrap it in a `translate` to the same `x y`.
32. `Phone` children are in the phone's own coordinates, centred on the phone. Absolute art inside it leaves the screen blank: wrap it in `translate(-x -y)`.
33. A puppet on a balcony or in a window showed its legs below the sill. Clip it to the opening.
34. `wife` is grey-haired with glasses, so it reads as a grandmother next to a young husband. Use `bou` for a young wife.
35. Running prettier on a kit file rewraps the whole file, and the skill's `kit/` copy then differs by hundreds of lines. Format only the reel's own files.
36. A bench front panel in the same brown as the trousers made seated puppets read as standing. Keep the seat base a different colour from the pants (`KemonAchhen` `Coach`).
37. A face that a later shot reveals showed early, because the body was placed without working out where the head lands (head top is hip minus 634 x `s`). Hide it behind a real object in the scene (`NoonKom` S15, a wedding valance), not a blank band.
38. A rectangular clip around a held prop cut the sleeves square. Draw the prop and hands on their own at the same spot.
39. A part-of-whole bar kept the whole's label on the remaining part, so it read as the remainder. Put the whole's label outside the bar.
40. Writing `Shots.tsx` through a Bash heredoc fails with ENAMETOOLONG past about 30 KB on Windows. Use the Write tool.
41. A seated sari puppet stood up and showed trousers and shoes. Give the standing pose its own long skirt and feet in `front` (`LebuMasima` `LongSkirt`).
42. `down` eyes in a small window read as asleep. Put what the person is looking at (a lit phone) in view.
43. An arm reaching in from the top of the frame crossed the title. Bring it in from the side, below y 600.
44. A big garment with a loose top edge reads as a lampshade. Frame and clip it as a panel.
45. A `wife` (grey-haired mother) in a cream or white skirt read as a widow's white sari. Give a living mother a coloured sari (teal, brick) in `front`, seated too (`AttarChhobi` `SKIRT`, `LAP`).
46. Two `Say` lines in one shot (needed to split a repeated word or a speaker colour) overlapped when the first one wrapped. Put the second at the first's `y` plus its line count times about 1.15 times its size, and break the first by hand (`Shikhlam` S14, S19, S26).
47. A kneel drawn by lowering a front-view puppet behind a low box still showed its legs under the floor line, and the raised rose landed in the other person's face. Clip the puppet at the box top, lower the hip to about 30·s above the floor, and aim the arm at the other's chest (`Shikhlam` `Kneel`).
48. A plate drawn before the puppet who is about to put it down sat hidden behind his body, so he looked empty-handed. Draw a carried or set-down object after the puppet (`ThikSomoye` S23), and a close-up head with the object below it, not over the chin (S8).
49. Stars drawn behind cream Bangla text read as the dot of a letter (ড়, য়) or a full stop. Keep the y 230 to 640 band of a night sky empty (`NaamtaBhul` `NightSky`).
50. A hanging thread and a raised arm were placed on the puppet's own x, so the thread ran down his face. Tie it beside him: arm up on one side, thread at that hand.
51. A dark figure seen through a doorway behind someone's head read as a second bun. Move the two apart by a head's width.
52. Two shots of the same place in a row, at different zooms, doubled every face in the dissolve. Start the second shot at the zoom, centre and tilt the first one ends on, then push in (`NaamtaBhul` S36 to S38).
53. The aligner stretched four words over the silences after them, so a shot cut late and a line landed inside a dissolve. Before building, check word ends against `silencedetect` and pull any word that runs into a silence back to the silence start (`BabarEktaiKaj` words 24, 127, 324, 340).
54. Zooming a home scene around a centre low in the frame (cy 1100 to 1250) lifted the roof into the two-line Bangla text. Zoom around the text's lower edge (cy about 610) so the top band stays clear.
