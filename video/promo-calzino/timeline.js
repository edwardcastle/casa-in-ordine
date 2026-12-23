// One tempo grid for picture and sound. at(bar, beat) gives seconds; every
// landing is listed once here, drawn by film.js and played by mix.py.
(function (root) {
  const BPM = 128, B = 60 / BPM, at = (bar, beat = 0) => (bar * 4 + beat) * B, DUR = at(19);
  const ev = [], punch = [];
  const add = (t, type, o = {}) => { ev.push({ t: +t.toFixed(5), type, ...o }); if (o.punch) punch.push([t, o.punch]); return t; };

  const CUTS = [0, at(3), at(4), at(7), at(10), at(13), at(15)];
  // bars 0-2
  for (const b of [0, 1, 2, 2.5]) add(at(0, b), 'rattle', { v: 0.5 + b * 0.18, punch: 0.012 + b * 0.004 });
  const burst = add(at(0, 3), 'burst', { punch: 0.06 });
  const sockUp = add(at(1, 2), 'boing', { punch: 0.02 });
  for (const b of [1, 2, 3]) add(at(2, b), 'hop', { p: b });
  // bar 3
  const five = add(at(3, 2), 'slap', { punch: 0.06 });
  // bars 4-6: wardrobe
  const hang = [0, 1, 2, 2.5, 3, 3.5].map((b, i) => add(at(4, b), 'hang', { i, punch: 0.014 }));
  const fold = [0, 0.5, 1, 1.5, 2, 2.25, 2.5, 2.75, 3, 3.25, 3.5, 3.75].map((b, i) => add(at(5, b), 'fold', { i, punch: 0.01 }));
  const shoes = [0, 0.5].map((b, i) => add(at(6, b), 'shoe', { i, punch: 0.016 }));
  const j1 = add(at(6, 1), 'judge', { i: 0, punch: 0.05 });
  // bars 7-9: bathroom
  const towels = [0, 0.5, 1, 1.5, 2, 2.5].map((b, i) => add(at(7, b), 'towel', { i, punch: 0.012 }));
  const plant = add(at(7, 3), 'plop', { punch: 0.02 });
  const toss = [0, 0.5, 1].map((b, i) => add(at(8, b), 'toss', { i, punch: 0.012 }));
  toss.forEach((t, i) => add(t + B * 0.75, 'bin', { i }));
  const sort = add(at(8, 2), 'sort', { punch: 0.03 });
  const duck = add(at(8, 3), 'duck', { punch: 0.02 });
  const brush = [0, 0.25, 0.5].map((b, i) => add(at(9, b), 'brush', { i, punch: 0.01 }));
  const j2 = add(at(9, 1), 'judge', { i: 1, punch: 0.05 });
  // bars 10-12: drawer
  const pairs = [0, 0.5, 1, 1.5, 2, 2.5, 3, 3.25, 3.5, 3.75].map((b, i) => add(at(10, b), 'pair', { i, punch: 0.01 }));
  pairs.push(add(at(11, 0), 'pair', { i: 10, punch: 0.016 }));
  const alone = add(at(11, 1), 'plop', { punch: 0.02 });
  const found = add(at(12, 0), 'found', { punch: 0.06 });
  // bars 13-14: the quote
  const steps = [at(13, 0), at(13, 2), at(14, 0)].map((t, i) => add(t, 'stamp', { i, punch: 0.024 }));
  const free = add(at(14, 2), 'press', { punch: 0.05 });
  // bars 15-18
  const logo = add(at(15, 0), 'slam', { punch: 0.05 });
  const offer = add(at(15, 2), 'stamp', { i: 3, punch: 0.02 });
  const url = add(at(16, 0), 'stamp', { i: 4, punch: 0.03 });
  const end = add(at(18, 0), 'final', { punch: 0.04 });

  root.TL = { BPM, B, at, DUR, ev, punch, CUTS, burst, sockUp, five, hang, fold, shoes, j1, towels, plant, toss, sort, duck, brush, j2, pairs, alone, found, steps, free, logo, offer, url, end };
})(typeof window === 'undefined' ? globalThis : window);
