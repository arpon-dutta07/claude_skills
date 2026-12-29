// Storyboard stills on the real clock: both devices at the same film positions. Writes assets/stills/<device>-<u>.jpg.
//   node scripts/stills.mjs 0 2 6.5 11 ...     (units, as in reel.json; "entrance" shoots the page as it first loads)
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
const require = createRequire(path.join(process.cwd(), 'package.json'));
const { chromium } = require('playwright');
const C = JSON.parse(fs.readFileSync('reel.json', 'utf8'));
const T = process.argv.slice(2);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
fs.mkdirSync('assets/stills', { recursive: true });
const browser = await chromium.launch({ channel: 'chromium', args: ['--use-angle=d3d11', '--ignore-gpu-blocklist', '--enable-gpu', '--hide-scrollbars'] });
for (const k of ['desk', 'phone']) {
  const ctx = await browser.newContext({ viewport: { width: C[k].w, height: C[k].h }, deviceScaleFactor: C[k].dpr, ...(k === 'phone' ? { isMobile: true, hasTouch: true } : {}) });
  const page = await ctx.newPage();
  await page.goto(C.url, { waitUntil: 'networkidle', timeout: 180000 });
  if (C.hideSelectors?.length) await page.addStyleTag({ content: C.hideSelectors.join(',') + '{visibility:hidden!important}' });
  await sleep(5000);
  for (const t of T) {
    if (t !== 'entrance') {
      const u = Number(t);
      await page.evaluate(([x, c]) => {
        if (c.mode === 'seek') return new Function('x', c.seek)(x);
        const y = (x / c.length) * Math.max(0, document.documentElement.scrollHeight - innerHeight);
        if (c.scrollFn) new Function('y', c.scrollFn)(y); else window.scrollTo(0, y);
      }, [u, C]);
      await sleep(2200);
    }
    await page.screenshot({ path: `assets/stills/${k}-${t === 'entrance' ? '000' : t}.jpg`, quality: 88 });
    process.stdout.write(`${k} ${t}  `);
  }
  await ctx.close();
}
await browser.close(); console.log();
