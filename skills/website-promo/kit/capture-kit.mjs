// Frame-exact capture of a real site for a website promo reel. scripts/capture-clips.mjs drives this.
// Playwright's fake clock moves every timer and rAF, window.__adv moves every CSS animation, one frame at a time, so the
// site's own motion is real and a slow machine cannot change it. A scripted finger is recorded per frame in meta.json and
// the film draws it. Writes assets/clips/<id>/00000.jpg … + meta.json.
//   node scripts/capture-clips.mjs [--only home,form]     re-records only those clips
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
const require = createRequire(path.join(process.cwd(), 'package.json'));
const { chromium } = require('playwright');

export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
const arg = (k, d) => { const i = process.argv.indexOf(`--${k}`); return i > 0 ? process.argv[i + 1] : d; };

// runs in the page: CSS animations and transitions step with the fake clock
function installStep() {
  const seen = new WeakSet();
  window.__adv = (dt) => {
    for (const a of document.getAnimations()) {
      if (a.playState === 'idle' || a.playState === 'finished') continue;
      if (!seen.has(a)) { seen.add(a); a.pause(); a.currentTime = 0; }
      if (a.playState !== 'paused') a.pause();
      const t = (a.currentTime ?? 0) + dt, end = a.effect?.getComputedTiming().endTime ?? Infinity;
      if (t >= end) a.finish(); else a.currentTime = t;
    }
  };
  document.addEventListener('DOMContentLoaded', () => {
    const s = document.createElement('style');
    s.textContent = 'nextjs-portal{display:none!important}';
    document.head.appendChild(s);
  });
}

const jpegSize = (b) => {
  for (let i = 2; i < b.length;) {
    const m = b[i + 1], n = b.readUInt16BE(i + 2);
    if (m >= 0xc0 && m <= 0xc3) return [b.readUInt16BE(i + 7), b.readUInt16BE(i + 5)];
    i += 2 + n;
  }
  return [0, 0];
};

/**
 * o: { w: 405, h: 720, dpr: 4, fps: 30, full: 3, zoom: 4, videoWait: 0, args: [], now: Date }
 * A whole phone comes out at w*full x h*full (1215x2160: room for the film's pushes). zoom is for close-ups of one tile.
 * videoWait: ms of real time per frame, for a far phone's WebRTC video to catch up (45 on a two-phone call).
 * now: the clock's start, so a countdown chip reads what it will read on the post day.
 */
