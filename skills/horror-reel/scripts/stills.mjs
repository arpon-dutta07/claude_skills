#!/usr/bin/env node
/**
 * Renders frames with one bundle and one browser, then tiles them into contact sheets.
 *
 *   node ~/.claude/skills/horror-reel/scripts/stills.mjs MyStory <outDir> --auto
 *   node ~/.claude/skills/horror-reel/scripts/stills.mjs MyStory <outDir> 90 460 1702
 *
 * --auto takes frame 0, each shot just after it settles in and just before it leaves, and the
 * last frame. Sheets land in <outDir>/sheet-1.jpg and so on, 8 frames each, numbered in the corner.
 * Use a scratch folder for outDir. Set STORY_PY to override the Python that has Pillow.
 */
import { spawnSync } from "node:child_process";
import { mkdirSync } from "node:fs";
import { createRequire } from "node:module";
import { homedir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { fail, loadReel } from "./lib.mjs";

const [name, outDir, ...rest] = process.argv.slice(2);
if (!name || !outDir || !rest.length) fail("Usage: stills.mjs <Name> <outDir> (--auto | frames...)");
const reel = loadReel(name);

const auto = () => {
  const set = new Set([0, reel.total - 1]);
  reel.shotStart.forEach((start, i) => {
    const end = reel.shotStart[i + 1] ?? reel.total;
    if (end - start > 50) set.add(start + 16);
    set.add(end - 10);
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
const serveUrl = await bundle({ entryPoint: join(root, "src/index.ts"), publicDir: join(root, "public") });
const browser = await openBrowser("chrome");
const composition = await selectComposition({ serveUrl, id: name, puppeteerInstance: browser });
for (const frame of frames) {
  await renderStill({
    composition,
    serveUrl,
    frame,
    output: join(out, `${String(frame).padStart(4, "0")}.jpg`),
    imageFormat: "jpeg",
    jpegQuality: 80,
    puppeteerInstance: browser,
    scale: 0.5,
  });
}
await browser.close({ silent: true });

const python = process.env.STORY_PY ?? join(homedir(), "Developer/video-use/.venv/Scripts/python.exe");
const sheet = join(dirname(fileURLToPath(import.meta.url)), "sheet.py");
const run = spawnSync(python, [sheet, out, ...frames.map(String)], { stdio: "inherit" });
if (run.status !== 0) fail("Sheets failed. The stills are still there.");
