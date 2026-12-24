// One continuous shot. The world is a snow globe with a cutaway house inside;
// the camera only moves and zooms. Every pose is recomputed from t.
(() => {
  const T = window.TL, X = window.KIT, { K, C, TAU, at, P, soft, rr, poly, circ, face } = X, { B } = T, L = T.land;
  const cv = document.getElementById('c'), g = cv.getContext('2d'); X.use(g);
  const logo = document.getElementById('logo');
  const cl = (v) => Math.max(0, Math.min(1, v)), mix = (a, b, u) => a + (b - a) * u;
  const back = (u) => { u = cl(u); const s = 2; return 1 + (s + 1) * (u - 1) ** 3 + s * (u - 1) ** 2; };
  const smooth = (u) => { u = cl(u); return u * u * u * (u * (6 * u - 15) + 10); };
  const rnd = (i) => { const v = Math.sin(i * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };
  const squash = (t, t0, a = 0.16) => (t < t0 ? 0 : a * Math.exp(-(t - t0) * 9) * Math.cos((t - t0) * 30));
  const beat = (t) => t / B, hop = (t, h, off = 0) => { const f = (((beat(t) + off) % 1) + 1) % 1; return -h * 4 * f * (1 - f); };
  const NIGHT = '#2B3F36', FIR = '#5E7A62', GOLD = '#F0C56C', BERRY = '#C4573A';

  // --- house plan (world units; floor of the ground floor is y = 0) -----------
  const ROOMS = [{ x: -510, y: -1320 }, { x: 510, y: -1320 }, { x: -510, y: 0 }, { x: 510, y: 0 }], RW = 490, RH = 1280;
  const WALL = ['#F4EFE4', '#F6E3D8', '#EFE6D3', '#DCE5D9'];
  const NAMES = ['VESTITI', 'GIOCHI', 'CENONE', 'ALBERO'];

  // --- drawing the things -----------------------------------------------------
  const box = (w, h, a, b) => () => { P(a, rr(-w / 2, -h, w, h, 10)); P(b, rr(-w / 2 - 8, -h - 6, w + 16, 34, 8), 7); };
  const gift = (w, h, a, b) => () => { P(a, rr(-w / 2, -h, w, h, 10)); P(b, rr(-14, -h, 28, h, 0), 0); P(b, rr(-w / 2, -h * 0.6, w, 24, 0), 0); for (const d of [-1, 1]) P(b, (c) => { c.moveTo(0, -h); c.bezierCurveTo(d * 20, -h - 62, d * 84, -h - 56, d * 62, -h - 14); c.closePath(); }, 7); };
  const teddy = () => { for (const d of [-1, 1]) { P(C.woodD, circ(d * 46, -206, 26)); P(C.woodD, (c) => c.ellipse(d * 44, -20, 34, 24, 0, 0, TAU)); P(C.woodD, (c) => c.ellipse(d * 72, -92, 20, 38, -d * 0.6, 0, TAU)); } P(C.woodD, (c) => c.ellipse(0, -76, 64, 70, 0, 0, TAU)); P(C.cream, (c) => c.ellipse(0, -68, 38, 44, 0, 0, TAU), 0); P(C.woodD, circ(0, -168, 62)); face(0, -170, 0.85, 'smile'); };
  const ball = () => { P('#fff', circ(0, -56, 56)); g.save(); g.beginPath(); circ(0, -56, 54)(g); g.clip(); P(C.accent, rr(-60, -72, 120, 32, 0), 0); g.restore(); };
  const cube = (col, s) => () => { P(col, rr(-44, -88, 88, 88, 12)); g.fillStyle = '#fff'; g.font = '800 60px Montserrat'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, 0, -42); };
  const book = (h, a) => () => { P(a, rr(-17, -h, 34, h, 5), 7); P('rgba(255,255,255,.6)', rr(-17, -h + 24, 34, 12, 0), 0); };
  const train = () => { P(C.sage, rr(-90, -92, 110, 66, 14)); P(C.accent, rr(10, -140, 78, 114, 12)); P(C.cream, rr(28, -122, 42, 38, 6), 5); P(K, rr(-70, -128, 28, 40, 5), 0); for (const x of [-60, -8, 50]) { P(K, circ(x, -24, 24), 0); P(C.yellow, circ(x, -24, 9), 0); } };
  const rocket = () => { P(BERRY, poly(-54, 0, -30, -80, 30, -80, 54, 0)); P('#fff', (c) => { c.moveTo(-38, -26); c.bezierCurveTo(-60, -130, -20, -200, 0, -220); c.bezierCurveTo(20, -200, 60, -130, 38, -26); c.closePath(); }); P(C.sky, circ(0, -126, 20), 7); };
  const jar = (a, h) => () => { P('#F7F5EE', rr(-50, -h, 100, h, 16)); P(a, rr(-43, -h * 0.72, 86, h * 0.72 - 7, 10), 0); P(C.woodD, rr(-42, -h - 24, 84, 30, 8), 7); P('#fff', rr(-26, -h * 0.5, 52, 34, 6), 4); };
  const glass = () => { P('rgba(255,255,255,.75)', (c) => { c.moveTo(-26, -120); c.lineTo(26, -120); c.quadraticCurveTo(28, -62, 0, -58); c.quadraticCurveTo(-28, -62, -26, -120); }, 7, '#A9B9B4'); P(BERRY, (c) => { c.moveTo(-25, -96); c.lineTo(25, -96); c.quadraticCurveTo(22, -64, 0, -62); c.quadraticCurveTo(-22, -64, -25, -96); }, 0); P(null, (c) => { c.moveTo(0, -58); c.lineTo(0, -4); c.moveTo(-20, -4); c.lineTo(20, -4); }, 7, '#A9B9B4'); };
  const candle = () => { P(C.yellow, (c) => c.ellipse(0, -8, 42, 11, 0, 0, TAU), 6); P('#fff', rr(-14, -150, 28, 142, 5), 7); };
  const panettone = () => { P('#C98B4F', (c) => { c.moveTo(-92, -112); c.bezierCurveTo(-130, -190, -60, -232, 0, -232); c.bezierCurveTo(60, -232, 130, -190, 92, -112); c.closePath(); }); P('#fff', (c) => { c.moveTo(-84, -190); c.bezierCurveTo(-50, -240, 50, -240, 84, -190); c.quadraticCurveTo(62, -166, 44, -188); c.quadraticCurveTo(20, -160, 0, -186); c.quadraticCurveTo(-26, -160, -44, -188); c.quadraticCurveTo(-66, -166, -84, -190); }, 0); P(BERRY, poly(-96, -122, 96, -122, 84, -6, -84, -6)); face(0, -70, 0.8, 'joy'); };
  const tier = (i) => () => { const w = [360, 300, 236, 168][i], h = 290 - i * 22; P(FIR, (c) => { c.moveTo(0, -h); c.quadraticCurveTo(w * 0.35, -h * 0.4, w, 0); const n = 6; for (let k = 0; k < n; k++) c.quadraticCurveTo(w - (k + 0.5) * 2 * w / n, 42, w - (k + 1) * 2 * w / n, 0); c.quadraticCurveTo(-w * 0.35, -h * 0.4, 0, -h); }, 9); };
  const bauble = (col) => () => { P(col, circ(0, 0, 30), 7); P('rgba(255,255,255,.5)', circ(-10, -10, 7), 0); P(C.yellow, rr(-9, -42, 18, 14, 3), 4); };
  const star = () => { P(GOLD, X.star(5, 78, 36), 9); };
  const cat = (mood) => { P(null, (c) => { c.moveTo(56, -24); c.bezierCurveTo(150, -14, 120, -120, 150, -142); }, 24, '#E9B583'); P('#E9B583', (c) => c.ellipse(0, -62, 70, 64, 0, 0, TAU)); P('#fff', (c) => c.ellipse(0, -46, 34, 40, 0, 0, TAU), 0); P('#E9B583', poly(-62, -170, -56, -236, -14, -196)); P('#E9B583', poly(62, -170, 56, -236, 14, -196)); P('#E9B583', (c) => c.ellipse(0, -150, 72, 60, 0, 0, TAU)); face(0, -150, 0.85, mood);
    at(12, -200, 0.16, 1, 1, () => { P(BERRY, (c) => { c.moveTo(-50, 0); c.quadraticCurveTo(-20, -96, 46, -96); c.quadraticCurveTo(76, -80, 82, -40); c.quadraticCurveTo(54, -66, 50, 0); c.closePath(); }); P('#fff', rr(-60, -14, 120, 28, 14), 6); P('#fff', circ(82, -34, 18), 6); }); };

  // --- where each thing belongs, and where it ended up ------------------------
  // [room, draw, x, y, landing time, half height (tumbles about its centre)]
  const items = [];
  const put = (room, draw, x, y, t0, h = 60, o = {}) => { const i = items.length; items.push({ room, draw, x, y, t0, h, i, mx: (rnd(i + 3) * 2 - 1) * 380, my: -30 - rnd(i + 40) * 210, mr: (rnd(i + 90) - 0.5) * 3.4, ...o }); };
  const G = [['coat', C.sageD, C.mint], ['tee', BERRY, '#fff'], ['dress', C.sage, '#fff'], ['shirt', C.cream, C.tan], ['trousers', C.tan, C.woodD], ['coat', C.accent, C.cream]];
  G.forEach(([k, a, b], i) => put(0, () => at(0, -2, 0, 1, 1, () => X.hanging(k, a, b)), -335 + i * 134, -1046, L.clothes[i], -190, { swing: 1 }));
  const F = [[C.sage, C.mint], [C.cream, C.tan], [C.accent, C.pink]];
  F.forEach(([a, b], c) => put(0, () => { for (let r = 0; r < 3; r++) at(0, -r * 47, 0, 1, 1, () => X.folded(r % 2 ? b : a, r % 2 ? a : b, 210)); }, -265 + c * 265, -318, L.piles[c], 70));
  put(0, box(300, 190, C.mint, C.sage), -200, -30, L.piles[3], 95); put(0, () => { for (const d of [-1, 1]) at(d * 62, 0, 0, 1.35, 1.35, () => X.shoe(BERRY, '#fff')); }, 210, -26, L.piles[4], 50);
  const cub = [-290, 0, 290];
  put(1, teddy, cub[0], -408, L.toys[0], 110); put(1, train, cub[1], -408, L.toys[1], 70); put(1, rocket, cub[2], -408, L.toys[2], 110);
  [[190, C.sage], [220, C.accent], [170, C.yellow], [210, C.blue], [185, BERRY]].forEach(([h, a], i) => put(1, book(h, a), -352 + i * 36, -50, L.toys[3] + i * 0.02, 95));
  put(1, cube(C.accent, 'A'), -48, -50, L.toys[4], 44); put(1, cube(C.sage, 'B'), 48, -50, L.toys[5], 44); put(1, cube(C.yellow, 'C'), 0, -138, L.toys[6], 44);
  put(1, ball, 240, -50, L.toys[7], 56); put(1, () => at(0, 0, 0, 0.9, 0.9, X.duck), 340, -50, L.toys[8], 60);
  put(1, gift(130, 110, C.mint, BERRY), -300, -730, L.toys[9], 60); put(1, box(150, 100, C.pink, C.accent), -20, -730, L.toys[10], 50); put(1, () => at(0, 0, 0, 0.8, 0.8, X.plant), 290, -730, L.toys[11], 80);
  [[C.accent, 150], [C.yellow, 180], [C.sage, 150], [BERRY, 170]].forEach(([a, h], i) => put(2, jar(a, h), -300 + i * 200, -840, L.jars[i], h / 2));
  [-350, -215, 215, 350].forEach((x, i) => put(2, glass, x, -444, L.glasses[i], 60));
  [-130, 130].forEach((x, i) => put(2, candle, x, -444, L.candles[i], 75, { lit: 1 }));
  put(2, panettone, 0, -444, L.panettone[0], 110);
  const TX = 110;
  [0, 1, 2, 3].forEach((i) => put(3, tier(i), TX, -190 - i * 168, L.tiers[i], 120, { a: 0.1, mx: [-150, 210, -60, 180][i], my: -40 - i * 50, mr: [2.4, -1.9, 1.2, -2.8][i] }));
  [[-200, -230], [0, -260], [210, -236], [-130, -400], [120, -410], [-70, -570], [90, -590], [10, -740]].forEach(([x, y], i) => put(3, bauble([BERRY, GOLD, '#fff', C.accent][i % 4]), TX + x, y, L.baubles[i], 0));
  [[190, 150, C.accent, '#fff', -330], [150, 110, C.cream, BERRY, -160], [170, 170, BERRY, GOLD, 330], [120, 90, C.yellow, '#fff', 205], [110, 130, C.mint, C.accent, 420]].forEach(([w, h, a, b, x], i) => put(3, gift(w, h, a, b), x, 0, L.gifts[i], h / 2));
  put(3, star, TX, -945, L.star[0], 0, { hand: 1 });

  // --- pose of a thing at t -----------------------------------------------------
  const MESS0 = T.shakes[0], FLY = T.settle - MESS0;
  function pose(t, o) {
    if (t < MESS0) return [o.x, o.y, 0, 0];
    const D = 0.4;
    if (t < o.t0 - D) { // tumbling about the room, then lying where it fell
      const u = cl((t - MESS0) / (FLY * (0.75 + 0.25 * rnd(o.i + 8)))), a = Math.sin(Math.PI * u), k = o.i, w = 5 + rnd(k) * 4;
      let x = mix(o.x, o.mx, smooth(u)) + a * 420 * Math.sin((t - MESS0) * w + k), y = mix(o.y + (o.swing ? 190 : 0), o.my, u * u) - a * 640 * Math.abs(Math.sin((t - MESS0) * w * 0.6 + k * 2));
      x = Math.max(-410, Math.min(410, x)); y = Math.max(-1130, Math.min(-20, y));
      const h2 = u >= 1 ? hop(t, 7, rnd(k)) * (t < T.level ? 1 : 0) : 0;
      return [x, y + h2 - (o.swing ? 190 : 0), o.mr * u + a * 5 * Math.sin((t - MESS0) * w * 0.7), 0];
    }
    const u = cl((t - o.t0 + D) / D), e = u * u * (3 - 2 * u), my = o.my - (o.swing ? 190 : 0);
    return [mix(o.mx, o.x, e), mix(my, o.y, e) - 330 * Math.sin(Math.PI * u) * (o.hand ? 0.2 : 1), o.mr * (1 - e) + (e >= 1 && o.swing ? 0.26 * Math.exp(-(t - o.t0) * 4) * Math.cos((t - o.t0) * 12) : 0), o.swing ? 0 : squash(t, o.t0, o.a || 0.16)];
  }

  // --- furniture -----------------------------------------------------------------
  const lampOn = (r, t) => t < MESS0 || t >= T.done[r];
  function lamp(r, t, x = 0) { P(null, (c) => { c.moveTo(x, -RH); c.lineTo(x, -RH + 60); }, 7, '#8A8271'); P(lampOn(r, t) ? GOLD : '#B9AE9C', (c) => { c.moveTo(x - 60, -RH + 112); c.quadraticCurveTo(x - 50, -RH + 56, x, -RH + 56); c.quadraticCurveTo(x + 50, -RH + 56, x + 60, -RH + 112); c.closePath(); }, 7); }
  const shelf = (y, w = 860) => P(C.wood, rr(-w / 2, y, w, 28, 6), 8);
  const FURN = [
    () => { P(C.woodD, rr(-436, -1100, 872, 1100, 20), 10); P('#FFFDF9', rr(-404, -1068, 808, 1040, 8), 7); P(C.tan, rr(-404, -1052, 808, 18, 0), 6); shelf(-590, 808); shelf(-316, 808); P(C.woodD, rr(-436, -28, 872, 28, 6), 7); },
    (t) => { // window with the night in it, and the toy shelves
      P('#fff', rr(80, -1210, 330, 330, 20), 10, C.tan); P(NIGHT, rr(102, -1188, 286, 286, 8), 0); for (let i = 0; i < 9; i++) P('#fff', circ(115 + rnd(i) * 260, -1188 + ((rnd(i + 9) * 280 + t * 60) % 280), 6), 0); P('#fff', rr(238, -1188, 14, 286, 0), 0); P('#fff', rr(102, -1052, 286, 14, 0), 0);
      P(C.wood, rr(-450, -728, 900, 728, 18), 10); for (const x of cub) for (const y of [-408, -50]) P('#FFFDF9', rr(x - 134, y - 288, 268, 288, 8), 7, C.woodD);
      for (let i = 0; i < 9; i++) P([C.accent, C.sage, GOLD][i % 3], poly(-450 + i * 58, -1140 + Math.sin(i / 8 * Math.PI) * 50, -400 + i * 58, -1140 + Math.sin((i + 0.9) / 8 * Math.PI) * 50, -425 + i * 58, -1070 + Math.sin((i + 0.5) / 8 * Math.PI) * 50), 5); },
    (t) => { shelf(-840, 860); for (const x of [-330, 330]) P(C.woodD, rr(x - 8, -812, 16, 50, 3), 5);
      for (const d of [-1, 1]) { P(C.woodD, rr(d * 440 - 24, -640, 48, 640, 12), 8); }
      P(C.woodD, rr(-390, -430, 36, 430, 6), 8); P(C.woodD, rr(354, -430, 36, 430, 6), 8); P(C.wood, rr(-450, -444, 900, 40, 12), 9);
      const t0 = L.cloth[0], u = t < MESS0 ? 1 : t < T.crash ? 1 - cl((t - MESS0) / 0.6) : back((t - t0 + 0.12) / 0.3) * (t > t0 - 0.12 ? 1 : 0);
      if (u > 0) { P(BERRY, (c) => { c.moveTo(-460 * u, -448); c.lineTo(460 * u, -448); c.lineTo(460 * u, -240); for (let i = 0; i < 8; i++) c.quadraticCurveTo((460 - (i + 0.5) * 115) * u, -200, (460 - (i + 1) * 115) * u, -240); c.closePath(); }, 8); for (let i = 0; i < 15; i++) { at((-420 + i * 60) * u, i % 2 ? -300 : -360, 0, 1, 1, () => P('rgba(255,255,255,.85)', X.star(4, 17, 6), 0)); } } },
    (t) => { P('#fff', rr(-452, -600, 270, 600, 10), 9, '#CFC9BB'); P('#5A4A3E', (c) => { c.moveTo(-410, 0); c.lineTo(-410, -250); c.quadraticCurveTo(-317, -350, -224, -250); c.lineTo(-224, 0); c.closePath(); }, 7);
      if (lampOn(3, t) || t > T.done[3]) for (const [x, h, c0] of [[-350, 120, C.accent], [-285, 140, C.accent], [-317, 90, GOLD]]) { const f = 1 + 0.12 * Math.sin(t * 13 + x); P(c0, (c) => { c.moveTo(x - 36, -26); c.quadraticCurveTo(x - 34, -h * 0.6 * f, x, -h * 1.2 * f); c.quadraticCurveTo(x + 34, -h * 0.6 * f, x + 36, -26); c.closePath(); }, 0); }
      P(C.woodD, rr(-390, -34, 146, 28, 14), 6); P(C.wood, rr(-474, -628, 314, 34, 8), 8);
      for (const d of [0, 1]) at(-370 + d * 110, -400 + 0, Math.sin(t * 2.4 + d) * 0.03, 0.5, 0.5, () => X.sock(C.accent, '#fff', lampOn(3, t) ? 'joy' : 'smile', 0, -0.3));
      P(C.woodD, rr(TX - 26, -200, 52, 130, 6), 8); P(C.accent, poly(TX - 84, -96, TX + 84, -96, TX + 64, 0, TX - 64, 0), 8); P(C.accent, rr(TX - 94, -112, 188, 28, 8), 7); },
  ];
  function garland(t) { // lights on the tree, once it stands
    const on = t < MESS0 || t >= L.gifts[0]; if (!on) return;
    [[300, -215, 50], [240, -385, 44], [175, -552, 36], [115, -716, 26]].forEach(([w, y, s], r) => { P(null, (c) => { c.moveTo(TX - w, y); c.quadraticCurveTo(TX, y + s * 2, TX + w, y - 6); }, 5, '#3F5A46'); for (let i = 0; i <= 8 - r; i++) { const u = i / (8 - r), x = TX - w + 2 * w * u, y2 = y + 4 * s * u * (1 - u) + 10, b = (i + r + Math.floor(beat(t))) % 2; if (b) { g.globalAlpha = 0.3; P(GOLD, circ(x, y2, 26), 0); g.globalAlpha = 1; } P(b ? '#FFE9AE' : GOLD, circ(x, y2, 11), 0); } });
  }

  // --- the cat keeps the camera company ----------------------------------------------
  const CATS = [[-1, 850, 0], [T.crash, -250, -1320], [T.go[1], 112, -1320], [T.go[2], -905, 0], [T.go[3], 850, 0]];
  function catAt(t) {
    let i = CATS.length - 1; while (i && t < CATS[i][0]) i--;
    const [t0, x1, y1] = CATS[i], p = CATS[Math.max(0, i - 1)], u = cl((t - t0) / (B * 1.1)), e = smooth(u);
    return [mix(p[1], x1, e), mix(p[2], y1, e) - 260 * Math.sin(Math.PI * u) + (t >= T.whole || (t < T.shakes[0]) ? 0 : hop(t, 14))];
  }

  function room(t, r) {
    const R = ROOMS[r]; g.save(); g.translate(R.x, R.y); g.beginPath(); g.rect(-RW, -RH, RW * 2, RH); g.clip();
    g.fillStyle = WALL[r]; g.fillRect(-RW, -RH, RW * 2, RH);
    if (r === 0) { g.fillStyle = 'rgba(123,143,122,.12)'; for (let i = 0; i < 9; i++) g.fillRect(-RW + i * 120, -RH, 60, RH); }
    if (r === 3) { g.fillStyle = 'rgba(255,255,255,.5)'; for (let i = 0; i < 40; i++) { g.beginPath(); g.arc(-450 + (i % 8) * 130 + (Math.floor(i / 8) % 2) * 65, -1200 + Math.floor(i / 8) * 130, 9, 0, TAU); g.fill(); } }
    FURN[r](t); lamp(r, t, r === 1 ? -200 : r === 3 ? -310 : 0);
    const list = items.filter((o) => o.room === r).map((o) => ({ o, p: pose(t, o) }));
    // Placed things first in plan order, then whatever still lies about, then what is in the air.
    const rank = ({ o }) => (t < MESS0 || t >= o.t0 ? 0 : t < o.t0 - 0.4 ? 1 : 2);
    let g0 = false;
    for (const k of [0, 1, 2]) for (const it of list) {
      if (rank(it) !== k) continue; const { o, p } = it;
      if (r === 3 && k === 0 && !g0 && o.i > items.findIndex((q) => q.room === 3) + 3) { garland(t); g0 = true; }
      const c = o.swing ? 0 : o.h, lying = !o.swing;
      at(p[0], p[1] - (lying ? c : 0), p[2], 1 + p[3], 1 - p[3], () => { if (lying) g.translate(0, c); o.draw(); });
      if (o.lit && lampOn(2, t)) { const f = 1 + 0.15 * Math.sin(t * 17 + o.x); g.globalAlpha = 0.25; P(GOLD, circ(p[0], p[1] - 178, 62), 0); g.globalAlpha = 1; P(GOLD, (c) => { c.moveTo(p[0], p[1] - 154); c.quadraticCurveTo(p[0] - 24, p[1] - 172, p[0], p[1] - 154 - 58 * f); c.quadraticCurveTo(p[0] + 24, p[1] - 172, p[0], p[1] - 154); }, 0); }
    }
    const [cx, cy] = catAt(t); at(cx - R.x, cy - R.y, 0, 1.05, 1.05, () => cat(t < T.shakes[0] || t >= T.done[0] ? (t >= T.whole ? 'joy' : 'smile') : 'sad'));
    // light: gone after the shake, half back when the camera arrives, full when tidy
    const arrive = T.go[r], u = t < MESS0 ? 0 : t < arrive ? 0.46 * cl((t - MESS0) / 0.3) : t < T.done[r] ? mix(0.46, 0.14, cl((t - arrive) / 0.4)) : 0;
    if (u > 0) { g.fillStyle = `rgba(28,44,38,${u})`; g.fillRect(-RW, -RH, RW * 2, RH); }
    else { const lx = r === 1 ? -200 : r === 3 ? -310 : 0, G2 = g.createRadialGradient(lx, -RH + 110, 20, lx, -RH + 110, 1100); G2.addColorStop(0, 'rgba(255,214,130,.3)'); G2.addColorStop(1, 'rgba(255,214,130,0)'); g.fillStyle = G2; g.fillRect(-RW, -RH, RW * 2, RH); }
    const fl = t - T.done[r]; if (fl >= 0 && fl < 0.3) { g.fillStyle = `rgba(255,250,235,${0.6 * (1 - fl / 0.3)})`; g.fillRect(-RW, -RH, RW * 2, RH); }
    g.restore();
  }

  const lit = (t) => t < MESS0 || t >= T.whole;
  function bulbs(t, x0, y0, x1, y1, n, sag) { for (let i = 0; i <= n; i++) { const u = i / n, x = mix(x0, x1, u), y = mix(y0, y1, u) + sag * Math.abs(Math.sin(u * n * 0.7)), on = lit(t) && (i + Math.floor(beat(t))) % 2; if (lit(t)) { g.globalAlpha = on ? 0.35 : 0.12; P(GOLD, circ(x, y, 52), 0); g.globalAlpha = 1; } P(lit(t) ? [GOLD, '#fff', C.accent][i % 3] : '#6E7F74', circ(x, y, 20), 0); } }
  function house(t) {
    P('#A98A66', rr(520, -3200, 190, 420, 8), 10); P('#fff', rr(500, -3230, 230, 56, 26), 0);
    for (let i = 0; i < 5; i++) { const u = ((t * 0.35 + i / 5) % 1); if (lit(t)) { g.globalAlpha = 0.35 * (1 - u); P('#fff', circ(615 + Math.sin(u * 5 + i) * 50, -3260 - u * 460, 34 + u * 70), 0); g.globalAlpha = 1; } }
    P('#fff', rr(-1040, -2640, 2080, 2660, 14), 12, '#D8D2C4');
    for (let r = 0; r < 4; r++) room(t, r);
    P(C.accent, poly(-1180, -2600, 0, -3270, 1180, -2600), 14); // roof, attic window, snow
    P(lit(t) ? '#FFE3A6' : '#50645A', circ(0, -2860, 130), 14, '#fff'); P('#fff', rr(-8, -2990, 16, 260, 0), 0); P('#fff', rr(-130, -2868, 260, 16, 0), 0);
    P('#fff', (c) => { c.moveTo(-1210, -2590); c.lineTo(0, -3330); c.lineTo(1210, -2590); c.quadraticCurveTo(1120, -2560, 1070, -2650); c.quadraticCurveTo(960, -2640, 900, -2745); c.quadraticCurveTo(700, -2790, 640, -2880); c.quadraticCurveTo(420, -2950, 330, -3040); c.quadraticCurveTo(130, -3080, 0, -3170); c.quadraticCurveTo(-130, -3080, -330, -3040); c.quadraticCurveTo(-420, -2950, -640, -2880); c.quadraticCurveTo(-700, -2790, -900, -2745); c.quadraticCurveTo(-960, -2640, -1070, -2650); c.quadraticCurveTo(-1120, -2560, -1210, -2590); }, 0);
    bulbs(t, -1090, -2585, 1090, -2585, 15, 40);
  }

  // --- the globe -------------------------------------------------------------------------
  const GY = -1500, GR = 2300;
  const shakeOf = (t) => { let s = 0; for (const a of [T.shakes, T.again]) a.forEach((t0, i) => { if (t >= t0 - 0.1) s += (i % 2 ? -1 : 1) * Math.exp(-Math.max(0, t - t0) * 7) * cl((t - t0 + 0.1) / 0.1) * (a === T.again ? 0.7 : 1); }); return s; };
  const fir = (x, y, s) => at(x, y, 0, s, s, () => { P('#7D6549', rr(-16, -50, 32, 60, 4), 0); for (let i = 0; i < 3; i++) P(['#48634F', '#506D57', '#587660'][i], poly(-150 + i * 34, -40 - i * 100, 150 - i * 34, -40 - i * 100, 0, -240 - i * 100), 0); P('#fff', poly(-34, -372, 34, -372, 0, -440), 0); });
  function flakes(t, n, seed, size) {
    const wild = Math.max(...[T.shakes, T.again].map((a) => (t < a[0] ? 0 : Math.exp(-Math.max(0, t - a[3]) * 0.9)))), H = GR * 2;
    g.fillStyle = '#fff'; for (let i = 0; i < n; i++) { const a = rnd(i + seed), b = rnd(i + seed + 200), v = 260 + 260 * rnd(i + seed + 400);
      const x = -GR + ((a * 2 * GR + Math.sin(t * 0.9 + i) * 120) + 2 * GR) % (2 * GR) + wild * 500 * Math.sin(t * 7 + i * 1.7), y = GY - GR + ((b * H + v * t + 1e5) % H) + wild * 420 * Math.sin(t * 8.3 + i * 2.3);
      g.beginPath(); g.arc(x, y, size * (0.6 + rnd(i + seed + 600) * 0.8), 0, TAU); g.fill(); }
  }
  function ground() { P('#fff', (c) => { c.moveTo(-3000, 60); c.quadraticCurveTo(-1500, -110, 0, -6); c.quadraticCurveTo(1500, -110, 3000, 60); c.lineTo(3000, 1700); c.lineTo(-3000, 1700); c.closePath(); }, 0); }
  function world(t, s) {
    const out = cl((0.3 - s) / 0.06); // glass and table exist only from afar
    const grd = g.createLinearGradient(0, GY - GR, 0, 200); grd.addColorStop(0, '#22342C'); grd.addColorStop(1, '#55705F'); g.fillStyle = grd; g.fillRect(-9000, -12000, 18000, 24000);
    g.save(); if (out > 0) { g.beginPath(); g.arc(0, GY, GR, 0, TAU); if (out >= 1) g.clip(); }
    P('#5F7B69', (c) => { c.moveTo(-3000, -200); c.quadraticCurveTo(-1700, -900, -700, -300); c.quadraticCurveTo(700, -1000, 1500, -420); c.quadraticCurveTo(2200, -700, 3000, -200); c.lineTo(3000, 200); c.lineTo(-3000, 200); c.closePath(); }, 0);
    flakes(t, 120, 1, 24); for (const [x, k] of [[-1750, 1.5], [-1380, 2.1], [1400, 2], [1780, 1.4]]) fir(x, 0, k);
    ground();
    const tilt = t < T.shakes[0] ? 0 : t < T.level - 0.14 ? 0.1 * cl((t - T.shakes[0]) / 0.5) * (1 + 0.12 * Math.sin(t * 4)) : 0.1 * (1 - cl((t - T.level + 0.14) / 0.14)) + (t > T.level ? 0.025 * Math.exp(-(t - T.level) * 7) * Math.sin((t - T.level) * 34) : 0);
    at(0, 0, tilt, 1, 1, () => house(t));
    P('#fff', (c) => { c.moveTo(-1500, 90); c.quadraticCurveTo(-900, -60, -300, 22); c.quadraticCurveTo(400, 70, 900, -10); c.quadraticCurveTo(1300, -60, 1500, 90); c.lineTo(1500, 400); c.lineTo(-1500, 400); c.closePath(); }, 0);
    P('#EDF2EE', (c) => { c.moveTo(-1500, 260); c.quadraticCurveTo(-700, 90, 100, 230); c.quadraticCurveTo(800, 330, 1500, 170); c.lineTo(1500, 900); c.lineTo(-1500, 900); c.closePath(); }, 0);
    for (let i = 0; i < 12; i++) P('#D6DFD9', (c) => c.ellipse(-1150 + i * 205, 205 + (i % 2) * 44 + 20 * Math.sin(i), 26, 13, 0.1, 0, TAU), 0); // footprints
    const near = 1 - cl((s - 0.4) / 0.3); if (near > 0) { g.globalAlpha = near; flakes(t, 50, 900, 30); g.globalAlpha = 1; } g.restore();
    if (out <= 0) return;
    g.globalAlpha = out; // the room the globe stands in: the site's cream page
    g.fillStyle = C.bg; g.beginPath(); g.rect(-12000, -16000, 24000, 32000); g.arc(0, GY, GR, 0, TAU, true); g.fill();
    g.fillStyle = C.sand; g.beginPath(); g.moveTo(-12000, 1500); g.lineTo(12000, 300); g.lineTo(12000, 16000); g.lineTo(-12000, 16000); g.fill();
    // glass
    const gl = g.createRadialGradient(-300, GY - 300, GR * 0.5, 0, GY, GR); gl.addColorStop(0, 'rgba(255,255,255,0)'); gl.addColorStop(0.8, 'rgba(255,255,255,.04)'); gl.addColorStop(1, 'rgba(255,255,255,.4)'); g.fillStyle = gl; g.beginPath(); g.arc(0, GY, GR, 0, TAU); g.fill();
    P(null, (c) => c.arc(0, GY, GR, 0, TAU), 40, '#DDE5DF'); P(null, (c) => c.arc(0, GY, GR * 0.9, Math.PI * 1.08, Math.PI * 1.36), 90, 'rgba(255,255,255,.55)'); P(null, (c) => c.arc(0, GY, GR * 0.9, Math.PI * 1.41, Math.PI * 1.44), 90, 'rgba(255,255,255,.55)');
    // base with its plate
    g.save(); g.shadowColor = 'rgba(45,55,72,.35)'; g.shadowBlur = 60 * s / 0.2; g.shadowOffsetY = 20 * s / 0.2; g.fillStyle = C.woodD; g.beginPath(); poly(-1500, 560, 1500, 560, 1720, 1350, -1720, 1350)(g); g.fill(); g.restore();
    P(C.wood, poly(-1500, 560, 1500, 560, 1720, 1350, -1720, 1350), 30); P(C.woodD, rr(-1620, 480, 3240, 170, 80), 24);
    P('#fff', rr(-900, 770, 1800, 420, 210), 24, C.woodD); g.fillStyle = C.accent; g.font = '800 250px Montserrat'; g.letterSpacing = '0px'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('Buone feste', 0, 995);
    g.globalAlpha = 1;
  }

  // --- camera ---------------------------------------------------------------------------------
  const V = { globe: [0, -2030, 0.2], house: [0, -2040, 0.355], r0: [-510, -1960, 1.03], r1: [510, -1960, 1.03], r2: [-510, -640, 1.03], r3: [510, -640, 1.03], attic: [0, -2860, 9.6], end: [0, -4120, 0.148] };
  // each move ends on a bar line
  const MOVES = [[T.shakes[3], T.crash + 0.12, V.house], [T.go[0], T.at(6), V.r0], [T.go[1], T.at(8), V.r1], [T.go[2], T.at(10), V.r2], [T.go[3], T.at(12), V.r3], [T.done[3] + B, T.at(16) + 0.1, V.house], [T.go[5], T.PRES_IN, V.attic], [T.PRES_OUT, T.at(28) + 0.2, V.end]];
  function camera(t) {
    let c = V.globe; for (const [a, b, v] of MOVES) { if (t < a) break; const u = smooth((t - a) / (b - a)), ls = Math.exp(mix(Math.log(c[2]), Math.log(v[2]), u)); const wide = c[2] > 0.8 && v[2] > 0.8 ? 1 - 0.22 * Math.sin(Math.PI * u) : 1;
      // Keep pans and zooms concentric: weight the pan by the scale actually gained.
      const w = Math.abs(c[2] - v[2]) < 1e-6 ? u : (1 / c[2] - 1 / ls) / (1 / c[2] - 1 / v[2]); c = [mix(c[0], v[0], w), mix(c[1], v[1], w), ls * wide]; }
    return c;
  }

  // --- type --------------------------------------------------------------------------------------
  function title(t, t0, t1, s, y, size, fill = '#fff', weight = 800, step = 0.08) {
    if (t < t0 || t >= t1) return; g.save(); g.translate(540, y); g.font = `${weight} ${size}px Montserrat`; g.letterSpacing = `${-size * 0.025}px`; g.textBaseline = 'middle'; g.textAlign = 'left';
    const w = g.measureText(s).width, o = 1 - cl((t - t1 + 0.12) / 0.12); let px = -w / 2;
    s.split(' ').forEach((q, i) => { const ww = g.measureText(q).width, k = t0 < 0 ? 1 : back((t - t0 - i * step) / 0.22); if (t >= t0 + i * step) { g.save(); g.globalAlpha = o; g.translate(px + ww / 2, 0); g.scale(k, k); g.fillStyle = Array.isArray(fill) ? fill[i] : fill; g.fillText(q, -ww / 2, 0); g.restore(); } px += g.measureText(q + ' ').width; }); g.restore();
  }
  function pill(t, r) {
    const t0 = T.go[r] + B * 0.6, t1 = r < 3 ? T.go[r + 1] + B * 0.4 : T.done[3] + B * 1.2; if (t < t0 || t > t1) return;
    const k = back((t - t0) / 0.24) * (1 - smooth((t - t1 + 0.15) / 0.15)), ok = back((t - T.done[r]) / 0.25) * (t >= T.done[r] ? 1 : 0);
    g.font = '800 78px Montserrat'; g.letterSpacing = '3px'; const w = g.measureText(NAMES[r]).width + 110;
    at(540, 262, 0, k, k, () => { const b = rr(-w / 2, -64, w, 128, 64); soft(b, 0.35); P(ok ? C.sage : C.accent, b, 0); g.font = '800 78px Montserrat'; g.letterSpacing = '3px'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff'; g.fillText(NAMES[r], 0, 4);
      if (ok) at(w / 2 - 6, -46, 0, ok, ok, () => { P('#fff', circ(0, 0, 46), 0); P(null, (c) => { c.moveTo(-20, 0); c.lineTo(-5, 16); c.lineTo(21, -16); }, 13, C.sage); }); });
  }
  function hands(t) { // left and right, on the globe or on the house
    const H = (t0, t1, x, y, a, sc, dx) => { if (t < t0 || t > t1 + 0.3) return; const u = back((t - t0) / 0.3) * (1 - smooth((t - t1) / 0.3)); for (const d of [-1, 1]) { const o = (1 - u) * 700; at(540 + d * (x + Math.sin(a) * o) + dx, y + Math.cos(a) * o, -d * a, sc, sc, () => X.arm(-d)); } };
    H(T.grab - 0.3, T.shakes[3] + 0.1, 415, 1330, 0.75, 0.95, shakeOf(t) * 46);
    H(T.noi + 0.1, T.level + B * 1.6, 418, 1330 , 0.95, 0.9, 0);
    H(T.again[0] - 0.35, T.end - 0.1, 330, 1500, 0.75, 0.72, shakeOf(t) * 40);
  }

  // --- the real nativity, seen through the attic window ------------------------------------------
  const pres = document.getElementById('pres');
  function presepe(t, cx, cy, s, inside) {
    const on = t >= T.PRES && t < T.PRES_END; pres.style.visibility = on ? 'visible' : 'hidden'; if (!on) return;
    const R = 128 * s, x = 540 - cx * s, y = 960 + (-2860 - cy) * s, w = Math.min(1080, 2 * R);
    pres.style.transform = inside ? 'none' : `translate(${x - w / 2}px, ${y - w * 8 / 9}px) scale(${w / 1080})`;
    if (!inside) { // cut the hole, then put the window bars back until we pass them
      const o = back((t - T.PRES) / 0.25); g.save(); g.globalCompositeOperation = 'destination-out'; g.fillStyle = '#000'; g.beginPath(); g.arc(x, y, R * o, 0, TAU); g.fill(); g.restore();
      g.globalAlpha = 1 - cl((s - 0.8) / 2); if (g.globalAlpha > 0) { g.fillStyle = '#fff'; g.fillRect(x - 6 * s, y - R, 12 * s, 2 * R); g.fillRect(x - R, y - 6 * s, 2 * R, 12 * s); } g.globalAlpha = 1; return;
    }
    const a = smooth((t - T.PRES_IN) / 0.35) * (1 - smooth((t - T.PRES_OUT + 0.3) / 0.3)), G = smooth((t - T.greet + 0.1) / 0.6), b = 1 - smooth((t - T.greet + 0.3) / 0.5);
    // night falls over the top, where the words are; it lifts for the comet
    const sky = g.createLinearGradient(0, 0, 0, 760); sky.addColorStop(0, `rgba(27,42,35,${0.97 * a * b})`); sky.addColorStop(0.62, `rgba(27,42,35,${0.86 * a * b})`); sky.addColorStop(1, 'rgba(27,42,35,0)'); g.fillStyle = sky; g.fillRect(0, 0, 1080, 760);
    const v = g.createRadialGradient(540, 860, 520, 540, 900, 1250); v.addColorStop(0, 'rgba(27,42,35,0)'); v.addColorStop(1, `rgba(27,42,35,${0.6 * a})`); g.fillStyle = v; g.fillRect(0, 0, 1080, 1920);
    // small falling snow
    g.fillStyle = '#fff'; for (let i = 0; i < 60; i++) { const r = 3 + rnd(i) * 6, px = (rnd(i + 70) * 1160 + Math.sin(t * 0.8 + i) * 46 + 1080) % 1080, py = (rnd(i + 140) * 1960 + t * (90 + r * 16)) % 1960 - 20; g.globalAlpha = a * (0.55 + 0.4 * rnd(i + 30)); g.beginPath(); g.arc(px, py, r, 0, TAU); g.fill(); } g.globalAlpha = 1;
    // a string of lights
    const L0 = mix(600, 40, G), sag = (u) => L0 + (1 - a) * -700 + 46 * Math.sin(u * Math.PI * 3) ** 2; P(null, (c) => { for (let i = 0; i <= 60; i++) { const u = i / 60; if (i) c.lineTo(u * 1080, sag(u)); else c.moveTo(0, sag(0)); } }, 5, '#1F3029');
    for (let i = 0; i < 13; i++) { const u = (i + 0.5) / 13, hot = (i + Math.floor(t / T.B / 1.3333)) % 2; if (hot) { g.globalAlpha = 0.35; P(GOLD, circ(u * 1080, sag(u) + 16, 34), 0); g.globalAlpha = 1; } P(hot ? '#FFE9AE' : [C.accent, GOLD, '#fff'][i % 3], circ(u * 1080, sag(u) + 16, 14), 0); }
    // drawn snow rises from below with our friends on it
    const y0 = mix(1500, 1130, G) + (1 - a) * 520;
    g.save(); g.shadowColor = 'rgba(20,32,27,.45)'; g.shadowBlur = 40; g.shadowOffsetY = -6; P('#fff', (c) => { c.moveTo(-20, y0 + 70); c.quadraticCurveTo(260, y0 - 50, 560, y0 + 34); c.quadraticCurveTo(820, y0 + 104, 1100, y0 - 6); c.lineTo(1100, 2600); c.lineTo(-20, 2600); c.closePath(); }, 0); g.restore();
    const yb = 1700 + (1 - a) * 520; P('#EDF2EE', (c) => { c.moveTo(-20, yb + 10); c.quadraticCurveTo(300, yb - 70, 620, yb + 6); c.quadraticCurveTo(860, yb + 60, 1100, yb - 30); c.lineTo(1100, 2600); c.lineTo(-20, 2600); c.closePath(); }, 0);
    const sway = Math.sin(t / T.B * Math.PI / 1.3333) * 0.05, ty = mix(1660, 1862, G) + (1 - a) * 620;
    at(790, ty, sway, 1.15, 1.15, () => cat('joy'));
    at(200, ty, -sway, 0.72, 0.72, () => X.sock(C.accent, '#fff', 'joy', 0, 0.6)); at(350, ty, -sway, -0.72, 0.72, () => X.sock(C.accent, '#fff', 'joy', 0, 0.6));
  }
  function words(t) {
    const S = [["Ogni pastore", 'al suo posto.'], ['Ogni pecorella', 'al suo posto.'], ['E ogni cosa,', 'in ordine.']];
    S.forEach(([p, q], i) => { const t0 = i ? T.shots[i] : T.PRES_IN + 0.1, t1 = i < 2 ? T.shots[i + 1] : T.greet - 0.15; title(t, t0, t1, p, 285, 118); title(t, t0 + 0.42, t1, q, 420, 118, '#F2B79F'); });
    const e = T.PRES_OUT - 0.05; title(t, T.greet + 0.2, e, 'Buon Natale', 1310, 146, [C.accent, C.accent], 800, 0.25); title(t, T.greet + 0.95, e, 'da Casa in Ordine', 1440, 74, C.sageD, 700, 0.12);
  }

  window.renderFilm = (t) => {
    const [cx, cy, s] = camera(t), sh = shakeOf(t); let z = 1; for (const [p, a] of T.punch) if (t >= p) z += a * Math.exp(-(t - p) * 11);
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.fillStyle = C.bg; g.fillRect(0, 0, 1080, 1920);
    const inside = t >= T.PRES_IN && t < T.PRES_OUT; // the window fills the frame
    if (inside) g.clearRect(0, 0, 1080, 1920); else { g.save(); g.translate(540 + sh * 46, 960); g.rotate(sh * 0.05); g.scale(s * z, s * z); g.translate(-cx, -cy); world(t, s); g.restore(); }
    presepe(t, cx, cy, s * z, inside);
    // the star is put up by hand
    const st = T.done[3], u = smooth((t - st + 0.42) / 0.4), v = smooth((t - st - 0.12) / 0.3);
    if (t > st - 0.42 && v < 1) { const k = u - v; at(540 + (110) * 1.03 + 26 + 300 * (1 - k), 960 + (640 - 945 + 60) * 1.03 + 1300 * (1 - k), -0.12, 0.9, 0.9, X.pointer); }
    if (t < T.shakes[3]) { title(t, -1, T.shakes[3], 'Natale,', 285, 150, K); title(t, -1, T.shakes[3], 'in teoria.', 430, 150, C.sage); }
    title(t, T.crash, T.noi, 'Natale,', 285, 150); title(t, T.crash + 0.12, T.noi, 'in pratica.', 430, 150, '#F2B79F');
    title(t, T.noi, T.go[0] + 0.25, 'Ci pensiamo', 285, 140); title(t, T.noi + 0.2, T.go[0] + 0.25, 'noi!', 430, 170, '#F2B79F');
    for (let r = 0; r < 4; r++) pill(t, r);
    words(t);
    title(t, T.whole, T.go[5] + 0.2, "Quest'anno", 285, 110); title(t, T.whole + 0.25, T.go[5] + 0.2, "regalati l'ordine.", 410, 112, ['#fff', '#F2B79F']);
    hands(t);
    if (t >= T.logo) {
      const k = back((t - T.logo) / 0.3); at(540, 275, 0, k, k, () => g.drawImage(logo, -390, -118, 780, 780 * 783 / 2578));
      title(t, T.offer, 99, 'PREVENTIVO GRATUITO', 505, 73, K); title(t, T.offer + 0.3, 99, 'e senza impegno', 590, 56, '#4F5B6B', 500);
      const b = t >= T.url ? back((t - T.url) / 0.24) * (1 + (t < T.end ? 0.025 * Math.exp(-((beat(t) % 1) * B) * 9) : 0)) : 0;
      if (b) at(540, 725, 0, b, b, () => { const S = poly(-415, -70, 438, -70, 392, 70, -415, 70); soft(S, 0.25); P(C.accent, S, 0); g.font = '700 50px Montserrat'; g.letterSpacing = '0px'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff'; g.fillText('casainordine.com/preventivo', -10, 0); });
      title(t, T.wish, 99, 'Buon Natale da Dalia e Surinay', 855, 47, C.sageD, 700, 0.05);
    }
  };
})();