export async function kit(o = {}) {
  const W = o.w ?? 405, H = o.h ?? 720, DPR = o.dpr ?? 4, FPS = o.fps ?? 30, FULL = o.full ?? 3, ZOOM = o.zoom ?? 4, WAIT = o.videoWait ?? 0;
  const DT = 1000 / FPS;
  const ONLY = arg('only', '') ? new Set(arg('only', '').split(',')) : null;
  const browser = await chromium.launch({ channel: 'chromium', args: ['--use-angle=d3d11', '--ignore-gpu-blocklist', ...(o.args ?? [])] });
  const phones = [];
  let fi = 0;

  /** A phone. p: { permissions, context, setup: async (ctx) => {}, init: [fn, arg] } */
  async function phone(who, p = {}) {
    const ctx = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: DPR, isMobile: true, hasTouch: true, permissions: p.permissions ?? [], ...(p.context ?? {}) });
    await ctx.clock.install(o.now ? { time: o.now } : undefined);
    if (p.setup) await p.setup(ctx);
    if (p.init) await ctx.addInitScript(...p.init);
    await ctx.addInitScript(installStep);
    const page = await ctx.newPage();
    page.on('pageerror', (e) => console.log(`[${who}]`, e.message));
    const cdp = await ctx.newCDPSession(page);
    const q = { who, ctx, page, cdp, paused: false, f: { on: false, x: 0, y: 0, down: false, path: null, tx: 0, ty: 0 } };
    phones.push(q);
    return q;
  }

  // the clock
  const pause = async (q) => { const now = await q.page.evaluate(() => Date.now()); await q.ctx.clock.pauseAt(now + 20); q.paused = true; };
  const resume = async (q) => { await q.ctx.clock.resume(); q.paused = false; };
  async function tick() {
    const ms = Math.round((fi + 1) * DT) - Math.round(fi * DT);
    fi++; K.T += 1 / FPS;
    if (K.onTick) await K.onTick(K.T);
    await Promise.all(phones.filter((q) => q.paused).map(async (q) => { await q.page.evaluate(`window.__adv(${ms})`); await q.ctx.clock.runFor(ms); }));
  }
  /** Run the clock without recording, until cond() is true or the virtual seconds run out. */
  async function run(seconds, cond) {
    for (let t = 0; t < seconds; t += 1 / FPS) {
      if (cond && (await cond())) return true;
      await tick();
      await sleep(12);
    }
    return false;
  }

  // the finger
  const where = (q, T) => (typeof T === 'function' ? T() : Array.isArray(T) ? T : q.page.evaluate(({ sel, i = 0, text }) => {
    let n = [...document.querySelectorAll(sel)];
    if (text) n = n.filter((e) => e.textContent.includes(text));
    const e = n[i < 0 ? n.length + i : i], r = e.getBoundingClientRect();
    return [r.x + r.width / 2, r.y + r.height / 2];
  }, T));
  const go = (q, to, t0, dur) => { const f = q.f; f.path = { x0: f.x, y0: f.y, x1: to[0], y1: to[1], t0, dur }; };
  function stepFinger(q, t) {
    const f = q.f, p = f.path;
    if (!p) return;
    const k = clamp((t - p.t0) / p.dur), e = ease(k);
    f.x = p.x0 + (p.x1 - p.x0) * e; f.y = p.y0 + (p.y1 - p.y0) * e;
    if (k >= 1) f.path = null;
  }
  /** Cues: reach the target over `lead` s, press at t, lift, leave. target: { sel, i, text } | [x, y] | fn. o: { click: false (ring only), keep: stay on, lead }. */
  const tap = (q, t, target, a = {}) => {
    const lead = a.lead ?? 0.42;
    return [
      [t - lead, async (now) => {
        const [x, y] = await where(q, target);
        q.f.tx = x; q.f.ty = y;
        if (!q.f.on) { q.f.on = true; q.f.x = x + 60; q.f.y = H + 40; }
        go(q, [x, y], now, Math.max(0.05, t - now));
      }],
      [t, async () => { q.f.down = true; if (a.click !== false) await q.page.mouse.click(q.f.tx, q.f.ty); }],
      [t + 0.13, async () => { q.f.down = false; }],
      ...(a.keep ? [] : [[t + 0.3, async () => { q.f.on = false; }]]),
    ];
  };
  const fingerOff = (q) => { q.f.on = false; q.f.down = false; q.f.path = null; };

  // recording
  const grab = async (s) => {
    const r = s.rect || { x: 0, y: 0, w: W, h: H };
    const sy = await s.q.page.evaluate(() => window.scrollY);      // a CDP clip is in document coordinates, not viewport ones
    const { data } = await s.q.cdp.send('Page.captureScreenshot', { format: 'jpeg', quality: 90, optimizeForSpeed: true, clip: { x: r.x, y: r.y + sy, width: r.w, height: r.h, scale: s.scale ?? FULL } });
    return Buffer.from(data, 'base64');
  };
  /** Seconds of film from the shots listed: [{ q, id, rect?, scale? }]. cues: [[t, fn], ...]. each(t, i) runs every frame. */
  async function rec(seconds, shots, cues = [], each = null) {
    const live = shots.filter((s) => !ONLY || ONLY.has(s.id));
    for (const s of live) { s.dir = `assets/clips/${s.id}`; fs.rmSync(s.dir, { recursive: true, force: true }); fs.mkdirSync(s.dir, { recursive: true }); s.frames = []; }
    const todo = cues.flat().length && Array.isArray(cues[0][0]) ? cues.flat() : [...cues];
    todo.sort((a, b) => a[0] - b[0]);
    const N = Math.round(seconds * FPS), w0 = Date.now();
    for (let i = 0; i < N; i++) {
      const t = i / FPS;
      while (todo.length && todo[0][0] <= t + 1e-6) await todo.shift()[1](t);
      if (each) await each(t, i);
      for (const q of phones) stepFinger(q, t);
      await tick();
      if (live.length) {
        if (WAIT) await sleep(WAIT);
        // the phones in parallel, but one shot at a time per page: a clip resizes the page's capture surface
        await Promise.all(phones.map(async (q) => {
          for (const s of live.filter((x) => x.q === q)) {
            const b = await grab(s), r = s.rect || { x: 0, y: 0, w: W, h: H }, f = q.f;
            if (!s.size) s.size = jpegSize(b);
            fs.writeFileSync(`${s.dir}/${String(s.frames.length).padStart(5, '0')}.jpg`, b);
            s.frames.push({ t: +t.toFixed(4), touch: f.on ? { x: +((f.x - r.x) / r.w).toFixed(4), y: +((f.y - r.y) / r.h).toFixed(4), down: f.down } : null });
          }
        }));
      } else await sleep(10);
    }
    for (const s of live) {
      fs.writeFileSync(`${s.dir}/meta.json`, JSON.stringify({ name: s.id, fps: FPS, w: s.size[0], h: s.size[1], rect: s.rect || null, frames: s.frames, events: {} }));
      console.log(`  ${s.id}: ${s.frames.length} frames ${s.size.join('x')}, ${((Date.now() - w0) / 1000).toFixed(0)} s wall`);
    }
  }
  /** One storyboard frame: storyboard/shots/<name>.jpg */
  async function still(q, name) {
    fs.mkdirSync('storyboard/shots', { recursive: true });
    const b = await grab({ q, scale: 2 });
    fs.writeFileSync(`storyboard/shots/${name}.jpg`, b);
  }

  // scrolling and typing
  const rectOf = (q, sel) => q.page.evaluate((sel) => { const r = document.querySelector(sel).getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height }; }, sel);
  const scrollBy = (q, y0, y1, t0, dur) => async (t) => {
    if (t < t0 - 1e-6 || t > t0 + dur + 0.05) return;
    const y = y0 + (y1 - y0) * ease(clamp((t - t0) / dur));
    await q.page.evaluate((y) => window.scrollTo({ top: y, behavior: 'instant' }), y);
  };
  const topOf = (q, sel, off = 0) => q.page.evaluate(([sel, off]) => document.querySelector(sel).getBoundingClientRect().top + window.scrollY - off, [sel, off]);
  const scrollNow = (q) => q.page.evaluate(() => window.scrollY);
  const type = (q, t0, step, chars) => chars.map((c, i) => [t0 + i * step, async () => { await q.page.keyboard.insertText(c); }]);

  const K = { W, H, FPS, FULL, ZOOM, T: 0, onTick: null, browser, phone, pause, resume, tick, run, where, go, tap, fingerOff, rec, still, rectOf, scrollBy, topOf, scrollNow, type, close: () => browser.close() };
  return K;
}
