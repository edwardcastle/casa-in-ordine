// One tempo grid for picture and sound, in swing: beat .5 falls on the triplet.
// Every landing is listed once here, drawn by film.js and played by mix.py.
(function (root) {
  const BPM = 144, B = 60 / BPM;
  const sw = (b) => Math.floor(b) + (Math.abs((b % 1) - 0.5) < 1e-6 ? 2 / 3 : b % 1);
  const at = (bar, beat = 0) => (bar * 4 + sw(beat)) * B;
  const ev = [], punch = [];
  const add = (t, type, o = {}) => { ev.push({ t: +t.toFixed(5), type, ...o }); if (o.punch) punch.push([t, o.punch]); return t; };
  const seq = (type, list, punchBy = 0.008) => list.map(([bar, beat], i) => add(at(bar, beat), type, { i, punch: punchBy }));

  const grab = add(at(1, 1), 'grab');
  const shakes = [[1, 2], [1, 2.5], [1, 3], [1, 3.5]].map(([a, b], i) => add(at(a, b), 'shake', { i }));
  const crash = add(at(2), 'crash', { punch: 0.05 });
  const settle = add(at(3), 'settle');
  const noi = add(at(4), 'noi', { punch: 0.03 });
  const level = add(at(5), 'level', { punch: 0.04 });
  // the four rooms: things land on the tune
  const land = {
    clothes: seq('hang', [[6, 0], [6, 0.5], [6, 1], [6, 1.5], [6, 2], [6, 3]]),
    piles: seq('fold', [[6, 3.5], [7, 0], [7, 0.5], [7, 1], [7, 1.5]]),
    toys: seq('toy', [[8, 0], [8, 0.5], [8, 1], [8, 1.5], [8, 2], [8, 2.5], [8, 3], [8, 3.5], [9, 0], [9, 0.5], [9, 1], [9, 1.5]]),
    cloth: seq('cloth', [[10, 0]], 0.015),
    jars: seq('jar', [[10, 0.5], [10, 1], [10, 1.5], [10, 2]]),
    glasses: seq('glass', [[10, 2.5], [10, 3], [10, 3.5], [11, 0]]),
    candles: seq('candle', [[11, 0.5], [11, 1]]),
    panettone: seq('panettone', [[11, 2]], 0.03),
    tiers: seq('tier', [[12, 0], [12, 1], [12, 2], [12, 3]], 0.02),
    baubles: seq('bauble', [[13, 0], [13, 0.5], [13, 1], [13, 1.5], [13, 2], [13, 2.5], [13, 3], [13, 3.5]]),
    gifts: seq('gift', [[14, 0], [14, 0.5], [14, 1], [14, 2], [14, 3]], 0.012),
    star: seq('star', [[15, 2]], 0.05),
  };
  const done = [[7, 2], [9, 2], [11, 2], [15, 2]].map(([a, b], i) => add(at(a, b), 'done', { i, punch: 0.02 }));
  const go = [[5, 3], [7, 3], [9, 3], [11, 3], [15, 3.5], [17, 2]].map(([a, b], i) => add(at(a, b), 'go', { i }));
  const whole = add(at(16), 'lights', { punch: 0.03 });
  // The attic window opens on the family's own nativity, filmed: three quiet
  // looks at it, then the greeting. Film starts at PRES and runs to PRES_END.
  const PRES = add(at(17), 'window'), PRES_IN = at(18, 1), PRES_OUT = add(at(27, 2), 'go', { i: 6 }), PRES_END = at(28, 2);
  const shots = [18, 20, 22].map((b, i) => add(at(b), 'look', { i }));
  const greet = add(at(24), 'greet');
  const logo = add(at(28), 'stamp', { i: 0, punch: 0.02 });
  const offer = add(at(28, 2), 'stamp', { i: 1 });
  const url = add(at(29), 'stamp', { i: 2, punch: 0.015 });
  const wish = add(at(30), 'stamp', { i: 3 });
  // shaken again: the snow flies, the house stays put
  const again = [[30, 2], [30, 3], [31, 0], [31, 1]].map(([a, b], i) => add(at(a, b), 'shake2', { i }));
  const end = add(at(31, 2), 'final', { punch: 0.02 });
  root.TL = { BPM, B, at, DUR: at(32, 2), PRES, PRES_IN, PRES_OUT, PRES_END, shots, greet, ev, punch, grab, shakes, crash, settle, noi, level, land, done, go, whole, logo, offer, url, wish, again, end };
})(typeof window === 'undefined' ? globalThis : window);
