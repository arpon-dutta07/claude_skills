// Stills of the site at a given viewport, for the background picks and the storyboard.
//   node scripts/shots.mjs <w> <h> <dpr> <outPrefix> <pos...>     pos: film position (seek units / screens of scroll), "entrance" = first screen
import path from 'node:path'; import fs from 'node:fs';
import { createRequire } from 'node:module';
const C = JSON.parse(fs.readFileSync('reel.json', 'utf8'));
const require = createRequire(path.join(process.cwd(), 'package.json'));
const { chromium } = require('playwright');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const [w, h, dpr, prefix, ...pos] = process.argv.slice(2);
fs.mkdirSync(path.dirname(prefix), { recursive: true });
const b = await chromium.launch({ args: ['--use-angle=d3d11', '--ignore-gpu-blocklist', '--enable-gpu', '--hide-scrollbars'] });
const ctx = await b.newContext({ viewport: { width: +w, height: +h }, deviceScaleFactor: +dpr });
const p = await ctx.newPage();
const hide = (C.hideSelectors ?? []).join(',');
await p.addInitScript((hide) => document.addEventListener('DOMContentLoaded', () => { const s = document.createElement('style');
  s.textContent = `nextjs-portal{display:none!important}*{cursor:none!important}${hide ? hide + '{visibility:hidden!important}' : ''}`; document.head.appendChild(s); }), hide);
await p.goto(C.url, { waitUntil: 'networkidle', timeout: 180000 }); await sleep(4000);
const go = async (x) => C.mode === 'seek'
  ? p.evaluate(`(x=>{${C.seek}})(${x})`)
  : p.evaluate(([x, fn]) => { const y = x * innerHeight; if (fn) eval(fn); else scrollTo(0, y); }, [x, C.scrollFn]);
for (const t of pos) {
  if (t !== 'entrance') { if (C.mode === 'seek') { await go(+t - 0.6); await sleep(900); } await go(+t); await sleep(2500); }
  await p.screenshot({ path: `${prefix}-${t}.png` }); console.log(`${prefix}-${t}.png`);
}
await b.close();
