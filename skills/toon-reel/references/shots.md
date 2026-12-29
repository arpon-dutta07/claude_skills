# Writing shots with the toon kit

All coordinates are in the 1080x1920 frame. A shot is a React component with no props. It reads its frame from `useShot()`: `f` is the absolute frame (use it with word times), `t` is frames since the shot began, `len` is the shot's length.

```tsx
export const S07: React.FC = () => {
  const { f } = useShot();
  const on = useReel().tl.on;              // on(i): frame where script word i starts
  const laugh = f >= on(143) - 3;          // change on a word, 2 to 3 frames early
  return (
    <Scene bg={<OfficeGate f={f} />} cam={{ z: 1.1, push: 0.05, x: 460, y: 880 }}>
      <Fig who="সিকিউরিটি" p={{ x: 290, y: 770, s: 1.42, eyes: laugh ? "happy" : "open", mouth: laugh ? "laugh" : "smile", handR: [190, -120], pointR: true }} />
    </Scene>
  );
};
```

## The pieces

| Piece | What it does |
| --- | --- |
| `Scene` | Background (soft blurred by `blur`, default 3), figures, camera `{z, x, y, push, drift}`, vignette. `memory` turns it sepia for a flashback, `tint` multiplies a colour (blue for night crying), `dim` darkens the background under a phone or paper. The camera is clamped so it never shows past the set's edges. |
| `Fig` | A cast member. Talks by itself on their own lines (from lines.json), blinks, breathes, moves the eyes. `talk={false}` for flashbacks where the line is said now. `still` stops breathing and eye darts. `held` draws a prop in the figure's own space between body and hands, so hands grip it. `part="body"` / `part="arms"` split the figure so a bed or table can sit between. |
| `Lying` / `Sleeper` | Someone in bed, head on the pillow at the right. `Sleeper` adds covers that hide the body up to the neck; `off` slides them to the floor, `kick` wiggles them, `thin` for a sheet, `shiver` for the cold. |
| sets | `Kitchen`, `Living` (`night`), `Bathroom`, `OfficeGate`, `Bedroom` (`light`, `clock`), `Hallway` (`sound` arcs), `Cab`, `Tower` (`hi` lights the 4th floor), `Office`. |
| props | `Phone` + `Row` (order lists, chats), `OrdersPhone`, `Paper` (handwritten lines by word), `CakeBox`, `BoxStack`, `Cake`, `WallCalendar`, `Clock`, `Newspaper`, `Bed` (box bed to the floor), `Covers`, `Stocking`, `ShawlOn`, `FoldedShawl`, `Alarm`, `XmasLights`, `XmasTree`. |

## Pose cheat sheet

- Close-up of one person: `{ x: 540, y: 730, s: 1.85 }`. Two at home: left `{ x: 300, y: 770, s: 1.42 }`, right `{ x: 790, y: 800, s: 1.38 }`.
- Hands are targets in the figure's own units. Resting low: `[-30, 420]` and `[30, 420]`. Holding something in front: `[-170, 470]`, `[170, 470]` with `held` at y 470. Phone to the face: `handR: [176, 60]`. Waving: `[200 + sin, 220]`. Pointing up: `handR: [190, -120], pointR: true`. Hand on the head: `handR: [60, -150]`.
- `phone: "R"` or `cake: "L"` puts a small phone or cake in that hand.
- Faces: `eyes` open, wide, closed, happy, sad, down; `brow` calm, angry, worry, up; `mouth` line, smile, grin, laugh, talk, frown, o, shout; `tears` 0 to 1; `blush`.
- `tilt` turns the head (radians), `bodyTilt` leans the whole person, `shrug` lifts the shoulders (negative is up).
- Someone bending over a bed: draw `part="body"`, then the bed and sleeper, then `part="arms"` with hands at about `[-150, 330]` / `[150, 330]`, figure at `{ x: 420, y: 640, s: 1.1 }`.

## Shot plan

- One shot per sentence or beat, about 2 to 5 s. Under 1.2 s is too short; over 8 s needs something changing every 2 s.
- Frame 0 is the hook: the speaker mid-shout, the object in hand, the caption already on screen.
- Mix close-ups, two-shots, objects (phone, letter, calendar, clock) and places. Never three phone shots in a row.
- Show the thing the narrator names on the word it is named: the calendar flips on the date, the arrow lights the floor on চারতলা, the box count runs to 30.
- The silent beat after the turn gets the key picture, held.
- Flashbacks use `memory`. A line spoken now over a flashback picture uses `talk={false}`.
- The last shot echoes the first.

## Mistakes already made

- A prop held over the face hid the mouth exactly when the line was about the smile stopping. Keep held paper below y 330 in figure units.
- The camera panned past the set and showed an empty dark band. Fixed in `Scene` by clamping; still frame people, not edges.
- Lying bodies poked out above a blanket that was too low, and people standing behind a bed showed below it. Use `Sleeper` (covers sized from the shoulder width) and `Bed` (box bed down to the floor).
- A lean onto the partner's shoulder covered his face. Keep the lean to about 60 px plus a 0.2 head tilt.
- A big cake drawn over the arm that held the camera. Put props on a counter in front, and the person behind it.
- An arm aimed at the chin made a flexing elbow. For a sad wait, hold the phone low in front instead.
- Frame 0 had no caption, because the first caption waited for the first word (frame 3 to 7), and then showed dimmed. The kit now shows the first caption fully bright from frame 0; check frame 0 in the MP4 every time.
- Captions sit over the chest from y 1190. Keep faces and key objects above about y 1150.
