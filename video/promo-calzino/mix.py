"""Original funk-disco score and foley at 128 bpm, on the picture's own grid.
Needs LIB = a clone of github.com/lemomo-ai/lemo-opuscar (see build.sh)."""
import json, os, sys
import numpy as np, soundfile as sf
sys.path.insert(0, os.environ['LIB'])
from core.audio import sampler as S
from core.audio import sfx as X
from core.audio.sfx import SR, add, limit

HERE = os.path.dirname(os.path.abspath(__file__))
D = json.load(open(f'{HERE}/audio/events.json')); B = D['B']
at = lambda bar, beat=0.: (bar * 4 + beat) * B
DUR = at(19); N = int(DUR * SR); S.seed(11); rng = np.random.default_rng(5)
drums, music, fx = (np.zeros((N, 2)) for _ in range(3))
score = []
def n(t, i, p, d, v, pan=0., g=1.): score.append((t, i, p, d, v, pan, g))

# --- kit: synthesized kick and hats, recorded claps ---
def kick():
    t = X.t_(.32); f = 48 + 120 * np.exp(-t / .022)
    return np.tanh(1.6 * np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / .1)) * .9 + np.pad(X.hp(X.noise(.006), 2000) * .15, (0, len(t) - int(round(.006 * SR))))
def hat(o): d = .16 if o else .045; return X.norm(X.hp(X.noise(d), 7500) * X.env_exp(d, .05 if o else .012))
def snare(): return X.norm(X.bp(X.noise(.18), 900, 7000) * X.env_exp(.18, .05) + .7 * np.sin(2 * np.pi * 190 * X.t_(.18)) * X.env_exp(.18, .035))
KICK, SN = kick(), snare()
def bar_drums(b, full=True, beats=4):
    for q in range(beats):
        add(drums, KICK, at(b, q), .62)
        if q % 2: add(drums, S.hit('claps', 'group', .8), at(b, q), .34, .1); add(drums, SN, at(b, q), .13)
        if full:
            add(drums, hat(1), at(b, q + .5), .1, .25)
            for s in (0, .25, .75): add(drums, hat(0), at(b, q + s), .05 + .02 * (s == 0), -.25)
def fill(t0, k=4):
    for i in range(k): add(drums, SN, t0 + i * B / 4, .12 + .05 * i, -.2 + .1 * i)

# --- harmony --------------------------------------------------------------
CH = {'G': ('G1', ['G3', 'B3', 'D4', 'F#4']), 'Em': ('E1', ['G3', 'B3', 'D4', 'E4']), 'C': ('C2', ['G3', 'B3', 'C4', 'E4']),
      'D': ('D2', ['F#3', 'A3', 'C4', 'E4']), 'Am': ('A1', ['G3', 'A3', 'C4', 'E4']), 'Bm': ('B1', ['F#3', 'A3', 'B3', 'D4'])}
def groove(b, c, beats=(0, 4), brass=False):
    root, v = CH[c]; r = S.midi(root); lo, hi = beats
    for q, up, d, vel in [(0, 0, .4, .9), (.5, 12, .2, .7), (1, 0, .3, .8), (1.5, 12, .2, .75), (2, 0, .4, .85), (2.5, 12, .2, .7), (2.75, 10, .2, .6), (3, 7, .3, .8), (3.5, 12, .2, .75)]:
        if lo <= q < hi: n(at(b, q), 'electric_bass', r + up + (12 if r < 28 else 0), d * B, vel, 0, 1.15)
    for q in (.5, 1.5, 1.75, 2.5, 3.5):  # piano, off the beat
        if lo <= q < hi:
            for p in v: n(at(b, q), 'upright', p, .3 * B, .62, -.3, .55)
    for i in range(16):  # muted sixteenths on the guitar, some notes let through
        q = i / 4
        if lo <= q < hi and i % 4 != 0:
            ring = i in (3, 6, 11, 14)
            for p in v[1:]: n(at(b, q), 'electric_guitar', S.midi(p) + 12, (.32 if ring else .07) * B, .6 if ring else .35, .42, .4 if ring else .25)
def tune(b, notes, inst='vibraphone_hard', g=.8, v=.75):
    for q, p, d in notes: n(at(b, q), inst, p, d * B, v, .12, g)
