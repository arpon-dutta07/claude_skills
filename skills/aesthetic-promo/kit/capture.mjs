// Frame-exact capture of a site on one device, following scripts/plan.mjs. Writes assets/clips/<device>/00000.jpg ...
// Playwright's fake clock is paused and stepped 1/fps per frame, so rAF, GSAP, three.js and timers run at exactly
// film speed however slow the screenshots are. CSS animations/transitions and playing <video>s are stepped by hand.
//   node scripts/capture.mjs screen [--from N] [--to M]  (any device block in reel.json: desk, phone, screen)     (--from still plays the frames before it, unsaved)
//   node scripts/capture.mjs measure                            prints the desktop page length in screens
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { build, C, FPS } from './plan.mjs';
const require = createRequire(path.join(process.cwd(), 'package.json'));
const { chromium } = require('playwright');
const who = process.argv[2];
const arg = (k, d) => { const i = process.argv.indexOf(`--${k}`); return i > 0 ? Number(process.argv[i + 1]) : d; };
const DT = 1000 / FPS;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const dev = (k) => ({ viewport: { width: C[k].w, height: C[k].h }, deviceScaleFactor: C[k].dpr,
  ...(k === 'phone' ? { isMobile: true, hasTouch: true } : {}) });

function install(hide) {
  const seen = new WeakSet();
  window.__adv = (dt) => {
    for (const a of document.getAnimations()) {
      if (a.playState === 'idle' || a.playState === 'finished') continue;
      if (!seen.has(a)) { seen.add(a); a.pause(); a.currentTime = 0; }
      if (a.playState !== 'paused') a.pause();
      const t = (a.currentTime ?? 0) + dt, end = a.effect?.getComputedTiming().endTime ?? Infinity;
      if (t >= end) a.finish(); else a.currentTime = t;
    }
    for (const v of document.querySelectorAll('video')) {
      if (!v.paused) { v.pause(); v.dataset.cap = '1'; }
      if (v.dataset.cap === '1' && v.readyState >= 1 && v.duration) {
        let t = v.currentTime + dt / 1000;
        if (t >= v.duration - 0.04) t = v.loop ? t % v.duration : v.duration - 0.04;
        v.currentTime = t;
      }
    }
  };
  window.__vready = () => [...document.querySelectorAll('video')].every((v) => !v.src || !v.seeking);
  const s = document.createElement('style');
  s.textContent = `nextjs-portal{display:none!important}*{cursor:none!important}html{scroll-behavior:auto!important}
    ::-webkit-scrollbar{display:none}html{scrollbar-width:none}${hide.length ? hide.join(',') + '{visibility:hidden!important}' : ''}`;
  document.addEventListener('DOMContentLoaded', () => document.head.appendChild(s));
}
// one film position -> the page. Scroll mode maps 0..length onto this device's whole scroll height.
async function drive(page, u) {
  if (C.mode === 'seek') return page.evaluate(([x, f]) => new Function('x', f)(x), [u, C.seek]);
  return page.evaluate(([x, len, fn]) => {
    const max = Math.max(0, document.documentElement.scrollHeight - innerHeight);
    const y = Math.round((x / len) * max * 100) / 100;
    if (fn) new Function('y', fn)(y); else window.scrollTo(0, y);
  }, [u, C.length, C.scrollFn || '']);
}

const browser = await chromium.launch({ channel: 'chromium', args: ['--use-angle=d3d11', '--ignore-gpu-blocklist', '--enable-gpu', '--autoplay-policy=no-user-gesture-required', '--hide-scrollbars'] });

if (who === 'measure') {
  const p = await (await browser.newContext(dev('desk'))).newPage();
  await p.goto(C.url, { waitUntil: 'networkidle', timeout: 180000 });
  for (let y = 0; y < 60; y++) { await p.mouse.wheel(0, 1500); await sleep(150); }
  console.log('desktop page:', await p.evaluate(() => ((document.documentElement.scrollHeight - innerHeight) / innerHeight).toFixed(2)), 'screens of scroll');
  await browser.close(); process.exit(0);
}
if (!C[who] || typeof C[who] !== 'object' || !C[who].w) { console.log('usage: node scripts/capture.mjs screen|desk|phone|measure'); process.exit(1); }
const FR = build(), FROM = arg('from', 0), TO = arg('to', FR.length);
const OUT = `assets/clips/${who}`; fs.mkdirSync(OUT, { recursive: true });
const ctx = await browser.newContext(dev(who));
// warm-up: one pass through the whole site on a throwaway page, so images, models and clips are cached
{
  const w = await ctx.newPage();
  await w.goto(C.url, { waitUntil: 'networkidle', timeout: 180000 });
  await sleep(3000);
  const end = C.length, step = Math.max(0.5, end / 40);
  for (let u = C.start ?? 0; u <= end; u += step) { await drive(w, u); await sleep(500); }
  await sleep(2500); await w.close();
}
const page = await ctx.newPage();
await page.addInitScript(install, C.hideSelectors ?? []);
await page.clock.install({ time: new Date('2026-01-01T10:00:00') });
await page.clock.pauseAt(new Date('2026-01-01T10:00:00.500'));
await page.goto(C.url, { waitUntil: 'domcontentloaded', timeout: 180000 });
// load on the paused clock: step it while real time lets the network finish
const ready = C.entrance?.readyWhen || 'document.readyState === "complete"';
for (let i = 0; i < 900; i++) {
  await page.clock.runFor(DT); await page.evaluate((d) => window.__adv?.(d), DT);
  if (i > 60 && await page.evaluate((r) => { try { return !!new Function(`return (${r})`)(); } catch { return false; } }, ready)) break;
  await sleep(20);
}
for (let i = 0; i < Math.round(FPS * 1.5); i++) { await page.clock.runFor(DT); await page.evaluate((d) => window.__adv(d), DT); }
let clicked = false; const t0 = Date.now();
for (let f = 0; f < TO; f++) {
  const u = FR[f];
  if (u === -2 && !clicked) { clicked = true; await page.evaluate((s) => document.querySelector(s)?.click(), C.entrance.click); }
  if (u >= 0) await drive(page, u);
  await page.clock.runFor(DT);
  await page.evaluate((d) => window.__adv(d), DT);
  if (f < FROM) continue;
  for (let k = 0; k < 40 && !(await page.evaluate(() => window.__vready())); k++) await sleep(15);
  await page.screenshot({ path: `${OUT}/${String(f).padStart(5, '0')}.jpg`, type: 'jpeg', quality: 92 });
  if (f % 90 === 0) console.log(who, f, '/', TO, Math.round((Date.now() - t0) / 1000) + 's');
}
await browser.close();
console.log(who, 'done', TO - FROM, 'frames');
