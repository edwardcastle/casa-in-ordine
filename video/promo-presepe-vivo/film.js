// The nativity comes alive: photographed statuettes cut out and moved like paper
// puppets, with speech bubbles and a drawn mess that gets tidied away.
// Every frame is recomputed from t.
(() => {
  const T = window.TL, X = window.KIT, PUP = window.PUPPETS, { K, C, TAU, at, P, soft, rr, circ } = X, { B } = T;
  const cv = document.getElementById('c'), g = cv.getContext('2d'); X.use(g);
  const img = (id) => document.getElementById(id);
  const cl = (v) => Math.max(0, Math.min(1, v)), mix = (a, b, u) => a + (b - a) * u, smooth = (u) => { u = cl(u); return u * u * (3 - 2 * u); };
  const back = (u) => { u = cl(u); const s = 2.2; return 1 + (s + 1) * (u - 1) ** 3 + s * (u - 1) ** 2; };
  const rnd = (i) => { const v = Math.sin(i * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };
  const GOLD = '#F0C56C', BERRY = '#C4573A', NIGHT = '27,42,35';

  // --- puppets ------------------------------------------------------------------
  // Pivot as a share of the cut-out's box; mouth in still pixels, for the bubble's tail.
  const PIV = { angel: [0.42, -0.25], goose: [0.45, 1], sleeper: [0.5, 0.95], old: [0.6, 0.95] };
  const MOUTH = { point: [655, 575], bandana: [185, 480], old: [655, 870], baker: [385, 700], bucket: [780, 1045], washer: [250, 620], yellow: [190, 1030], white: [830, 1080], sleeper: [520, 470], goose: [690, 930], sheepa: [450, 500], sheepb: [520, 850], angel: [455, 690] };
  const line = (who, t) => T.SAY.find((s) => s[0] === who && t >= s[2] && t < s[3]);
  function pose(who, t, happy) { // offset, turn, scale
    const s = line(who, t), q = rnd(who.length * 7 + who.charCodeAt(0)), b = t / B + q;
    let y = 0, r = Math.sin(b * Math.PI) * 0.018, k = 1, sy = 1;
    if (who === 'angel') return { y: 0, r: Math.sin(t * 2.6) * (s ? 0.1 : 0.05), k: s ? mix(1, 1.12, back((t - s[2]) / 0.25)) : 1, sy: 1, s };
    if (happy) { const f = (((t / B + (q > 0.5 ? 0.5 : 0)) % 1) + 1) % 1; y = -62 * 4 * f * (1 - f); sy = 1 - 0.1 * Math.max(0, 1 - f * 7); r = Math.sin(b * Math.PI) * 0.09; }
    if (who === 'sleeper' && !happy) { sy = 1 + 0.035 * Math.sin(t * 3); r = 0; const w = T.SAY[9][2]; if (t > w && t < T.SAY[9][3]) { y = -110 * Math.abs(Math.sin((t - w) * 9)) * Math.exp(-(t - w) * 1.6); r = Math.sin((t - w) * 30) * 0.08; } }
    if (s) { const d = t - Math.max(s[2], 0) + (s[2] < 0 ? 0.3 : 0), syl = Math.max(0, 1 - d / (0.35 + s[1].join('').length * 0.055)); k = mix(1, 1.16, back(d / 0.22)); y -= 26 * Math.abs(Math.sin(d * 13)) * syl; r += Math.sin(d * 13) * 0.075 * syl + (who === 'goose' ? Math.sin(d * 40) * 0.05 : 0); }
    return { y, r, k, sy, s };
  }
  function puppet(still, who, t, happy) {
    const m = PUP[still][who], p = pose(who, t, happy), [u, v] = PIV[who] || [0.5, 0.96], px = m.x + m.w * u, py = m.y + m.h * v, cut = p.s || happy;
    g.save(); g.translate(px, py); if (!cut && who !== 'angel' && who !== 'flock') { g.fillStyle = 'rgba(10,18,12,.35)'; g.beginPath(); g.ellipse(0, 4, m.w * 0.36, 16, 0, 0, TAU); g.fill(); }
    if (cut) { g.shadowColor = 'rgba(8,16,12,.6)'; g.shadowBlur = 26; g.shadowOffsetY = 14; }
    g.translate(0, p.y); g.rotate(p.r); g.scale(p.k * (2 - p.sy), p.k * p.sy); g.drawImage(img(`p${still}_${who}${cut ? '_cut' : ''}`), -m.w * u, -m.h * v, m.w, m.h); g.restore();
  }

  // --- the drawn mess, and the box it goes into -------------------------------------
  const plates = () => { for (let i = 0; i < 4; i++) { P('#fff', (c) => c.ellipse((i % 2) * 10 - 5, -14 - i * 22, 80 - i * 3, 20, 0, 0, TAU), 7, '#C9CFC9'); P(null, (c) => c.ellipse((i % 2) * 10 - 5, -16 - i * 22, 50, 10, 0, 0, TAU), 4, '#DDE3DD'); } };
  const pot = () => { P(C.blue, rr(-80, -110, 160, 110, 22)); P(C.blue, rr(-104, -92, 208, 22, 10), 7); P('#8094A6', rr(-88, -128, 176, 26, 12), 7); P(K, circ(0, -140, 13), 0); };
  const sockItem = () => at(0, 0, 0, 0.62, 0.62, () => X.sock(C.accent, '#fff', 'sad', 0, -0.2));
  const boxItem = (a, b) => () => { P(a, rr(-80, -110, 160, 110, 10)); P(b, rr(-12, -110, 24, 110, 0), 0); P(b, rr(-80, -68, 160, 22, 0), 0); };
  const ITEMS = [() => at(0, -60, 0, 0.72, 0.72, () => X.thrown('tee', GOLD, BERRY)), plates, sockItem, pot, () => X.bottle(84, 170, C.mint, C.accent, 0, 'smile'), boxItem(BERRY, '#fff'), () => at(0, -60, 0, 0.8, 0.8, () => X.thrown('towel', C.pink, '#fff')), () => at(0, 0, 0, 1.2, 1.2, () => X.shoe(C.blue, '#fff')), boxItem(C.sage, GOLD), X.duck, () => at(0, -50, 0, 0.62, 0.62, () => X.thrown('dress', C.sage, '#fff')), () => X.towelRoll(C.accent, '#fff')];
  const SPOT = [[150, 1330, -0.4], [900, 1420, 0.5], [420, 1480, 0.2], [700, 1360, -0.5], [230, 1610, 0.35], [860, 1640, -0.2]];
  const which = (still, i) => ITEMS[(still * 5 + i * (still % 2 ? 1 : 7)) % 12];
  function mess(still, t, t0) { // lying about; each new shot they plop in
    SPOT.forEach(([x, y, r], i) => { const u = back((t - t0 - 0.05 - i * 0.035) / 0.25); if (t < t0 && t0 > 0) return; at(x, y - Math.abs(Math.sin(t * 6.9 + i)) * 6, r + Math.sin(t * 5 + i * 2) * 0.05, t0 ? u : 1, t0 ? u : 1, which(still, i)); });
  }
  const BX = 540, BY = 1560;
  function box(t) {
    const u = back((t - T.hands) / 0.35) * (1 - smooth((t - T.at(18) + 0.05) / 0.35)); if (u <= 0) return;
    const k = T.DONE.findLastIndex(([a]) => t >= a), y = BY + (1 - u) * 700; let sq = 0; for (const f of T.FLY) if (t >= f) sq += 0.09 * Math.exp(-(t - f) * 12) * Math.cos((t - f) * 34);
    // things on their way, behind the front of the box
    P(C.woodD, rr(BX - 210, y - 10, 420, 60, 8), 8);
    if (k >= 0) for (let i = 0; i < 6; i++) {
      const [x, yy, r] = SPOT[i], land = T.FLY[k * 6 + i], v = cl((t - land + 0.42) / 0.42); if (v >= 1) continue; const e = v * v * (3 - 2 * v);
      at(mix(x, BX, e), mix(yy, y + 80, e) - 620 * Math.sin(Math.PI * v), r + e * 6.28 * (i % 2 ? 1 : -1), 1 - 0.35 * e, 1 - 0.35 * e, which(T.SHOTS[7 + k][0], i));
    }
    at(BX, y + 250, 0, 1 + sq, 1 - sq, () => {
      g.save(); g.shadowColor = 'rgba(8,16,12,.55)'; g.shadowBlur = 40; g.shadowOffsetY = 16; g.fillStyle = C.wood; g.beginPath(); rr(-225, -230, 450, 240, 16)(g); g.fill(); g.restore();
      P(C.wood, rr(-225, -230, 450, 240, 16), 9); P(null, (c) => { c.moveTo(-215, -150); c.lineTo(215, -150); c.moveTo(-215, -70); c.lineTo(215, -70); }, 5, C.woodD);
      P('#fff', rr(-165, -170, 330, 116, 14), 5, C.woodD); g.drawImage(img('logo'), -145, -156, 290, 290 * 783 / 2578);
    });
    for (const d of [-1, 1]) at(BX + d * 250, y + 130 - sq * 60, d * 0.5, 0.82, 0.82, () => at(0, 0, -d, 1, 1, () => X.arm(-d)));
  }

  // --- words ----------------------------------------------------------------------------
  const font = (w, s) => { g.font = `${w} ${s}px Montserrat`; g.letterSpacing = `${-s * 0.02}px`; g.textBaseline = 'middle'; };
  function bubble(t, t0, t1, lines, x, y, mx, my, size = 82) {
    if (t < t0 || t >= t1) return; const k = t0 < 0 ? 1 : back((t - t0) / 0.2) * (1 - smooth((t - t1 + 0.08) / 0.08) * 0.4);
    font(800, size); g.textAlign = 'center'; const w = Math.max(...lines.map((l) => g.measureText(l).width)) + 96, h = lines.length * size * 1.08 + 62;
    x = Math.max(w / 2 + 34, Math.min(1046 - w / 2, x)); const dy = my > y ? h / 2 : -h / 2, bx = Math.max(-w / 2 + 90, Math.min(w / 2 - 90, (mx - x) * 0.5)), tx = mx - x, ty = my - y, len = Math.hypot(tx - bx, ty - dy), f = Math.min(1, 190 / len) * (len > 40 ? 1 : 0);
    at(x, y, Math.sin(t * 5) * 0.008, k, k, () => {
      const shape = (c) => { c.moveTo(bx - 40, dy * 0.8); c.lineTo(bx + (tx - bx) * f, dy + (ty - dy) * f); c.lineTo(bx + 40, dy * 0.8); c.closePath(); c.roundRect(-w / 2, -h / 2, w, h, 46); };
      soft(shape, 0.5); g.fillStyle = '#fff'; g.beginPath(); shape(g); g.fill('nonzero'); g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, 46); g.fill();
      lines.forEach((l, i) => { font(800, size); g.textAlign = 'left'; const yy = (i - (lines.length - 1) / 2) * size * 1.08 + 4; let px = -g.measureText(l).width / 2; l.split(' ').forEach((q) => { g.fillStyle = q.length > 1 && q === q.toUpperCase() && /[A-Z]{2}/.test(q) ? '#C9694A' : K; g.fillText(q, px, yy); px += g.measureText(q + ' ').width; }); });
    });
  }
  function pop(t, t0, s, y, size, col, weight = 800, step = 0.1) {
    if (t < t0) return; font(weight, size); g.textAlign = 'left'; const w = g.measureText(s).width; let x = 540 - w / 2;
    s.split(' ').forEach((q, i) => { font(weight, size); const ww = g.measureText(q).width, k = back((t - t0 - i * step) / 0.24); if (t >= t0 + i * step) at(x + ww / 2, y, 0, k, k, () => { g.fillStyle = col; g.fillText(q, -ww / 2, 0); }); x += g.measureText(q + ' ').width; });
  }

  // --- light and weather ------------------------------------------------------------------
  function snow(t, a, n = 46) { g.fillStyle = '#fff'; for (let i = 0; i < n; i++) { const r = 3 + rnd(i) * 7; g.globalAlpha = a * (0.45 + 0.45 * rnd(i + 30)); g.beginPath(); g.arc((rnd(i + 70) * 1160 + Math.sin(t * 0.8 + i) * 50 + 1080) % 1080, (rnd(i + 140) * 1960 + t * (90 + r * 16)) % 1960 - 20, r, 0, TAU); g.fill(); } g.globalAlpha = 1; }
  function dusk(top, all) { const s = g.createLinearGradient(0, 0, 0, 560); s.addColorStop(0, `rgba(${NIGHT},${top})`); s.addColorStop(1, `rgba(${NIGHT},0)`); g.fillStyle = s; g.fillRect(0, 0, 1080, 560); const v = g.createRadialGradient(540, 900, 480, 540, 930, 1240); v.addColorStop(0, `rgba(${NIGHT},0)`); v.addColorStop(1, `rgba(${NIGHT},${all})`); g.fillStyle = v; g.fillRect(0, 0, 1080, 1920); }
  function glow(x, y, r, a) { const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, `rgba(255,226,150,${a})`); q.addColorStop(1, 'rgba(255,226,150,0)'); g.save(); g.globalCompositeOperation = 'screen'; g.fillStyle = q; g.fillRect(x - r, y - r, 2 * r, 2 * r); g.restore(); }
  const twinkle = (x, y, s, a) => { g.globalAlpha = a; at(x, y, 0, s, s, () => P('#FFF3CC', X.star(4, 40, 7), 0)); g.globalAlpha = 1; };
  function confetti(t, t0, x, y, n = 40) { const d = t - t0; if (d < 0 || d > 1.7) return; for (let i = 0; i < n; i++) { const a = rnd(i) * TAU, v = (300 + rnd(i + 90) * 620) * (1 - Math.exp(-d * 3.2)); at(x + Math.cos(a) * v, y + Math.sin(a) * v + 600 * d * d, d * (4 + 8 * rnd(i + 7)), 1, Math.cos(d * 9 + i), () => P([GOLD, C.pink, C.mint, C.accent, '#fff'][i % 5], rr(-12, -18, 24, 36, 6), 0)); } }

  window.renderFilm = (t) => {
    let i = 0; while (i < T.SHOTS.length - 1 && t >= T.SHOTS[i + 1][1] - 1e-4) i++;
    const [still, a, b, c0, c1] = T.SHOTS[i], u = i >= 11 ? smooth((t - a) / (b - a)) : cl((t - a) / (b - a)), tidy = i >= 7 && i <= 10, holy = i >= 11;
    const kick = i && !holy ? 0.07 * Math.exp(-(t - a) * 11) : 0, z = mix(c0[2], c1[2], u) + kick + (tidy || i < 6 ? 0.008 * Math.exp(-(((t / B) % 1) * B) * 9) : 0);
    // keep the frame inside the still
    const hx = 540 / z, hy = 960 / z, cx = Math.max(hx, Math.min(1080 - hx, mix(c0[0], c1[0], u) + Math.sin(t * 1.3) * 5)), cy = Math.max(hy, Math.min(1920 - hy, mix(c0[1], c1[1], u) + Math.cos(t * 1.7) * 5));
    const sx = (x) => 540 + (x - cx) * z, sy = (y) => 960 + (y - cy) * z;
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.save(); g.translate(540, 960); g.scale(z, z); g.translate(-cx, -cy);
    g.drawImage(img('s' + still), 0, 0, 1080, 1920);
    const now = T.SAY.find((s) => t >= s[2] && t < s[3]), names = Object.keys(PUP[still]);
    names.filter((n) => !now || n !== now[0]).forEach((n) => puppet(still, n, t, tidy));
    if (now && !tidy) { g.fillStyle = `rgba(${NIGHT},${0.24 * cl((t - now[2]) / 0.15)})`; g.fillRect(0, 0, 1080, 1920); if (now[0] === 'angel') { const m = PUP[7].angel; glow(m.x + m.w / 2, m.y + m.h / 2, 520, 0.6); } if (names.includes(now[0])) puppet(still, now[0], t, false); }
    g.restore();
    dusk(i === 6 ? 0.9 : holy ? 0.78 : 0.55, 0.36);
    if (i < 6) mess(still, t, a);
    if (i === 0) { const o = 1 - smooth((t - T.at(1) + 0.1) / 0.1); if (o > 0) { g.globalAlpha = o; const s = rr(300, 36, 480, 78, 39); P(C.accent, s, 0); font(700, 40); g.textAlign = 'center'; g.fillStyle = '#fff'; g.fillText('24 dicembre, ore 20', 540, 77); g.globalAlpha = 1; } }
    if (now && !tidy) { const [mx, my] = MOUTH[now[0]]; bubble(t, now[2], now[3], now[1], now[4], now[5], sx(mx), sy(my), now[0] === 'goose' ? 112 : 84); }
    if (i === 4) for (let q = 0; q < 3; q++) { const f = ((t * 0.7 + q / 3) % 1); if (t < T.SAY[9][2]) { font(800, 50 + q * 14); g.textAlign = 'center'; g.globalAlpha = Math.sin(f * Math.PI); g.fillStyle = '#fff'; g.fillText('z', sx(410) - f * 70, sy(420) - f * 190); g.globalAlpha = 1; } }
    if (i < 6) snow(t, 0.7, 26);
    if (tidy) { // tidying, a bar a room
      const k = i - 7, [t0, name] = T.DONE[k], ok = t0 + 3 * B; confetti(t, ok, 540, 700); snow(t, 0.7, 26); g.save(); font(800, 86); g.letterSpacing = '0px'; const w = g.measureText(name).width + 210, pk = back((t - t0) / 0.2);
      at(540, 330, 0, pk, pk, () => { const s = rr(-w / 2, -72, w, 144, 72); soft(s, 0.5); P(t >= ok ? C.sage : C.accent, s, 0); font(800, 86); g.textAlign = 'left'; g.fillStyle = '#fff'; g.fillText(name, -w / 2 + 56, 4); at(w / 2 - 78, 0, 0, 1, 1, () => { P('rgba(255,255,255,.28)', circ(0, 0, 42), 0); if (t >= ok) { const q = back((t - ok) / 0.2); at(0, 0, 0, q, q, () => { P('#fff', circ(0, 0, 44), 0); P(null, (c) => { c.moveTo(-19, 0); c.lineTo(-5, 15); c.lineTo(20, -15); }, 12, C.sage); }); } }); }); g.restore();
      for (let q = 0; q < 8; q++) { const f = (t * 1.6 + rnd(q)) % 1; twinkle(120 + rnd(q + 9) * 840, 520 + rnd(q + 19) * 700, Math.sin(f * Math.PI) * 0.9, 0.9); }
    }
    box(t);
    if (holy) {
      const day = smooth((t - T.star) / 0.8); glow(sx(300), sy(290), 330 + 40 * Math.sin(t * 3), 0.75 * day * (1 - smooth((t - T.at(20)) / 1.2))); glow(sx(560), sy(1010), 420, 0.35 * day);
      for (let q = 0; q < 7; q++) { const f = (t * 0.7 + rnd(q)) % 1; twinkle(sx(180 + rnd(q + 9) * 760), sy(210 + rnd(q + 19) * 240), Math.sin(f * Math.PI) * 0.8 * day, 0.9); }
      snow(t, 0.85);
      if (t < T.card + 0.3) {
        const o = 1 - smooth((t - T.card + 0.05) / 0.3), q = smooth((t - T.greet + 0.35) / 0.5); g.globalAlpha = 1; const s = g.createLinearGradient(0, 1130, 0, 1500); s.addColorStop(0, `rgba(${NIGHT},0)`); s.addColorStop(1, `rgba(${NIGHT},${0.93 * q})`); g.fillStyle = s; g.fillRect(0, 1130, 1080, 790);
        g.save(); g.translate(0, (1 - o) * 120); if (o > 0.02) { pop(t, T.greet, 'Buon Natale', 1350, 142, '#fff', 800, 0.3); pop(t, T.from, 'da Dalia, Surinay', 1482, 66, '#F2B79F', 700); pop(t, T.from + 0.35, 'e tutto il presepe', 1562, 66, '#F2B79F', 700); } g.restore();
      }
    }
    if (t >= T.card) {
      const o = smooth((t - T.card) / 0.4); g.fillStyle = `rgba(${NIGHT},${0.8 * o})`; g.fillRect(0, 0, 1080, 1920); snow(t, 0.8 * o); confetti(t, T.end, 540, 700, 70);
      const y = mix(2100, 0, back((t - T.card) / 0.42)); g.save(); g.translate(0, y); const s = rr(70, 270, 940, 960, 56); soft(s, 0.6); P('#fff', s, 0); g.drawImage(img('logo'), 170, 320, 740, 740 * 783 / 2578);
      pop(t, T.card + 0.25, 'E a casa tua', 632, 82, K); pop(t, T.card + 0.5, 'chi riordina?', 726, 82, '#C9694A');
      pop(t, T.offer, 'Preventivo gratuito', 846, 58, C.sageD, 700, 0.08); pop(t, T.offer + 0.2, 'e senza impegno', 916, 58, C.sageD, 500, 0.08);
      const k = t >= T.url ? back((t - T.url) / 0.24) * (1 + (t < T.end ? 0.025 * Math.exp(-(((t / B) % 1) * B) * 9) : 0)) : 0; if (k) at(540, 1070, 0, k, k, () => { P(C.accent, X.poly(-415, -70, 438, -70, 392, 70, -415, 70), 0); font(700, 50); g.letterSpacing = '0px'; g.textAlign = 'center'; g.fillStyle = '#fff'; g.fillText('casainordine.com/preventivo', -10, 2); });
      g.restore();
      const l = back((t - T.late + 0.1) / 0.35); if (t > T.late - 0.1) { const m = PUP[5].sleeper, f = 1.05, d = t - T.late, r = Math.sin(d * 13) * 0.06 * Math.max(0, 1 - d / 1.2); g.save(); g.shadowColor = 'rgba(8,16,12,.6)'; g.shadowBlur = 26; g.translate(330, 1900 + (1 - l) * 500); g.rotate(r); g.drawImage(img('p5_sleeper_cut'), -m.w * f / 2, -m.h * f, m.w * f, m.h * f); g.restore(); bubble(t, T.late, 99, ['Ah… avete già', 'FINITO?'], 640, 1370, 190, 1610, 70); }
    }
    if (i && !holy && t - a < 0.06) { g.fillStyle = `rgba(255,250,240,${0.55 * (1 - (t - a) / 0.06)})`; g.fillRect(0, 0, 1080, 1920); }
  };
})();
