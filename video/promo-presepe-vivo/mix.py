"""Original tarantella and foley at 132 bpm, on the picture's own grid. The tune is
in A minor while the house is a mess and turns to A major once it is tidied.
Each statuette has an instrument for a voice.
Needs LIB = a clone of github.com/lemomo-ai/lemo-opuscar (see build.sh)."""
import json, os, sys
import numpy as np, soundfile as sf
sys.path.insert(0, os.environ['LIB'])
from core.audio import sampler as S, sfx as X, pluck as PL
from core.audio.sfx import SR, add, limit

HERE = os.path.dirname(os.path.abspath(__file__))
D = json.load(open(f'{HERE}/audio/events.json')); B = D['B']; at = lambda bar, beat=0.: (bar * 4 + beat) * B
DUR = at(26, 3); N = int(round(DUR * SR)); S.seed(14); rng = np.random.default_rng(8)
drums, music, voice, fx = (np.zeros((N, 2)) for _ in range(4)); score, talk = [], []
def n(t, i, p, d, v, pan=0., g=1., to=score, **k):
    if t < DUR - .02: to.append(dict(t=t, inst=i, pitch=p, dur=d, vel=v, pan=pan, gain=g, **k))
def pit(p, major): m = S.midi(p); return m + 1 if major and m % 12 in (0, 5, 7) else m
TUNE = [['E5 F5 E5', 'D5 C5 B4', 'A4 B4 C5', 'B4 - E4'], ['A4 B4 C5', 'D5 E5 F5', 'E5 - C5', 'A4 - -'],
        ['F5 E5 D5', 'E5 D5 C5', 'D5 C5 B4', 'C5 B4 A4'], ['G#4 A4 B4', 'C5 B4 G#4', 'A4 - E4', 'A4 - -']]
CHORD = [['Am', 'Am', 'Am', 'E'], ['Am', 'Dm', 'Am', 'Am'], ['Dm', 'Am', 'E', 'Am'], ['E', 'E', 'Am', 'Am']]
TR = {'Am': ('A2', 'E2', ['A3', 'C4', 'E4']), 'Dm': ('D3', 'A2', ['A3', 'D4', 'F4']), 'E': ('E2', 'B2', ['G#3', 'B3', 'E4'])}
def lead(b, k, major=False, inst='clarinet', up=0, v=.7, g=.6, lo=0, hi=4):
    for q in range(lo, hi):
        ps = TUNE[k][q].split()
        for j, p in enumerate(ps):
            if p == '-': continue
            L = 1 + sum(1 for x in ps[j + 1:] if x == '-') if j + 1 < len(ps) and ps[j + 1] == '-' else 1
            n(at(b, q + j / 3), inst, pit(p, major) + up, L * B / 3 * .85, v + .1 * (j == 0), .15, g)
TAMB = S.hit('tambourine', None, .7)
def band(b, k, major=False, lo=0, hi=4, full=True):
    for q in range(lo, hi):
        r, f, ch = TR[CHORD[k][q]]
        n(at(b, q), 'jazz_bass', pit(r if q % 2 == 0 else f, major), .8 * B, .85, 0, .95)
        for j in (1, 2):
            for p in ch: n(at(b, q + j / 3), 'accordion', pit(p, major), B / 3 * .55, .55, -.25, .33); n(at(b, q + j / 3), 'ukulele', pit(p, major) + 12, B / 3, .5, .35, .3)
        for j in range(3): add(drums, TAMB * (1 if j == 0 else .5), at(b, q + j / 3), .3 if full else .16, .3)
        add(drums, S.hit('frame_drum', 'large', .8), at(b, q), .5, -.1)
        if full and q % 2: add(drums, S.hit('claps', 'group', .6), at(b, q), .26, -.2)
# bars 0-11: trouble. The band drops out for the sleeper and stumbles at the goose.
for b in range(0, 8): band(b, b % 4, full=b >= 3)
for b in (0, 1, 2, 3, 4, 5, 6, 7): lead(b, b % 4, inst='clarinet' if b < 4 else 'flute', up=0 if b < 4 else 12, g=.5 if b < 4 else .4)
band(8, 0, hi=2); lead(8, 0, hi=2)
for q, p in [(0, 'A2'), (1, 'E2'), (2, 'A2'), (3, 'E2')]: n(at(8, 2 + q), 'bassoon_stac', p, .5 * B, .5, 0, .5)
for b, k in [(10, 2), (11, 3)]: band(b, k, lo=2 if b == 10 else 0); lead(b, k, lo=2 if b == 10 else 0, inst='flute', up=12, g=.4)
# bars 12-13: the angel. Harp, strings, no drums
for q, ps in [(0, ['A2', 'E3', 'A3', 'C#4', 'E4', 'A4', 'C#5', 'E5']), (4, ['D3', 'F#3', 'A3', 'D4', 'F#4', 'A4', 'D5', 'F#5'])]:
    for j, p in enumerate(ps): n(at(12, q) + j * .07, 'harp', p, 3, .6, -.4 + j * .1, .8)
