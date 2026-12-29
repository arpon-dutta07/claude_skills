# Faces and cast

The faces in `kit/Toon.tsx` (v6) were measured, not guessed. They match the soft-shaded cartoon look of popular Bangla story reels: warm skin, big glossy brown eyes with a thick dark upper lid, tapered brows, a small shaded nose, separate upper and lower lips, rosy cheeks, long wavy hair with soft strands. The user picked this look after rejecting doll faces, stick figures, bared teeth and AI-painted art. Do not restyle the faces as a side effect. Change them only when asked, and then with the overlay method below.

## How a face was matched

1. Pull close-up frames from the reference reel (`ffmpeg -ss <t> -i ref.mp4 -frames:v 1`).
2. Render the kit face alone: the `ToonOne` composition (720x1280) with props `{who, x, y, s}`.
3. Overlay it on the reference frame at 50 percent in Pillow, with x, y and s tuned so the eyes line up. On the author's PC the reference close-ups were matched at: woman s 1.56, x 359, y 527; man s 1.27, x 365, y 532.
4. Read each feature's position off the overlay (zoom 3x), convert it into face units, and change one number at a time. Re-overlay after each change.

A face is about 200 units wide at the cheeks, eye line at y 10. The numbers that came out:

| Kind | chin y | eye half-spacing | eye w x h | lip line | nostril base |
| --- | --- | --- | --- | --- | --- |
| woman | 154 | 49 | 60 x 28 | 104 | 76 |
| mother (`mature`) | 156 | 49 | 57 x 26 | 106 | 77 |
| old woman | 156 | 49 | 54 x 23 | 107 | 78 |
| man | 168 | 51 | 54 x 28 | 115 | 77 |
| old man | 168 | 51 | 50 x 22 | 116 | 78 |
| kid | 149 | 47 | 58 x 30 | 96 | 70 |

Necks: kid 30, woman 36, man 52 half-width, flaring into the shoulders. Ears at (plus or minus 109, 26). Blush ellipses at (plus or minus 62, 60), stronger on women.

## Building a cast

`PEOPLE` in `Toon.tsx` holds ready characters (son, guard, ma, baba, bou, husband, girl, thakuma). A reel's CAST maps the speaker names used in the script's voice tags to a `Who`:

```ts
const CAST: Record<string, Who> = {
  পিউ: PEOPLE.bou,
  সৌম্য: PEOPLE.son,
  রিনা: { name: "রিনা", skin: "#D3A07E", hair: "bun", hairColor: "#2E1C16", outfit: "kurti", c1: "#8A6BB8", c2: "#6E529A", c3: "#E9B94A", female: true, married: true, mature: true, tag: "#B2346B" },
};
```

- `name` is what the caption tag shows; `tag` is its dot colour.
- Hair: `long` (wavy, young woman), `bun` (mother), `braid` (school girl), `messy` (young man or boy), `short` (man, swept), `grey` (receding: an older man, or any man the story calls bald), `cap` (guard).
- Outfit: `kurti` (also reads as a nightie), `saree`, `shirt`, `halfshirt` (also a kid's tee), `school`, `widow`.
- Flags: `married` adds sindoor and bangles on women; `mature` gives the mother face; `kid`, `old`; `glasses`, `moustache`, `beard`.
- Give each person in one reel a clearly different outfit colour, so two-shots read at a glance.
- Extras who never speak (office colleagues) still need a CAST key; give them a plain name such as সহকর্মী.
