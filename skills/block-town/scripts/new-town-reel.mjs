#!/usr/bin/env node
/**
 * Scaffold one block-town reel and register it in src/Root.tsx.
 *
 *   node ~/.claude/skills/block-town/scripts/new-town-reel.mjs MyTown --script path/to/script.txt
 *
 * Same file layout as story-reel (so its vo.mjs and check.mjs work unchanged), but the shots
 * use src/block3d and play through TownReel. Run from the Remotion project root.
 */
import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";

const fail = (m) => {
  console.error(`\n${m}\n`);
  process.exit(1);
};
const slugOf = (name) => name.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase();

if (!existsSync("src/story-kit/reel.tsx")) fail("src/story-kit not found. Install the story-reel kit first (story-reel SKILL.md, First run).");
if (!existsSync("src/block3d/Reel.tsx")) fail("src/block3d not found. Copy this skill's kit/ folder to src/block3d/ (SKILL.md, First run).");

const args = process.argv.slice(2);
const name = args[0];
const at = args.indexOf("--script");
const script = at === -1 ? null : args[at + 1];
if (!name || !/^[A-Z][A-Za-z0-9]*$/.test(name)) fail("Usage: new-town-reel.mjs <PascalCaseName> [--script file]");
if (script && !existsSync(script)) fail(`Script not found: ${script}`);

const slug = slugOf(name);
const dir = `src/compositions/${name}`;
if (existsSync(dir)) fail(`${dir} already exists.`);
const root = readFileSync("src/Root.tsx", "utf8");
const importMarker = "// @new-imports";
const registerMarker = "{/* @new-compositions";
if (!root.includes(importMarker) || !root.includes(registerMarker)) fail("Root.tsx has lost its @new-* markers.");
if (!root.includes("STORY_FPS")) fail("Root.tsx does not import STORY_FPS from ./story-kit/reel.");

mkdirSync(dir, { recursive: true });
mkdirSync(`videos/${slug}/vo/transcripts`, { recursive: true });
if (script) copyFileSync(script, `videos/${slug}/vo/script.txt`);
writeFileSync(`${dir}/vo-words.json`, JSON.stringify([{ w: "…", s: 0, e: 2 }]));

writeFileSync(
  `${dir}/timeline.ts`,
  `import raw from "./vo-words.json";
import { reelTimeline, type VoWord } from "../../story-kit/reel";

/** Script word that opens each shot. */
const SHOT_WORDS = [0];

export const words = raw as VoWord[];
export const timeline = reelTimeline(words, SHOT_WORDS);
export const { on, off } = timeline;
export const SHOT_START = timeline.shotStart;
export const TOTAL_FRAMES = timeline.total;
`,
);

writeFileSync(
  `${dir}/Shots.tsx`,
  `import React from "react";
import { useCurrentFrame } from "remotion";
import { Cam, CAMS } from "../../block3d/kit";
import { CAST, Person } from "../../block3d/Person";
import { House, Meter, Stage, Street } from "../../block3d/Sets";
import { HookCard } from "../../block3d/Overlay";

export const S1: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage light="day">
        <Cam pos={[CAMS.wide.pos[0], CAMS.wide.pos[1], CAMS.wide.pos[2] - f * 0.05]} look={CAMS.wide.look} />
        <Street />
        <House x={0} color="#9CC4B0" floors={2} />
        <Meter position={[0, 9.4, 2.0]} value={0} on={false} s={1.6} />
        <Person look={CAST.boy} position={[0, 0, 2.4]} />
      </Stage>
      <HookCard lines={["এই শহরে,", "…"]} accent={1} />
    </>
  );
};
`,
);

writeFileSync(
  `${dir}/${name}.tsx`,
  `import React from "react";
import { TownReel } from "../../block3d/Reel";
import { S1 } from "./Shots";
import { timeline, words } from "./timeline";

const SHOTS = [S1];

/** captionY: caption top per shot index where 1500 would cover a face. noCaption: shots with captions off. */
export const ${name}: React.FC = () => (
  <TownReel shots={SHOTS} timeline={timeline} words={words} audio="audio/${slug}-vo.mp3" captionY={{ 0: 1120 }} />
);
`,
);

const frames = `${name.toUpperCase()}_FRAMES`;
writeFileSync(
  "src/Root.tsx",
  root
    .replace(importMarker, `import { ${name} } from "./compositions/${name}/${name}";\nimport { TOTAL_FRAMES as ${frames} } from "./compositions/${name}/timeline";\n${importMarker}`)
    .replace(registerMarker, `<Composition id="${name}" component={${name}} durationInFrames={${frames}} fps={STORY_FPS} width={1080} height={1920} />\n      ${registerMarker}`),
);
console.log(`Scaffolded ${dir} and videos/${slug}. Next: VO (story-reel references/vo.md), then story-reel's vo.mjs ${name} <take>.`);
