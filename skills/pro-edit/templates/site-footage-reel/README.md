# Templates: site footage reel

These are working copies from the দূরের ফোঁটা reel. Copy them, then change the names. Don't import from here.

## scripts/ → `videos/<folder>/edit/`

| File | Change before use |
| --- | --- |
| `edl.py` | `EDL_PATH`: the composition folder (`src/compositions/<Name>Reel/edl.json`). `ROOT` is 3 levels up from `edit/`. |
| `cut_audio.py` | Nothing. The first argument is the gain in dB. Re-run until it measures -14 LUFS. |
| `build_captions.py` | The transcript file name, `OFFSET` (the audio start), the `set_text` / `glue` fixes and the hand-picked page breaks. Throw out the old fixes. |
| `picture.py` | The picture segments for this footage (`[src_from, src_to, reel_at]`). Only for tripod shots where the picture moves under the voice. |
| `build_plate.py`, `pose.py`, `board/plates.py` | Only when cartoons go into the screen. Change the raw file name, the screen quad and anchors, the sprite paths, the privacy blur boxes and the part length. |
| `board/make_storyboard.py`, `board/sheet.py` | The beat times and the board composition id. |
| `make_proxy.py` | The proxy name in `public/footage/` and the raw file name. |
| `stills.mjs` | The folder and the composition id. |
| `export.py` | Nothing, if the plate exists. Without a plate, point `PLATE` at the raw file and seek in source time. |

## overlay/ → `src/compositions/<Name>Reel/`

- `ink.tsx`: pen colours, `boil`, `ringPath`, `arrowPaths`, `PenStroke`, `InkDefs` (Galada).
- `postal.tsx`: `InkStamp`, `Postmark`, `PostalRoute`, `ChapterTag`. `PostalRoute` and `ChapterTag` read `CHAPTERS` and `ROUTE_*` from a `./timeline`. Either keep that shape or use the `Route` and `PaperTag` versions in `reference/PhotaCallReel.tsx`.
- `parts.tsx`, `types.ts`, `icons.tsx`: `HookTitle`, `Captions`, `Outlined`, `ChapterPill`.
- `brand.ts`: the ল্যাদখোর কোডার palette and fonts (Baloo Da 2, Noto Sans Bengali). It imports `../../config/theme` for `fonts.sans`. In another project, replace that with a plain font stack.
- `reference/`: the full দূরের ফোঁটা overlay (`PhotaCallReel.tsx`, `timeline.ts`), its cut lists and its PLAN. Copy its structure; write new beats.

On the author's PC, the originals live in `src/compositions/BijoyaReel`, `PujoSiteReel`, `LyadkhorBrand` and `PhotaCallReel`. A new reel there can import them directly instead of copying.

The overlay needs `@remotion/google-fonts` and `@remotion/noise`, at the project's exact Remotion version.
