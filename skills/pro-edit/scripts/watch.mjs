#!/usr/bin/env node
// watch.mjs: look at a video the way an editor scrubs it.
//
// Video mode (one file): samples frames at --fps, tiles them into contact
// sheets, and writes index.md + info.json with the probe facts that bite
// (rotation, audio start offset, source size and fps).
//   node watch.mjs <video> [--out dir] [--fps 1] [--start s] [--end s]
//                  [--grid 6] [--cell px] [--cols n] [--rows n]
//
// Library mode (a folder of B-roll): 3 frames per clip (10%, 50%, 90%), one
// clip per sheet row, plus catalog.json, ready for an index.md.
//   node watch.mjs --library <folder> [--out dir]
//
// Needs ffmpeg and ffprobe on PATH. No npm dependencies.

import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { basename, dirname, extname, join, resolve } from "node:path";

const VIDEO_EXT = new Set([".mp4", ".mov", ".m4v", ".mkv", ".webm", ".avi"]);

function parseArgs(argv) {
  const opts = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (!a.startsWith("--")) {
      opts._.push(a);
      continue;
    }
    const key = a.slice(2);
    const next = argv[i + 1];
    if (next === undefined || next.startsWith("--")) {
      opts[key] = true;
    } else {
      opts[key] = next;
      i++;
    }
  }
  return opts;
}

