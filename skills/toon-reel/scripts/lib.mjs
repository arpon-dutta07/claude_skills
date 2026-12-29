// Shared by the toon-reel tools. Run every tool from the Remotion repo root.
import { existsSync, readFileSync } from "node:fs";

// Mirrors src/toon-kit/reel.tsx.
export const FPS = 30;
export const LEAD = 6;
export const FADE = 6;
export const TAIL = 24;

export const fail = (message) => {
  console.error(`\n${message}\n`);
  process.exit(1);
};

export const inRepo = () => {
  if (!existsSync("src/toon-kit/reel.tsx")) {
    fail("Run this from your Remotion project root. src/toon-kit/reel.tsx not found: copy the skill's kit/ folder to src/toon-kit first (see SKILL.md, First run).");
  }
};

export const slugOf = (name) => name.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase();

/** The numbers reel.tsx would compute, read straight from the reel's own files. */
export const loadReel = (name) => {
  inRepo();
  const dir = `src/compositions/${name}`;
  if (!existsSync(`${dir}/timeline.ts`)) fail(`${dir}/timeline.ts not found.`);
  const words = JSON.parse(readFileSync(`${dir}/vo-words.json`, "utf8"));
  const found = readFileSync(`${dir}/timeline.ts`, "utf8").match(/SHOT_WORDS\s*=\s*\[([^\]]*)\]/);
  if (!found) fail(`SHOT_WORDS not found in ${dir}/timeline.ts.`);
  const shotWords = found[1].split(",").map((x) => x.trim()).filter(Boolean).map(Number);
  const on = (i) => Math.round(words[i].s * FPS);
  const off = (i) => Math.round(words[i].e * FPS);
  const shotStart = shotWords.map((w, i) => (i === 0 ? 0 : on(w) - LEAD));
  return { dir, words, shotWords, on, off, shotStart, total: off(words.length - 1) + TAIL };
};
