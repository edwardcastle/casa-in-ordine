// The statuettes of the real nativity, redrawn large in the website's style.
// Every figure stands on its own origin (feet, bottom centre) and is about 600
// units tall. draw(name, t, talk) : talk is how far the mouth is open, 0 to 1.
(function () {
  const X = window.KIT, { K, C, TAU, at, P, rr, circ, poly, edge } = X;
  const SKIN = '#EBBB98', SKD = '#D99F7B', GREY = '#A9B0B5', BROWN = '#6B4A35', DARK = '#3D3230', RED = '#C4483A', BLUE = '#4F7FA3', GOLD = '#EBBE5F';
  let g, glad = false; const use = (c) => { g = c; };
  const curve = (...p) => (c) => { c.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 4) c.quadraticCurveTo(p[i], p[i + 1], p[i + 2], p[i + 3]); };
  // One limb: a thick stroke with its edge, then a hand.
  function limb(col, w, hand, ...p) {
    P(null, curve(...p), w + 7, edge(col, 0.8)); P(null, curve(...p), w, col);
    if (hand) { const x = p[p.length - 2], y = p[p.length - 1]; P(SKIN, circ(x, y, w * 0.56), 9, SKD); }
  }
  // mood: worry, smile, cross, sleep
  function face(t, talk, mood, brow = BROWN, s = 1, nose = SKD) {
    const blink = mood !== 'sleep' && t % 2.7 < 0.11;
    for (const d of [-1, 1]) {
      const x = d * 40 * s;
      if (mood === 'sleep') P(null, curve(x - 17, -4, x, 14, x + 17, -4), 8);
      else if (blink) P(null, curve(x - 14, 0, x, 6, x + 14, 0), 7);
      else { P('#fff', (c) => c.ellipse(x, 0, 21, 25, 0, 0, TAU), 5, '#D8C9BC'); P(K, circ(x + 2, 3, 13), 0); P('#fff', circ(x + 7, -3, 5), 0); }
      if (mood !== 'sleep') { const tilt = mood === 'worry' ? 0.38 : mood === 'cross' ? -0.42 : 0.08; at(x, -42 - talk * 9, d * tilt, 1, 1, () => P(null, curve(-22, 3, 0, -8, 22, 3), 10, brow)); }
      P('rgba(214,98,72,.38)', (c) => c.ellipse(d * 66 * s, 34, 17, 11, 0, 0, TAU), 0);
    }
    P(nose, (c) => c.ellipse(0, 24, 13, 16, 0, 0, TAU), 0);
    if (glad && talk > 0.06) { P('#7E2F28', (c) => { c.moveTo(-34, 50); c.quadraticCurveTo(0, 58, 34, 50); c.quadraticCurveTo(28, 100, 0, 100); c.quadraticCurveTo(-28, 100, -34, 50); c.closePath(); }, 6, '#5E201B'); P('#fff', (c) => { c.moveTo(-28, 53); c.quadraticCurveTo(0, 60, 28, 53); c.lineTo(25, 65); c.quadraticCurveTo(0, 71, -25, 65); c.closePath(); }, 0); }
    else if (talk > 0.06) { const h = 10 + 26 * talk; P('#7E2F28', (c) => c.ellipse(0, 58 + h * 0.4, 24 + 8 * talk, h, 0, 0, TAU), 6, '#5E201B'); g.save(); g.beginPath(); g.ellipse(0, 58 + h * 0.4, 22 + 8 * talk, h - 3, 0, 0, TAU); g.clip(); P('#E58B77', (c) => c.ellipse(0, 60 + h * 1.25, 22, h * 0.7, 0, 0, TAU), 0); P('#fff', rr(-22, 56 - h * 0.75, 44, 11, 3), 0); g.restore(); }
    else if (mood === 'worry') P(null, curve(-18, 64, 0, 50, 18, 64), 7); else P(null, curve(-20, 54, 0, 72, 20, 54), 7);
  }
  // A standing person. o: legs, shoe, top, hem, hair, beard, hat(), over(), arms(phase)
  function person(o, t, talk) {
    const sway = Math.sin(t * 6.9) * 3, hy = -455;
    if (o.back) o.back(t, talk);
    if (o.robe) { for (const d of [-1, 1]) P(o.shoe || BROWN, (c) => c.ellipse(d * 50, -10, 42, 20, 0, 0, TAU)); P(o.robe, (c) => { c.moveTo(-70, -340); c.lineTo(70, -340); c.quadraticCurveTo(112, -180, 134, -34); c.quadraticCurveTo(0, 4, -134, -34); c.quadraticCurveTo(-112, -180, -70, -340); }); X.line(-46, -60, -34, -170); X.line(46, -60, 34, -170); X.line(0, -50, 0, -140); }
    else for (const d of [-1, 1]) { P(o.skinLeg ? SKIN : o.legs, rr(d * 46 - 32, -150, 64, 140, 18), 8, o.skinLeg ? SKD : undefined); if (o.skinLeg) P(o.legs, rr(d * 46 - 42, -190, 84, 92, 16)); P(o.shoe || BROWN, (c) => { c.ellipse(d * 54, -12, 44, 22, 0, 0, TAU); }); }
    P(o.top, (c) => { const b = o.robe ? -190 : -140; c.moveTo(-58, -372); c.quadraticCurveTo(-104, -366, -106, -310); c.lineTo(-104, b); c.quadraticCurveTo(0, b + 22, 104, b); c.lineTo(106, -310); c.quadraticCurveTo(104, -366, 58, -372); c.closePath(); });
    if (o.over) o.over(t);
    if (o.armsBack) o.armsBack(t, talk);
    at(sway, hy - talk * 5, Math.sin(t * 3.4) * 0.03, 1, 1, () => {
      if (o.hairBack) o.hairBack();
      for (const d of [-1, 1]) P(SKIN, circ(d * 104, 14, 21), 8, SKD);
      P(SKIN, (c) => c.ellipse(0, 0, 106, 112, 0, 0, TAU), 9, SKD);
      if (o.beard) P(o.beard, (c) => { c.moveTo(-104, 4); c.bezierCurveTo(-112, 96, -62, 158, 0, 160); c.bezierCurveTo(62, 158, 112, 96, 104, 4); c.bezierCurveTo(84, 44, 52, 34, 0, 38); c.bezierCurveTo(-52, 34, -84, 44, -104, 4); c.closePath(); });
      at(0, 0, 0, 1, 1, () => face(t, talk, glad ? 'smile' : o.mood || 'worry', o.brow || o.beard || o.hair || BROWN));
      if (o.hat) o.hat();
    });
    if (o.arms) o.arms(t, talk);
  }
  const bandana = (col) => () => { P(col, (c) => { c.moveTo(92, -40); c.quadraticCurveTo(160, -30, 172, 44); c.quadraticCurveTo(128, 30, 100, 0); c.closePath(); }); P(col, (c) => { c.moveTo(-114, -30); c.bezierCurveTo(-116, -152, 116, -152, 114, -30); c.quadraticCurveTo(0, -82, -114, -30); c.closePath(); }); P(null, curve(-104, -48, 0, -98, 104, -48), 6, edge(col, 0.8)); };
  const mop = (col) => () => P(col, (c) => { c.moveTo(-112, 10); c.bezierCurveTo(-136, -140, 136, -140, 112, 10); c.quadraticCurveTo(98, -52, 52, -66); c.quadraticCurveTo(10, -46, -20, -72); c.quadraticCurveTo(-80, -58, -112, 10); c.closePath(); });
  const cup = (x, y, r = 0) => at(x, y, r, 1, 1, () => { P('#8E3A44', (c) => c.ellipse(0, -58, 34, 11, 0, 0, TAU), 0); P(GOLD, (c) => { c.moveTo(-36, -58); c.quadraticCurveTo(0, -38, 36, -58); c.lineTo(28, 0); c.lineTo(-28, 0); c.closePath(); }); P(GOLD, rr(-9, 0, 18, 24, 3)); P(GOLD, rr(-26, 20, 52, 12, 6)); });
  const wob = (t, k = 1) => Math.sin(t * 6.9) * 9 * k;

  const CAST = {
    point: (t, k) => person({ robe: BROWN, top: BLUE, beard: BROWN, hat: bandana(RED), over: () => P('#D9C7A6', rr(-108, -214, 216, 28, 8)), armsBack: () => limb(BLUE, 50, 1, 86, -326, 176, -270, 128, -196), arms: () => limb(BLUE, 50, 1, -86, -326, -206, -400, -146, -590 + wob(t) - k * 20) }, t, k),
    bandana: (t, k) => person({ robe: '#5D9BC0', top: '#E8E1D3', hair: DARK, hat: bandana('#E8962E'), over: () => P('#5D9BC0', poly(-62, -290, 62, -290, 104, -188, -104, -188)), arms: () => { for (const d of [-1, 1]) limb('#E8E1D3', 46, 1, d * 88, -322, d * 190, -300, d * 108, -412 + wob(t, 0.5) - k * 14); } }, t, k),
    old: (t, k) => person({ legs: BROWN, top: '#F0D98C', beard: GREY, brow: GREY, over: () => { P('#2F7C94', (c) => { c.moveTo(-100, -352); c.lineTo(-42, -366); c.lineTo(-30, -146); c.lineTo(-106, -146); c.closePath(); c.moveTo(100, -352); c.lineTo(42, -366); c.lineTo(30, -146); c.lineTo(106, -146); c.closePath(); }); }, arms: () => { P(RED, (c) => { c.moveTo(-60, -350); c.quadraticCurveTo(0, -300, 60, -350); c.lineTo(48, -308); c.lineTo(22, -236); c.lineTo(-4, -300); c.quadraticCurveTo(-40, -310, -60, -350); }); for (const d of [-1, 1]) limb('#F0D98C', 50, 1, d * 90, -318, d * 176, -220, d * 210, -308 + wob(t) * d - k * 46); } }, t, k),
    baker: (t, k) => person({ legs: '#8A97A0', top: C.accent, hair: BROWN, mood: 'worry', over: () => { P('#fff', poly(-54, -352, 54, -352, 66, -262, 100, -90, -100, -90, -66, -262), 8, '#CFD5D2'); P('#fff', rr(-44, -210, 88, 60, 12), 7, '#CFD5D2'); }, hat: () => { P('#fff', (c) => { c.moveTo(-86, -78); c.bezierCurveTo(-164, -130, -120, -218, -56, -188); c.bezierCurveTo(-30, -244, 40, -240, 60, -188); c.bezierCurveTo(130, -212, 160, -126, 86, -78); c.closePath(); }, 9, '#CFD5D2'); P('#fff', rr(-96, -98, 192, 44, 12), 9, '#CFD5D2'); }, armsBack: () => limb(C.accent, 50, 1, 88, -322, 190, -250, 182, -330 - k * 60 + wob(t)), arms: () => { const y = -372 + wob(t, 0.7) - k * 22; limb(C.accent, 50, 1, -88, -322, -176, -250, -166, y); at(-166, y - 26, wob(t) * 0.006, 1, 1, () => { for (const [x, h] of [[-46, 0], [0, 0], [46, 0], [-23, -36], [23, -36]]) P('#D99A4E', (c) => c.ellipse(x, -22 + h, 30, 24, 0, 0, TAU)); P('#fff', (c) => c.ellipse(0, 0, 100, 20, 0, 0, TAU), 9, '#C3CBC7'); }); } }, t, k),
    bucket: (t, k) => person({ legs: RED, skinLeg: 1, top: '#fff', hair: DARK, hat: mop(DARK), over: () => { P(SKIN, poly(-26, -372, 26, -372, 0, -290), 7, SKD); P(null, (c) => { c.moveTo(-72, -362); c.lineTo(90, -160); }, 13, BROWN); P(BROWN, rr(56, -188, 72, 62, 12)); }, back: () => { const w = wob(t, 0.5); P(null, (c) => { c.moveTo(-250, -352 + w); c.lineTo(250, -352 - w); }, 20, '#8A5F3C'); for (const d of [-1, 1]) at(d * 232, -346 - d * w, Math.sin(t * 4 + d) * 0.09, 1, 1, () => { P(null, (c) => { c.moveTo(-46, 92); c.quadraticCurveTo(0, -40, 46, 92); }, 9, '#A57C1C'); P(GOLD, poly(-58, 90, 58, 90, 42, 200, -42, 200)); P('#C9982F', (c) => c.ellipse(0, 90, 58, 15, 0, 0, TAU)); }); }, arms: () => { const w = wob(t, 0.3); for (const d of [-1, 1]) limb('#fff', 48, 1, d * 86, -318, d * 150, -240, d * 158, -346 - d * w); } }, t, k),
    washer: (t, k) => person({ robe: '#4FA6CF', top: '#fff', hair: BROWN, brow: BROWN, hairBack: () => P('#3E8FBA', (c) => { c.moveTo(-60, -60); c.lineTo(-128, 96); c.lineTo(-60, 70); c.lineTo(60, 70); c.lineTo(128, 96); c.lineTo(60, -60); c.closePath(); }), hat: () => { P('#4FA6CF', (c) => { c.moveTo(-114, 6); c.bezierCurveTo(-130, -156, 130, -156, 114, 6); c.quadraticCurveTo(76, -74, 0, -76); c.quadraticCurveTo(-76, -74, -114, 6); c.closePath(); }); }, over: () => P('#fff', poly(-60, -196, 60, -196, 80, -70, -80, -70), 8, '#CFD5D2'), arms: () => { const s = Math.sin(t * 13.8) * 22; limb('#fff', 48, 1, 88, -320, 184, -250, 172, -330); P('#fff', circ(176, -392, 78), 10, '#C3CBC7'); P(null, circ(176, -392, 48), 6, '#D7DEDA'); limb('#fff', 48, 1, -88, -320, -120, -210, 60 + s, -300 - s * 0.5 - k * 20); P(GOLD, rr(62 + s, -376 - s * 0.6, 66, 46, 12)); for (let i = 0; i < 6; i++) { const f = (t * 0.7 + i / 6) % 1; g.globalAlpha = 1 - f; P('rgba(255,255,255,.75)', circ(140 + Math.sin(i * 2.2 + t * 2) * 90, -400 - f * 230, 9 + (i % 3) * 6), 4, '#9CC9DC'); } g.globalAlpha = 1; } }, t, k),
    yellow: (t, k) => person({ legs: '#5B86B5', top: '#F2C230', hair: BROWN, hat: mop(BROWN), mood: 'smile', armsBack: () => limb('#F2C230', 50, 1, -88, -318, -186, -240, -116, -186), arms: () => { const y = -404 + wob(t) - k * 40; limb('#F2C230', 50, 1, 88, -322, 180, -290, 206, y); cup(210, y - 24, 0.12 + wob(t) * 0.01); } }, t, k),
    white: (t, k) => person({ legs: RED, top: '#F6EFDD', beard: BROWN, hat: mop(BROWN), mood: 'smile', armsBack: () => limb('#F6EFDD', 50, 1, 88, -318, 186, -240, 116, -186), arms: () => { const y = -404 - wob(t) - k * 40; limb('#F6EFDD', 50, 1, -88, -322, -180, -290, -206, y); cup(-210, y - 24, -0.12 + wob(t) * 0.01); } }, t, k),
    angel: (t, k) => {
      const f = Math.sin(t * 5) * 0.09; for (const d of [-1, 1]) at(d * 50, -310, d * -f, d, 1, () => { P('#FFFDF6', (c) => { c.moveTo(0, 30); c.bezierCurveTo(60, -40, 130, -210, 262, -250); c.bezierCurveTo(290, -160, 270, -90, 236, -50); c.bezierCurveTo(236, 0, 190, 40, 160, 44); c.bezierCurveTo(130, 90, 50, 90, 0, 60); c.closePath(); }, 9, '#D9CDB2'); for (const [a, b, u, v] of [[90, -40, 236, -170], [92, 0, 230, -60], [70, 34, 160, 34]]) P(null, curve(a, b, (a + u) / 2, b, u, v), 6, '#E3D8BF'); });
      person({ robe: '#FFFDF6', top: '#FFFDF6', shoe: SKIN, hair: '#B9803F', mood: 'smile', brow: '#9A6A33', hairBack: () => P('#C08A45', (c) => { c.moveTo(-104, -40); c.bezierCurveTo(-150, 60, -120, 120, -72, 118); c.lineTo(72, 118); c.bezierCurveTo(120, 120, 150, 60, 104, -40); c.closePath(); }), over: () => P(GOLD, rr(-106, -222, 212, 24, 8)), hat: () => { mop('#C08A45')(); P(null, (c) => c.ellipse(0, -152 + Math.sin(t * 4) * 5, 78, 20, 0, 0, TAU), 17, '#C99B3B'); P(null, (c) => c.ellipse(0, -152 + Math.sin(t * 4) * 5, 78, 20, 0, 0, TAU), 10, '#FFE08A'); }, arms: () => { for (const d of [-1, 1]) limb('#FFFDF6', 50, 1, d * 88, -318, d * 180, -260, d * 206, -330 - k * 40 + wob(t) * d); } }, t, k);
    },
    sleeper: (t, k, o = {}) => { // lying on the ground, about 640 wide
      const up = o.awake ? 1 : 0, br = up ? 0 : Math.sin(t * 3) * 7;
      P('#8FAF72', (c) => c.ellipse(0, -16, 340, 44, 0, 0, TAU));
      P('#3F6FB0', (c) => { c.moveTo(130, -20); c.lineTo(150, -120); c.quadraticCurveTo(260, -110, 306, -64); c.lineTo(300, -20); c.closePath(); }); P(BROWN, (c) => c.ellipse(318, -46, 26, 40, 0.1, 0, TAU));
      P('#DDAA3C', (c) => { c.moveTo(-130, -20); c.bezierCurveTo(-170, -150, -60, -226 - br, 30, -214 - br); c.bezierCurveTo(150, -200 - br, 196, -110, 186, -20); c.closePath(); }); P(null, curve(20, -196 - br, 90, -110, 60, -30), 7, '#B98A28');
      limb('#DDAA3C', 54, 1, -50, -96, -190, -20, -262, -44);
      at(-196, -146 + br * 0.4 - up * 26, up ? Math.sin(t * 4) * 0.05 : -0.22, 1, 1, () => { for (const d of [-1, 1]) P(SKIN, circ(d * 104, 14, 21), 8, SKD); P(SKIN, (c) => c.ellipse(0, 0, 106, 108, 0, 0, TAU), 9, SKD); P('#8A5A3A', (c) => { c.moveTo(-100, 22); c.bezierCurveTo(-104, 90, -50, 132, 0, 132); c.bezierCurveTo(50, 132, 104, 90, 100, 22); c.bezierCurveTo(70, 48, 40, 36, 0, 38); c.bezierCurveTo(-40, 36, -70, 48, -100, 22); }); face(t, k, !up ? 'sleep' : glad ? 'smile' : 'worry', BROWN); mop('#8A5A3A')(); });
    },
    goose: (t, k) => {
      for (const d of [-1, 1]) { P(null, (c) => { c.moveTo(d * 40 - 10, -90); c.lineTo(d * 40 - 10, -14); }, 16, '#E08A2E'); P('#E08A2E', (c) => c.ellipse(d * 40 - 20, -10, 40, 13, 0, 0, TAU)); }
      P('#fff', (c) => { c.moveTo(-120, -170); c.bezierCurveTo(-130, -40, 90, -30, 160, -120); c.lineTo(250, -226); c.bezierCurveTo(150, -260, 90, -270, 0, -270); c.bezierCurveTo(-60, -270, -116, -240, -120, -170); }, 10, '#CBD2CE');
      at(60, -200, -0.15 - k * 0.75 + Math.sin(t * 22) * 0.18 * k, 1, 1, () => { P('#fff', (c) => { c.moveTo(-50, -10); c.bezierCurveTo(20, -70, 120, -60, 170, -20); c.bezierCurveTo(120, 60, 0, 80, -50, -10); }, 9, '#CBD2CE'); P(null, curve(20, 24, 80, 30, 120, 0), 6, '#D9DFDB'); });
      at(-78, -210, -0.1 + Math.sin(t * 5) * 0.04 - k * 0.12, 1, 1, () => { P('#fff', (c) => { c.moveTo(-44, 40); c.bezierCurveTo(-70, -80, -30, -160, -60, -250); c.lineTo(50, -250); c.bezierCurveTo(60, -150, 50, -60, 74, 30); c.closePath(); }, 10, '#CBD2CE'); P('#fff', rr(-46, -40, 100, 80, 40), 0); at(-10, -290, 0, 1, 1, () => { const o = 0.08 + k * 0.42; at(-50, 14, o * 0.8, 1, 1, () => P('#D9772A', (c) => { c.moveTo(0, -14); c.quadraticCurveTo(-70, -4, -112, 10); c.quadraticCurveTo(-60, 34, 0, 26); c.closePath(); })); if (k > 0.1) P('#7E2F28', poly(-40, -14, -84, 6, -40, 34), 0); at(-50, -4, -o * 0.3, 1, 1, () => P('#F2A03C', (c) => { c.moveTo(0, -30); c.quadraticCurveTo(-80, -26, -126, 4); c.quadraticCurveTo(-60, 20, 0, 16); c.closePath(); })); P('#fff', circ(0, 0, 76), 10, '#CBD2CE'); P(K, circ(-22, -16, 14), 0); P('#fff', circ(-26, -22, 5), 0); at(-18, -48, k ? 0.4 : 0, 1, 1, () => P(null, curve(-22, 0, 0, -8, 22, 0), 9)); P('rgba(214,98,72,.3)', (c) => c.ellipse(14, 24, 17, 11, 0, 0, TAU), 0); }); });
    },
    sheepa: (t, k) => sheep(t, k, 1), sheepb: (t, k) => sheep(t, k, -1),
  };
  function sheep(t, k, dir) {
    at(0, 0, 0, dir, 1, () => {
      for (const x of [-90, -36, 60, 112]) P('#5A4A44', rr(x - 15, -110, 30, 106, 12));
      const wool = [[-120, -180, 62], [-60, -240, 72], [30, -254, 74], [110, -226, 66], [146, -166, 56], [80, -130, 62], [0, -122, 64], [-76, -128, 60], [10, -190, 100]];
      for (const [x, y, r] of wool) P('#E2DCCB', circ(x, y, r + 5), 0); for (const [x, y, r] of wool) P('#FFFDF6', circ(x, y, r), 0);
      for (const [x, y] of [[-40, -190], [40, -210], [96, -170], [10, -140]]) P(null, (c) => c.arc(x, y, 24, 0.3, 2.6), 6, '#E7E0D0');
      at(-150, -300 - k * 10, Math.sin(t * 4 + dir) * 0.05 - k * 0.08, 1, 1, () => {
        for (const d of [-1, 1]) at(d * 84, -6, d * 0.45 + Math.sin(t * 9) * 0.06 * d, 1, 1, () => { P('#F1C7B0', (c) => c.ellipse(d * 26, 6, 42, 19, 0, 0, TAU), 9, '#CFA48C'); });
        P('#F3DCCB', (c) => c.ellipse(0, 14, 88, 104, 0, 0, TAU), 9, '#D6B7A2');
        for (const [x, y, r] of [[-52, -72, 36], [0, -92, 44], [52, -72, 36]]) P('#E2DCCB', circ(x, y, r + 5), 0); for (const [x, y, r] of [[-52, -72, 36], [0, -92, 44], [52, -72, 36], [0, -66, 36]]) P('#FFFDF6', circ(x, y, r), 0);
        g.save(); g.scale(dir, 1); face(t, k, glad ? 'smile' : 'worry', '#8D7466', 0.95, '#C98B78'); g.restore();
      });
    });
  }
  // Where a bubble's tail should end: just above the mouth side of the head.
  const HEAD = { sleeper: [-150, -250], goose: [-90, -560], sheepa: [-110, -430], sheepb: [110, -430], baker: [40, -660], angel: [30, -620] };
  window.CAST = { use, draw: (n, t, k = 0, o = {}) => { glad = !!o.glad; CAST[n](t, k, o); }, head: (n) => HEAD[n] || [20, -590] };
})();
