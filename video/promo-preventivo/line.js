// The whole film is one path. This file holds its geometry and its clock, with
// no DOM, so the page (index.html) and the soundtrack (events.mjs) read the
// same numbers. World units: 1 unit = 1 px at camera zoom 1, y points down,
// y = 0 is the floor between the two storeys.
(function (root) {
  const DUR = 40;
  // House proportions copied from the logo (roof slope, chimney, walls), so the
  // final pull-back lands exactly on it.
  const H = { apex: [1082, -2052], half: 1340, rise: 772, wallL: 10, wallR: 2154, ground: 1400 };
  const roofY = (x) => H.apex[1] + (Math.abs(x - H.apex[0]) * H.rise) / H.half;

  const KNOT = { t0: -1.9, t1: 4.9, n: 1500, cx: 540, cy: -520 };
  const PULL = { t0: 5.625, t1: 7.1, drop: 7.5 };
  const CH = [
    { id: 'wardrobe', t0: 7.9, t1: 12.35 },
    { id: 'kitchen', t0: 12.4, t1: 16.1 },
    { id: 'portrait', t0: 16.25, t1: 17.7 },
    { id: 'phone', t0: 20.9, t1: 22.7 },
    { id: 'house', t0: 30.5, t1: 33.125 },
  ];

  // --- pen ----------------------------------------------------------------
  function pen(x, y) {
    const p = [[x, y]];
    const o = {
      p,
      get x() { return p[p.length - 1][0]; },
      get y() { return p[p.length - 1][1]; },
      to(...xy) { for (let i = 0; i < xy.length; i += 2) p.push([xy[i], xy[i + 1]]); return o; },
      by(...d) { for (let i = 0; i < d.length; i += 2) p.push([o.x + d[i], o.y + d[i + 1]]); return o; },
      c(x1, y1, x2, y2, x3, y3) { // relative cubic
        const [a, b] = p[p.length - 1];
        for (let i = 1; i <= 16; i++) {
          const t = i / 16, u = 1 - t, k1 = 3 * u * u * t, k2 = 3 * u * t * t, k3 = t * t * t;
          p.push([a + k1 * x1 + k2 * x2 + k3 * x3, b + k1 * y1 + k2 * y2 + k3 * y3]);
        }
        return o;
      },
    };
    return o;
  }

  // Objects standing on a shelf. d = travel direction (+1 right, -1 left). Each
  // starts and ends on the shelf line.
  function folded(q, d, w, n) { // folded clothes: one serpentine
    const y0 = q.y;
    for (let i = 0; i < n; i++) {
      const s = i % 2 ? -d : d;
      q.by(s * w, 0).c(s * 22, 0, s * 22, -34, 0, -34);
    }
    if (n % 2 === 0) q.by(d * w, 0);
    return q.c(d * 20, 0, d * 14, 20, d * 4, 30).to(q.x, y0);
  }
  function box(q, d, w, h) { // lidded box with a handle
    q.by(0, -h, d * -8, 0, 0, -30, d * (w / 2 + 8), 0, 0, 30)
      .by(0, 26, d * -24, 0).c(0, 30, d * 48, 30, d * 48, 0).by(d * -24, 0, 0, -26);
    return q.by(d * (-w / 2 - 8), 0, d * (w + 16), 0, 0, -30, d * (-w / 2 - 8), 0, d * (w / 2 + 8), 0, 0, 30, d * -8, 0, 0, h);
  }
  function jar(q, d, w, h, fill) { // jar, its content level, its lid
    const f = h * fill;
    return q.by(0, -f, d * w, 0, d * -w, 0, 0, -(h - f)).by(d * 10, 0, 0, -26, d * (w - 20), 0, 0, 26, d * (20 - w), 0, d * (w - 10), 0, 0, h);
  }
  function plant(q, d, w, h, s = 1) { // pot with leaves
    q.by(d * 12, 0, d * -12, -h, d * (w / 2), 0);
    for (const [a, len] of [[-0.9, 120], [-0.35, 165], [0.25, 175], [0.85, 125]]) {
      const L = len * s, ux = Math.sin(a), uy = -Math.cos(a), nx = -uy * L * 0.3, ny = ux * L * 0.3;
      const ex = ux * L, ey = uy * L;
      q.c(ex * 0.35 + nx, ey * 0.35 + ny, ex * 0.8 + nx, ey * 0.8 + ny, ex, ey);
      q.c(-ex * 0.2 - nx, -ey * 0.2 - ny, -ex * 0.65 - nx, -ey * 0.65 - ny, -ex, -ey);
    }
    return q.by(d * (w / 2), 0, d * -12, h);
  }
  function cup(q, d, w, h) {
    return q.by(0, -h, d * w, 0, 0, h * 0.25).c(d * 34, 0, d * 34, h * 0.5, 0, h * 0.5).by(0, h * 0.25);
  }

  // --- chapters: each begins where the last one ended ----------------------
  function wardrobe() {
    const q = pen(H.wallL, 0).to(130, 0, 130, -950);
    for (let i = 0; i < 4; i++) { // clothes on the rail
      const x = 188 + i * 104, len = [330, 390, 350, 300][i];
      q.to(x, -950).c(0, -34, 26, -30, 20, -8).to(x, -918).to(x - 40, -880, x - 40, -880 + len, x + 40, -880 + len, x + 40, -880, x, -918, x, -950);
    }
    q.to(560, -950, 560, -1080, 130, -1080, 130, -950, 130, -1080, 950, -1080, 950, -800);
    q.to(925, -800); folded(q, -1, 120, 4); q.to(760, -800); box(q, -1, 150, 100); q.to(560, -800);
    q.to(560, -540, 590, -540); box(q, 1, 140, 110); q.to(780, -540); folded(q, 1, 110, 5); q.to(950, -540, 950, -800, 950, -270);
    q.to(925, -270); plant(q, -1, 90, 70, 0.72); q.to(790, -270); folded(q, -1, 130, 3); q.to(560, -270, 560, -540, 560, -270);
    q.to(500, -270); box(q, -1, 150, 100); q.to(320, -270); box(q, -1, 150, 100);
    q.to(130, -270, 130, -135, 345, -135).c(0, 26, 60, 26, 60, 0).to(560, -135, 560, -270, 560, 0, 950, 0, 950, -270, 950, -135, 785, -135);
    q.c(0, 26, -60, 26, -60, 0).to(560, -135, 950, -135, 950, 0);
    return q.to(1082, 0);
  }
  function kitchen(q) {
    q.to(1082, -1280, 1082, -820, 1130, -820);
    jar(q, 1, 110, 190, 0.7); q.by(34, 0); jar(q, 1, 110, 150, 0.45); q.by(34, 0); jar(q, 1, 130, 220, 0.8); q.by(34, 0);
    jar(q, 1, 110, 170, 0.6); q.by(50, 0); plant(q, 1, 110, 90, 0.95);
    q.to(H.wallR, -820, H.wallR, -480, 2090, -480);
    for (let i = 0; i < 3; i++) { cup(q, -1, 84, 76); q.by(-58, 0); }
    folded(q, -1, 150, 5); q.by(-50, 0); jar(q, -1, 120, 140, 0.5); q.to(1082, -480, 1082, -230, 1170, -230);
    // the pot on the hob
    q.by(0, -110, -44, 0, 0, 26, 44, 0, 0, -26, 100, 0).c(-20, -40, 40, -40, 20, 0).by(100, 0, 0, 26, 44, 0, 0, -26, -44, 0, 0, 110);
    q.to(1560, -230); jar(q, 1, 90, 110, 0.4); q.by(40, 0); jar(q, 1, 90, 150, 0.6); q.to(1900, -230); plant(q, 1, 120, 90, 0.8);
    q.to(H.wallR, -230, H.wallR, 0, 1790, 0, 1790, -150).by(-34, 0, 0, 50, 34, 0, 0, -50).to(1790, -230, 1790, 0, 1430, 0, 1430, -150);
    return q.by(34, 0, 0, 50, -34, 0, 0, -50).to(1430, -230, 1430, 0, 1616, 0);
  }
  const FRAME = { x: 1286, y: 250, w: 660, h: 880 };
  function portrait(q) {
    const F = FRAME, m = 26, x0 = F.x - m, y0 = F.y - m, x1 = F.x + F.w + m, y1 = F.y + F.h + m;
    q.to(1616, 90, x0 + 60, y0, x1 - 60, y0, 1616, 90, x1 - 60, y0, x1, y0, x1, y1, x0, y1, x0, y0, x0 + 60, y0);
    return q.to(F.x, y0, F.x, F.y).to(F.x + F.w, F.y, F.x + F.w, F.y + F.h, F.x, F.y + F.h, F.x, F.y).to(F.x, y0, x0, y0, x0, y1);
  }
  const PHONE = { x: 250, y: 160, w: 580, h: 1160 };
  function phone(q) {
    // a loose thread down to the ground, then the inner wall, then the phone
    q.c(-10, 90, -90, 60, -70, 130).c(20, 60, 80, 10, 30, -20).c(-60, -30, -90, 120, -110, 135 + (H.ground - q.y - 245 - 0));
    q.to(q.x, H.ground, H.wallL + 1072, H.ground, H.wallL + 1072, 0, H.wallL + 1072, H.ground, 540, H.ground);
    const { x, y, w, h } = PHONE, r = 74, k = r * 0.45;
    q.to(540, y + h, x + r, y + h).c(-(r - k), 0, -r, -k, -r, -r).to(x, y + r).c(0, -(r - k), k, -r, r, -r);
    q.to(x + w - r, y).c(r - k, 0, r, k, r, r).to(x + w, y + h - r).c(0, r - k, -k, r, -r, r);
    return q.to(540, y + h, 540, H.ground);
  }
  function house(q) {
    const L = H.apex[0] - H.half, R = H.apex[0] + H.half, e = H.apex[1] + H.rise;
    q.to(H.wallL, H.ground, H.wallL, roofY(H.wallL), L, e, 184, roofY(184), 184, -1840).c(0, -50, 34, -78, 84, -78);
    q.by(274, 0).c(30, 0, 50, 14, 50, 44).to(592, roofY(592), ...H.apex, R, e, H.wallR, roofY(H.wallR), H.wallR, H.ground, H.wallL, H.ground);
    return q;
  }

  // --- sampling -------------------------------------------------------------
  const STEP = 5;
  function resample(p) {
    const out = [p[0].slice()];
    let carry = 0;
    for (let i = 1; i < p.length; i++) {
      const [ax, ay] = p[i - 1], [bx, by] = p[i], L = Math.hypot(bx - ax, by - ay);
      let s = STEP - carry;
      for (; s <= L; s += STEP) out.push([ax + ((bx - ax) * s) / L, ay + ((by - ay) * s) / L]);
      carry = L - (s - STEP);
    }
    out.push(p[p.length - 1].slice());
    return out;
  }
  // Rounds corners the way a hand does and adds a slow wobble.
  function human(pts) {
    let a = pts;
    for (let k = 0; k < 3; k++) {
      a = a.map((q, i) => i === 0 || i === a.length - 1 ? q
        : [(a[i - 1][0] + 2 * q[0] + a[i + 1][0]) / 4, (a[i - 1][1] + 2 * q[1] + a[i + 1][1]) / 4]);
    }
    return a.map(([x, y]) => [x + 1.8 * Math.sin(y / 97 + x / 210), y + 1.8 * Math.sin(x / 113 + y / 190)]);
  }

  const starts = {};
  let cur = null;
  const makers = { wardrobe, kitchen, portrait, phone, house };
  for (const c of CH) {
    const q = cur ? makers[c.id](pen(...cur)) : makers[c.id]();
    cur = [q.x, q.y];
    c.pts = human(resample(q.p));
    // Corners take longer than straights, as they do for a real pen.
    const w = c.pts.map((p, i) => {
      const a = c.pts[Math.max(0, i - 3)], b = c.pts[Math.min(c.pts.length - 1, i + 3)];
      const t = Math.abs(Math.atan2((p[0] - a[0]) * (b[1] - p[1]) - (p[1] - a[1]) * (b[0] - p[0]), (p[0] - a[0]) * (b[0] - p[0]) + (p[1] - a[1]) * (b[1] - p[1])));
      return 1 + 1.5 * Math.min(t, 1.6);
    });
    let sum = 0;
    const cum = w.map((v) => (sum += v));
    c.time = cum.map((v) => {
      const u = v / sum; // soft start and stop
      return c.t0 + (c.t1 - c.t0) * (0.8 * u + 0.2 * (u < 0.5 ? Math.sqrt(u / 2) : 1 - Math.sqrt((1 - u) / 2)));
    });
    starts[c.id] = c.pts[0];
  }

  // --- the knot -------------------------------------------------------------
  const ease = (u) => (u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u));
  const knot = [];
  for (let i = 0; i < KNOT.n; i++) {
    const s = (i / (KNOT.n - 1)) * 62, r = 1 - 0.1 * Math.cos(s * 0.21);
    knot.push([
      KNOT.cx + r * (255 * Math.sin(s * 1.13 + 0.4) + 120 * Math.sin(s * 2.71 + 1.3) + 48 * Math.sin(s * 5.3)),
      KNOT.cy + r * (225 * Math.cos(s * 0.97) + 125 * Math.sin(s * 2.33 + 2.1) + 52 * Math.cos(s * 4.7 + 0.8)),
    ]);
  }
  const tautX = (s) => H.wallR + (H.wallL - H.wallR) * s;
  // The knot at time t: drawn, pulled from both ends, then dropped to the floor.
  function knotAt(t) {
    const n = KNOT.n;
    if (t < PULL.t0) {
      const u = Math.min(1, (t - KNOT.t0) / (KNOT.t1 - KNOT.t0));
      const m = Math.max(2, Math.floor(u * n)), j = t > 2.9 ? Math.min(1, (t - 2.9) / 2) * 2.2 : 0;
      const live = t < KNOT.t1 ? j : 0;
      return knot.slice(0, m).map(([x, y], i) => [x + live * Math.sin(i * 0.31 + Math.floor(t * 12) * 1.7), y + live * Math.cos(i * 0.27 + Math.floor(t * 12) * 2.3)]);
    }
    const u = (t - PULL.t0) / (PULL.t1 - PULL.t0);
    let y0 = KNOT.cy, amp = 0;
    if (t >= PULL.t1) {
      const d = Math.min(1, (t - PULL.t1) / (PULL.drop - PULL.t1));
      y0 = KNOT.cy * (1 - d * d);
      if (t >= PULL.drop) amp = 46 * Math.exp(-(t - PULL.drop) * 5.5) * Math.cos((t - PULL.drop) * 46);
    }
    return knot.map(([x, y], i) => {
      const s = i / (n - 1), edge = 1 - Math.abs(2 * s - 1);
      const k = t >= PULL.t1 ? 1 : ease((u - 0.42 * edge) / 0.58);
      return [x + (tautX(s) - x) * k, y + (y0 - y) * k + amp * Math.sin(Math.PI * s * 3)];
    });
  }

  // Where the nib is, and whether it is moving.
  function nib(t) {
    if (t < KNOT.t1) { const k = knotAt(t); return [...k[k.length - 1], true]; }
    let last = null;
    for (const c of CH) {
      if (t >= c.t1) { last = c.pts[c.pts.length - 1]; continue; }
      if (t < c.t0) break;
      const i = upto(c, t); return [...c.pts[i], true];
    }
    return last ? [...last, false] : null;
  }
  function upto(c, t) { // last sample drawn at t
    let a = 0, b = c.time.length - 1;
    while (a < b) { const m = (a + b + 1) >> 1; if (c.time[m] <= t) a = m; else b = m - 1; }
    return a;
  }

  // --- camera ---------------------------------------------------------------
  const LOGO = { x: 110, y: 330, w: 860, k: 860 / 2578 };
  const zLogo = (540 * LOGO.k) / H.half;
  const CAM = [ // t, cx, cy, zoom
    [0, 540, -600, 1.08], [4.9, 540, -600, 1.2], [5.6, 540, -600, 1.2], [7.4, 540, -715, 1.0],
    [12.1, 540, -715, 1.02], [13.2, 1616, -715, 1.0], [16.2, 1616, -715, 1.02], [17.4, 1616, 1035, 0.92],
    [20.9, 1616, 1035, 0.94], [22.5, 540, 740, 1.3], [30.4, 540, 740, 1.35], [33.1, 1082, 748, 0.25],
    [33.75, 1082, 748, 0.25],
    [35, H.apex[0] - (LOGO.x + 1477 * LOGO.k - 540) / zLogo, H.apex[1] + (960 - LOGO.y - 14 * LOGO.k) / zLogo, zLogo],
  ];
  function camera(t) {
    let i = 0;
    while (i < CAM.length - 1 && CAM[i + 1][0] <= t) i++;
    const a = CAM[i], b = CAM[Math.min(i + 1, CAM.length - 1)];
    const u = b === a ? 0 : ease((t - a[0]) / (b[0] - a[0]));
    return { x: a[1] + (b[1] - a[1]) * u, y: a[2] + (b[2] - a[2]) * u, z: Math.exp(Math.log(a[3]) + (Math.log(b[3]) - Math.log(a[3])) * u) };
  }

  // Interface beats inside the phone.
  const UI = { s1: 22.5, tap1: 24.375, s2: 25.0, tap2: 26.25, s3: 26.875, count: 28.125, match: 33.75, logo: 35, button: 35 };

  root.FILM = { DUR, H, KNOT, PULL, CH, FRAME, PHONE, LOGO, UI, ease, knotAt, nib, upto, camera };
})(typeof window === 'undefined' ? globalThis : window);
