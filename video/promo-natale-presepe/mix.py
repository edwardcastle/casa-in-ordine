"""Score and foley, on the picture's own grid (144 bpm, swing).
Two public-domain carols in our own arrangement: "Stille Nacht" (F. X. Gruber,
1818) on a music box, then "Deck the Halls" (Welsh, 18th century) for a small
swing band; the first returns, whole, under the filmed nativity. Needs LIB = a clone of github.com/lemomo-ai/lemo-opuscar."""
import json, os, sys
import numpy as np, soundfile as sf
sys.path.insert(0, os.environ['LIB'])
from core.audio import sampler as S, sfx as X, pluck as PL
from core.audio.sfx import SR, add, limit

HERE = os.path.dirname(os.path.abspath(__file__))
D = json.load(open(f'{HERE}/audio/events.json')); B = D['B']
def at(bar, beat=0.):
    f = beat % 1; return (bar * 4 + int(beat) + (2 / 3 if abs(f - .5) < 1e-6 else f)) * B
DUR = at(32, 2); N = int(round(DUR * SR)); S.seed(12); rng = np.random.default_rng(6)
drums, music, fx, bells = (np.zeros((N, 2)) for _ in range(4))
score = []
def n(t, i, p, d, v, pan=0., g=1.): score.append((t, i, p, d, v, pan, g))
KEY = 5  # written in C, sounds in F
m = lambda p: S.midi(p) + KEY

# --- Stille Nacht, until somebody shakes it -------------------------------
mb = np.zeros((N, 2))
def box(t, p, d, v=.7, pan=0.): add(mb, PL.pluck('music_box', p, d, vel=v), t, .5, pan)
for q, p in [(0, 'G4'), (1.5, 'A4'), (2, 'G4'), (3, 'E4'), (6, 'G4'), (6.25, 'A4'), (6.5, 'F4'), (6.75, 'B4'), (7, 'G#4'), (7.25, 'C5'), (7.5, 'F#4')]:
    box(q * B, m(p) + 12, 2, .8 if q < 6 else .5, .1)
for q, p in [(0, 'C4'), (1, 'E4'), (2, 'G4'), (3, 'C4'), (4, 'E4'), (5, 'G4')]: box(q * B, m(p), 2, .4, -.25)

# --- the band --------------------------------------------------------------
kick = lambda: (lambda t: np.tanh(1.4 * np.sin(2 * np.pi * np.cumsum(50 + 80 * np.exp(-t / .02)) / SR) * np.exp(-t / .09)))(X.t_(.3))
KICK = kick() * .6; hh = lambda v, k='closed': S.hit('hihat', k, v)
def ride(v): return X.norm(X.hp(X.noise(.3), 6000) * X.env_exp(.3, .07) + .25 * np.sin(2 * np.pi * 5230 * X.t_(.3)) * X.env_exp(.3, .1)) * v
def swing(b, lo=0, hi=4, claps=True):
    for q in range(4):
        if not lo <= q < hi: continue
        add(drums, KICK, at(b, q), .42 if q % 2 == 0 else .26); add(drums, ride(.8), at(b, q), .07, .3)
        if q % 2:
            add(drums, ride(.6), at(b, q + .5), .055, .3); add(drums, hh(.6, 'pedal'), at(b, q), .2, -.2)
            add(drums, S.hit('snare2', 'on', .5), at(b, q), .2, -.05)
            if claps: add(drums, S.hit('claps', 'group', .7), at(b, q), .24, .15)
        add(bells, S.hit('sleighbells', None, .7), at(b, q), .3 if q % 2 == 0 else .42, -.35)
def fill(b):
    for q, v in [(2.5, .5), (3, .6), (3 + 1 / 3, .65), (3.5, .8)]: add(drums, S.hit('snare2', 'on', v), at(b, 3) + (at(b, 2.5) - at(b, 3) if q == 2.5 else {3: 0, 3 + 1 / 3: B / 3, 3.5: 2 * B / 3}[q]), .3, .1)
CH = {'C': ('C2', 'E2', 'G2', 'A2', ['E4', 'G4', 'A4', 'D5']), 'Am': ('A1', 'C2', 'E2', 'G2', ['G4', 'C5', 'E5']), 'G7': ('G1', 'B1', 'D2', 'F2', ['F4', 'A4', 'B4', 'E5']),
      'F': ('F1', 'A1', 'C2', 'D2', ['E4', 'A4', 'C5']), 'D7': ('D2', 'F#2', 'A2', 'C3', ['F#4', 'C5', 'E5']), 'G': ('G1', 'B1', 'D2', 'E2', ['D4', 'G4', 'B4'])}