def stab(t, ps, d=.4, v=.85):
    for p in ps: n(t, 'trumpet_stac', p, d * B, v, -.15, .5); n(t, 'trombone_stac', S.midi(p) - 12, d * B, v, .2, .5)

# bar 0: the doors strain; toms run up to the burst
for i, q in enumerate([0, .5, 1, 1.25, 1.5, 1.75, 2, 2.17, 2.33, 2.5, 2.63, 2.75, 2.88]):
    f = 82 + i * 8; t = X.t_(.3); add(drums, np.sin(2 * np.pi * np.cumsum(f * (1 + .5 * np.exp(-t / .03))) / SR) * np.exp(-t / .1), at(0, q), .22 + .02 * i, -.4 + .06 * i)
    n(at(0, q), 'electric_bass', 'E1' if q < 2 else 'D#2', .15, .6 + .02 * i)
stab(at(0, 3), ['E5', 'B4', 'G4'], .8)
# bars 1-2: alone. Bass and finger clicks, a small tune that asks
for b in (1, 2):
    for q, p in [(0, 'E2'), (1.5, 'G2'), (2, 'A2'), (3, 'B2')]:
        if b == 1 and q < 1: continue
        n(at(b, q), 'electric_bass', p, .4 * B, .7)
    for q in (1, 3): add(drums, X.norm(X.bp(X.noise(.05), 1500, 4200) * X.env_exp(.05, .008)), at(b, q), .22, .2)
tune(1, [(2, 'B4', .5), (2.5, 'E5', .5), (3, 'D5', 1)]); tune(2, [(0, 'B4', .5), (.5, 'D5', .5), (1, 'E5', 2)])
fill(at(2, 3))
# bar 3: the call to arms, a hole for the slap
bar_drums(3, False); groove(3, 'C', (0, 1.6)); groove(3, 'D', (2, 4))
stab(at(3, 0), ['G4', 'C5', 'E5']); stab(at(3, .75), ['G4', 'C5', 'E5'], .3); stab(at(3, 2), ['A4', 'D5', 'F#5'], .9); stab(at(3, 3.5), ['A4', 'D5', 'F#5'], .3); fill(at(3, 3))
# rounds
for b, c in [(4, 'G'), (5, 'Em'), (6, 'C'), (7, 'Am'), (8, 'D'), (9, 'G'), (10, 'C'), (13, 'Em'), (14, 'C'), (15, 'G'), (16, 'Em'), (17, 'C')]: bar_drums(b); groove(b, c)
hook1 = [(0, 'D5', .5), (.75, 'B4', .25), (1, 'D5', .5), (1.75, 'E5', .25), (2, 'G5', .75), (3, 'E5', .5), (3.5, 'D5', .5)]
hook2 = [(0, 'B4', .5), (.75, 'G4', .25), (1, 'B4', .5), (1.75, 'D5', .25), (2, 'E5', .75), (3, 'D5', .5), (3.5, 'B4', .5)]
hook3 = [(0, 'C5', .5), (.75, 'E5', .25), (1, 'G5', 1), (2.5, 'F#5', .5), (3, 'E5', .5), (3.5, 'D5', .5)]
tune(4, hook1); tune(5, hook2); tune(6, [(0, 'C5', .5), (.5, 'E5', .5), (1, 'G5', 1.5)]); stab(at(6, 1), ['G4', 'C5', 'E5'], .8); fill(at(6, 3))
tune(7, [(0, 'E5', .5), (.75, 'C5', .25), (1, 'E5', .5), (1.75, 'G5', .25), (2, 'A5', .75), (3, 'G5', .5), (3.5, 'E5', .5)])
tune(8, [(0, 'F#5', .5), (.75, 'D5', .25), (1, 'F#5', .5), (2, 'A5', 1), (3, 'F#5', .5), (3.5, 'E5', .5)])
tune(9, [(0, 'D5', .5), (.5, 'G5', .5), (1, 'B5', 1.5)]); stab(at(9, 1), ['G4', 'B4', 'D5'], .8); fill(at(9, 3))
tune(10, hook3)
bar_drums(11, True, 1); groove(11, 'D', (0, 1))
n(at(11, 1), 'electric_bass', 'D2', .5, .7)  # then two beats of silence
# bar 12: found
bar_drums(12); groove(12, 'G'); stab(at(12, 0), ['G4', 'B4', 'D5', 'G5'], 1.2, 1); stab(at(12, 2.5), ['A4', 'D5', 'F#5'], .3); stab(at(12, 3), ['B4', 'D5', 'G5'], .8)
tune(12, [(0, 'G5', 1), (1, 'B5', .5), (1.5, 'D6', 1.5), (3, 'B5', 1)]); fill(at(12, 3))
tune(13, hook2); tune(14, hook3); stab(at(14, 2), ['G4', 'C5', 'E5'], .5); stab(at(14, 3.5), ['A4', 'D5', 'F#5'], .4); fill(at(14, 3))
tune(15, hook1); tune(16, hook2); tune(17, [(0, 'C5', .5), (.5, 'E5', .5), (1, 'G5', .5), (1.5, 'C6', .5), (2, 'F#5', .5), (2.5, 'A5', .5), (3, 'D6', 1)])
for b, ps in [(15, ['G4', 'B4', 'D5']), (16, ['G4', 'B4', 'E5']), (17, ['G4', 'C5', 'E5'])]: stab(at(b, 0), ps, .4); stab(at(b, 3.5), ps, .3)
fill(at(17, 3)); add(drums, KICK, at(18), .65); add(drums, S.hit('claps', 'group', .9), at(18), .4)
stab(at(18), ['G4', 'B4', 'D5', 'G5'], 1.2, 1); n(at(18), 'electric_bass', 'G1', 2.6 * B, .95)
for p in ['G2', 'D3', 'G3', 'B3', 'D4', 'G4']: n(at(18), 'upright', p, 3 * B, .8, -.1, .7)
tune(18, [(0, 'G5', 3), (.5, 'B5', 2), (1, 'D6', 2)])
m = S.render(score, dur=DUR, master=False)[:N]; music[:len(m)] = m
music = S.room(music, size=.18, mix=.1)[:N]
hush = np.ones(N); a, b = int(at(11, 2) * SR), int(at(12, 0) * SR); hush[a:b] = 0; hush[a - 900:a] = np.linspace(1, 0, 900)
music *= hush[:, None]; drums *= hush[:, None]

