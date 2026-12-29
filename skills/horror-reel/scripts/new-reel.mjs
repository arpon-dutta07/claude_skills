#!/usr/bin/env node
/**
 * Scaffold one horror reel and register it in src/Root.tsx.
 *
 *   node ~/.claude/skills/horror-reel/scripts/new-reel.mjs MyStory --script path/to/script-tagged.txt
 *
 * The script may carry voice tags ("[পিউ, চেঁচিয়ে] ...", "[থামো ১ সেকেন্ড]"). It is saved as
 * videos/<slug>/script-tagged.txt, and the reading copy with every [...] removed goes to
 * videos/<slug>/vo/script.txt. Creates src/compositions/<Name>/ (timeline, shots, component,
 * placeholder words and lines). Run from the Remotion repo root.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { fail, inRepo, slugOf } from "./lib.mjs";

inRepo();
const args = process.argv.slice(2);
const name = args[0];
const scriptAt = args.indexOf("--script");
const script = scriptAt === -1 ? null : args[scriptAt + 1];

if (!name || !/^[A-Z][A-Za-z0-9]*$/.test(name)) fail("Usage: new-reel.mjs <PascalCaseName> [--script file]");
if (script && !existsSync(script)) fail(`Script not found: ${script}`);

const slug = slugOf(name);
const dir = `src/compositions/${name}`;
if (existsSync(dir)) fail(`${dir} already exists.`);

let root = readFileSync("src/Root.tsx", "utf8");
const importMarker = "// @new-imports";
const registerMarker = "{/* @new-compositions";
if (!root.includes(importMarker) || !root.includes(registerMarker)) fail("Root.tsx has lost its @new-* markers (// @new-imports and {/* @new-compositions */}). Add them back first.");
if (root.includes(`id="${name}"`)) fail(`Composition ${name} is already registered.`);
if (!root.includes("HORROR_FPS")) root = root.replace(importMarker, `import { FPS as HORROR_FPS } from "./horror-kit/reel";\n${importMarker}`);

mkdirSync(dir, { recursive: true });
mkdirSync(`videos/${slug}/vo/transcripts`, { recursive: true });
if (script) {
  const tagged = readFileSync(script, "utf8");
  writeFileSync(`videos/${slug}/script-tagged.txt`, tagged);
  const reading = tagged
    .split(/\r?\n/)
    .filter((l) => !/^\s*\[থামো[^\]]*\]\s*$/.test(l))
    .map((l) => l.replace(/\[[^\]]*\]\s*/g, "").trimEnd())
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
  writeFileSync(`videos/${slug}/vo/script.txt`, reading + "\n");
}

writeFileSync(`${dir}/vo-words.json`, JSON.stringify([{ w: "…", s: 0, e: 2 }]));
writeFileSync(`${dir}/lines.json`, "[]\n");

writeFileSync(
  `${dir}/timeline.ts`,
  `import raw from "./vo-words.json";
import lines from "./lines.json";
import { reelTimeline, type Line, type VoWord } from "../../horror-kit/reel";

/** Script word that opens each shot (S01.. in Shots.tsx). */
const SHOT_WORDS = [0];

/** Hard cuts land closer to the word than dissolves do. */
const LATER = 3;
/** { shot index (S01 is 0): frames later than its word }, for a shot that opens inside a word. */
const EXTRA: Record<number, number> = {};

const base = reelTimeline(raw as VoWord[], SHOT_WORDS);
export const timeline = { ...base, shotStart: base.shotStart.map((s, i) => (i === 0 ? 0 : s + LATER + (EXTRA[i] ?? 0))) };
export const LINES = lines as Line[];
export const TOTAL_FRAMES = timeline.total;
`,
);

writeFileSync(
  `${dir}/Shots.tsx`,
  `import React from "react";
import { useShot } from "../../horror-kit/reel";
import { Room } from "../../horror-kit/horror";
import { Act, Cine, Dust, L, LIGHTS } from "../../horror-kit/cine";

// One shot per beat. Each opens on the script word listed in timeline.ts.

export const S01: React.FC = () => {
  const { f } = useShot();
  return (
    <Cine cam={{ at: [540, 760], z: 1.1, push: 1.2, ang: 12, angTo: -2, roll: -3, rollTo: 1 }} tint="#C3CCF2">
      <L d={700} cover blur={7}>
        <Room f={f} />
      </L>
      <L>
        <Act who="hero" light={LIGHTS.moon} p={{ x: 540, y: 740, s: 1.85, eyes: "wide", mouth: "line" }} />
      </L>
      <L d={-420}>
        <Dust />
      </L>
    </Cine>
  );
};

export const SHOTS = [S01];
`,
);

writeFileSync(
  `${dir}/${name}.tsx`,
  `import React from "react";
import { HorrorReel } from "../../horror-kit/reel";
import { PEOPLE, type Who } from "../../horror-kit/Toon";
import { SHOTS } from "./Shots";
import { LINES, timeline } from "./timeline";

/** Keys are the names used in the script's voice tags, so lines.json can find them. */
const CAST: Record<string, Who> = {
  hero: PEOPLE.bou,
};

/** Words that get the warm gradient in the captions (one or two per sentence at most). */
const KEYS: string[] = [];

/** Shot indexes (S01 is 0) that arrive in a dissolve: only into a memory. Everything else is a hard cut. */
const DISSOLVE: number[] = [];

export const ${name}: React.FC = () => <HorrorReel shots={SHOTS} tl={timeline} lines={LINES} cast={CAST} keys={KEYS} cuts={{ dissolve: DISSOLVE }} audio="audio/${slug}-vo.mp3" />;
`,
);

const frames = `${name.toUpperCase()}_FRAMES`;
writeFileSync(
  "src/Root.tsx",
  root
    .replace(importMarker, `import { ${name} } from "./compositions/${name}/${name}";\nimport { TOTAL_FRAMES as ${frames} } from "./compositions/${name}/timeline";\n${importMarker}`)
    .replace(registerMarker, `<Composition id="${name}" component={${name}} durationInFrames={${frames}} fps={HORROR_FPS} width={1080} height={1920} />\n      ${registerMarker}`),
);

console.log(`Scaffolded ${dir} and videos/${slug}. Next: voice into videos/${slug}/vo/, then vo.mjs ${name} <take>, then lines.mjs ${name}.`);