def half(b, h, c, piano=True):
    r = CH[c]; walk = r[0:2] if h == 0 else (r[0], r[2])
    for k, p in enumerate(walk): n(at(b, h * 2 + k), 'jazz_bass', m(p), .9 * B, .85, 0, .8)
    if piano:
        for q in ([.5, 1.5] if h == 0 else [1.5]):
            for p in r[4]: n(at(b, h * 2 + q), 'upright', m(p), .28 * B, .65, -.3, .6)
def lead(b, notes, up=0, brass=True):
    for q, p, d in notes:
        t = at(b, q); long = d >= 1.5
        if brass: n(t, 'trumpet' if long else 'trumpet_stac', m(p) + up, d * B * .92, .8, .12, .5 if long else .85)
        n(t, 'clarinet', m(p) + 12, d * B * .85, .6, -.2, .28); n(t, 'vibraphone_hard', m(p) + 12, d * B, .6, .3, .3)
def stab(b, q, ps, d=.35, v=.8):
    for p in ps: n(at(b, q), 'trombone_stac' if S.midi(p) + KEY <= 65 else 'trumpet_stac', m(p), d * B, v, -.25, .42)

# bars 2-3: the mess. A crash, then low bass sneaking about
add(drums, KICK, at(2), .5)
for b, line in [(2, [(1, 'A1'), (2, 'C2'), (3, 'D#2')]), (3, [(0, 'E2'), (1, 'D#2'), (2, 'D2'), (3, 'G1')])]:
    for q, p in line: n(at(b, q), 'jazz_bass', m(p), .8 * B, .8, 0, 1.2)
for b, q in [(2, 1), (2, 3), (3, 1), (3, 3)]: add(drums, X.norm(X.bp(X.noise(.05), 1500, 4200) * X.env_exp(.05, .008)), at(b, q), .24, .2)
for b, q, p in [(2, 2, 'A3'), (2, 2.5, 'C4'), (2, 3, 'D#4'), (3, 0, 'E4'), (3, 1.5, 'D#4'), (3, 2, 'D4')]: n(at(b, q), 'trumpet_mute', m(p), .4 * B, .65, .15, .5)
fill(3)

A1 = [(0, 'G4', 1.5), (1.5, 'F4', .5), (2, 'E4', 1), (3, 'D4', 1)]; A2 = [(0, 'C4', 1), (1, 'D4', 1), (2, 'E4', 1), (3, 'C4', 1)]
A3 = [(0, 'D4', .5), (.5, 'E4', .5), (1, 'F4', .5), (1.5, 'D4', .5), (2, 'E4', 1), (3, 'D4', .5)]; A3b = [(0, 'D4', .5), (.5, 'E4', .5), (1, 'F4', .5), (1.5, 'D4', .5), (2, 'E4', 1.5), (3.5, 'D4', .5)]
A4 = [(0, 'C4', 1), (1, 'B3', 1), (2, 'C4', 1.8)]
tune = {4: A1, 5: A2, 6: A3b, 7: A4, 8: A1, 9: A2, 10: A3b, 11: A4,
        12: [(0, 'D4', 1.5), (1.5, 'E4', .5), (2, 'F4', 1), (3, 'D4', 1)], 13: [(0, 'E4', 1.5), (1.5, 'F4', .5), (2, 'G4', 1), (3, 'D4', 1)],
        14: [(0, 'E4', .5), (.5, 'F#4', .5), (1, 'G4', 1), (2, 'A4', .5), (2.5, 'B4', .5), (3, 'C5', 1)], 15: [(0, 'B4', 1), (1, 'A4', 1), (2, 'G4', 1.8)],
        16: A1, 17: A2, 28: [(0, 'A4', .5), (.5, 'A4', .5), (1, 'A4', .5), (1.5, 'A4', .5), (2, 'G4', 1.5), (3.5, 'F4', .5)], 29: [(0, 'E4', 1), (1, 'D4', 1), (2, 'C4', 1.5)],
        30: [(0, 'A4', .5), (.5, 'A4', .5), (1, 'A4', .5), (1.5, 'A4', .5), (2, 'G4', 1.5), (3.5, 'F4', .5)]}
