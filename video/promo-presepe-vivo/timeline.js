// One tempo grid for picture and sound: a tarantella, three quavers to a beat.
(function (root) {
  const B = 60 / 132, at = (bar, beat = 0) => (bar * 4 + beat) * B, DUR = at(26, 3);
  const ev = [], add = (t, type, o = {}) => { ev.push({ t: +t.toFixed(5), type, ...o }); return t; };
  // shot: still, from, to, camera [x, y, zoom] at its start and end
  const SHOTS = [
    [1, at(0), at(3), [540, 900, 1.12], [500, 880, 1.3]],
    [2, at(3), at(5), [480, 900, 1.16], [600, 1060, 1.3]],
    [3, at(5), at(6, 2), [470, 860, 1.14], [420, 840, 1.26]],
    [4, at(6, 2), at(8, 2), [470, 1020, 1.12], [580, 1040, 1.22]],
    [5, at(8, 2), at(10, 2), [560, 800, 1.12], [560, 840, 1.24]],
    [6, at(10, 2), at(12), [560, 800, 1.12], [600, 790, 1.24]],
    [7, at(12), at(14), [540, 900, 1.12], [500, 880, 1.24]],
    [3, at(14), at(15), [470, 900, 1.12], [470, 900, 1.17]],
    [2, at(15), at(16), [540, 1000, 1.12], [540, 1000, 1.17]],
    [4, at(16), at(17), [540, 1020, 1.12], [540, 1020, 1.17]],
    [1, at(17), at(18), [540, 960, 1.12], [540, 940, 1.2]],
    [7, at(18), at(22), [540, 800, 1.12], [590, 850, 1.62]],
    [7, at(22), DUR + 1, [590, 850, 1.62], [590, 850, 1.75]],
  ];
  SHOTS.forEach((s, i) => { if (i) add(s[1], 'cut', { i }); });
  // who, what they say (lines), from, to, where the bubble goes, its voice
  const SAY = [
    ['point', ['Ragazzi!', 'Arrivano OSPITI!'], -1, at(1), 560, 272],
    ['bandana', ['Stasera?!'], at(1), at(1, 3), 420, 300],
    ['old', ['Ma avete visto', 'che DISORDINE?'], at(1, 3), at(3), 520, 490],
    ['baker', ['E io dove li metto', 'TUTTI?'], at(3), at(4), 540, 330],
    ['bucket', ['Ho solo', 'DUE MANI!'], at(4), at(5), 480, 690],
    ['washer', ['E i PIATTI', 'chi li lava?'], at(5), at(6, 2), 640, 320],
    ['yellow', ['Prima il', 'BRINDISI…'], at(6, 2), at(7, 2), 420, 590],
    ['white', ['…poi si', 'RIORDINA!'], at(7, 2), at(8, 2), 640, 590],
    ['sleeper', ['Io riordino', 'DOMANI…'], at(8, 2), at(9, 3), 640, 950],
    ['goose', ['SVEGLIAAA!'], at(9, 3), at(10, 2), 560, 560],
    ['sheepa', ['Beeeh…', 'che CAOS!'], at(10, 2), at(11, 1), 600, 300],
    ['sheepb', ['Chiamiamo', 'QUALCUNO?'], at(11, 1), at(12), 560, 560],
    ['angel', ['Calma, ragazzi.'], at(12), at(13), 540, 1330],
    ['angel', ["C'è CASA", 'IN ORDINE!'], at(13), at(14), 540, 1330],
  ];
  SAY.forEach(([who, l, t], i) => add(Math.max(t, 0), 'say', { who, n: l.join(' ').length, i }));
  // the tidying: things fly into the box, one a beat third by third
  const DONE = [[at(14), 'Piatti'], [at(15), 'Cucina'], [at(16), 'Tavola'], [at(17), 'Tutto']];
  const FLY = []; DONE.forEach(([t], k) => { for (let i = 0; i < 6; i++) FLY.push(add(t + (0.5 + i * 0.3333) * B, 'pack', { i, k })); add(t + 3 * B, 'done', { i: k }); });
  const hands = add(at(14) - B / 2, 'hands'), ready = add(at(17, 2), 'cheer');
  const star = add(at(18, 1), 'star'), greet = add(at(19), 'greet'), from = add(at(20), 'soft');
  const card = add(at(22), 'card'), offer = add(at(22, 2), 'stamp', { i: 0 }), url = add(at(23), 'stamp', { i: 1 }), late = add(at(24, 1), 'say', { who: 'sleeper', n: 18, i: 14 }), end = add(at(26), 'final');
  root.TL = { B, at, DUR, ev, SHOTS, SAY, DONE, FLY, hands, ready, star, greet, from, card, offer, url, late, end };
})(typeof window === 'undefined' ? globalThis : window);
