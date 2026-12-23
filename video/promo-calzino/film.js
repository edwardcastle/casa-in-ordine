// Draws the film at time t on one canvas. Every pose is recomputed from t.
(() => {
  const T = window.TL, X = window.KIT, { K, C, TAU, at, P, soft, rr, poly, circ } = X, { B } = T;
  const cv = document.getElementById('c'), g = cv.getContext('2d'); X.use(g);
  const logo = document.getElementById('logo');
  const cl = (v) => Math.max(0, Math.min(1, v));
  const back = (u) => { u = cl(u); const s = 2.2; return 1 + (s + 1) * (u - 1) ** 3 + s * (u - 1) ** 2; };
  const smooth = (u) => { u = cl(u); return u * u * (3 - 2 * u); };
  const rnd = (i) => { const v = Math.sin(i * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };
  const HERO = [C.accent, '#fff'];

  // --- motion on the grid ---------------------------------------------------
  const beatPos = (t) => t / B;
  const hop = (t, h = 22, off = 0) => { const f = (((beatPos(t) + off) % 1) + 1) % 1; return -h * 4 * f * (1 - f); };
  const squash = (t, t0, a = 0.2) => (t < t0 ? 0 : a * Math.exp(-(t - t0) * 9) * Math.cos((t - t0) * 30));
  // Drops from above and lands exactly on t0.
  function drop(t, t0, x, y, fn, { h = 900, d = 0.3, spin = 0.5, dx = 0, a = 0.2 } = {}) {
    if (t < t0 - d) return;
    const u = cl((t - t0 + d) / d), q = 1 - u * u, s = squash(t, t0, a);
    if (u < 1) { // speed lines
      g.globalAlpha = 0.9;
      for (const o of [-46, 0, 46]) P(null, (c) => { c.moveTo(x + dx * q + o, y - h * q - 210); c.lineTo(x + dx * q + o, y - h * q - 330 + Math.abs(o)); }, 6, 'rgba(123,143,122,.55)');
      g.globalAlpha = 1;
    }
    at(x + dx * q, y - h * q, spin * q, 1 + s, 1 - s, fn);
  }
  function pop(t, t0, x, y, r, fn, d = 0.22) { if (t < t0) return; const s = back((t - t0) / d); at(x, y, r, s, s, fn); }

  // --- sets -----------------------------------------------------------------
  function stripes(t, a, b) {
    g.fillStyle = a; g.fillRect(-100, -100, 1280, 2120); g.fillStyle = b;
    const o = (t * 60) % 160;
    for (let i = -14; i < 14; i++) { g.beginPath(); const x = i * 160 + o; g.moveTo(x, -100); g.lineTo(x + 80, -100); g.lineTo(x + 80 + 1060, 2020); g.lineTo(x + 1060, 2020); g.fill(); }
  }
  function dots(t, a, b) {
    g.fillStyle = a; g.fillRect(-100, -100, 1280, 2120); g.fillStyle = b;
    for (let r = -1; r < 18; r++) for (let q = -1; q < 10; q++) { g.beginPath(); g.arc(q * 130 + (r % 2 ? 65 : 0) + ((t * 30) % 130), r * 115 + 30, 22, 0, TAU); g.fill(); }
  }
  function rays(t, a, b, x = 540, y = 900) {
    g.fillStyle = a; g.fillRect(-100, -100, 1280, 2120); g.fillStyle = b;
    for (let i = 0; i < 14; i++) { const q = (i / 14) * TAU + t * 0.25; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(q) * 1700, y + Math.sin(q) * 1700); g.lineTo(x + Math.cos(q + TAU / 28) * 1700, y + Math.sin(q + TAU / 28) * 1700); g.fill(); }
  }
  

  // --- type -----------------------------------------------------------------
  // Site headings: slate Montserrat with one word in the accent colour. Words pop
  // in one by one. plate = on a white card.
  function telop(t, t0, text, x, y, size, { fill = K, weight = 800, plate = false, step = 0.09 } = {}) {
    if (t < t0) return;
    g.save(); g.translate(x, y); g.font = `${weight} ${size}px Montserrat`; g.textBaseline = 'middle'; g.textAlign = 'left'; g.letterSpacing = `${-size * 0.025}px`;
    const w = g.measureText(text).width;
    if (plate) { const s = back((t - t0) / 0.22), b = rr(-w / 2 - 54, -size * 0.78, w + 108, size * 1.56, 32); g.scale(s, s); soft(b, 0.2); }
    let px = -w / 2;
    text.split(' ').forEach((s, i) => {
      const ww = g.measureText(s).width, k = plate ? 1 : back((t - t0 - i * step) / 0.2);
      if (t >= t0 + i * step || plate) { g.save(); g.translate(px + ww / 2, 0); g.scale(k, k); g.fillStyle = Array.isArray(fill) ? fill[i] : fill; g.fillText(s, -ww / 2, size * 0.04); g.restore(); }
      px += g.measureText(s + ' ').width;
    });
    g.restore();
  }
  function text(s, x, y, size, col = K, align = 'center', weight = 600) { g.letterSpacing = '0px'; g.font = `${weight} ${size}px Montserrat`; g.textAlign = align; g.textBaseline = 'middle'; g.fillStyle = col; g.fillText(s, x, y); }
  function banner(t, t0, s, col, until) { // the site's rounded label
    if (t < t0 || t >= until) return;
    g.font = '800 92px Montserrat'; g.letterSpacing = '2px'; const w = g.measureText(s).width + 110, b = rr(-w / 2, -76, w, 152, 76);
    pop(t, t0, 540, 385, 0, () => { soft(b); P(col, b, 0); g.font = '800 92px Montserrat'; g.letterSpacing = '2px'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff'; g.fillText(s, 0, 4); });
  }
  function confetti(t, t0, x, y, n = 46) {
    const d = t - t0; if (d < 0 || d > 1.8) return;
    for (let i = 0; i < n; i++) {
      const a = rnd(i) * TAU, v = 500 + rnd(i + 90) * 900, k = 1 - Math.exp(-d * 3.2);
      const px = x + Math.cos(a) * v * k * 0.55, py = y + Math.sin(a) * v * k * 0.55 + 620 * d * d;
      at(px, py, d * (4 + 8 * rnd(i + 7)), 1, Math.cos(d * 9 + i), () => P([C.yellow, C.pink, C.mint, C.green, C.accent, C.tan][i % 6], rr(-13, -20, 26, 40, 6), 0));
    }
  }
  function burstShape(t, t0, x, y, R, col) { const d = t - t0; if (d < 0 || d > 0.5) return; const s = 0.4 + back(d / 0.16) * 0.6; g.globalAlpha = 1 - cl((d - 0.3) / 0.2); at(x, y, 0.2, s, s, () => P(col, X.star(14, R, R * 0.7), 0)); g.globalAlpha = 1; }
  function judge(t, t0, s, size, col) { confetti(t, t0, 540, 420); telop(t, t0, s, 540, 395, size, { fill: col, plate: true }); }
  // The slanted call-to-action button of the home page.
  const slant = (w, h, k = 46) => poly(-w / 2, -h / 2, w / 2 + k / 2, -h / 2, w / 2 - k / 2, h / 2, -w / 2, h / 2);
  // Sections of the site meet on a slant; so do wall and floor here.
  function floorCut(y, col) { g.fillStyle = col; g.beginPath(); g.moveTo(-100, y + 26); g.lineTo(1180, y - 26); g.lineTo(1180, 2120); g.lineTo(-100, 2120); g.fill(); }

  // --- 1. the wardrobe that must not be opened --------------------------------
  const KINDS = ['tee', 'trousers', 'dress', 'sock', 'shirt', 'shoe', 'towel', 'tee', 'coat', 'sock'];
  const DUO = [[C.yellow, C.coral], [C.sky, '#fff'], [C.pink, C.yellow], [C.green, C.mint], [C.orange, C.cream], [C.cream, C.sky], [C.blue, C.yellow], [C.coral, C.pink]];
  const heap = Array.from({ length: 40 }, (_, i) => {
    const row = i < 14 ? 0 : i < 28 ? 1 : 2, n = row === 2 ? 12 : 14, q = row === 0 ? i : row === 1 ? i - 14 : i - 28;
    const x = 540 + ((q + 0.5) / n - 0.5) * (row === 0 ? 820 : 1140) + (rnd(i) - 0.5) * 60;
    return { kind: KINDS[(i * 7) % 10], duo: DUO[(i * 5 + row) % 8], x, y: 1490 + row * 140 - 90 * Math.cos(((x - 540) / 600) * 1.5) + rnd(i + 40) * 40, r: (rnd(i + 80) - 0.5) * 3, d: 0.55 + rnd(i + 3) * 0.75, up: 500 + rnd(i + 21) * 700, spin: (rnd(i + 55) - 0.5) * 12, big: rnd(i + 66) };
  });
  function sceneMess(t) {
    stripes(t, C.sage, '#829681'); floorCut(1520, C.sageD);
    const open = back((t - T.burst) / 0.25) * (t >= T.burst ? 1 : 0);
    let sh = 0; for (const e of T.ev) if (e.type === 'rattle' && t >= e.t) sh += e.v * Math.exp(-(t - e.t) * 7) * Math.sin((t - e.t) * 70);
    at(540, 1560, sh * 0.03, 1 + Math.abs(sh) * 0.03, 1, () => {
      soft(rr(-370, -880, 740, 880, 30), 0.35); P(C.woodD, rr(-370, -880, 740, 880, 30), 10); P('#6B5641', rr(-330, -840, 660, 790, 12), 8);
      if (t < T.burst) { // clothes squeezing out of the gap
        at(-8, -420 + sh * 14, 0.5, 0.8, 0.8, () => X.thrown('tee', C.yellow, C.coral)); at(20, -180, -0.6, 0.8, 0.8, () => X.thrown('sock', C.sky, '#fff')); at(6, -660, -0.3, 0.7, 0.7, () => X.thrown('sock', C.pink, '#fff'));
      }
      const w = 330 * (1 - open * 1.32), gap = 10 + Math.abs(sh) * 26;
      for (const d of [-1, 1]) at(d * 332, 0, 0, d, 1, () => { const q = w - (t < T.burst ? gap : 0); P(C.wood, poly(0, -840, -q, -840 - (330 - w) * 0.1, -q, -50 + (330 - w) * 0.12, 0, -50), 10); if (q > 60) { P(null, rr(-q + 34, -790, q - 74, 680, 14), 5, C.woodD); P(C.sageD, circ(-q + 30 - 6, -430, 17), 7); } });
    });
    if (t < T.burst) { telop(9, 0, 'NON', 540, 355, 190, { fill: '#fff' }); telop(9, 0, 'APRIRE!', 540, 530, 176, { fill: '#fff' }); }
    burstShape(t, T.burst, 540, 1080, 620, C.cream);
    const d = t - T.burst;
    if (d >= 0) for (const pass of [0, 1]) for (const h of heap) { // pass 0: landed; pass 1: still in the air, in front
      const u = d / h.d, fly = u < 1; if (fly !== (pass === 1)) continue;
      const k = cl(u), x = 540 + (h.x - 540) * (1 - (1 - k) ** 1.6), y = 1080 + (h.y - 1080) * k - h.up * 4 * k * (1 - k) * 0.55, s = 0.74 + (fly ? Math.sin(Math.PI * k) * (0.35 + h.big * 1.3) : 0), q = squash(t, T.burst + h.d, 0.12);
      at(x, y, h.r + h.spin * (1 - k), s + q, s - q, () => X.thrown(h.kind, ...h.duo));
    }
    if (t >= T.sockUp - 0.3) {
      const u = cl((t - T.sockUp + 0.3) / 0.3), s = squash(t, T.sockUp, 0.25), look = Math.sin(beatPos(t) * Math.PI) > 0 ? 1 : -1;
      const h2 = t >= T.at(2, 1) ? hop(t, 46) : 0;
      at(540, 1500 - 60 * Math.sin(u * Math.PI) * 5 - 120 * u + h2, 0, 1.25 * (1 + s), 1.25 * (1 - s), () => X.sock(...HERO, 'sad', look, -0.2));
      telop(t, T.sockUp, "E l'altro", 540, 375, 150, { fill: '#fff' }); telop(t, T.sockUp + 0.18, 'calzino?', 540, 540, 164, { fill: '#fff' });
    }
  }

  // --- 2. high five -------------------------------------------------------------
  function sceneFive(t) {
    rays(t, C.accent, '#DF9A7F'); const t0 = T.at(3), d = 0.34, u = cl((t - T.five + d) / d), q = 1 - u * u * u, r = squash(t, T.five, 0.5);
    burstShape(t, T.five, 540, 960, 400, '#F6DCCF');
    for (const f of [-1, 1]) { const a = -f * 0.52, off = 900 * q + r * 60; at(540 + f * (76 + Math.sin(0.52) * off), 1010 + Math.cos(0.52) * off, a, 1, 1, () => X.arm(f)); }
    telop(t, t0, 'CI PENSIAMO', 540, 375, 122, { fill: '#fff' }); telop(t, t0 + 0.28, 'NOI!', 540, 560, 230, { fill: '#fff' });
    if (t > t0 + 0.1) at(540, 1790 + hop(t, 60), 0, 1.05, 1.05, () => X.sock(...HERO, 'joy', 0, 1));
  }

  // --- 3. wardrobe --------------------------------------------------------------
  const HANGS = [['coat', C.sageD, C.mint], ['dress', C.sage, '#fff'], ['shirt', C.mint, '#fff'], ['tee', C.cream, C.tan], ['trousers', C.tan, C.woodD], ['dress', C.pink, '#fff']];
  const FOLDS = [[C.sage, C.mint], [C.cream, C.tan], [C.accent, C.pink]];
  function sceneWardrobe(t) {
    stripes(t, C.cream, '#EFEBE1'); floorCut(1600, C.sand);
    const win = t >= T.j1, hh = (i) => (win ? hop(t, 12, i % 2 ? 0.5 : 0) : 0);
    soft(rr(90, 490, 900, 1120, 34), 0.3); P(C.woodD, rr(90, 490, 900, 1120, 34), 10); P('#FFFDF9', rr(130, 530, 820, 1040, 14), 8);
    P(C.tan, rr(130, 556, 820, 22, 0), 7);
    HANGS.forEach(([k, a, b], i) => {
      const t0 = T.hang[i]; if (t < t0 - 0.3) return;
      const u = cl((t - t0 + 0.3) / 0.3), dt = t - t0, sw = dt > 0 ? 0.32 * Math.exp(-dt * 3.4) * Math.cos(dt * 11) : 0;
      at(202 + i * 136 + (1 - u) * (i % 2 ? 900 : -900), 568 - (1 - u * u) * 300, (1 - u) * 2 + sw, 1, 1, () => X.hanging(k, a, b));
    });
    P(C.wood, rr(130, 1022, 820, 30, 0), 8);
    T.fold.forEach((t0, i) => { const c = i % 3, r = Math.floor(i / 3), [a, b] = FOLDS[c]; drop(t, t0, 270 + c * 270, 1312 - r * 47 + hh(c), () => X.folded(r % 2 ? b : a, r % 2 ? a : b, 214), { h: 700, d: 0.22, a: 0.14, spin: 0.7 }); });
    P(C.wood, rr(130, 1312, 820, 30, 0), 8);
    T.shoes.forEach((t0, i) => drop(t, t0, i ? 850 : 230, 1566, () => { for (const k of [-1, 1]) at(k * 34, k * 6 - 6, 0, i ? -0.9 : 0.9, 0.9, () => X.shoe(...(i ? [C.blue, '#fff'] : [C.pink, '#fff']))); }, { h: 200, d: 0.2, spin: 0.2 }));
    const look = win ? 0 : Math.sin(beatPos(t) * Math.PI) > 0 ? 1 : -1;
    at(540, 1566 + hop(t, win ? 26 : 12), 0, 0.68, 0.68, () => X.sock(...HERO, win ? 'sad' : 'smile', look, win ? -0.2 : 0.2));
    if (win) pop(t, T.at(6, 2), 690, 1410, 0.12, () => { soft(circ(0, 0, 46)); text('?', 0, 4, 60, C.accent); });
    banner(t, T.CUTS[2], 'ARMADIO', C.sage, T.j1); judge(t, T.j1, 'Perfetto!', 136, C.sage);
  }

  // --- 4. bathroom ----------------------------------------------------------------
  const ROLL = [[230, 0], [356, 0], [482, 0], [293, 1], [419, 1], [356, 2]], RC = [C.sage, C.accent, C.mint, C.pink, C.sageD, C.accent];
  const BOT = [ // width, height, colours, cap, expired, place after sorting
    [96, 210, C.green, C.yellow, 0, 0, 3], [84, 150, '#B9AE9C', '#8B8172', 1, 1], [100, 120, C.pink, C.coral, 2, 0, 0], [86, 236, C.lilac, C.cream, 1, 0, 4],
    [96, 180, '#B9AE9C', '#8B8172', 0, 1], [92, 150, C.yellow, C.orange, 2, 0, 1], [84, 200, '#B9AE9C', '#8B8172', 2, 1], [96, 180, C.coral, C.cream, 0, 0, 2]];
  function sceneBath(t) {
    dots(t, '#DCE3D8', '#E4EAE1');
    const win = t >= T.j2, hh = (i, a = 14) => (win ? hop(t, a, i % 2 ? 0.5 : 0) : 0);
    const shelf = (y) => { soft(rr(90, y, 900, 34, 10), 0.3); P(C.wood, rr(90, y, 900, 34, 10), 9); };
    shelf(870); shelf(1245);
    ROLL.forEach(([x, r], i) => drop(t, T.towels[i], x, 870 - r * 108 + hh(i), () => X.towelRoll(RC[i], 'rgba(255,255,255,.85)'), { h: 0, dx: -900, d: 0.32, spin: -9 }));
    drop(t, T.plant, 790, 870 + hh(1), X.plant, { spin: 0.3 });
    let n = 0;
    BOT.forEach(([w, h, a, b, kind, old, slot], i) => {
      const x0 = 160 + i * 109, tilt = (rnd(i + 5) - 0.5) * 0.3;
      if (old) {
        const t0 = T.toss[n++]; const u = (t - t0) / (B * 0.75);
        const tag = () => { X.bottle(w, h, a, b, kind, 'sad'); at(0, -h * 0.2, -0.15, 1, 1, () => { P('#B4532F', rr(-70, -20, 140, 40, 20), 0); text('SCADUTO', 0, 1, 24, '#fff'); }); };
        if (u <= 0) at(x0, 1245, tilt, 1, 1, tag); else if (u < 1) at(x0 + (890 - x0) * u, 1245 + (1700 - 1245) * u - 620 * 4 * u * (1 - u) * 0.7, tilt + u * 7, 1 - u * 0.25, 1 - u * 0.25, tag);
      } else {
        const d = B * 0.9, u = smooth((t - T.sort + d) / d), x = x0 + (200 + slot * 170 - x0) * u, s = squash(t, T.sort, 0.18);
        at(x, 1245 - 150 * Math.sin(Math.PI * u) + (u >= 1 ? hh(slot) : 0), tilt * (1 - u), 1 + s, 1 - s, () => X.bottle(w, h, a, b, kind, win ? 'joy' : 'smile'));
      }
    });
    P('#fff', rr(-40, 1590, 1160, 60, 0), 6, '#DAD6CC'); g.fillStyle = C.sage; g.fillRect(-100, 1652, 1280, 400);
    T.brush.forEach((t0, i) => drop(t, t0, 214 + i * 34, 1560, () => at(0, 0, (i - 1) * 0.16, 1, 1, () => X.brush([C.coral, C.green, C.yellow][i])), { h: 500, d: 0.22, spin: 1.5 }));
    at(248, 1590, 0, 1, 1, () => { g.globalAlpha = 0.75; P('#F3F8F6', poly(-70, -128, 70, -128, 56, 0, -56, 0), 0); g.globalAlpha = 1; P(null, poly(-70, -128, 70, -128, 56, 0, -56, 0), 5, '#A9B9B4'); });
    drop(t, T.duck, 480, 1590 + hh(0, 20), X.duck, { h: 1000 });
    at(720, 1590 + hop(t, win ? 34 : 14), 0, 0.86, 0.86, () => X.sock(...HERO, win ? 'sad' : 'smile', win ? 1 : Math.sin(beatPos(t) * Math.PI) > 0 ? 1 : -1, 0.1));
    let bs = 0; for (const e of T.ev) if (e.type === 'bin') bs += squash(t, e.t, 0.16);
    at(905, 1850, 0, 1 + bs, 1 - bs, () => { soft(poly(-112, -206, 112, -206, 88, 0, -88, 0), 0.3); P(C.wood, poly(-112, -206, 112, -206, 88, 0, -88, 0), 9); P(C.woodD, rr(-124, -226, 248, 36, 14), 8); P(null, (c) => { for (const x of [-46, 0, 46]) { c.moveTo(x * 1.1, -160); c.lineTo(x * 0.95, -36); } }, 6, C.woodD); });
    banner(t, T.CUTS[3], 'BAGNO', C.accent, T.j2); judge(t, T.j2, 'Splendido!', 128, C.accent);
  }

  // --- 5. the drawer ----------------------------------------------------------------
  const CELL = (i) => [255 + (i % 3) * 285, 660 + Math.floor(i / 3) * 262], EMPTY = 7;
  const PC = [[C.sage, '#fff'], [C.tan, C.woodD], [C.blue, '#fff'], [C.pink, '#fff'], [C.mint, C.sageD], [C.yellow, '#fff'], [C.sageD, C.mint], [C.sky, C.blue], [C.cream, C.sage], [C.lilac, '#fff'], [C.tan, '#fff']];
  function sceneDrawer(t) {
    const [ex, ey] = CELL(EMPTY), zi = back((t - T.at(11, 2)) / 0.24) * (t >= T.at(11, 2) ? 1 : 0), zo = smooth((t - T.at(12, 1.5)) / 0.3), z = zi * (1 - zo);
    dots(t, C.sand, '#EEE8DC');
    g.save(); g.translate(540, 1000); g.scale(1 + z * 1.05, 1 + z * 1.05); g.translate(-540 - (ex - 540) * z, -1000 - (ey - 1000) * z);
    soft(rr(70, 490, 920, 1080, 40), 0.3); P(C.woodD, rr(70, 490, 920, 1080, 40), 10);
    for (let i = 0; i < 12; i++) { const [x, y] = CELL(i); P(i === EMPTY && t >= T.pairs[10] && t < T.found ? '#F7E3DA' : '#FFFDF9', rr(x - 132, y - 122, 264, 242, 16), 5, C.woodD); }
    P(C.sageD, rr(400, 1592, 280, 40, 20), 0);
    let n = 0; const joy = t >= T.found;
    for (let i = 0; i < 12; i++) { if (i === EMPTY) continue; const [x, y] = CELL(i), k = n++; drop(t, T.pairs[k], x, y - 4 + (joy ? hop(t, 12, i % 2 ? 0.5 : 0) : 0), () => X.pair(...PC[k]), { h: 800, d: 0.24, spin: 2, a: 0.16 }); }
    const s = 0.6;
    drop(t, T.alone, joy ? ex - 62 : ex - 8, ey + 104 + (joy ? hop(t, 18) : 0), () => at(0, 0, 0, s, s, () => X.sock(...HERO, joy ? 'joy' : 'sad', 0, joy ? 0.6 : -0.3)), { h: 900, spin: 1 });
    if (t >= T.found - 0.26) drop(t, T.found, ex + 62, ey + 104 + (joy ? hop(t, 18) : 0), () => at(0, 0, 0, -s, s, () => X.sock(...HERO, 'joy', 0, 0.6)), { h: 700, d: 0.26, spin: 3, a: 0.3 });
    if (joy) for (let i = 0; i < 7; i++) { const d = t - T.found - i * 0.12; if (d < 0) continue; const f = (d % 1.3) / 1.3; g.globalAlpha = 1 - f * f; at(ex + Math.sin(i * 2.1) * 120 + Math.sin(d * 4 + i) * 12, ey - 60 - f * 260, 0, 1, 1, () => X.heart(0.55 * back(d / 0.2), i % 2 ? C.pink : C.coral)); g.globalAlpha = 1; }
    g.restore();
    if (t < T.at(11, 2)) banner(t, T.CUTS[4], 'CASSETTI', C.sage, T.at(11, 2));
    else if (!joy) telop(t, T.at(11, 2), 'Manca solo…', 540, 395, 104, { plate: true });
    judge(t, T.found, 'Trovato!', 158, C.accent);
  }

  // --- 6. the quote -------------------------------------------------------------------
  const ROWS = ['Scegli la zona', 'Rispondi a\npoche domande', 'Ricevi subito\nla tua stima'];
  function sceneQuote(t) {
    dots(t, C.bg, '#F6F2EA'); floorCut(1480, C.cream); const t0 = T.CUTS[5];
    telop(t, t0, 'E il preventivo?', 540, 360, 98, { fill: [K, K, C.accent], weight: 700 });
    confetti(t, T.free, 540, 1100, 50);
    const pr = t >= T.free ? Math.exp(-(t - T.free) * 10) : 0;
    at(540, 460, 0, 1, 1, () => { // the wizard card of /preventivo
      const card = rr(-390, 0, 780, 960, 44); soft(card, 0.22); P('#fff', card, 5, C.sand);
      g.drawImage(logo, -190, 34, 380, 380 * 783 / 2578);
      g.fillStyle = C.sand; g.fillRect(-388, 176, 776, 12); g.fillStyle = C.sage; let w = 0; T.steps.forEach((s) => { w += smooth((t - s) / 0.35) / 3; }); g.fillRect(-388, 176, 776 * w, 12);
      ROWS.forEach((s, i) => { const y = 300 + i * 184; pop(t, T.steps[i], 0, y, 0, () => {
        const on = t > T.steps[i] + B; P(on ? '#EFF2EE' : '#fff', rr(-342, -78, 684, 156, 30), 7, on ? C.sage : C.sand); P(C.sage, circ(-262, 0, 46), 0); text(String(i + 1), -262, 2, 50, '#fff');
        const L = s.split('\n'); L.forEach((q, k) => text(q, -186, (k - (L.length - 1) / 2) * 56 + 2, 48, K, 'left'));
        if (on) pop(t, T.steps[i] + B, 280, 0, 0, () => { P(C.sage, circ(0, 0, 28), 0); P(null, (c) => { c.moveTo(-12, 0); c.lineTo(-3, 10); c.lineTo(13, -10); }, 7, '#fff'); });
      }); });
    });
    const q = t >= T.free ? 1 + 0.12 * back((t - T.free) / 0.2) : 1;
    at(540, 1318, 0, q, q * (1 - pr * 0.1), () => { P(C.accent, slant(520, 130), 0); text('È GRATIS!', -14, 2, 76, '#fff'); });
    const u = smooth((t - T.free + 0.5) / 0.5), o = smooth((t - T.free - 0.12) / 0.4), v = u - o * 0.32;
    if (u > 0) at(700 + 260 * (1 - v), 1392 + 620 * (1 - v), -0.3, 0.95, 0.95, X.pointer);
  }

  // --- 7. end card ------------------------------------------------------------------------
  function sceneEnd(t) {
    rays(t, C.sage, '#839782', 540, 1000); floorCut(1640, C.sageD);
    confetti(t, T.logo, 540, 500, 60); confetti(t, T.end, 540, 1300, 70);
    const d = 0.24, u = cl((t - T.logo + d) / d), s = squash(t, T.logo, 0.1), k = 1.7 - 0.7 * u;
    at(540, 455, 0, k * (1 + s), k * (1 - s), () => { const b = rr(-430, -160, 860, 320, 44); soft(b, 0.3); P('#fff', b, 0); g.drawImage(logo, -370, -112, 740, 740 * 783 / 2578); });
    telop(t, T.offer, 'PREVENTIVO GRATUITO', 540, 725, 71, { fill: '#fff' }); telop(t, T.offer + 0.4, 'e senza impegno', 540, 820, 60, { fill: '#fff', weight: 500 });
    const p = t > T.at(17) && t < T.end ? 0.03 * Math.exp(-((beatPos(t) % 1) * B) * 9) : 0;
    pop(t, T.url, 540, 980, 0, () => at(0, 0, 0, 1 + p, 1 + p, () => { soft(slant(830, 146), 0.25); P(C.accent, slant(830, 146), 0); text('casainordine.com/preventivo', -10, 0, 50, '#fff', 'center', 700); }));
    if (t > T.url + B) { g.globalAlpha = smooth((t - T.url - B) / 0.25); text('Decluttering e home organizing a Roma', 540, 1110, 37, '#fff'); g.globalAlpha = 1; }
    const end = t >= T.end ? 0 : 1, h = (o, a = 34) => hop(t, a, o) * end;
    const inn = (i) => T.logo + (i + 1) * B * 0.5;
    const who = [[120, () => at(0, 0, 0, 1.25, 1.25, () => X.bottle(100, 210, C.mint, C.cream, 0, 'joy'))], [960, () => at(0, 0, 0, 1.25, 1.25, () => X.bottle(104, 150, C.pink, C.cream, 2, 'joy'))], [270, () => X.towelRoll(C.cream, C.sage)], [815, X.duck]];
    who.forEach(([x, fn], i) => drop(t, inn(i), x, 1735 + h(i % 2 ? 0.5 : 0), fn, { h: 480, d: 0.24 }));
    at(455, 1760 + h(0, 46), -0.05, 1.1, 1.1, () => X.sock(...HERO, 'joy', 0, 1)); at(625, 1760 + h(0, 46), 0.05, -1.1, 1.1, () => X.sock(...HERO, 'joy', 0, 1));
    if (t > T.url) at(540, 1330 + h(0.5, 14), 0, 1, 1, () => X.heart(1.15 * back((t - T.url) / 0.25), '#fff'));
  }

  const SC = [sceneMess, sceneFive, sceneWardrobe, sceneBath, sceneDrawer, sceneQuote, sceneEnd];
  window.renderFilm = (t) => {
    let i = 0; while (i < 6 && t >= T.CUTS[i + 1] - 1e-4) i++;
    let z = 1; for (const [p, a] of T.punch) if (t >= p) z += a * Math.exp(-(t - p) * 12);
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1;
    g.translate(540, 960); g.scale(z, z); g.translate(-540, -960);
    SC[i](t);
    // Scene changes: a slanted panel sweeps across, covering the frame on the bar.
    T.CUTS.forEach((c, k) => {
      if (!k) return; const u = (t - c) / (t < c ? 0.17 : 0.24); if (u < -1 || u > 1) return;
      const y = u < 0 ? 2200 * u * u : -2400 * u * u; // edge travels upwards
      g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = k % 2 ? X.C.sageD : X.C.accent;
      g.beginPath(); g.moveTo(0, y - 60); g.lineTo(1080, y - 260); g.lineTo(1080, y + 2000); g.lineTo(0, y + 2200); g.fill();
    });
  };
})();