function run(cmd, args) {
  const r = spawnSync(cmd, args, { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
  if (r.error) throw new Error(`${cmd} could not start (${r.error.message}). Is it on PATH?`);
  if (r.status !== 0) throw new Error(`${cmd} exited ${r.status}:\n${(r.stderr || "").slice(-2000)}`);
  return r.stdout;
}

function probe(src) {
  const j = JSON.parse(run("ffprobe", ["-v", "error", "-show_format", "-show_streams", "-of", "json", src]));
  const v = j.streams.find((s) => s.codec_type === "video");
  if (!v) throw new Error(`No video stream in ${src}`);
  const a = j.streams.find((s) => s.codec_type === "audio");
  const sideRot = (v.side_data_list || []).find((d) => d.rotation !== undefined)?.rotation;
  const rotation = Number(v.tags?.rotate ?? sideRot ?? 0);
  const swap = Math.abs(rotation) % 180 === 90;
  const [num, den] = String(v.avg_frame_rate || v.r_frame_rate).split("/").map(Number);
  const videoStart = Number(v.start_time ?? 0);
  const audioStart = a ? Number(a.start_time ?? 0) : null;
  return {
    width: swap ? v.height : v.width,
    height: swap ? v.width : v.height,
    rotation,
    fps: den ? Math.round((num / den) * 1000) / 1000 : num,
    duration: Number(j.format.duration ?? v.duration),
    codec: v.codec_name,
    hasAudio: Boolean(a),
    videoStartTime: videoStart,
    audioStartTime: audioStart,
    // Add this to every transcript time taken from the extracted audio.
    audioOffset: a ? Math.round((audioStart - videoStart) * 1000) / 1000 : null,
  };
}

const fmt = (t) => {
  const m = Math.floor(t / 60);
  const s = (t - m * 60).toFixed(1).padStart(4, "0");
  return `${m}:${s}`;
};

function freshDir(dir) {
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(dir, { recursive: true });
}

function watchVideo(src, opts) {
  const info = probe(src);
  const portrait = info.height > info.width;
  const sampleFps = Number(opts.fps ?? 1);
  const start = Number(opts.start ?? 0);
  const end = Math.min(Number(opts.end ?? info.duration), info.duration);
  const grid = opts.grid ? Number(opts.grid) : 0;
  const cell = Number(opts.cell ?? (portrait ? 216 : 320));
  const cols = Number(opts.cols ?? (portrait ? 8 : 6));
  const rows = Number(opts.rows ?? (portrait ? 2 : 4));
  const name = basename(src, extname(src));
  const out = resolve(opts.out ?? join(dirname(src), "edit", "watch", name));
  const framesDir = join(out, "frames");
  const sheetsDir = join(out, "sheets");
  freshDir(framesDir);
  freshDir(sheetsDir);

  const vf = [`fps=${sampleFps}`, `scale=${cell}:-2`];
  if (grid) vf.push(`drawgrid=w=iw/${grid}:h=ih/${grid}:t=1:c=yellow@0.85`);
  run("ffmpeg", [
    "-hide_banner", "-loglevel", "error", "-y",
    "-ss", String(start), "-t", String(end - start), "-i", src,
    "-vf", vf.join(","), "-q:v", "3", join(framesDir, "f_%05d.jpg"),
  ]);
  const frames = readdirSync(framesDir).filter((f) => f.endsWith(".jpg")).sort();
  if (frames.length === 0) throw new Error("No frames extracted. Check --start/--end.");

  run("ffmpeg", [
    "-hide_banner", "-loglevel", "error", "-y",
    "-i", join(framesDir, "f_%05d.jpg"),
    "-vf", `tile=${cols}x${rows}:padding=6:margin=6:color=0x1e1e1e`,
    "-q:v", "3", join(sheetsDir, "sheet_%03d.jpg"),
  ]);
  const sheetFiles = readdirSync(sheetsDir).filter((f) => f.endsWith(".jpg")).sort();
  const perSheet = cols * rows;
  const sheets = sheetFiles.map((file, s) => {
    const first = s * perSheet;
    const last = Math.min(first + perSheet, frames.length) - 1;
    return { file: `sheets/${file}`, from: start + first / sampleFps, to: start + last / sampleFps, cells: last - first + 1 };
  });

  const warnings = [];
  if (info.audioOffset !== null && Math.abs(info.audioOffset) >= 0.02) {
    warnings.push(
      `Audio starts ${info.audioOffset} s after the video. Add ${info.audioOffset} s to every transcript time taken from the extracted audio before timing captions or cuts.`,
    );
  }
  if (info.rotation) warnings.push(`Rotation flag ${info.rotation} degrees: width/height above are as displayed.`);
  if (!info.hasAudio) warnings.push("No audio stream.");

  const meta = { source: resolve(src), ...info, sampleFps, start, end, grid, cols, rows, frames: frames.length, sheets, warnings };
  writeFileSync(join(out, "info.json"), JSON.stringify(meta, null, 2));

  const lines = [
    `# Watch: ${basename(src)}`,
    "",
    `Source ${info.width}x${info.height} @ ${info.fps} fps, ${info.duration.toFixed(2)} s, ${portrait ? "portrait" : "landscape"}. Audio: ${info.hasAudio ? `yes, offset ${info.audioOffset} s` : "none"}.`,
    `Sampled ${frames.length} frames at ${sampleFps} fps from ${fmt(start)} to ${fmt(end)}.`,
    `Each sheet is ${cols} columns x ${rows} rows, read left to right, top to bottom. Counting the first cell as 0, cell i of a sheet is at (sheet "from" + i / ${sampleFps}) s, give or take ${(0.5 / sampleFps).toFixed(2)} s.`,
    grid ? `Each frame carries a ${grid}x${grid} yellow grid: column 1 is left, row 1 is top. Cell (c, r) spans x ${"(c-1)/" + grid}..${"c/" + grid}, y ${"(r-1)/" + grid}..${"r/" + grid} of the frame.` : "",
    "",
    ...warnings.map((w) => `**Warning:** ${w}`),
    warnings.length ? "" : "",
    "| Sheet | From | To | Frames |",
    "| --- | --- | --- | --- |",
    ...sheets.map((s) => `| ${s.file} | ${fmt(s.from)} | ${fmt(s.to)} | ${s.cells} |`),
    "",
    "Single frames for a closer look are in `frames/` (f_00001.jpg is the first sample).",
  ].filter((l, i, arr) => !(l === "" && arr[i - 1] === ""));
  writeFileSync(join(out, "index.md"), lines.join("\n") + "\n");
  console.log(`watch: ${frames.length} frames, ${sheets.length} sheets -> ${out}`);
  for (const w of warnings) console.log(`warning: ${w}`);
}

function listVideos(folder) {
  const found = [];
  for (const entry of readdirSync(folder)) {
    const p = join(folder, entry);
    const st = statSync(p);
    if (st.isDirectory()) {
      if (entry === "_index" || entry === "edit") continue;
      found.push(...listVideos(p));
    } else if (VIDEO_EXT.has(extname(entry).toLowerCase())) {
      found.push(p);
    }
  }
  return found.sort();
}

function watchLibrary(folder, opts) {
  const root = resolve(folder);
  const out = resolve(opts.out ?? join(root, "_index"));
  const framesDir = join(out, "frames");
  const sheetsDir = join(out, "sheets");
  freshDir(framesDir);
  freshDir(sheetsDir);
  const clips = listVideos(root);
  if (clips.length === 0) throw new Error(`No video files under ${root}`);

  const W = 320;
  const H = 180;
  const box = `scale=${W}:${H}:force_original_aspect_ratio=decrease,pad=${W}:${H}:(ow-iw)/2:(oh-ih)/2:color=0x1e1e1e`;
  const catalog = [];
  let n = 0;
  for (const clip of clips) {
    let info;
    try {
      info = probe(clip);
    } catch (e) {
      console.log(`skip ${clip}: ${e.message.split("\n")[0]}`);
      continue;
    }
    for (const frac of [0.1, 0.5, 0.9]) {
      n++;
      run("ffmpeg", [
        "-hide_banner", "-loglevel", "error", "-y",
        "-ss", String(info.duration * frac), "-i", clip,
        "-frames:v", "1", "-vf", box, "-q:v", "3",
        join(framesDir, `f_${String(n).padStart(5, "0")}.jpg`),
      ]);
    }
    catalog.push({
      row: catalog.length,
      file: clip.slice(root.length + 1).replaceAll("\\", "/"),
      duration: Math.round(info.duration * 10) / 10,
      size: `${info.width}x${info.height}`,
      orientation: info.height > info.width ? "portrait" : info.height === info.width ? "square" : "landscape",
      hasAudio: info.hasAudio,
    });
  }
  const rowsPerSheet = Number(opts.rows ?? 8);
  run("ffmpeg", [
    "-hide_banner", "-loglevel", "error", "-y",
    "-i", join(framesDir, "f_%05d.jpg"),
    "-vf", `tile=3x${rowsPerSheet}:padding=6:margin=6:color=0x1e1e1e`,
    "-q:v", "3", join(sheetsDir, "sheet_%03d.jpg"),
  ]);
  for (const c of catalog) {
    c.sheet = `sheets/sheet_${String(Math.floor(c.row / rowsPerSheet) + 1).padStart(3, "0")}.jpg`;
    c.sheetRow = (c.row % rowsPerSheet) + 1;
  }
  writeFileSync(join(out, "catalog.json"), JSON.stringify({ root, rowsPerSheet, clips: catalog }, null, 2));
  console.log(`library: ${catalog.length} clips, ${Math.ceil(catalog.length / rowsPerSheet)} sheets -> ${out}`);
  console.log("Each sheet row is one clip (10%, 50%, 90%); catalog.json maps rows to files.");
}

const opts = parseArgs(process.argv.slice(2));
try {
  if (opts.library) {
    watchLibrary(opts.library === true ? opts._[0] : opts.library, opts);
  } else if (opts._[0] && existsSync(opts._[0])) {
    watchVideo(opts._[0], opts);
  } else {
    console.error("Usage: node watch.mjs <video> [--fps 1] [--start s] [--end s] [--grid 6] [--out dir]\n       node watch.mjs --library <folder> [--out dir]");
    process.exit(2);
  }
} catch (e) {
  console.error(`watch: ${e.message}`);
  process.exit(1);
}
