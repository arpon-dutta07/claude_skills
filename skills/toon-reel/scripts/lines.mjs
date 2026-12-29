#!/usr/bin/env node
/**
 * Who says which words.
 *
 *   node <skill>/scripts/lines.mjs <Name>
 *
 * Reads videos/<slug>/script-tagged.txt (new-reel.mjs saves it): the script with voice tags at the start of a line,
 * "[পিউ, খুশিতে চেঁচিয়ে] সৌম্য! ..." (the name is the part before the comma). Lines without a
 * tag are narration; "[থামো ...]" lines are skipped. Writes src/compositions/<Name>/lines.json,
 * [{ from, to, who }] in script-word indexes, and checks the word count against vo-words.json.
 */
import { existsSync, readFileSync, writeFileSync } from "node:fs";

const name = process.argv[2];
if (!name) {
  console.error("Usage: lines.mjs <Name>");
  process.exit(1);
}
const slug = name.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase();
const src = `videos/${slug}/script-tagged.txt`;
const dir = `src/compositions/${name}`;
if (!existsSync(src)) {
  console.error(`Missing ${src}`);
  process.exit(1);
}
const lines = [];
let i = 0;
for (const raw of readFileSync(src, "utf8").split(/\r?\n/)) {
  const line = raw.trim();
  if (!line || /^\[থামো/.test(line)) continue;
  const m = line.match(/^\[([^\]]+)\]\s*(.*)$/);
  const text = m ? m[2] : line;
  const n = text.split(/\s+/).filter(Boolean).length;
  if (m) lines.push({ from: i, to: i + n - 1, who: m[1].split(",")[0].trim() });
  i += n;
}
const words = existsSync(`${dir}/vo-words.json`) ? JSON.parse(readFileSync(`${dir}/vo-words.json`, "utf8")) : null;
if (words && words.length !== i) {
  console.error(`Word count differs: tagged script has ${i}, vo-words.json has ${words.length}. Fix the tagged script.`);
  process.exit(1);
}
writeFileSync(`${dir}/lines.json`, JSON.stringify(lines, null, 1) + "\n");
const who = [...new Set(lines.map((l) => l.who))];
console.log(`${lines.length} spoken lines, ${i} words. Cast keys: ${who.join(", ")}`);
