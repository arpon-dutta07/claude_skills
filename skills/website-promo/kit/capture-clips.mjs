// Clips of the site for the film. Replace the sections below with the approved shotlist's flow.
//   node scripts/capture-clips.mjs [--only home,form]     then: node scripts/clips-manifest.mjs
// Run the site locally first (scripts/site-dev.mjs). Never capture a flow that writes to the live site.
import { kit } from './capture-kit.mjs';

const URL_ = 'http://localhost:5270';
const K = await kit({ /* now: new Date('2026-11-06T10:30:00+05:30') for a date chip, videoWait: 45 for a live call */ });
const a = await K.phone('a');

await a.page.goto(URL_, { waitUntil: 'networkidle', timeout: 120000 });
await K.pause(a);
await K.run(0.5);

console.log('home');
await K.rec(3.2, [{ q: a, id: 'home' }]);

// A flow with a finger, typing and a scroll, for reference:
// console.log('form');
// const y1 = await K.topOf(a, '.create', 22);
// await K.rec(4.4, [{ q: a, id: 'form' }], [
//   ...K.tap(a, 1.0, { sel: '.create input', i: 0 }, { keep: true, lead: 0.3 }),
//   ...K.type(a, 1.2, 0.16, ['ম', 'ৌ']),
//   ...K.tap(a, 3.0, { sel: 'button.primary' }, { lead: 0.4 }),
// ], K.scrollBy(a, 0, y1, 0.0, 0.6));
// K.fingerOff(a);

await K.close();
console.log('done');
