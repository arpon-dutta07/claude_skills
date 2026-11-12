// Website promo reel (9:16, silent, nominal 120 BPM: 1 beat = 0.5 s). Approved shotlist: docs/shotlist.md.
// Starter: the hook up on frame 0, the site on a card, the ask at the end. Replace the shots; keep the two scenes.
(() => {
  const { W, H, scene, sp, seg, clamp, bt } = C;
  const { rise } = TYPE;
  const { FULL, SITE, ENDC, ALL, show, drawView, card, lerpRect, lerpView, zoomV, grow, labelShade, words, mount, config } = KIT;
  const M = window.TL.marks;
  C.fonts = ['800 100px Display', '600 60px Display'];
  config({ ground: '22,12,8', ring: '251,238,221', edge: '255,207,122' });
  const BG = '#160c08';

  // [text, in beat, out beat, y, size, shade?]. Out beat null: stays up. Keep labels off faces and at y >= 278.
  const LABELS = [
    ['ক্যামেরার নিচে সাইটটা', M.site + 0.3, M.site + 7.4, 278, 92],
  ];

  // ---------------------------------------------------------------- picture
  function drawOpen(g, t) { show(g, 'home', t, FULL); }
  function drawSite(g, t) {
    const u = t - bt(M.site), v = lerpView(ALL, zoomV(1.15, 0.5, 0.2), clamp(u / 4));
    card(g, SITE, (c, r) => (c === g ? show : drawView)(c, 'home', u, r, c === g ? v : ALL), { roomA: 0.3 });
  }
  function drawEnd(g, t) {
    const e = sp(t, M.end, 'heavy');
    card(g, grow(lerpRect(SITE, ENDC, e), 1 + 0.05 * seg(t, M.cta, M.done)), (c, r) => drawView(c, 'home', 3, r));
  }

  scene({
    name: 'picture', from: 0, to: 'done',
    build(root, S) { S.g = C.canvas(root); },
    run(t, b, S) {
      const g = S.g;
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.fillStyle = BG; g.fillRect(0, 0, W, H);
      if (b < M.site) drawOpen(g, t);
      else if (b < M.end) drawSite(g, t);
      else drawEnd(g, t);
      for (const [, bin, bout, y, , max] of LABELS) {
        if (max) labelShade(g, y, sp(t, bin - 0.3, 'default') - (bout == null ? 0 : sp(t, bout + 0.3, 'default')), max);
      }
    },
  });

  // ---------------------------------------------------------------- type
  scene({
    name: 'type', from: 0, to: 'done',
    build(root, S) {
      const sm = (txt, y) => words(root, txt, { y, size: 60, cls: 'display sm' });
      S.hook = [words(root, 'হুক লাইন এখানে,', { y: 300, size: 104, gold: true }), words(root, 'ফ্রেম ০ থেকেই পড়া যাবে', { y: 420, size: 78 })];
      S.labels = LABELS.map(([txt, bin, bout, y, size]) => ({ L: words(root, txt, { y, size, gold: true }), bin, bout }));
      S.ask = words(root, 'Comment করো', { y: 1040, size: 92 });
      S.key = words(root, 'KEYWORD', { y: 1135, size: 180, gold: true });
      S.small = [sm('লিংক যাবে DM-এ,', 1352), sm('তাই follow করে রাখো', 1426)];
    },
    run(t, b, S) {
      S.hook.forEach((L) => rise(t, L, -4, M.site - 0.6, { preset: 'heavy', stagger: 0.04 }));
      for (const l of S.labels) rise(t, l.L, l.bin, l.bout, { preset: 'heavy', exitPreset: 'default', stagger: 0.06 });
      rise(t, S.ask, M.cta - 0.4, null, { preset: 'heavy', stagger: 0.06 });
      rise(t, S.key, M.cta, null, { preset: 'heavy', from: 0.8 });
      S.small.forEach((L, i) => rise(t, L, M.cta + 1 + i * 0.2, null, { preset: 'heavy', stagger: 0.04 }));
    },
  });

  C.start();
  window.CUTS = [M.site, M.end].map(bt);       // hard cuts inside the picture: motion-blur samples never straddle them
  mount(['800 100px Display', 'দূরের ফোঁটা কপালে থালা']);
})();