chords = {4: 'C G7', 5: 'Am C', 6: 'G7 C', 7: 'G7 C', 8: 'C G7', 9: 'Am C', 10: 'G7 C', 11: 'G7 C', 12: 'G7 G7', 13: 'C G7', 14: 'C D7', 15: 'D7 G', 16: 'C G7', 17: 'Am C', 28: 'F C', 29: 'G7 C', 30: 'F C'}
for b, t in tune.items():
    swing(b, claps=b not in (12, 13)); lead(b, t)
    for h, c in enumerate(chords[b].split()): half(b, h, c)
    if b >= 16 or b in (6, 7, 10, 11, 14, 15):  # the band answers in harmony on the fa-la-las
        for q, p, d in t:
            if d >= .5: n(at(b, q), 'trombone_stac', m(p) - 9 + (1 if p[0] in 'FCG' and '#' not in p else 0), d * B * .7, .75, -.25, .6)
for b in (7, 11, 15, 29): fill(b)
for b, ps in [(7, ['G3', 'C4', 'E4']), (11, ['G3', 'C4', 'E4']), (15, ['G3', 'B3', 'D4'])]: stab(b, 2, ps, .4, .9); stab(b, 3, ps, .3, .7)
stab(16, 0, ['G3', 'C4', 'E4', 'G4'], .4, .95)
# last bar: E - D - C, everyone together, and a bell
lead(31, [(0, 'E4', 1), (1, 'D4', 1), (2, 'C4', 3)])
for q, c in [(0, 'C'), (1, 'G7')]:
    n(at(31, q), 'jazz_bass', m(CH[c][0]), .8 * B, .9, 0, .85); add(drums, KICK, at(31, q), .45); add(drums, S.hit('claps', 'group', .8), at(31, q), .24)
    for p in CH[c][4]: n(at(31, q), 'upright', m(p), .5 * B, .7, -.2, .5)
add(drums, KICK, at(31, 2), .55); n(at(31, 2), 'jazz_bass', m('C2'), 3 * B, .9, 0, .85)
for p in ['C3', 'G3', 'E4', 'A4', 'D5', 'G5']: n(at(31, 2), 'upright', m(p), 3.5 * B, .75, -.1, .6)
stab(31, 2, ['G3', 'C4', 'E4', 'G4', 'C5'], .9, .95)
n(at(31, 2), 'tubular_bells', m('C4'), 3, .7, .2, .5)
# --- bars 18-27: the nativity. "Stille Nacht" again, whole this time, in three:
# one bar of it to each bar of the grid, so the cuts still fall on the music.
Q = 4 * B / 3; calm = []
def c(b, q, i, p, d, v, pan=0., g=1., **k): calm.append(dict(t=at(b) + q * Q, inst=i, pitch=m(p), dur=d * Q, vel=v, pan=pan, gain=g, **k))
SILENT = {18: [(0, 'G4', 1.5), (1.5, 'A4', .5), (2, 'G4', 1)], 19: [(0, 'E4', 3)], 20: [(0, 'D5', 2), (2, 'D5', 1)], 21: [(0, 'B4', 3)],
          22: [(0, 'C5', 2), (2, 'C5', 1)], 23: [(0, 'G4', 3)], 24: [(0, 'D5', 2), (2, 'D5', 1)], 25: [(0, 'F5', 1.5), (1.5, 'D5', .5), (2, 'B4', 1)], 26: [(0, 'C5', 3)], 27: [(0, 'E5', 2.6)]}
UNDER = {18: 'C3 G3 C4 E4', 19: 'C3 G3 C4 E4', 20: 'G2 G3 B3 F4', 21: 'G2 G3 D4 F4', 22: 'C3 G3 C4 E4', 23: 'C3 G3 C4 E4', 24: 'G2 G3 B3 F4', 25: 'G2 G3 D4 F4', 26: 'C3 G3 C4 E4', 27: 'C3 A#3 C4 E4'}
for b in range(18, 28):
    big = b >= 24; bass, x, y, z = UNDER[b].split()
    for q, p, d in SILENT[b]:
        add(mb, PL.pluck('music_box', m(p) + 12, 2.5, vel=.8), at(b) + q * Q, .55, .1); c(b, q, 'harp', p, d + 1, .6, -.15, .8)
        c(b, q, 'violins', p, d, .62 if big else .42, .15, .75 if big else .35, attack=.08)
        if big: c(b, q, 'violins', S.midi(p) + 12, d, .5, .3, .4, attack=.1)
    c(b, 0, 'cellos', bass, 2.9, .5, .25, .7, attack=.15)
    for p in (x, y, z): c(b, 0, 'violas', p, 2.9, .45, -.25, .32 if not big else .45, attack=.2)
    for q, p in [(0, bass), (.5, x), (1, y), (1.5, z), (2, y), (2.5, x)]: c(b, q, 'harp', p, 1.5, .42, .35, .5)
    add(bells, S.hit('sleighbells', None, .35), at(b), .22, -.3)
