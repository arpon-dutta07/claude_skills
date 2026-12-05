#!/usr/bin/env node
/**
 * Renders frames of a block-town reel with WebGL (ANGLE) in one browser, then tiles 8-up sheets.
 *
 *   node ~/.claude/skills/block-town/scripts/stills3d.mjs MyTown <outDir> --auto
 *   node ~/.claude/skills/block-town/scripts/stills3d.mjs MyTown <outDir> 90 460 1702
 *
 * --auto takes ONE frame per shot (its middle) plus frame 0 and the last frame: the cheapest
 * check that still sees every shot. Re-render only the frames you fixed, by number.
 * Needs story-reel's scripts (lib.mjs, sheet.py). Set STORY_PY to a Python that has Pillow.
 */
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync } from "node:fs";
import { createRequire } from "node:module";
import { homedir } from "node:os";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";

const story = join(homedir(), ".claude/skills/story-reel/scripts");
if (!existsSync(join(story, "lib.mjs"))) {
  console.error("story-reel skill not found in ~/.claude/skills. block-town reuses its scripts.");
  process.exit(1);
}
const { fail, loadReel } = await import(pathToFileURL(join(story, "lib.mjs")).href);

const [name, outDir, ...rest] = process.argv.slice(2);
if (!name || !outDir || !rest.length) fail("Usage: stills3d.mjs <Name> <outDir> (--auto | frames...)");
const reel = loadReel(name);
const auto = () => {
  const set = new Set([0, reel.total - 1]);
  reel.shotStart.forEach((start, i) => {
    const end = reel.shotStart[i + 1] ?? reel.total;
    set.add(Math.round((start + end) / 2));
  });
  return [...set].sort((a, b) => a - b);
};
const frames = rest[0] === "--auto" ? auto() : rest.map(Number);
const out = resolve(outDir);
mkdirSync(out, { recursive: true });

const require = createRequire(join(process.cwd(), "package.json"));
const { bundle } = require("@remotion/bundler");
const { renderStill, selectComposition, openBrowser } = require("@remotion/renderer");
const root = process.cwd();
const gl = { gl: "angle" };
const serveUrl = await bundle({ entryPoint: join(root, "src/index.ts"), publicDir: join(root, "public") });
const browser = await openBrowser("chrome", { chromiumOptions: gl });
const composition = await selectComposition({ serveUrl, id: name, puppeteerInstance: browser, chromiumOptions: gl });
for (const frame of frames) {
  await renderStill({ composition, serveUrl, frame, output: join(out, `${String(frame).padStart(4, "0")}.jpg`), imageFormat: "jpeg", jpegQuality: 80, scale: 0.5, puppeteerInstance: browser, chromiumOptions: gl });
}
await browser.close({ silent: true });

const python = process.env.STORY_PY ?? join(homedir(), "Developer/video-use/.venv/Scripts/python.exe");
const run = spawnSync(existsSync(python) ? python : "python", [join(story, "sheet.py"), out, ...frames.map(String)], { stdio: "inherit" });
if (run.status !== 0) fail("Sheets failed. The stills are still there.");