# --- foley, one sound per landing -----------------------------------------
PENTA = [67, 69, 71, 74, 76, 79, 81, 83, 86, 88, 91, 93]
note = lambda p, d=.3, v=.7, i='marimba': S.note(i, p, d, vel=v)
flump = lambda: X.norm(X.lp(X.noise(.16), 900) * X.env_exp(.16, .035))
def boing(up=1):
    t = X.t_(.4); f = 210 * (1 + .9 * up * t / .4) * (1 + .1 * np.sin(2 * np.pi * 17 * t)); return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / .13)
def squeak():
    t = X.t_(.3); f = np.where(t < .13, 900 + 3200 * t, 1300 - 1800 * (t - .13)); s = np.sin(2 * np.pi * np.cumsum(f) / SR); return np.tanh(2.2 * s) * np.sin(np.pi * np.clip(t / .3, 0, 1)) ** .5
for e in D['ev']:
    t, k, i = e['t'], e['type'], e.get('i', 0); pan = ((i * 5) % 7 - 3) / 6
    if k == 'rattle': add(fx, X.creak(), t, .16); add(fx, X.thump(1, 110), t, .3 * e['v'])
    elif k == 'burst':
        add(fx, X.crash(), t, .4); add(fx, X.thump(1, 52), t, .55); add(fx, X.whoosh(.5), t, .3)
        for q in range(16): add(fx, flump(), t + .5 + .8 * (q / 16) ** .8, .12, rng.uniform(-.8, .8))
    elif k == 'boing': add(fx, boing(), t - .22, .26)
    elif k == 'hop': add(fx, boing(.3)[:6000] * np.linspace(1, 0, 6000), t, .12)
    elif k == 'slap': add(fx, X.norm(X.bp(X.noise(.09), 700, 6000) * X.env_exp(.09, .012)), t, .6); add(fx, S.hit('claps', 'solo', 1), t, .5); add(fx, X.thump(1, 95), t, .35)
    elif k == 'hang': add(fx, X.norm(X.hp(X.clack(1.7), 1500)), t, .15, pan); add(fx, flump(), t, .16, pan); add(fx, note(PENTA[i + 2]), t, .26, pan)
    elif k == 'fold': add(fx, flump(), t, .26, (i % 3 - 1) * .5); add(fx, note(PENTA[i]), t, .24, (i % 3 - 1) * .5)
    elif k == 'shoe': add(fx, X.thump(1, 130), t, .3, i - .5); add(fx, X.clack(.6), t, .14, i - .5)
    elif k == 'judge':
        for q, p in enumerate([79, 83, 86, 91]): add(fx, note(p, .6, .85, 'glockenspiel'), t + q * .045, .13, -.3 + .2 * q)
    elif k == 'towel': add(fx, flump(), t, .28, pan); add(fx, note(PENTA[i + 1]), t, .24, pan)
    elif k == 'plop': add(fx, X.pop(), t, .26); add(fx, X.thump(1, 120), t, .2)
    elif k == 'toss': add(fx, X.whoosh(.3), t, .2, .3)
    elif k == 'bin': add(fx, X.clack(.5 + .12 * i), t, .3, .5); add(fx, X.thump(1, 150), t, .2, .5)
    elif k == 'sort':
        for q in range(5): add(fx, note([71, 74, 76, 79, 83][q], .4, .8, 'glockenspiel'), t + q * .04, .12, -.5 + .25 * q)
        add(fx, X.clack(1.3), t, .2)
    elif k == 'duck': add(fx, squeak(), t, .17); add(fx, squeak(), t + B * .5, .1)
    elif k == 'brush': add(fx, note([88, 91, 93][i], .3, .8, 'glockenspiel'), t, .11, -.5); add(fx, X.click(1.5), t, .1, -.5)
    elif k == 'pair': add(fx, X.pop(), t, .13, pan); add(fx, note(PENTA[i]), t, .26, pan)
    elif k == 'found':
        add(fx, X.thump(1, 60), t, .5); add(fx, X.pop(), t, .3)
        for q, p in enumerate([79, 83, 86, 91, 95]): add(fx, note(p, .8, .9, 'glockenspiel'), t + q * .05, .15, -.4 + .2 * q)
    elif k == 'stamp': add(fx, X.pop(), t, .22); add(fx, X.thump(1, 120), t, .26); add(fx, note([74, 76, 79, 83, 86][i]), t, .3)
    elif k == 'press': add(fx, X.lp(X.click(.6), 3500), t, .4); add(fx, note(91, .8, .9, 'glockenspiel'), t, .16); add(fx, note(95, .8, .9, 'glockenspiel'), t + .06, .16)
    elif k == 'slam': add(fx, X.thump(1, 60), t, .5); add(fx, flump(), t, .3)
    elif k == 'final':
        for q, p in enumerate([79, 83, 86, 91]): add(fx, note(p, 1.2, .9, 'glockenspiel'), t + q * .05, .14, -.3 + .2 * q)
for i, c in enumerate(D['cuts'][1:]): add(fx, X.lp(X.whoosh(.34), 5000), c - .19, .14, (-1) ** i * .3)

r = lambda x: 20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-9)
music *= 10 ** ((-19.5 - r(music)) / 20); drums *= 10 ** ((-20.5 - r(drums)) / 20)
fx *= 10 ** ((-25 - r(fx)) / 20)
print('music %.1f  drums %.1f  foley %.1f dB' % (r(music), r(drums), r(fx)))
mix = np.tanh((music + drums + fx) * 1.1)
t = np.arange(N) / SR; mix *= np.clip((DUR - t) / .5, 0, 1)[:, None]
mix = np.stack([limit(mix[:, c], .85) for c in (0, 1)], 1)
F = np.abs(np.fft.rfft(mix.mean(1))) ** 2; fr = np.fft.rfftfreq(N, 1 / SR); tot = F.sum()
print('energy %', {f'{a}-{b}': round(100 * F[(fr >= a) & (fr < b)].sum() / tot, 1) for a, b in [(20, 120), (120, 500), (500, 2000), (2000, 8000), (8000, 20000)]})
sf.write(f'{HERE}/audio/raw.wav', mix, SR, subtype='PCM_16')