for p in ('C4', 'G4'): c(24, 0, 'tubular_bells', p, 4, .5, .2, .4)
for b in (23, 27): x = S.hit('sus_cymbal', 'cresc', .5); L_ = min(len(x), int(4 * B * SR)); x = x[:L_] * np.linspace(0, 1, L_) ** 1.5; add(drums, x, at(b + 1) - L_ / SR, .16)
r = S.render(score, dur=DUR, master=False)[:N]; music[:len(r)] = r
cm = S.render(calm, dur=DUR, master=False)[:N]
music = .55 * music + .45 * X.hp(music.T, 170, 1).T  # lift the low mids over the sub
music = S.room(music, size=.25, mix=.13)[:N]; mb = S.room(mb, size=.4, mix=.25)[:N]; cm = np.pad(cm, ((0, N - len(cm)), (0, 0))); cm = S.room(cm, size=.6, mix=.28)[:N]
c0, c1 = int(at(2) * SR), int(at(17, 3) * SR); mb[c0:c1] *= np.exp(-np.arange(c1 - c0) / SR / .03)[:, None]
c2, c3 = int(at(18) * SR), int(at(28) * SR); tail = np.exp(-np.arange(N - c3) / SR / .25)[:, None]; mb[c3:] *= tail; cm[c3:] *= tail

# --- foley: one sound per landing, tuned to the chord under it --------------
SCALE = {'C': [0, 4, 7, 9], 'Am': [9, 0, 4, 7], 'G7': [7, 11, 2, 5], 'G': [7, 11, 2, 4], 'D7': [2, 6, 9, 0], 'F': [5, 9, 0, 2]}
def tuned(t, i, base=72):
    b = int((t + 1e-4) / (4 * B)); h = int(((t + 1e-4) / B) % 4 >= 2); s = SCALE[chords.get(b, 'C C').split()[h]]
    ps = sorted(p for o in range(3) for p in [base + 12 * o + x for x in s]); return ps[min(i, len(ps) - 1)] + KEY
