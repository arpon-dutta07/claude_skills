// The film position for every reel frame: one smooth, monotone scroll through the whole site.
// Values: -1 entrance frame, -2 the site's own glide after the entrance click (no driving), >= 0 a position in units.
// Units: "scroll" mode = screens of the desktop page (0..length), "seek" mode = the site's own timeline (start..length).
//   node scripts/plan.mjs     prints frame count and length
import fs from 'node:fs';
export const C = JSON.parse(fs.readFileSync('reel.json', 'utf8'));
export const FPS = C.fps ?? 30;
const sm = (a, b, x) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
function speed(u, last) {
  let v = C.speed ?? 1;
  for (const [a, b, f] of C.slow ?? []) v *= 1 - (1 - f) * Math.min(sm(a - 0.8, a, u), 1 - sm(b, b + 0.8, u));
  return v * (1 - 0.88 * sm(last - 1.6, last, u));            // eases to rest at the end
}
export function build() {
  const out = [], dt = 1 / FPS, E = C.entrance;
  const last = C.length - (C.mode === 'seek' ? 0.4 : 0);
  const intro = E ? E.seconds ?? 2.4 : C.introSeconds ?? 0.8;
  for (let i = 0; i < Math.round(intro * FPS); i++) out.push(E ? -1 : C.start ?? 0);
  if (E) for (let i = 0; i < Math.round((E.glide ?? 0) * FPS); i++) out.push(-2);
  let u = E?.glideTo ?? C.start ?? 0, s = 0;
  while (u < last) { out.push(u); u = Math.min(last, u + speed(u, last) * (0.05 + 0.95 * sm(0, 1.4, s)) * dt); s += dt; }
  for (let i = 0; i < Math.round((C.endHold ?? 3.6) * FPS); i++) out.push(last);
  return out;
}
if (process.argv[1]?.endsWith('plan.mjs')) { const f = build(); console.log(f.length, 'frames,', (f.length / FPS).toFixed(1), 's'); }
