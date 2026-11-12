// Render PhotaCallReel stills at REEL seconds (bundles once). Run from the project root:
//   node videos/reel-20261105-phota-call/edit/stills.mjs 1.7 13.6 ...   -> edit/verify/
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import { mkdirSync } from "node:fs";
import path from "node:path";

const root = process.cwd();
const dir = path.join(root, "videos/reel-20261105-phota-call/edit/verify");
mkdirSync(dir, { recursive: true });
const serveUrl = await bundle({ entryPoint: path.join(root, "src/index.ts") });
const inputProps = { withFootage: true };
const composition = await selectComposition({ serveUrl, id: "PhotaCallReel", inputProps });
for (const t of process.argv.slice(2).map(Number)) {
  const frame = Math.min(composition.durationInFrames - 1, Math.round(t * 30));
  const output = path.join(dir, `t${t.toFixed(2).padStart(6, "0")}.jpg`);
  await renderStill({ serveUrl, composition, frame, output, inputProps, imageFormat: "jpeg", jpegQuality: 88, scale: 0.5 });
  console.log(t, "->", frame);
}
