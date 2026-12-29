#!/usr/bin/env node
/**
 * Turns one VO take into everything the reel reads:
 *
 *   node ~/.claude/skills/horror-reel/scripts/vo.mjs MyStory take2 --pause "কাটলেন না।=1.0"
 *   node ~/.claude/skills/horror-reel/scripts/vo.mjs MyStory take1 --dry
 *
 * Reads videos/<slug>/vo/{script.txt,<take>.mp3,transcripts/<take>.json}.
 * 1. Aligns the script's words to the Scribe word times. Scribe writes some words in Latin or
 *    spells them differently, so exact matches are the anchors and the rest are interpolated.
 * 2. Opens a silent beat after each --pause phrase and shifts every later word.
 * 3. Writes src/compositions/<Name>/vo-words.json, public/audio/<slug>-vo.mp3 and
 *    videos/<slug>/vo/words.txt (index, seconds, word: what shot planning reads).
 *
 * --dry prints the take's numbers and writes nothing, for comparing takes.
 */
import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { fail, inRepo, slugOf } from "./lib.mjs";

inRepo();
const args = process.argv.slice(2);
const [name, take] = args;
if (!name || !take) fail('Usage: vo.mjs <Name> <take> [--pause "phrase=seconds"]... [--dry]');
const dry = args.includes("--dry");
const pauses = args
  .flatMap((a, i) => (a === "--pause" ? [args[i + 1]] : []))
  .map((p) => {
    const at = p.lastIndexOf("=");
    return { phrase: p.slice(0, at).trim().split(/\s+/), sec: Number(p.slice(at + 1)) };
  });

const slug = slugOf(name);
const dir = `videos/${slug}/vo`;
for (const file of [`${dir}/script.txt`, `${dir}/${take}.mp3`, `${dir}/transcripts/${take}.json`]) {
  if (!existsSync(file)) fail(`Missing ${file}`);
}

const clean = (s) => s.replace(/[।,?!'’"‘“”.—-]/g, "").trim();
const script = readFileSync(`${dir}/script.txt`, "utf8")
  .split(/\s+/)
  .filter(Boolean)
  .map((w) => ({ w: w.replace(/^'|'$/g, ""), k: clean(w) }));

const scribe = JSON.parse(readFileSync(`${dir}/transcripts/${take}.json`, "utf8"))
  .words.filter((x) => x.type === "word")
  .map((x) => ({ k: clean(x.text), s: x.start, e: x.end }));

// Longest common subsequence of exact word matches gives the anchors.
const n = script.length;
const m = scribe.length;
const dp = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0));
for (let i = n - 1; i >= 0; i--) {
  for (let j = m - 1; j >= 0; j--) {
    dp[i][j] = script[i].k === scribe[j].k ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
  }
}
const pairs = [];
for (let i = 0, j = 0; i < n && j < m; ) {
  if (script[i].k === scribe[j].k) pairs.push([i++, j++]);
  else if (dp[i + 1][j] >= dp[i][j + 1]) i++;
  else j++;
}

const out = script.map((x) => ({ w: x.w, s: -1, e: -1 }));
for (const [i, j] of pairs) {
  out[i].s = scribe[j].s;
  out[i].e = scribe[j].e;
}

// Words Scribe spelled differently (কোনও / কোনো) still have real times: use them inside each gap.
const anchors = [[-1, -1], ...pairs, [n, m]];
for (let p = 1; p < anchors.length; p++) {
  const [i0, j0] = anchors[p - 1];
  const [i1, j1] = anchors[p];
  const nw = i1 - i0 - 1;
  const ns = j1 - j0 - 1;
  if (!nw || !ns) continue;
  if (nw === ns) {
    for (let k = 1; k <= nw; k++) {
      out[i0 + k].s = scribe[j0 + k].s;
      out[i0 + k].e = scribe[j0 + k].e;
    }
    continue;
  }
  const t0 = scribe[j0 + 1].s;
  const t1 = scribe[j1 - 1].e;
  const total = script.slice(i0 + 1, i1).reduce((a, x) => a + x.k.length, 0);
  let t = t0;
  for (let k = i0 + 1; k < i1; k++) {
    const d = ((t1 - t0) * script[k].k.length) / total;
    out[k].s = t;
    out[k].e = t + d;
    t += d;
  }
}

// Unmatched runs share the time between their neighbours, weighted by word length.
for (let i = 0; i < n; i++) {
  if (out[i].s >= 0) continue;
  let b = i;
  while (b < n && out[b].s < 0) b++;
  const t0 = i > 0 ? out[i - 1].e : scribe[0].s;
  const t1 = b < n ? out[b].s : scribe[m - 1].e;
  const total = script.slice(i, b).reduce((a, x) => a + x.k.length, 0);
  let t = t0;
  for (let k = i; k < b; k++) {
    const d = ((t1 - t0) * script[k].k.length) / total;
    out[k].s = t;
    out[k].e = t + d;
    t += d;
  }
  i = b - 1;
}

