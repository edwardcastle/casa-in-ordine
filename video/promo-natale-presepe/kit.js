// Drawing kit in the website's language: its palette (globals.css), flat shapes
// with a tone-on-tone edge instead of a black outline, soft shadows, rounded
// white cards. Each function draws around its own origin; at() places it.
(function () {
  const K = '#2D3748', C = { cream: '#F4F1EA', white: '#FFFFFF', yellow: '#E6C48E', orange: '#D98A6C', coral: '#D98A6C', pink: '#EDBFA9', green: '#7B8F7A', forest: '#006633', mint: '#C3CFBE', sky: '#B4C3C9', blue: '#66798A', lilac: '#A3B3A0', tan: '#D9C7A6', wood: '#DDBB92', woodD: '#C9A377', paper: '#FFFFFF', sage: '#7B8F7A', sageD: '#6A7C69', accent: '#D98A6C', bg: '#FDFBF7', sand: '#E8E1D3' };
  // A darker tone of the same colour, for edges.
  const edge = (h, k = 0.8) => (h[0] === '#' ? '#' + [1, 3, 5].map((i) => Math.round(parseInt((h.length === 4 ? '#' + [...h.slice(1)].map((c) => c + c).join('') : h).slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('') : h);
  let g; const TAU = Math.PI * 2;
  const use = (ctx) => { g = ctx; };
  function at(x, y, r, sx, sy, fn) { g.save(); g.translate(x, y); if (r) g.rotate(r); g.scale(sx, sy); fn(); g.restore(); }
  function P(fill, path, lw = 8, ink) {
    g.beginPath(); path(g);
    if (fill) { g.fillStyle = fill; g.fill(); }
    if (lw) { g.lineWidth = fill ? lw * 0.55 : lw; g.strokeStyle = ink || (fill ? edge(fill, 0.84) : K); g.lineJoin = g.lineCap = 'round'; g.stroke(); }
  }
  // The site's soft card shadow, drawn under a shape.
  function soft(path, a = 0.16) { g.save(); g.shadowColor = `rgba(45,55,72,${a})`; g.shadowBlur = 34; g.shadowOffsetY = 14; g.beginPath(); path(g); g.fillStyle = '#fff'; g.fill(); g.restore(); }
  const rr = (x, y, w, h, r) => (c) => c.roundRect(x, y, w, h, r);
  const poly = (...p) => (c) => { c.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.closePath(); };
  const line = (...p) => P(null, (c) => { c.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); }, 4.5, 'rgba(45,55,72,.4)');
  const circ = (x, y, r) => (c) => { c.moveTo(x + r, y); c.arc(x, y, r, 0, TAU); };

  function face(x, y, s, mood = 'smile', look = 0) {
    at(x, y, 0, s, s, () => {
      for (const d of [-22, 22]) {
        if (mood === 'joy') { P(null, (c) => { c.moveTo(d - 11, 3); c.quadraticCurveTo(d, -16, d + 11, 3); }, 7); continue; }
        P(K, (c) => c.ellipse(d + look * 5, 0, 9, 14, 0, 0, TAU), 0); P('#fff', circ(d + look * 5 + 3, -5, 4), 0);
      }
      if (mood === 'sad') P(null, (c) => { c.moveTo(-13, 34); c.quadraticCurveTo(0, 20, 13, 34); }, 6);
      else if (mood === 'smile') P(null, (c) => { c.moveTo(-13, 22); c.quadraticCurveTo(0, 36, 13, 22); }, 6);
      else P('#A9492F', (c) => { c.moveTo(-17, 18); c.quadraticCurveTo(0, 14, 17, 18); c.quadraticCurveTo(14, 46, 0, 46); c.quadraticCurveTo(-14, 46, -17, 18); }, 5);
      if (mood === 'sad') for (const d of [-1, 1]) line(d * 34, -22, d * 14, -30);
      P('rgba(201,95,64,.4)', (c) => { c.ellipse(-42, 18, 11, 7, 0, 0, TAU); c.moveTo(53, 18); c.ellipse(42, 18, 11, 7, 0, 0, TAU); }, 0);
    });
  }
  // The hero. Origin: bottom centre; about 300 tall. Foot points right.
  function sock(col, stripe, mood, look = 0, arms = 0) {
    const body = (c) => { c.moveTo(-66, -290); c.lineTo(54, -290); c.lineTo(54, -112); c.bezierCurveTo(56, -92, 128, -98, 134, -46); c.bezierCurveTo(138, -6, 110, 0, 84, 0); c.lineTo(-20, 0); c.bezierCurveTo(-74, 0, -72, -50, -66, -90); c.closePath(); };
    const arm = (d) => P(null, (c) => { c.moveTo(d < 0 ? -64 : 54, -150); c.quadraticCurveTo(d * 104, -140 - arms * 30, d * 108, -118 - arms * 120); }, 13);
    arm(-1); arm(1);
    g.save(); g.beginPath(); body(g); g.fillStyle = col; g.fill(); g.clip();
    P(stripe, rr(-90, -262, 170, 26, 0), 0); P(stripe, rr(-90, -88, 170, 22, 0), 0);
    P(stripe, circ(134, -8, 56), 0); P(stripe, circ(-70, -2, 46), 0); g.restore();
    P(null, body, 5, edge(col, 0.84)); P(col, rr(-76, -316, 140, 46, 14), 8); face(-6, -186, 1.05, mood, look);
  }
  const hook = () => { P(null, (c) => { c.moveTo(0, 34); c.lineTo(0, 16); c.arc(0, 2, 13, Math.PI / 2, -Math.PI * 0.9, true); }, 7); };
  // Clothes on a hanger. Origin: the rail.
  const HANG = {
    tee(a, b) { P(a, poly(-20, 36, -62, 56, -84, 128, -50, 142, -50, 290, 50, 290, 50, 142, 84, 128, 62, 56, 20, 36)); P(b, (c) => { c.moveTo(-22, 36); c.quadraticCurveTo(0, 66, 22, 36); c.closePath(); }, 6); P(b, rr(-46, 172, 92, 30, 0), 0); },
    dress(a, b) { P(a, poly(-26, 36, -44, 60, -34, 160, -84, 400, 84, 400, 34, 160, 44, 60, 26, 36)); P(b, poly(-37, 146, 37, 146, 40, 176, -40, 176), 6); for (const [x, y] of [[-40, 250], [22, 230], [48, 320], [-18, 330], [-56, 360], [12, 376]]) P(b, circ(x, y, 9), 0); },
    shirt(a, b) { P(a, poly(-22, 36, -66, 56, -78, 300, -52, 304, -50, 330, 50, 330, 52, 304, 78, 300, 66, 56, 22, 36)); line(0, 62, 0, 326); line(-48, 110, -51, 300); line(48, 110, 51, 300); P(b, poly(-24, 32, 0, 66, 24, 32, 38, 52, 14, 90, 0, 66, -14, 90, -38, 52), 6); },
    trousers(a, b) { P(a, poly(-46, 44, 46, 44, 56, 400, 8, 400, 0, 160, -8, 400, -56, 400)); P(b, rr(-48, 40, 96, 28, 6), 6); },
    coat(a, b) { P(a, poly(-26, 34, -76, 58, -92, 250, -60, 254, -66, 420, 66, 420, 60, 254, 92, 250, 76, 58, 26, 34)); line(0, 100, 0, 416); P(b, poly(-28, 32, 0, 110, 28, 32, 46, 60, 4, 150, -4, 150, -46, 60), 6); P(b, circ(18, 190, 8), 5); P(b, circ(18, 250, 8), 5); },
  };
  function hanging(kind, a, b) { hook(); HANG[kind](a, b); }
  // The same clothes thrown about. Origin: centre.
  function thrown(kind, a, b) {
    if (kind === 'sock') return at(0, 80, 0, 0.55, 0.55, () => { P(a, (c) => { c.moveTo(-60, -290); c.lineTo(54, -290); c.lineTo(54, -112); c.bezierCurveTo(56, -92, 128, -98, 134, -46); c.bezierCurveTo(138, 0, 90, 0, 84, 0); c.lineTo(-20, 0); c.bezierCurveTo(-74, 0, -72, -50, -60, -90); c.closePath(); }, 13); P(b, rr(-70, -312, 134, 44, 12), 13); });
    if (kind === 'shoe') return at(0, 40, 0, 1.1, 1.1, () => shoe(a, b));
    if (kind === 'towel') { P(a, rr(-70, -100, 140, 200, 10)); P(b, rr(-66, 46, 132, 22, 0), 0); return; }
    const h = kind === 'tee' ? 165 : 215;
    at(0, -h, 0, 1, 1, () => HANG[kind](a, b));
  }
  function folded(a, b, w = 200) { P(a, rr(-w / 2, -46, w, 46, 16)); line(-w / 2 + 26, -23, w / 2 - 6, -23); P(b, rr(-24, -45, 48, 18, 4), 0); }
  function shoe(a, b) { P(a, (c) => { c.moveTo(-60, -66); c.lineTo(-14, -66); c.bezierCurveTo(0, -36, 66, -44, 68, -10); c.lineTo(68, -8); c.lineTo(-62, -8); c.closePath(); }, 7); P(b, rr(-66, -14, 138, 18, 8), 7); line(-8, -52, 8, -60); line(8, -42, 22, -52); }
  function towelRoll(a, b) { P(a, circ(0, -62, 62)); P(null, (c) => { for (let i = 0; i <= 60; i++) { const s = i / 60, r = 46 * (1 - s) + 5, q = s * TAU * 2.1 - 1; const x = Math.cos(q) * r, y = -62 + Math.sin(q) * r; if (i) c.lineTo(x, y); else c.moveTo(x, y); } }, 7, b); }
  function bottle(w, h, a, b, kind = 0, mood = 'smile') {
    if (kind === 0) { P(b, rr(-w * 0.18, -h - 38, w * 0.36, 44, 6), 7); P(b, rr(-w * 0.18, -h - 52, w * 0.62, 20, 8), 7); }
    else if (kind === 1) P(b, rr(-w * 0.3, -h - 26, w * 0.6, 36, 8), 7);
    else P(b, rr(-w * 0.5, -h - 16, w, 34, 10), 7);
    P(a, rr(-w / 2, -h, w, h, kind === 2 ? 12 : 26)); P(C.cream, rr(-w / 2 + 12, -h * 0.68, w - 24, h * 0.46, 10), 5);
    face(0, -h * 0.5, Math.min(0.75, w / 110), mood);
  }
  function plant() { for (const [r, l] of [[-0.8, 120], [0.8, 120], [-0.35, 165], [0.4, 160], [0, 185]]) at(0, -84, r, 1, 1, () => P(C.green, (c) => { c.moveTo(0, 0); c.quadraticCurveTo(-44, -l * 0.6, 0, -l); c.quadraticCurveTo(44, -l * 0.6, 0, 0); }, 7)); P(C.orange, poly(-56, -96, 56, -96, 42, 0, -42, 0)); P(C.coral, rr(-64, -112, 128, 30, 8), 7); }
  function duck() { P('#EBC267', (c) => { c.moveTo(-84, -76); c.quadraticCurveTo(-70, -48, -24, -66); c.bezierCurveTo(-60, -150, 50, -172, 50, -104); c.bezierCurveTo(50, -84, 38, -74, 40, -66); c.bezierCurveTo(84, -50, 70, 0, 30, 0); c.lineTo(-34, 0); c.bezierCurveTo(-78, 0, -96, -40, -84, -76); }); P(C.orange, (c) => c.ellipse(60, -100, 24, 11, 0.1, 0, TAU), 6); P(K, circ(24, -120, 8), 0); P('#fff', circ(27, -123, 3), 0); P(null, (c) => { c.moveTo(-34, -40); c.quadraticCurveTo(-4, -14, 22, -42); }, 6); }
  function brush(a) { P(a, rr(-9, -190, 18, 190, 9), 6); P('#fff', rr(-22, -190, 20, 50, 4), 6); }
  function pair(a, b) { for (const d of [-1, 1]) at(d * 34 - 12, 74, 0, 0.44, 0.44, () => { P(a, (c) => { c.moveTo(-60, -290); c.lineTo(54, -290); c.lineTo(54, -112); c.bezierCurveTo(56, -92, 128, -98, 134, -46); c.bezierCurveTo(138, 0, 90, 0, 84, 0); c.lineTo(-20, 0); c.bezierCurveTo(-74, 0, -72, -50, -60, -90); c.closePath(); }, 15); P(b, rr(-70, -330, 134, 60, 14), 15); P(b, rr(-56, -190, 106, 30, 0), 0); }); }
  // An arm in the team's green uniform. Origin: the palm; the arm runs down.
  function arm(flip = 1) {
    at(0, 0, 0, flip, 1, () => {
      P(C.sageD, poly(-74, 210, 74, 210, 160, 2300, -160, 2300), 10); P('#fff', rr(-86, 170, 172, 64, 14), 10);
      P('#fff', (c) => { c.moveTo(-60, 176); c.lineTo(-72, 40); c.bezierCurveTo(-150, 10, -150, -62, -104, -58); c.bezierCurveTo(-82, -56, -76, -30, -64, -24); c.lineTo(-64, -120); c.bezierCurveTo(-62, -160, -22, -160, -20, -124); c.lineTo(-20, -146); c.bezierCurveTo(-18, -186, 24, -186, 24, -146); c.lineTo(24, -122); c.bezierCurveTo(28, -158, 68, -156, 68, -116); c.lineTo(68, 40); c.lineTo(62, 176); c.closePath(); }, 10);
      line(-20, -120, -20, -44); line(24, -120, 24, -44);
    });
  }
  function pointer() { P(C.sageD, poly(-60, 250, 60, 250, 150, 2300, -150, 2300), 10); P('#fff', rr(-74, 206, 148, 60, 14), 10); P('#fff', (c) => { c.moveTo(-52, 210); c.lineTo(-66, 110); c.lineTo(-30, 96); c.lineTo(-30, 20); c.bezierCurveTo(-28, -14, 14, -14, 14, 20); c.lineTo(14, 84); c.bezierCurveTo(60, 78, 74, 100, 70, 140); c.lineTo(56, 210); c.closePath(); }, 10); }
  const heart = (s, fill) => at(0, 0, 0, s, s, () => P(fill, (c) => { c.moveTo(0, 34); c.bezierCurveTo(-60, -6, -34, -46, 0, -18); c.bezierCurveTo(34, -46, 60, -6, 0, 34); }, 8 / s));
  const star = (n, R, r) => (c) => { for (let i = 0; i < n * 2; i++) { const a = (i / (n * 2)) * TAU - Math.PI / 2, q = i % 2 ? r : R; if (i) c.lineTo(Math.cos(a) * q, Math.sin(a) * q); else c.moveTo(Math.cos(a) * q, Math.sin(a) * q); } c.closePath(); };

  window.KIT = { K, C, edge, soft, TAU, use, at, P, rr, poly, line, circ, face, sock, hanging, thrown, folded, shoe, towelRoll, bottle, plant, duck, brush, pair, arm, pointer, heart, star };
})();