for q, ps in [(0, ['A3', 'E4', 'A4', 'C#5']), (4, ['A3', 'D4', 'F#4', 'D5'])]:
    for p in ps: n(at(12, q), 'violins', p, 3.6 * B, .45, .1, .4, attack=.25)
for j, p in enumerate(['E4', 'G#4', 'B4', 'E5', 'G#5', 'B5']): n(at(13, 2 + j / 3), 'harp', p, 1.2, .6, 0, .7)
# bars 14-17: tidying, in the major, everybody in
for b in range(14, 18):
    k = b - 14; band(b, k, True); lead(b, k, True, 'flute', 12, .8, .45); lead(b, k, True, 'trumpet_stac', 0, .75, .6); lead(b, k, True, 'accordion', 0, .6, .3)
# bars 18-21: Buon Natale. The same tune at walking pace, on harp and strings
SLOW = [('C#5', 0, 2), ('D5', 2, 1), ('C#5', 3, 1), ('B4', 4, 1.5), ('A4', 5.5, .5), ('G#4', 6, 2), ('A4', 8, 2), ('C#5', 10, 1), ('E5', 11, 1), ('E5', 12, 1), ('D5', 13, 1), ('B4', 14, 2)]
for p, q, d in SLOW: n(at(18, q), 'violins', p, d * B, .62, .1, .8, attack=.05); n(at(18, q), 'violins', S.midi(p) + 12, d * B, .45, .25, .35, attack=.08); n(at(18, q), 'oboe', p, d * B, .5, -.15, .4); add(fx, PL.pluck('music_box', S.midi(p) + 24, 2.2, vel=.6), at(18, q), .1, .2)
for q, r, ps in [(0, 'A2', 'E3 A3 C#4 E4'), (4, 'E2', 'E3 G#3 B3 E4'), (8, 'F#2', 'F#3 A3 C#4 E4'), (12, 'D3', 'F#3 A3 D4 F#4'), (14, 'E2', 'E3 G#3 B3 D4')]:
    L = 2 if q >= 12 else 4; n(at(18, q), 'cellos', r, L * B * .97, .55, -.2, .7, attack=.08)
    for p in ps.split(): n(at(18, q), 'violas', p, L * B * .97, .4, -.1, .3, attack=.15)
    for j in range(L * 3): n(at(18, q + j / 3), 'harp', S.midi(ps.split()[[0, 1, 2, 3, 2, 1][j % 6]]) + 12, .9, .42, .35, .42)
for j in range(16): add(drums, S.hit('sleighbells', None, .35), at(18, j), .1 if j % 2 else .16, -.3)
# bars 22-26: the question for you
for b in range(22, 26): k = b - 22; band(b, k, True); lead(b, k, True, 'clarinet', 0, .75, .55); lead(b, k, True, 'flute', 12, .75, .4)
for p in ['A2', 'E3', 'A3', 'C#4', 'E4', 'A4']: n(at(26), 'accordion', S.midi(p) + (12 if S.midi(p) < 47 else 0), .5 * B, .8, -.2, .4); n(at(26), 'harp', p, 2.5, .8, .1, .6)
n(at(26), 'jazz_bass', 'A2', 1.5 * B, .95); add(drums, S.hit('claps', 'group', .8), at(26), .35); add(drums, S.hit('frame_drum', 'large', .95), at(26), .7); add(drums, S.hit('tambourine', None, .9), at(26), .4)
r = S.render(score, dur=DUR, master=False)[:N]; music[:len(r)] = r
music = .6 * music + .4 * X.hp(music.T, 170, 1).T; music = S.room(music, size=.3, mix=.13)[:N]

# --- voices: a few notes of gibberish each ---------------------------------------
V = dict(point=('trumpet_mute', 'E4', .5), bandana=('oboe', 'A4', .5), old=('bassoon', 'E3', .75), baker=('trombone', 'A2', .7), bucket=('trumpet_mute', 'A3', .5), washer=('clarinet', 'E4', .6), yellow=('accordion', 'A3', .6), white=('accordion', 'E4', .6), sleeper=('tuba', 'A2', .8), angel=('vibraphone_hard', 'E5', .5))
SC = [0, 3, 5, 7, 5, 3, 7, 2]
def honk(f, d):
    t = X.t_(d); s = np.tanh(4 * np.sin(2 * np.pi * np.cumsum(f * (1 + .06 * np.sin(2 * np.pi * 27 * t) - .12 * t / d)) / SR)); return X.norm(X.bp(s, 500, 3800)) * np.sin(np.pi * np.clip(t / d, 0, 1)) ** .4
def baa(f, d):
    t = X.t_(d); s = np.sign(np.sin(2 * np.pi * np.cumsum(f * (1 + .03 * np.sin(2 * np.pi * 9 * t))) / SR)); return X.norm(X.bp(s, 600, 2600)) * (.55 + .45 * np.sin(2 * np.pi * 9 * t)) * np.sin(np.pi * np.clip(t / d, 0, 1)) ** .5