note = lambda p, d=.35, v=.7, i='marimba': S.note(i, p, d, vel=v)
flump = lambda: X.norm(X.lp(X.noise(.16), 900) * X.env_exp(.16, .035))
def tink(p, v=.7): return note(p, .8, v, 'glockenspiel')
for e in D['ev']:
    t, k, i = e['t'], e['type'], e.get('i', 0); pan = ((i * 5) % 7 - 3) / 6
    if k == 'grab': add(fx, flump(), t, .3); add(fx, X.clack(.5), t, .12)
    elif k in ('shake', 'shake2'):
        q = 1 if k == 'shake' else .5; add(bells, S.hit('sleighbells', None, .9), t, 1.1 * q, (-1) ** i * .4); add(fx, X.whoosh(.2), t - .06, .22 * q, (-1) ** i * .5)
        if q == 1:
            for j in range(4): add(fx, X.clack(rng.uniform(.5, 1.6)), t + j * .035, .14, rng.uniform(-.7, .7))
    elif k == 'crash':
        add(fx, X.crash(), t, .4); add(fx, X.thump(1, 52), t, .55); add(drums, S.hit('clash', 'crash', .7), t, .22)
        for j in range(20): add(fx, [flump(), X.clack(rng.uniform(.5, 1.6)), X.pop()][j % 3], t + .1 + 1.4 * (j / 20) ** .8, .16 * (1 - j / 30), rng.uniform(-.8, .8))
    elif k == 'settle': add(fx, X.thump(1, 90), t, .3); add(fx, X.clack(.8), t, .15)
    elif k == 'level': add(fx, X.creak(), t - .15, .16); add(fx, X.thump(1, 75), t, .5); add(fx, X.clack(.4), t, .3)
    elif k == 'go': add(fx, X.lp(X.whoosh(.42), 4500), t + .05, .16, (-1) ** i * .3)
    elif k == 'hang': add(fx, X.norm(X.hp(X.clack(1.7), 1500)), t, .15, pan); add(fx, flump(), t, .18, pan); add(fx, note(tuned(t, i)), t, .2, pan)
    elif k == 'fold': add(fx, flump(), t, .28, pan); add(fx, note(tuned(t, i)), t, .2, pan)
    elif k == 'toy': add(fx, X.pop() if i % 2 else X.clack(.9), t, .16, pan); add(fx, note(tuned(t, i % 8)), t, .22, pan)
    elif k == 'cloth': add(fx, X.lp(X.whoosh(.3), 3000), t - .12, .25); add(fx, flump(), t, .3)
    elif k == 'jar': add(fx, X.clack(1.4), t, .18, pan); add(fx, note(tuned(t, i + 2)), t, .2, pan)
    elif k == 'glass': add(fx, tink(tuned(t, i + 3, 84)), t, .14, pan)
    elif k == 'candle': add(fx, X.thump(1, 160), t, .16); add(fx, note(tuned(t, i + 4)), t, .2, pan)
    elif k == 'panettone': add(fx, X.thump(1, 85), t, .4); add(fx, flump(), t, .3)
    elif k == 'tier': add(fx, X.norm(X.bp(X.noise(.25), 1200, 7000) * X.env_exp(.25, .06)), t, .16); add(fx, X.thump(1, 100 + 20 * i), t, .34)
    elif k == 'bauble': add(fx, tink(tuned(t, i, 84), .8), t, .15, pan)
    elif k == 'gift': add(fx, X.thump(1, 130), t, .26, pan); add(fx, X.pop(), t, .16, pan)
    elif k == 'star':
        for j in range(8): add(fx, tink(84 + KEY + [7, 11, 14, 16, 19, 23, 24, 24][j], .85), t + j * .04, .13, -.5 + .14 * j)
    elif k == 'done':
        add(fx, X.lp(X.click(.7), 4000), t, .4)
        for j, x in enumerate([4, 7, 12] if i < 3 else [7, 11, 14]): add(fx, tink(84 + KEY + x), t + .03 + j * .05, .13, -.3 + .3 * j)
    elif k == 'window': add(fx, X.creak(), t - .1, .12); [add(fx, tink(84 + KEY + x), t + j * .06, .12) for j, x in enumerate([7, 12, 16])]
    elif k == 'greet': [add(fx, tink(84 + KEY + x, .7), t + .1 + j * .07, .1, -.5 + .16 * j) for j, x in enumerate([7, 11, 14, 17, 19, 23])]
    elif k == 'lights':
        for j in range(4): add(fx, X.lp(X.click(.8 + .1 * j), 4000), t + j * .05, .28, -.6 + .4 * j)
    elif k == 'stamp': add(fx, X.pop(), t, .24); add(fx, X.thump(1, 120), t, .24); add(fx, note(tuned(t, i + 2)), t, .24)
    elif k == 'final':
        for j, x in enumerate([0, 4, 7, 12, 16]): add(fx, tink(84 + KEY + x, .9), t + j * .05, .15, -.4 + .2 * j)

rms = lambda x: 20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-9)
def level(x, db): return x * 10 ** ((db - rms(x)) / 20)
music, drums, bells, fx = level(music, -19.5), level(drums, -23.5), level(bells, -30), level(fx, -26)
mb[:c1] *= 10 ** ((-24 - rms(mb[:c0])) / 20); mb[c1:] *= 10 ** ((-25 - rms(mb[c2:c3])) / 20)
cm *= 10 ** ((-19.5 - rms(cm[c2:c3])) / 20)
mix = np.tanh((music + drums + bells + fx + mb + cm) * 1.1)
t = np.arange(N) / SR; mix *= np.clip((DUR - t) / .4, 0, 1)[:, None]
mix = np.stack([limit(mix[:, c], .8) for c in (0, 1)], 1)
F = np.abs(np.fft.rfft(mix.mean(1))) ** 2; fr = np.fft.rfftfreq(N, 1 / SR)
print('nan', np.isnan(mix).any(), 'energy %', [round(float(100 * F[(fr >= a) & (fr < b)].sum() / F.sum()), 1) for a, b in [(20, 120), (120, 500), (500, 2000), (2000, 8000), (8000, 20000)]])
print('level per bar', [round(float(rms(mix[int(at(b) * SR):int(at(b + 1) * SR)])), 1) for b in range(32)])
sf.write(f'{HERE}/audio/raw.wav', mix, SR, subtype='PCM_16')
