# block3d kit: the whole API

Lives in `src/block3d/` (a copy ships in this skill's `kit/`). Units: a person is about 3.3 tall, feet at y = 0; a storey is 3.6. +z faces the camera. People stand at z 1 to 3, houses at z -1.6.

## Shot skeleton

```tsx
import React from "react";
import { useCurrentFrame } from "remotion";
import { Cam, CAMS, RBox } from "../../block3d/kit";
import { CAST, Person } from "../../block3d/Person";
import { Fire, House, Lamp, Meter, Stage, Street, TeaStall } from "../../block3d/Sets";
import { Bubble, HookCard, Stamp } from "../../block3d/Overlay";
import { on } from "./timeline";

export const S4: React.FC = () => {
  const f = useCurrentFrame();                       // absolute frame
  const shout = f >= on(52) && f <= on(58);          // while those words are spoken
  return (
    <>
      <Stage light="night">
        <Cam pos={[0.6, 4.4, 22 - (f - on(48)) * 0.03]} look={[0.4, 4.2, 0]} />
        <Street night />
        <TeaStall x={-0.6} z={-1.2} />
        <Person look={CAST.haru} position={[-1.3, 0, -0.1]} mouth="smile" eyes="wink" />
        <Person look={CAST.ma} position={[1.5, 0, 2.6]} turn={-0.6}
          mouth={shout ? (Math.floor(f / 4) % 2 ? "shout" : "open") : "line"} brow="angry"
          armL={{ out: 0.7, fwd: 0.6 + Math.sin(f * 0.9) * 0.3 }} lean={0.1} />
        <Meter position={[2.4, 8.4, 0.8]} value={Math.min(120, Math.max(0, f - on(55)) * 5)} />
      </Stage>
      <Bubble text="আর একটু জোরে!" x={300} y={520} f={f} at={on(60)} tail="right" size={70} />
    </>
  );
};
```

## Stage and camera (`Sets.tsx`, `kit.tsx`)

- `<Stage light="day" | "dusk" | "night" fogNear fogFar>`: the 3D canvas, gradient sky, fog, sun or moon, a camera-side fill. Everything 3D goes inside it; overlays go after it.
- `<Cam pos look fov? exposure? />`: put one in every shot. Presets in `CAMS`: `wide` (three houses and meters), `street` (lamp or crowd), `medium` (two people and a meter), `close` (one or two, knees up), `sky` (roof, heads at the bottom). Push in: subtract 0.03 to 0.06 per frame from `pos[2]`. Shake: add `Math.sin(f) * 0.06` to `pos[0]`.

## People (`Person.tsx`)

`<Person look position turn s armL armR legL legR lean tilt nod mouth eyes brow holdR holdL sit />`

- `CAST`: `boy`, `ma`, `thakuma`, `jethu`, `haru` (lungi, gamchha), `dada` (cap), `bou`, `baba`, `girl`. A new look is one object: `{ shirt, bottom: "pants"|"shorts"|"sari"|"lungi"|"frock", pants, trim, hair: "short"|"spiky"|"bun"|"long"|"bald"|"cap"|"side", hairColor, glasses, gamchha, moustache, bindi, shawl, cap, buttons, kid }`.
- Limbs: `{ out, fwd }` in radians. `out` lifts sideways, `fwd` lifts forward (1.3 = pointing ahead, 2.8 = overhead). Legs: one number, forward swing.
- Walk: `legL = Math.sin(f * Math.PI / 8) * 0.45`, `legR = -legL`, arms opposite at 0.8x.
- Faces: `mouth` line, open, o, smile, frown, shout; `eyes` dot, wide, closed, happy, wink; `brow` calm, angry, worry, up. Talking: switch open and line every 4 frames while the character's words play.
- Hug: two people 1.24 apart, `turn` ±0.95, both arms `{ fwd: 1.45, out: -0.55 }`.
- Hold: `holdR={<Mic />}`; the prop's origin is the palm. Small props are a few `RBox`es (see `BlockLook.tsx`: Book, Mic).

## Sets

`Street` (pavement, kerb, road; `night`), `House` (x, z, w, floors, color, shutter, lit 0..1, balcony, night), `Lamp` (x, z, on: light pool and cone), `TeaStall` (x, z, bulb), `Transformer` (x, z, heat 0..1), `Fire` (position, size, f: pyramid flames, smoke, orange light), `Cable` (a, b, sag, color, glow), `Rooftop` (night: parapet, black water tank, clothesline), `Room` (bulb 0..1, wall), `Stars` (f), `Moon` (position). `RBox` (size, color, r, position, rotation, glow) builds anything else.

House palette that works: `#E79A7E`, `#9CC4B0`, `#EBCB6E`, shutters `#3F7F62`, `#2F5F8F`, `#7A4A34`.

## HUD and overlays

- `Meter` (3D sign, Bangla digits, bolt): `position value on hot s`. Count it with `Math.min(target, (f - start) * step)`.
- `Overlay.tsx` (2D, after `</Stage>`): `HookCard lines accent`, `Stamp text y f at`, `Bubble text x y f at tail shout size`, `Caption` (static, for tests only), `Finish` (vignette + grain; TownReel already adds it).
- `Reel.tsx` `TownReel`: hard cuts with a 6-frame snap, VO word captions (current word yellow), audio. Props `captionY` (per shot index) and `noCaption`.

## Mistakes already made (look for these on every sheet)

1. **Blank meter or sign.** Canvas text arrives after the frame is drawn. `useLabel` forces a redraw with `advance()`; keep that if you touch it.
2. **Black faces at night.** Keep the camera-side fill light in `Stage`; do not lower the night hemisphere below 1.
3. **Washed-out colours.** Fog too close. Defaults are near 40, far 120; only `S5`-style crowd shots go lower.
4. **Things hidden inside other things.** Fire behind the transformer tank looked like a glowing box; put effects in front (higher z) of what they sit on.
5. **Caption over a face.** Default 1500 sits on bodies in medium shots; in close shots and hugs move it up into empty wall or sky with `captionY`.
6. **Too tight.** Side meters cropped at the frame edge in `wide`; keep meters within x ±4 and scale 1.6.
7. **Square halo.** Glows must be circles (`circleGeometry`), not planes.
8. **Hook hidden.** The HookCard covers the top third; keep meters and faces below y ≈ 700 px in shot 1.
