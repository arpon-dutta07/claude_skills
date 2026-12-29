// Renders SVG logos to 256 px transparent PNGs:  node scripts/logos.mjs <svgDir> assets/logos      (name.svg -> name.png)
import path from 'node:path'; import fs from 'node:fs';
import { createRequire } from 'node:module';
const require = createRequire(path.join(process.cwd(), 'package.json'));
const { chromium } = require('playwright');
const [src, out] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true });
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 256, height: 256 } });
for (const f of fs.readdirSync(src).filter((f) => f.endsWith('.svg'))) {
  const svg = fs.readFileSync(path.join(src, f), 'utf8').replace('<svg', '<svg width="256" height="256"');
  await p.setContent(`<html><body style="margin:0;background:transparent"><div style="width:256px;height:256px;display:flex">${svg}</div></body></html>`);
  await p.screenshot({ path: path.join(out, f.replace(/\.svg$/, '.png')), omitBackground: true }); console.log(f);
}
await b.close();
