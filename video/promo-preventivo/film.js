// Draws the film at time t. HyperFrames seeks the GSAP timeline in index.html,
// which sets t; nothing here keeps state between frames.
(() => {
  const F = window.FILM, { ease, UI } = F;
  const $ = (id) => document.getElementById(id);
  const cv = $('ink'), g = cv.getContext('2d'), W = 1080, HH = 1920;
  const BLACK = [38, 33, 29], GREEN = [0, 102, 51];
  const ramp = (t, a, b) => ease((t - a) / (b - a));

  // Paper: one seeded tile, anchored to the world.
  const tile = document.createElement('canvas'); tile.width = tile.height = 512;
  {
    const c = tile.getContext('2d'), im = c.createImageData(512, 512); let s = 7;
    const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < im.data.length; i += 4) { im.data[i] = 96; im.data[i + 1] = 78; im.data[i + 2] = 50; im.data[i + 3] = rnd() * 15; }
    c.putImageData(im, 0, 0); c.lineWidth = 1;
    for (let i = 0; i < 46; i++) { // fibres
      const x = rnd() * 512, y = rnd() * 512, a = rnd() * 6.28;
      c.strokeStyle = `rgba(110,88,56,${0.05 + rnd() * 0.07})`; c.beginPath(); c.moveTo(x, y);
      c.quadraticCurveTo(x + 16 * Math.cos(a + 0.6), y + 16 * Math.sin(a + 0.6), x + 34 * Math.cos(a), y + 34 * Math.sin(a)); c.stroke();
    }
  }
  const pattern = g.createPattern(tile, 'repeat');
  const vig = g.createRadialGradient(540, 960, 620, 540, 960, 1250);
  vig.addColorStop(0, 'rgba(120,96,60,0)'); vig.addColorStop(1, 'rgba(120,96,60,.16)');

  function paper(cam) {
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1;
    g.fillStyle = '#F8F4EB'; g.fillRect(0, 0, W, HH);
    const z = Math.max(cam.z, 0.6);
    pattern.setTransform(new DOMMatrix([z, 0, 0, z, W / 2 - cam.x * cam.z, HH / 2 - cam.y * cam.z]));
    g.fillStyle = pattern; g.fillRect(0, 0, W, HH); g.fillStyle = vig; g.fillRect(0, 0, W, HH);
  }

  // Ink: short round strokes whose width breathes with pressure.
  function ink(pts, n, cam, base, color) {
    g.strokeStyle = color; g.lineCap = g.lineJoin = 'round';
    const w0 = base * Math.pow(cam.z, 0.5), X = (p) => W / 2 + (p[0] - cam.x) * cam.z, Y = (p) => HH / 2 + (p[1] - cam.y) * cam.z;
    const k = cam.z < 0.5 ? 6 : 4;
    for (let i = 0; i < n - 1; i += k) {
      const e = Math.min(n - 1, i + k), x = X(pts[i]), y = Y(pts[i]);
      if (x < -60 || x > W + 60 || y < -60 || y > HH + 60) continue;
      g.lineWidth = w0 * (1 + 0.14 * Math.sin(i * 0.021) + 0.08 * Math.sin(i * 0.067 + 1));
      g.beginPath(); g.moveTo(x, y);
      for (let j = i + 1; j <= e; j++) g.lineTo(X(pts[j]), Y(pts[j]));
      g.stroke();
    }
  }
  function penShadow(t, cam) { // the pen itself is never shown, only its shadow
    const p = F.nib(t); if (!p || !p[2]) return;
    const x = W / 2 + (p[0] - cam.x) * cam.z, y = HH / 2 + (p[1] - cam.y) * cam.z;
    g.lineCap = 'round';
    for (let i = 0; i < 14; i++) {
      const u = i / 14;
      g.strokeStyle = 'rgba(70,52,30,.022)'; g.lineWidth = 8 + i * 5;
      g.beginPath(); g.moveTo(x + 10 + u * 50, y + 16 + u * 70); g.lineTo(x + 250, y + 360); g.stroke();
    }
  }
  const rgb = (c, a = 1) => `rgba(${c.map(Math.round).join(',')},${a})`;

  // Written lines: [id, in, out]
  const LINES = [['w1', -1, 2.95], ['w2', 3.05, 5.6], ['w3', 6.0, 8.1], ['w4', 8.6, 12.1], ['w5', 12.95, 16.4], ['w6', 17.3, 20.95], ['w6b', 17.8, 20.95], ['w7', 32.45, 99], ['w7b', 32.95, 99]];
  function written(t) {
    for (const [id, a, b] of LINES) {
      const el = $(id), u = Math.min(1, Math.max(0, (t - a) / (0.25 + el.textContent.trim().length * 0.02)));
      el.style.clipPath = `inset(-30% ${100 - u * 106}% -30% -4%)`;
      el.style.opacity = t < a ? 0 : 1 - ramp(t, b - 0.3, b);
      el.style.visibility = t < a || t >= b ? 'hidden' : 'visible';
    }
  }

  function place(el, r, cam, on) {
    el.style.visibility = on ? 'visible' : 'hidden'; if (!on) return;
    el.style.transform = `translate(${W / 2 + (r.x - cam.x) * cam.z}px,${HH / 2 + (r.y - cam.y) * cam.z}px) scale(${cam.z})`;
  }
  function screen(id, t, a, b) {
    const el = $(id), i = ramp(t, a, a + 0.4), o = b ? ramp(t, b, b + 0.3) : 0;
    el.style.visibility = t < a || (b && t >= b + 0.3) ? 'hidden' : 'visible';
    el.style.opacity = i * (1 - o); el.style.transform = `translateX(${(1 - i) * 70 - o * 70}px)`;
  }
  function tap(id, ringId, t, at) {
    $(id).classList.toggle('on', t >= at);
    const p = ramp(t, at - 0.12, at) - ramp(t, at, at + 0.2);
    $(id).style.transform = `scale(${1 - 0.05 * p})`;
    const u = (t - at + 0.5) / 1.0, r = $(ringId);
    r.style.opacity = u < 0 || u > 1 ? 0 : u < 0.5 ? u * 1.2 : (1 - u) * 1.2;
    r.style.transform = `translate(-50%,-50%) scale(${u < 0.5 ? 1.5 - u : 1 + (u - 0.5) * 2})`;
  }

  function render(t) {
    const cam = F.camera(t);
    paper(cam);
    const match = ramp(t, UI.match + 0.55, UI.logo + 0.05);
    // Towards the logo the rooms empty first, so only the outline lands on it.
    const rooms = 1 - ramp(t, UI.match, UI.match + 0.5);
    const mix = ramp(t, 6.6, 7.7), col = BLACK.map((v, i) => v + (GREEN[i] - v) * mix);
    g.globalAlpha = rooms;
    const k = F.knotAt(Math.min(t, 12));
    ink(k, k.length, cam, 9, rgb(col));
    for (const c of F.CH) if (t >= c.t0) { g.globalAlpha = c.id === 'house' ? 1 - match : rooms; ink(c.pts, F.upto(c, t) + 1, cam, 9, rgb(GREEN)); }
    g.globalAlpha = 1;
    penShadow(t, cam);

    const ph = $('photo'), pr = ramp(t, 17.45, 18.3);
    place(ph, F.FRAME, cam, t > 17.45 && rooms > 0); ph.style.clipPath = `inset(${(1 - pr) * 100}% 0 0 0)`; ph.style.opacity = rooms;
    $('pic').style.transform = `scale(${1.12 - 0.07 * ramp(t, 17.4, 21.5)})`;

    const ui = $('phone'); place(ui, F.PHONE, cam, t > UI.s1 - 0.1 && rooms > 0); ui.style.opacity = ramp(t, UI.s1 - 0.1, UI.s1 + 0.3) * rooms;
    screen('s1', t, UI.s1, UI.s2 - 0.1); screen('s2', t, UI.s2, UI.s3 - 0.1); screen('s3', t, UI.s3);
    tap('z1', 'r1', t, UI.tap1); tap('o2', 'r2', t, UI.tap2);
    const step = t < UI.s2 ? 1 : t < UI.s3 ? 2 : 3;
    $('stepn').textContent = `Passo ${step} di 3`;
    $('bar').style.width = `${(33.3 * (ramp(t, UI.s1, UI.s1 + 0.5) + ramp(t, UI.s2, UI.s2 + 0.5) + ramp(t, UI.s3, UI.s3 + 0.5))).toFixed(1)}%`;
    const cu = Math.min(1, Math.max(0, (t - UI.s3 - 0.3) / (UI.count - UI.s3 - 0.3)));
    $('eur').textContent = Math.round((160 * (1 - Math.pow(1 - cu, 3))) / 5) * 5;
    const pb = t >= UI.count ? Math.exp(-(t - UI.count) * 7) * 0.08 : 0; $('price').style.transform = `scale(${1 + pb})`;
    for (const [id, a] of [['d1', 28.0], ['d2', 28.5]]) { const u = ramp(t, a, a + 0.4); $(id).style.opacity = u; $(id).style.transform = `translateY(${(1 - u) * 20}px)`; }

    $('logo').style.opacity = match; $('logo').style.visibility = match > 0 ? 'visible' : 'hidden';
    $('cta').style.transform = `translateY(${-420 * ramp(t, UI.match, UI.logo)}px)`;
    const b = ramp(t, UI.button, UI.button + 0.45), pulse = t > 37.5 ? 0.025 * Math.max(0, Math.sin((t - 37.5) * Math.PI / 0.625)) : 0;
    $('button').style.opacity = b; $('button').style.transform = `translateY(${(1 - b) * 40}px) scale(${1 + pulse})`;
    const n = ramp(t, 35.6, 36); $('note').style.opacity = n;
    written(t);
  }
  window.renderFilm = render;
})();
