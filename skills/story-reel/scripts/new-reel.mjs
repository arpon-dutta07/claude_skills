#!/usr/bin/env node
/**
 * Scaffold one story reel and register it in src/Root.tsx.
 *
 *   node ~/.claude/skills/story-reel/scripts/new-reel.mjs MyStory --script path/to/script.txt
 *
 * Creates src/compositions/<Name>/ (timeline, shots, component, placeholder word list) and
 * videos/<slug>/{vo/transcripts,storyboard}. Run from the Remotion repo root.
 */
import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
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

const root = readFileSync("src/Root.tsx", "utf8");
const importMarker = "// @new-imports";
const registerMarker = "{/* @new-compositions";
if (!root.includes(importMarker) || !root.includes(registerMarker)) fail("Root.tsx has lost its @new-* markers.");
if (!root.includes("STORY_FPS")) fail("Root.tsx does not import STORY_FPS from ./story-kit/reel.");
if (root.includes(`id="${name}"`)) fail(`Composition ${name} is already registered.`);

mkdirSync(dir, { recursive: true });
mkdirSync(`videos/${slug}/vo/transcripts`, { recursive: true });
mkdirSync(`videos/${slug}/storyboard`, { recursive: true });
if (script) copyFileSync(script, `videos/${slug}/vo/script.txt`);

writeFileSync(`${dir}/vo-words.json`, JSON.stringify([{ w: "…", s: 0, e: 2 }]));

writeFileSync(
  `${dir}/timeline.ts`,
  `import raw from "./vo-words.json";
import { reelTimeline, type VoWord } from "../../story-kit/reel";

/** Script word that opens each shot. */
const SHOT_WORDS = [0];

export const timeline = reelTimeline(raw as VoWord[], SHOT_WORDS);
export const { on, off } = timeline;
export const SHOT_START = timeline.shotStart;
export const TOTAL_FRAMES = timeline.total;
`,
);

writeFileSync(
  `${dir}/Shots.tsx`,
  `import React from "react";
import { useCurrentFrame } from "remotion";
import { Art } from "../../story-kit/style";
import { Puppet } from "../../story-kit/Puppet";
import { Floor } from "../../story-kit/Props";
import { Say, blinking, sway } from "../../story-kit/anim";

export const S1: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <>
      <Art>
        <Floor />
        <Puppet
          x={540}
          y={1215 + sway(f) * 2}
          tilt={sway(f, 150) * 2}
          eyes={blinking(f, "s1") ? "closed" : "dot"}
        />
      </Art>
      <Say from={0} y={316} text="…" still />
    </>
  );
};
`,
);

writeFileSync(
  `${dir}/${name}.tsx`,
  `import React from "react";
import { Reel } from "../../story-kit/reel";
import { S1 } from "./Shots";
import { timeline } from "./timeline";

const SHOTS = [S1];

export const ${name}: React.FC = () => <Reel shots={SHOTS} timeline={timeline} audio="audio/${slug}-vo.mp3" />;
`,
);

const frames = `${name.toUpperCase()}_FRAMES`;
writeFileSync(
  "src/Root.tsx",
  root
    .replace(
      importMarker,
      `import { ${name} } from "./compositions/${name}/${name}";\nimport { TOTAL_FRAMES as ${frames} } from "./compositions/${name}/timeline";\n${importMarker}`,
    )
    .replace(
      registerMarker,
      `<Composition id="${name}" component={${name}} durationInFrames={${frames}} fps={STORY_FPS} width={1080} height={1920} />\n      ${registerMarker}`,
    ),
);

console.log(`Scaffolded ${dir} and videos/${slug}. Next: VO into videos/${slug}/vo/, then vo.mjs ${name} <take>.`);
