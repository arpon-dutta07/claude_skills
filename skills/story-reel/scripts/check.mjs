#!/usr/bin/env node
/**
 * Catches the mistakes a still cannot show.
 *
 *   node ~/.claude/skills/story-reel/scripts/check.mjs MyStory
 *
 * Errors (exit 1): an on-screen word that is not the VO's word at that index, shots out of
 * order, shot count not matching SHOT_WORDS.
 * Warnings: a hook that is not readable on frame 0, a word that lands inside the next dissolve
 * and is never really seen, shots too short to read or long enough to go stale.
 */
import { readFileSync } from "node:fs";
import { FADE, FPS, fail, loadReel } from "./lib.mjs";

const name = process.argv[2];
if (!name) fail("Usage: check.mjs <Name>");
const reel = loadReel(name);
const { words, shotWords, on, shotStart, total, dir } = reel;
const src = readFileSync(`${dir}/Shots.tsx`, "utf8");

const errors = [];
const warnings = [];
const norm = (x) => x.replace(/[*~^।,?!'’"‘“”—]/g, "");

for (let i = 1; i < shotWords.length; i++) {
  if (shotWords[i] <= shotWords[i - 1]) errors.push(`SHOT_WORDS out of order at ${shotWords[i]}`);
}

const shots = [...src.matchAll(/export const S(\d+)\b/g)];
if (shots.length !== shotWords.length) {
  errors.push(`${shots.length} shots in Shots.tsx but ${shotWords.length} entries in SHOT_WORDS`);
}

let lines = 0;
shots.forEach((shot, s) => {
  const body = src.slice(shot.index, shots[s + 1]?.index);
  const n = Number(shot[1]);
  for (const m of body.matchAll(/<Say\b[^>]*?\bfrom=\{(\d+)\}[^>]*?\btext=(?:"([^"]*)"|\{`([^`]*)`\})[^>]*>/gs)) {
    lines += 1;
    const from = Number(m[1]);
    const tokens = (m[2] ?? m[3]).split("|").join(" ").split(" ");
    tokens.forEach((t, i) => {
      const vo = words[from + i];
      if (!vo) errors.push(`S${n}: "${t}" is past the end of the script`);
      else if (norm(t) !== norm(vo.w)) errors.push(`S${n}: word ${from + i} is "${vo.w}" in the VO, "${t}" on screen`);
      if (/.[*~^]./.test(t)) errors.push(`S${n}: stray mark inside "${t}"`);
    });
    const last = from + tokens.length - 1;
    const next = shotStart[n];
    if (next !== undefined && words[last] && on(last) > next - FADE) {
      warnings.push(`S${n}: "${words[last].w}" lands in the dissolve, so it is never seen. Move it to the next shot.`);
    }
    if (n === 1 && from === 0 && !/\bstill\b/.test(m[0])) {
      warnings.push(`S1: the hook is timed, so frame 0 shows no text. Add \`still\`.`);
    }
  }
});

shotStart.forEach((start, i) => {
  const seconds = ((shotStart[i + 1] ?? total) - start) / FPS;
  if (seconds < 1.2) warnings.push(`S${i + 1}: ${seconds.toFixed(1)} s is too short to read`);
  if (seconds > 8) warnings.push(`S${i + 1}: ${seconds.toFixed(1)} s, split it or make sure something changes every 2 s`);
});

for (const w of warnings) console.log(`warn   ${w}`);
for (const e of errors) console.log(`ERROR  ${e}`);
console.log(`${lines} Say lines, ${shots.length} shots, ${(total / FPS).toFixed(1)} s, ${errors.length} errors, ${warnings.length} warnings`);
process.exit(errors.length ? 1 : 0);
