// Shared picture kit for website promo reels: clips on demand, views onto a phone, the scripted finger, cards, labels.
// film.js takes what it needs from window.KIT and calls KIT.mount() last. seek(t) becomes async: it paints once to learn
// which frames it needs, loads and decodes them, then paints again, so every frame is complete and the film stays a pure
// function of time.
window.KIT = (() => {
  const { W, H, clamp, lerp, reg, el } = C;
  const CL = window.CLIPS || {};
  // ground: the film's night colour, ring: the finger, edge: a card's thin rim. RGB lists from the site's tokens.
  const cfg = { ground: '22,12,8', ring: '251,238,221', edge: '255,207,122', x: 96 };
  const config = (o) => Object.assign(cfg, o);

  // ---------------------------------------------------------------- frames on demand
  const CACHE = new Map(), MAX = 28;
  let NEED = null;
  function img(id, i) {
    const k = `${id}/${i}`, im = CACHE.get(k);
    if (im && im._ok) { CACHE.delete(k); CACHE.set(k, im); return im; }
    if (NEED) NEED.add(k);
    return null;
  }
  function load(k) {
    const have = CACHE.get(k);
    if (have) return have._p;
    const [id, i] = k.split('/');
    const im = new Image();
    im.src = `${CL[id].dir}/${String(+i).padStart(5, '0')}.jpg`;
    im._p = im.decode().then(() => { im._ok = true; }, () => { im._ok = true; console.warn('frame failed', k); });
    CACHE.set(k, im);
    while (CACHE.size > MAX) CACHE.delete(CACHE.keys().next().value);
    return im._p;
  }
  /** Saved frame nearest to source time s. */
  function idx(id, s) {
    const T = CL[id].t;
    let lo = 0, hi = T.length - 1;
    if (s <= T[0]) return 0;
    if (s >= T[hi]) return hi;
    while (hi - lo > 1) { const m = (lo + hi) >> 1; if (T[m] <= s) lo = m; else hi = m; }
    return s - T[lo] <= T[hi] - s ? lo : hi;
  }
  // for the finger: when the current touch began, and when the last one ended, per saved frame
  for (const c of Object.values(CL)) {
    c.since = new Float64Array(c.n); c.lastOn = new Int32Array(c.n);
    let start = -1, last = -1;
    for (let i = 0; i < c.n; i++) {
      if (c.touch[i]) { if (!c.touch[i - 1]) start = c.t[i]; last = i; }
      c.since[i] = c.touch[i] ? c.t[i] - start : -1;
      c.lastOn[i] = last;
    }
  }
  /** A still the film needs, such as the site's Story card. READY waits for it. */
  const STILLS = [];
  const still = (src) => { const im = new Image(); im.src = src; STILLS.push(im); return im; };

  // ---------------------------------------------------------------- geometry
  // A rect is in film pixels (1080x1920). A view is a window onto a clip in 0–1 units.
  const FULL = { x: 0, y: 0, w: W, h: H };
  const ALL = { x: 0, y: 0, w: 1, h: 1 };
  const PHONE = { x: 65, y: 48, w: 950, h: 1689 };        // a whole phone; its controls stay above Instagram's bottom strip
  const SITE = { x: 80, y: 410, w: 920, h: 1636 };        // a page big enough to read under a label; its foot runs off, so pan the view
  const STORY = { x: 160, y: 430, w: 760, h: 1351 };      // a full card that has to show whole
  const SHEET = { x: 65, y: 262, w: 950, h: 1689 };       // a phone dropped so a bottom sheet's first line clears the top strip
  const PAIR_L = { x: 34, y: 440, w: 496, h: 882 }, PAIR_R = { x: 550, y: 440, w: 496, h: 882 };   // two phones side by side
  const ENDC = { x: 297, y: 150, w: 487, h: 866 };        // end card up high: the whole ask ends above 80 %
  /** The 9:16 crop of tile T of a phone, zoomed z, with point fy of the tile kept in place. */
  function crop(T, z = 1, fy = 0.5) { const h = T.h / z; return { x: T.x + (T.w - h) / 2, y: T.y + (T.h - h) * fy, w: h, h }; }
  /** The same window in a tile clip's own 0–1 units. */
  const inTile = (T, v) => ({ x: (v.x - T.x) / T.w, y: (v.y - T.y) / T.h, w: v.w / T.w, h: v.h / T.h });
  /** Zoom z on the whole phone, with the point (fx, fy) kept in place. */
  const zoomV = (z, fx = 0.5, fy = 0.5) => ({ x: fx * (1 - 1 / z), y: fy * (1 - 1 / z), w: 1 / z, h: 1 / z });
  const lerpRect = (a, b, k) => ({ x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k), w: lerp(a.w, b.w, k), h: lerp(a.h, b.h, k) });
  /** Between two views at a steady zoom rate, so a pull back never seems to brake or race. */
  function lerpView(a, b, k) {
    const w = Math.exp(lerp(Math.log(a.w), Math.log(b.w), k)), q = Math.abs(a.w - b.w) < 1e-5 ? k : (w - a.w) / (b.w - a.w);
    return { x: lerp(a.x, b.x, q), y: lerp(a.y, b.y, q), w, h: w };
  }
  const shift = (r, dx, dy = 0) => ({ ...r, x: r.x + dx, y: r.y + dy });
  const grow = (r, f) => ({ x: r.x - r.w * (f - 1) / 2, y: r.y - r.h * (f - 1) / 2, w: r.w * f, h: r.h * f });

  // ---------------------------------------------------------------- drawing
  /** Draw clip `id` at source time s so that view v fills rect r. Returns the mapping, for the finger and for marks on the clip. */
  function drawView(g, id, s, r, v = ALL) {
    const dw = r.w / v.w, dh = r.h / v.h, dx = r.x - v.x * dw, dy = r.y - v.y * dh;
    const m = { dx, dy, dw, dh, k: dw / W };
    if (!CL[id]) { console.warn('missing clip', id); return m; }
    const im = img(id, idx(id, s));
    if (im) g.drawImage(im, dx, dy, dw, dh);
    return m;
  }
  /** The scripted finger: a soft ring that grows in, presses, and opens out when the finger lifts. */
  function ringAt(g, x, y, k, a, sc, down) {
    if (a <= 0.001) return;
    g.save();
    g.globalAlpha = a;
    g.beginPath(); g.arc(x, y, 40 * k * sc, 0, Math.PI * 2);
    g.fillStyle = `rgba(${cfg.ring},${down ? 0.32 : 0.15})`; g.fill();
    g.lineWidth = 5 * k; g.strokeStyle = `rgba(${cfg.ring},0.94)`; g.stroke();
    g.restore();
  }
  function ring(g, id, s, m) {
    const c = CL[id];
    if (!c) return;
    const i = idx(id, s), tc = c.touch[i], k = clamp(m.k, 0.9, 1.25);
    if (tc) {
      const on = c.since[i];
      ringAt(g, m.dx + tc[0] * m.dw, m.dy + tc[1] * m.dh, k, clamp(on / 0.07), (0.6 + 0.4 * Motion.step(on, 'snappy')) * (tc[2] ? 0.86 : 1), tc[2]);
    } else if (c.lastOn[i] >= 0) {
      const j = c.lastOn[i], gone = c.t[i] - c.t[j], lt = c.touch[j];
      if (gone < 0.24) { const q = gone / 0.24; ringAt(g, m.dx + lt[0] * m.dw, m.dy + lt[1] * m.dh, k, 1 - q, 1 + 0.45 * q, 0); }
    }
  }
  /** Clip plus finger: the usual way to show a phone. */
  function show(g, id, s, r, v = ALL) {
    const m = drawView(g, id, s, r, v);
    ring(g, id, s, m);
    return m;
  }
  function roundRect(g, r, rad) { g.beginPath(); g.roundRect(r.x, r.y, r.w, r.h, rad); }

  // the room around a phone: its own picture, tiny and soft, kept low, so a card sits in its light and not on a flat ground
  const ROOM = document.createElement('canvas');
  ROOM.width = Math.round(W / 8); ROOM.height = Math.round(H / 8);
  const room = ROOM.getContext('2d');
  const ROOMR = { x: 0, y: 0, w: ROOM.width, h: ROOM.height };
  function backdrop(g, paint, a = 0.62, dim = 0.66) {
    room.save(); room.filter = 'blur(3px)'; paint(room, ROOMR); room.restore();
    room.fillStyle = `rgba(${cfg.ground},${dim})`; room.fillRect(0, 0, ROOM.width, ROOM.height);
    g.save(); g.globalAlpha = a; g.imageSmoothingQuality = 'high';
    g.drawImage(ROOM, -40, -40, W + 80, H + 80);
    g.restore();
  }
  /** A phone screen floating on the night. o.k: how much of a card it is (0 at full frame). paint(ctx, rect) draws the screen. */
  function card(g, r, paint, o = {}) {
    const k = o.k ?? 1, rad = 46 * (r.w / 950) * clamp(k * 3);
    if (k > 0.002) {
      if (o.room !== false) backdrop(g, paint, (o.roomA ?? 0.62) * clamp(k * 3));
      g.save();
      g.shadowColor = 'rgba(0,0,0,0.85)'; g.shadowBlur = 90; g.shadowOffsetY = 34;
      g.fillStyle = '#000'; roundRect(g, r, rad); g.fill();
      g.restore();
      g.save(); roundRect(g, r, rad); g.clip();
    }
    const m = paint(g, r);
    if (k > 0.002) {
      g.restore();
      g.save(); roundRect(g, r, rad); g.lineWidth = 3; g.strokeStyle = `rgba(${cfg.edge},${0.26 * clamp(k * 3)})`; g.stroke(); g.restore();
    }
    return m;
  }
  /** A soft band of night behind a label, so gold reads over a busy picture. a: 0–1 while it is up. */
  function labelShade(g, y, a, max, h = 300) {
    if (a <= 0.002) return;
    const y0 = y - 50, gr = g.createLinearGradient(0, y0, 0, y0 + h);
    gr.addColorStop(0, `rgba(${cfg.ground},0)`); gr.addColorStop(0.5, `rgba(${cfg.ground},${max * a})`); gr.addColorStop(1, `rgba(${cfg.ground},0)`);
    g.fillStyle = gr; g.fillRect(0, y0, W, h);
  }
  /** A gold ring opening out from a point, starting at beat b0: an event for a long hold. */
  function pulse(g, x, y, t, b0) {
    const q = (t - C.bt(b0)) / 0.8;
    if (q < 0 || q > 1) return;
    g.save(); g.globalAlpha = 1 - q; g.lineWidth = 7; g.strokeStyle = `rgb(${cfg.edge})`;
    g.beginPath(); g.arc(x, y, 22 + 92 * C.ease.out(q), 0, Math.PI * 2); g.stroke(); g.restore();
  }

  // ---------------------------------------------------------------- type
  /** A masked line of words, wrapped so the whole line rides a section's push. o: { y, size, x, gold, center, cls } */
  function words(parent, text, o) {
    const wrap = el('div', { class: 'abs' }, parent);
    reg(wrap);
    const L = TYPE.line(wrap, text, { x: o.x ?? cfg.x, y: o.y, size: o.size, cls: o.cls });
    L.words.forEach((w) => w.classList.add(o.gold ? 'gold' : 'ink'));
    if (o.gold) L.el.classList.add('shade');
    if (o.center) { L.el.style.left = '0'; L.el.style.width = `${W}px`; L.el.style.textAlign = 'center'; }
    L.wrap = wrap;
    return L;
  }
  /** A pop: scale springs up from the corner the bubble grows from; never a fade. Hidden while it has no size. */
  function pop(t, e, bin, bout, preset = 'snappy') {
    const a = C.spHit(t, bin, preset), z = bout == null ? 0 : C.sp(t, bout, 'snappy'), s = a * (1 - z);
    C.put(e, { s, hide: s < 0.02 });
  }

  /** Call last, after C.start(). probe: [font, text] that must be loaded, with the film's own script in it. */
  function mount(probe) {
    const paint = window.seek;
    window.seek = async (t) => {
      NEED = new Set();
      paint(t);
      const need = [...NEED];
      NEED = null;
      if (need.length) { await Promise.all(need.map(load)); paint(t); }
      return true;
    };
    window.READY = window.READY
      .then(() => (probe ? document.fonts.load(probe[0], probe[1]) : 0))
      .then(() => Promise.all(STILLS.map((i) => i.decode())))
      .then(() => window.seek(0))
      .then(() => true);
  }

  return { config, still, FULL, ALL, PHONE, SITE, STORY, SHEET, PAIR_L, PAIR_R, ENDC, crop, inTile, zoomV, lerpRect, lerpView, shift, grow,
    drawView, ringAt, ring, show, roundRect, backdrop, card, labelShade, pulse, words, pop, mount };
})();
