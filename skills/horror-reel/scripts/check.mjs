#!/usr/bin/env node
/**
 * Catches what a still cannot show, for a horror reel.
 *
 *   node ~/.claude/skills/horror-reel/scripts/check.mjs MyStory
 *
 * Errors (exit 1): shots out of order, shot count not matching SHOT_WORDS, lines.json missing or
 * pointing past the script, a speaker in lines.json who is not in the reel's CAST.
 * Warnings: shots too short to read or long enough to go stale, a speaker's line that starts
 * inside a dissolve.
 */
import { existsSync, readFileSync } from "node:fs";
import { FADE, FPS, fail, loadReel } from "./lib.mjs";

const name = process.argv[2];
if (!name) fail("Usage: check.mjs <Name>");
const reel = loadReel(name);
const { words, shotWords, on, shotStart, total, dir } = reel;
const src = readFileSync(`${dir}/Shots.tsx`, "utf8");
const comp = readFileSync(`${dir}/${name}.tsx`, "utf8");

const errors = [];
const warnings = [];

// by start frame, not by word: two shots may share a word when EXTRA opens the second one later
for (let i = 1; i < shotWords.length; i++) {
  if (shotStart[i] <= shotStart[i - 1]) errors.push(`SHOT_WORDS out of order at ${shotWords[i]}`);
}
const shots = [...src.matchAll(/export const S(\d+)\b/g)];
if (shots.length !== shotWords.length) errors.push(`${shots.length} shots in Shots.tsx but ${shotWords.length} entries in SHOT_WORDS`);

if (!existsSync(`${dir}/lines.json`)) errors.push("lines.json missing: run lines.mjs");
else {
  const lines = JSON.parse(readFileSync(`${dir}/lines.json`, "utf8"));
  for (const l of lines) {
    if (l.to >= words.length) errors.push(`line ${l.from}-${l.to} (${l.who}) runs past the script`);
    if (!new RegExp(`["']?${l.who}["']?\\s*:`).test(comp)) errors.push(`"${l.who}" speaks in lines.json but is not a key in CAST`);
    const s = shotStart.findIndex((st, i) => on(l.from) >= st && on(l.from) < (shotStart[i + 1] ?? total));
    const next = shotStart[s + 1];
    if (next !== undefined && on(l.from) > next - FADE * 2) warnings.push(`${l.who}'s line at word ${l.from} starts inside a dissolve`);
  }
}

shotStart.forEach((start, i) => {
  const seconds = ((shotStart[i + 1] ?? total) - start) / FPS;
  if (seconds < 0.75) warnings.push(`S${String(i + 1).padStart(2, "0")}: ${seconds.toFixed(1)} s is too short to read`);
  if (seconds > 3.5) warnings.push(`S${String(i + 1).padStart(2, "0")}: ${seconds.toFixed(1)} s, split it or make sure the camera or the figure changes in it`);
});

for (const w of warnings) console.log(`warn   ${w}`);
for (const e of errors) console.log(`ERROR  ${e}`);
console.log(`${shots.length} shots, ${(total / FPS).toFixed(1)} s, ${errors.length} errors, ${warnings.length} warnings`);
process.exit(errors.length ? 1 : 0);
