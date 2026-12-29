#!/usr/bin/env node
/**
 * Scaffold one toon reel and register it in src/Root.tsx.
 *
 *   node ~/.claude/skills/toon-reel/scripts/new-reel.mjs MyStory --script path/to/script-tagged.txt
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
if (!root.includes("TOON_FPS")) root = root.replace(importMarker, `import { FPS as TOON_FPS } from "./toon-kit/reel";\n${importMarker}`);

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
import { reelTimeline, type Line, type VoWord } from "../../toon-kit/reel";

/** Script word that opens each shot (S01.. in Shots.tsx). */
const SHOT_WORDS = [0];

export const timeline = reelTimeline(raw as VoWord[], SHOT_WORDS);
export const LINES = lines as Line[];
export const TOTAL_FRAMES = timeline.total;
`,
);

writeFileSync(
  `${dir}/Shots.tsx`,
  `import React from "react";
import { Fig, Scene, useShot } from "../../toon-kit/reel";
import { Living } from "../../toon-kit/sets";

// One shot per beat. Each opens on the script word listed in timeline.ts.

export const S01: React.FC = () => {
  const { f } = useShot();
  return (
    <Scene bg={<Living f={f} />} cam={{ z: 1.02, push: 0.06 }}>
      <Fig who="hero" p={{ x: 540, y: 730, s: 1.85, eyes: "open", mouth: "smile" }} />
    </Scene>
  );
};

export const SHOTS = [S01];
`,
);

writeFileSync(
  `${dir}/${name}.tsx`,
  `import React from "react";
import { ToonReel } from "../../toon-kit/reel";
import { PEOPLE, type Who } from "../../toon-kit/Toon";
import { SHOTS } from "./Shots";
import { LINES, timeline } from "./timeline";

/** Keys are the names used in the script's voice tags, so lines.json can find them. */
const CAST: Record<string, Who> = {
  hero: PEOPLE.bou,
};

/** Words that get the warm gradient in the captions (one or two per sentence at most). */
const KEYS: string[] = [];

export const ${name}: React.FC = () => <ToonReel shots={SHOTS} tl={timeline} lines={LINES} cast={CAST} keys={KEYS} audio="audio/${slug}-vo.mp3" />;
`,
);

const frames = `${name.toUpperCase()}_FRAMES`;
writeFileSync(
  "src/Root.tsx",
  root
    .replace(importMarker, `import { ${name} } from "./compositions/${name}/${name}";\nimport { TOTAL_FRAMES as ${frames} } from "./compositions/${name}/timeline";\n${importMarker}`)
    .replace(registerMarker, `<Composition id="${name}" component={${name}} durationInFrames={${frames}} fps={TOON_FPS} width={1080} height={1920} />\n      ${registerMarker}`),
);

console.log(`Scaffolded ${dir} and videos/${slug}. Next: voice into videos/${slug}/vo/, then vo.mjs ${name} <take>, then lines.mjs ${name}.`);
