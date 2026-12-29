# The camera

`kit/cine.tsx`. A shot is a stack of layers at different depths, filmed by one camera.

```tsx
<Cine cam={{ at: [540, 760], z: 1.2, push: 1.25, feel: "creep", ang: 13, angTo: -4, roll: -3, rollTo: -10, hand: 1.4 }} tint={NIGHT}>
  <L d={700} cover blur={7}><Room f={f} /></L>
  <L><Act who="বিলু" light={LIGHTS.moon} p={pose} /></L>
  <L d={-320} blur={12}>{/* something close to the lens */}</L>
  <L d={-420}><Dust /></L>
</Cine>
```

`d` 0 is the subject, positive is farther, negative is nearer. All art is drawn in the plain 1080x1920 frame. `cover` grows a backdrop until no edge can show.

## Controls

| Field | What it does |
| --- | --- |
| `at`, `to`, `toAt`, `toDur`, `z`, `zTo` | aim point and zoom, and the travel between two of them |
| `go` | how that travel moves: `glide` (eases both ends), `whip` (fast, small overshoot), `rush` (accelerates into the cut) |
| `push` | dolly over the whole shot; under 1 pulls back |
| `feel` | how push, orbit and roll run: `drift` (even, never stops), `creep` (almost still, then faster), `settle` (arrives, rests) |
| `wait` | frames of dead stillness before they begin |
| `ang`/`angTo`, `el`/`elTo` | orbit sideways and up/down; heads turn with it |
| `swing` | a quick extra orbit `[degrees, start, frames]` |
| `roll`/`rollTo` | tilted frame |
| `lens`/`lensTo` | under 1 wide, over 1 long; change it with a held face for the dolly zoom |
| `hit`, `hitK` | a jolt on that frame, and its strength |
| `hand` | hand-held: 0 locked, 0.6 breathing, 2 nervous, 3 to 4 panic |
| `pulse` | heartbeat in the zoom |

Fast moves get shutter blur by themselves.

## Which move for which fear

| Beat | Camera |
| --- | --- |
| Something is wrong, nobody knows yet | `creep`, small `roll`, `hand` under 0.5 |
| He notices | `whip` onto it, or a focus pull (animate `blur` on two layers) |
| Touch: a hand finds a hand | both hands and the sleeping face in one frame; travel with the hand, `hit` on the word of contact |
| Shock | `hit` on the word, once. Never on a quiet line |
| Dread, a rule remembered, a wrong face | `hand: 0`, `wait` 6 to 10, then `creep` in. Stillness is scarier than shaking |
| The truth lands | dolly zoom: `lens` 2.4 to 0.42 on a held face |
| Panic | `hand` 3, short shots, orbit through the scene |
| False relief, then the reveal | rest on the calm face, then `glide` sideways to the one who is awake |
| Someone behind him | shadow rising on a far layer while he faces us; then the hand from outside the frame |
| The ghost | crane up from the hand to the face, red edge light, tilt that keeps growing |
| Memory | warm light, `glide`, no shake, arrives in a dissolve |

## Rules

- Every move has a reason in the story. If you can't name it, use a plain `drift`.
- Neighbouring shots differ in size, angle or direction. Let one shot's direction carry into the next (`rush` out left, `whip` in from the right).
- A shot under 1 s gets one move, not three.
- The camera is still moving at the cut, except where stillness is the point.
- Loudness is a budget: at most one `hit` in about five shots, one dolly zoom per reel, two or three whips.
- Keep the face or the touching hands above y 1150 at the start, middle and end of the move, not only in the middle.
- Side light always (`LIGHTS`): one dark side of the face, one edge light. The red `ghost` light appears only once the ghost is out.

## Mistakes already made

- A blur filter on tiny dust specks left black squares; use soft gradients.
- Slow push only, on every shot, reads as a slideshow.
- Sine-wave shake looks mechanical; `hand` uses smooth random movement.
- Hands framed for the end of the move were cut off at its start.
- A walker's feet looked like they were hanging: give them a contact shadow and a visible ground.
- A saree seen from behind without bun, blouse and bag looked like a sheet ghost and gave the twist away.
- A pan started on an empty pillow; start a whip already close to its target.
- Names in CAST need a no-break space (`\u00A0`), because the kit uses them inside `url(#...)`.
