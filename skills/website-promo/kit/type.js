// Display type: words rise through a mask, leave upward through it. Typewriter with caret.
// All pure functions of t. Build DOM in scene build(); animate in run().
(() => {
  const C = window.C;

  /** A masked line of words. opts: { x, y, size, cls='display', color, accent: [word indices], gap } → { el, words } */
  function line(parent, text, o = {}) {
    const el = C.el('div', { class: `line ${o.cls || 'display'}`, style:
      `left:${o.x || 0}px;top:${o.y || 0}px;font-size:${o.size || 160}px;${o.color ? `color:${o.color};` : ''}` }, parent);
    const words = text.split(' ').map((w, i) => {
      const s = C.el('span', { class: 'word' }, el, w);
      if (o.accent && o.accent.includes(i)) s.style.color = 'var(--accent)';
      if (i < text.split(' ').length - 1) el.appendChild(document.createTextNode(' '));
      return C.reg(s, { y: 0 });
    });
    C.reg(el);
    return { el, words, size: o.size || 160 };
  }

  /**
   * Words rise in and lift out.
   *   inAt:   beat for word 0, or an array of beats (one per word). Hits use C.spHit: readable ON the beat.
   *   outAt:  beat the line starts leaving, or null. RULE: set it to the NEXT thing's in-beat minus the exit time,
   *           so the outgoing line is gone before the incoming one lands (no double exposure at swaps).
   *   opts:   { stagger: 0.08 beats, preset: 'heavy', exit: 0.28 beats, exitDur: 0.3 s }
   * Words wait 95% of the size below their place, hidden until their spring moves, so the first visible frame shows a
   * readable part of the glyph (not a bare matra line). opts.from changes that distance.
   */
  function rise(t, L, inAt, outAt = null, o = {}) {
    const stagger = o.stagger ?? 0.08, preset = o.preset || 'heavy', exit = o.exit ?? 0.28;
    const below = L.size * (o.from ?? 0.95), above = -L.size * 1.45;   // entry distance; hidden until the spring moves
    L.words.forEach((w, i) => {
      const bin = Array.isArray(inAt) ? inAt[i] : C.beatOf(inAt) + i * stagger;
      let y = below * (1 - C.spHit(t, bin, preset));
      let gone = false;
      if (outAt != null) {
        // leaves on an accelerating ease (exitDur s) and travels 1.4x past the mask, so the descenders (ু ূ ৃ) clear
        // it with the body instead of hanging alone for a few frames
        const q = C.clamp((t - C.bt(C.beatOf(outAt) + i * stagger * 0.5 - exit * 0.5)) / (o.exitDur ?? 0.3));
        y += above * 1.4 * q * q * q;
        gone = q >= 1 || y <= -(o.gone ?? 1.0) * L.size;      // under ~40 % of the glyph body left in the mask: hide, never a stub
      }
      C.put(w, { y, hide: y >= below * 0.999 || gone });
    });
  }

  /** Typewriter between beats b0..b1 into el (a text node holder). Caret hides once the line starts leaving (hideAt). */
  function type(t, el, text, b0, b1, caret = null, hideAt = Infinity) {
    const n = Math.floor(C.seg(t, b0, b1) * text.length + 1e-6);
    C.put(el, { text: text.slice(0, n) });
    if (caret) {
      const b = C.beatAt(t);
      const blink = n < text.length || Math.floor(b * 2) % 2 === 0;
      C.put(caret, { o: b >= C.beatOf(b0) - 0.5 && b < C.beatOf(hideAt) && blink ? 1 : 0 });
    }
    return n;
  }

  window.TYPE = { line, rise, type };
})();