flump = lambda: X.norm(X.lp(X.noise(.16), 900) * X.env_exp(.16, .035))
tink = lambda p, v=.7: S.note('glockenspiel', p, .8, vel=v)
k_say = 0
for e in D['ev']:
    t, k, i = e['t'], e['type'], e.get('i', 0)
    if k == 'say':
        who = e['who']; add(fx, X.pop(), t, .24)
        if who == 'goose': [add(voice, honk(f, d), t + q, .19, .1) for q, f, d in [(0, 520, .2), (.24, 560, .2), (.5, 640, .62)]]
        elif who == 'sheepa': add(voice, baa(330, .75), t + .02, .24, -.2); add(voice, baa(300, .4), t + .85, .17, -.2)
        elif who == 'sheepb': add(voice, baa(250, .35), t + .02, .2, .2); add(voice, baa(290, .5), t + .42, .2, .2)
        else:
            inst, p0, g = V[who]; L = max(3, round(e['n'] / 3.2)); slow = 1.7 if who in ('sleeper', 'angel') else 1
            for j in range(L):
                last = j == L - 1; p = S.midi(p0) + (SC[(j * 3 + i) % 8] if who != 'angel' else [0, 4, 7, 12, 9, 7][j % 6])
                n(t + .04 + j * .105 * slow, inst, p + (3 if last and who not in ('sleeper',) else 0), (.2 if last else .085) * slow, .75, (-1) ** i * .15, g, to=talk)
        if who == 'sleeper' and i == 8:
            for q in (1.15, 1.8): x = X.norm(X.bp(X.noise(.55), 90, 420) * (1 + np.sign(np.sin(2 * np.pi * 27 * X.t_(.55)))) * np.sin(np.pi * np.linspace(0, 1, len(X.t_(.55))))); add(voice, x, t + q, .22)
    elif k == 'cut': add(fx, X.lp(X.whoosh(.26), 5200), t - .15, .16 if i < 11 else .1, (-1) ** i * .4)
    elif k == 'hands': add(fx, X.thump(1, 90), t + .1, .4); add(fx, X.clack(.6), t + .12, .25)
    elif k == 'pack': add(fx, X.pop() if i % 2 else X.clack(.8 + .1 * i), t, .2, (i % 3 - 1) * .4); add(fx, flump(), t, .22); add(fx, S.note('marimba', [69, 73, 76, 81, 85, 88][i], .3, vel=.7), t, .28, (i % 3 - 1) * .4)
    elif k == 'done': [add(fx, tink(p), t + j * .05, .16, -.3 + .3 * j) for j, p in enumerate([81, 85, 88, 93])]
    elif k == 'cheer':
        for j, f in enumerate([330, 260, 410]): add(voice, baa(f, .4), t + .06 * j, .07, j * .4 - .4)
    elif k == 'star': [add(fx, tink(p, .6), t + j * .08, .11, -.5 + .14 * j) for j, p in enumerate([81, 85, 88, 90, 93, 97, 100])]
    elif k == 'greet': n(t, 'tubular_bells', 'A4', 4, .6, .1, .5, to=talk); n(t, 'tubular_bells', 'E4', 4, .45, -.1, .4, to=talk)
    elif k == 'card': add(fx, X.thump(1, 70), t, .4); add(fx, flump(), t, .3)
    elif k == 'stamp': add(fx, X.pop(), t, .24); add(fx, S.note('marimba', 76 + 5 * i, .4, vel=.8), t, .3)
    elif k == 'final': [add(fx, tink(p, .9), t + j * .05, .16, -.3 + .2 * j) for j, p in enumerate([81, 85, 88, 93])]
r = S.render(talk, dur=DUR, master=False)[:N]; voice[:len(r)] += r

rms = lambda x: 20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-9); lev = lambda x, db: x * 10 ** ((db - rms(x)) / 20)
# the band makes room while somebody speaks
env = np.convolve(np.abs(voice).max(1), np.ones(4800) / 4800, 'same'); duck = 1 - .5 * np.clip(env / (np.percentile(env, 95) + 1e-9), 0, 1)
music, drums, voice, fx = lev(music, -20) * duck[:, None], lev(drums, -25.5), lev(voice, -22.5), lev(fx, -27)
mix = np.tanh((music + drums + voice + fx) * 1.1); t = np.arange(N) / SR; mix *= np.clip((DUR - t) / .3, 0, 1)[:, None]
mix = np.stack([limit(mix[:, c], .8) for c in (0, 1)], 1)
F = np.abs(np.fft.rfft(mix.mean(1))) ** 2; fr = np.fft.rfftfreq(N, 1 / SR)
print('nan', np.isnan(mix).any(), 'energy %', [round(float(100 * F[(fr >= a) & (fr < b)].sum() / F.sum()), 1) for a, b in [(20, 120), (120, 500), (500, 2000), (2000, 8000), (8000, 20000)]])
print('level per bar', [round(float(rms(mix[int(at(b) * SR):int(at(b + 1) * SR)])), 1) for b in range(26)])
sf.write(f'{HERE}/audio/raw.wav', mix, SR, subtype='PCM_16')