const speech = out[n - 1].e - out[0].s;
let gap = 0;
for (let i = 1; i < n; i++) gap = Math.max(gap, out[i].s - out[i - 1].e);
console.log(
  `${take}: ${pairs.length}/${n} words matched (${((pairs.length / n) * 100).toFixed(0)}%), ` +
    `${speech.toFixed(1)} s of speech, ${((n / speech) * 60).toFixed(0)} wpm, longest gap ${gap.toFixed(2)} s`,
);
if (dry) process.exit(0);

// Scribe can stretch a word's end across the gap after it, so a cut placed from word times can
// land on the next word's first sound and leave it alone inside the silent beat. Cut in the real
// silence, and take the word's end from it too.
const quiet = () => {
  const log = spawnSync(
    "ffmpeg",
    ["-hide_banner", "-nostats", "-i", `${dir}/${take}.mp3`, "-af", "silencedetect=noise=-38dB:d=0.15", "-f", "null", "-"],
    { encoding: "utf8" },
  ).stderr;
  const ends = [...log.matchAll(/silence_end: ([\d.]+)/g)].map((x) => Number(x[1]));
  return [...log.matchAll(/silence_start: ([\d.]+)/g)]
    .map((x, i) => ({ s: Number(x[1]), e: ends[i] }))
    .filter((x) => x.e !== undefined);
};
const gaps = pauses.length ? quiet() : [];

// Cut points, in the take's own clock, before anything shifts.
const cuts = pauses
  .map(({ phrase, sec }) => {
    const hit = out.findIndex((_, i) => phrase.every((p, k) => out[i + k] && clean(out[i + k].w) === clean(p)));
    if (hit === -1) fail(`--pause phrase not found in the script: ${phrase.join(" ")}`);
    const last = hit + phrase.length - 1;
    if (last + 1 >= n) fail(`--pause phrase is the end of the script: ${phrase.join(" ")}`);
    const gap = gaps
      .filter((g) => g.e > out[last].s && g.s < out[last + 1].s + 0.15)
      .sort((a, b) => b.e - b.s - (a.e - a.s))[0];
    if (!gap) return { last, sec, at: (out[last].e + out[last + 1].s) / 2 };
    out[last].e = Math.min(out[last].e, gap.s + 0.05);
    out[last + 1].s = Math.min(out[last + 1].s, gap.e);
    return { last, sec, at: (gap.s + gap.e) / 2 };
  })
  .sort((a, b) => a.at - b.at);

for (const { last, sec } of cuts) {
  for (let i = last + 1; i < n; i++) {
    out[i].s += sec;
    out[i].e += sec;
  }
}

const round = (v) => Math.round(v * 1000) / 1000;
const words = out.map((x) => ({ w: x.w, s: round(x.s), e: round(x.e) }));
writeFileSync(`src/compositions/${name}/vo-words.json`, JSON.stringify(words, null, 0));
writeFileSync(`${dir}/words.txt`, `${words.map((x, i) => `${i}\t${x.s.toFixed(2)}\t${x.w}`).join("\n")}\n`);

const edges = [0, ...cuts.map((c) => c.at)];
const parts = edges.map((from, i) => {
  const trim = i + 1 < edges.length ? `atrim=${from}:${edges[i + 1]}` : `atrim=${from}`;
  const delay = i === 0 ? "" : `,adelay=${cuts[i - 1].sec * 1000}:all=1`;
  return `[0:a]${trim},asetpts=PTS-STARTPTS${delay}[s${i}];`;
});
const labels = edges.map((_, i) => `[s${i}]`).join("");
execFileSync(
  "ffmpeg",
  [
    "-v", "error", "-y", "-i", `${dir}/${take}.mp3`,
    "-filter_complex",
    `${parts.join("")}${labels}concat=n=${edges.length}:v=0:a=1,loudnorm=I=-15:TP=-1.5:LRA=11[o]`,
    "-map", "[o]", "-ar", "44100", "-b:a", "192k", `public/audio/${slug}-vo.mp3`,
  ],
  { stdio: "inherit" },
);

console.log(
  `Wrote vo-words.json, public/audio/${slug}-vo.mp3, ${dir}/words.txt. ` +
    `Last word ends ${words[n - 1].e.toFixed(2)} s.${cuts
      .map((c, i) => ` Pause at ${(c.at + cuts.slice(0, i).reduce((a, x) => a + x.sec, 0)).toFixed(2)} s.`)
      .join("")}`,
);
