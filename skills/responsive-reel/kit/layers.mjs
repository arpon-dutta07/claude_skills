// Renders the still layers of the reel from reel.json: film-layers/base.png (the layout with empty screens),
// end.png (end card, transparent), the two rounded screen masks and rects.json (where the screens go).
//   node scripts/layers.mjs
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
const require = createRequire(path.join(process.cwd(), 'package.json'));
const { chromium } = require('playwright');
const C = JSON.parse(fs.readFileSync('reel.json', 'utf8'));
const L = C.layout;
fs.mkdirSync('film-layers', { recursive: true });
const fam = [...new Set([L.headFont, L.bodyFont])].map((f) => `family=${f.replace(/ /g, '+')}:wght@400;500;600;700;800`).join('&');
const html = fs.readFileSync('scripts/layout.html', 'utf8').replace('<style>', `<link href="https://fonts.googleapis.com/css2?${fam}&display=block" rel="stylesheet"><style>`);
const b = await chromium.launch();
const pg = await b.newPage({ viewport: { width: 1080, height: 1920 } });
async function part(p, file, opts = {}) {
  await pg.setContent(html, { waitUntil: 'networkidle' });
  await pg.evaluate(([c, p]) => draw(c, p), [C, p]);
  await pg.evaluate(() => document.fonts.ready);
  await pg.waitForTimeout(300);
  await pg.screenshot({ path: `film-layers/${file}`, ...opts });
}
await part('base', 'base.png');
const rects = await pg.evaluate(() => Object.fromEntries(['d', 'p'].map((s) => { const e = document.getElementById(s).getBoundingClientRect(); return [s === 'd' ? 'desk' : 'phone', [e.x, e.y, e.width, e.height].map(Math.round)]; })));
await part('end', 'end.png', { omitBackground: true });
// masks: white rounded shapes on black, the size of each screen
for (const [k, r, css] of [['desk', rects.desk, 'border-radius:0 0 22px 22px'], ['phone', rects.phone, 'border-radius:36px']]) {
  await pg.setViewportSize({ width: r[2], height: r[3] });
  await pg.setContent(`<body style="margin:0;background:#000"><div style="width:${r[2]}px;height:${r[3]}px;background:#fff;${css}"></div></body>`);
  await pg.screenshot({ path: `film-layers/mask-${k}.png` });
}
fs.writeFileSync('film-layers/rects.json', JSON.stringify(rects));
console.log('layers ok', rects);
await b.close();
