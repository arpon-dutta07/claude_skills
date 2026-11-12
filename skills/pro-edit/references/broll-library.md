# B-roll library

One folder of reusable clips (stock, the user's own shots, screen recordings), indexed once and then searched by meaning at stage 6.

## Where

Ask the user for the folder the first time (for example `D:\broll`) and record it in the global `~/.claude/CLAUDE.md` under the video section so every project finds it. Subfolders are fine.

## Index it

```bash
node <SKILL_DIR>/scripts/watch.mjs --library "<folder>"
```

This writes `<folder>/_index/`. Each row of `sheets/sheet_NNN.jpg` is one clip at 10%, 50% and 90% of its length, and `catalog.json` maps sheet rows to files with their duration, size and orientation.

Read every sheet and write `<folder>/_index/index.md`, one line per clip:

```md
| file | sec | orient | what's in it | mood / light | good for |
| city/kolkata-tram-01.mp4 | 8.2 | landscape | yellow tram passing, evening street | warm, busy | Kolkata, travel, "everyday life" |
```

Write what's literally visible plus two or three uses. Don't guess at things the frames don't show.

## Keep it fresh

When clips are added, run the command again. It rebuilds the sheets. Keep the existing `index.md` lines, and add lines only for the files in `catalog.json` that aren't in it yet.

## Pick from it (stage 6)

Search `index.md` for the beat's words and meaning. Shortlist up to three clips, then look at their sheet rows before choosing. A cutaway is 1.5–4 s, starts on a word and never covers the speaker's punchline. A landscape clip in a portrait edit sits in a card inside the free zone, because the owner's footage is never cropped. The B-roll clip itself may be trimmed or cropped.
