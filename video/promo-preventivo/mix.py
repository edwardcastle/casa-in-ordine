"""Original score and foley, from the picture's own timeline. Needs LIB = a clone
of github.com/lemomo-ai/lemo-opuscar with its core tools installed (build.sh)."""
import json, os, sys
import numpy as np, soundfile as sf
sys.path.insert(0, os.environ['LIB'])
from core.audio import sampler as S
from core.audio import sfx as X
from core.audio.sfx import SR, add, limit

HERE = os.path.dirname(os.path.abspath(__file__))
ev = json.load(open(f'{HERE}/audio/events.json'))
DUR, B = ev['dur'], 0.625  # 96 bpm
N = int(DUR * SR)
S.seed(4)
G, BASS, M = 'guitar_nylon', 'jazz_bass', 'marimba'
score = []
def n(t, inst, p, d, v, pan=0.0): score.append((t, inst, p, d, v, pan))

# 0-5 s, the knot: a low figure that trips over itself and gets busier.
fig = ['D3', 'Eb3', 'D3', 'A3', 'G#3', 'D3', 'F3', 'Eb3']
t, i = 0.0, 0
while t < 4.9:
    n(t, G, fig[i % 8], .16, .42 + .06 * t + (.12 if i % 3 == 0 else 0), -.25 + .5 * (i % 2))
    if t > 2.5 and i % 4 == 0: n(t, G, 'C#4', .12, .4 + .05 * t, .3)
    t += B / 2 if t < 2.5 else B / 4; i += 1
# 5-7.5 s: near silence, one harmonic held while the thread goes taut.
n(6.25, G, 'A4', 1.2, .3)

# 7.5 s on: the same open D, now at rest. (bar start, bass, arpeggio)
bars = [
    (7.5, 'D2', ['D3', 'A3', 'D4', 'F#4', 'A4', 'F#4', 'D4', 'A3']),
    (10.0, 'C#2', ['E3', 'A3', 'C#4', 'E4', 'A4', 'E4', 'C#4', 'A3']),
    (12.5, 'B1', ['D3', 'F#3', 'B3', 'D4', 'F#4', 'D4', 'B3', 'F#3']),
    (15.0, 'G1', ['D3', 'G3', 'B3', 'D4', 'G4', 'D4', 'B3', 'G3']),
    (17.5, 'F#1', ['D3', 'A3', 'D4', 'F#4', 'A4', 'F#4', 'D4', 'A3']),
    (20.0, 'E2', ['E3', 'G3', 'B3', 'E4', 'A3', 'C#4', 'E4', 'G4']),
    (22.5, 'D2', ['D3', 'A3', 'D4', 'F#4', 'A4', 'F#4', 'D4', 'A3']),
    (25.0, 'G1', ['D3', 'G3', 'B3', 'D4', 'G4', 'D4', 'B3', 'G3']),
    (27.5, 'B1', ['F#3', 'B3', 'D4', 'F#4', 'B4', 'F#4', 'D4', 'B3']),
    (30.0, 'A1', ['E3', 'A3', 'C#4', 'E4', 'A3', 'C#4', 'E4', 'G4']),
    (32.5, 'G1', ['D3', 'G3', 'B3', 'D4', 'A3', 'C#4', 'E4', 'A4']),
]
for k, (t0, b, arp) in enumerate(bars):
    for j, p in enumerate(arp):
        n(t0 + j * B / 2, G, p, .9, .5 + (.12 if j == 0 else 0) + (.05 if k > 8 else 0), -.12)
    if t0 >= 12.5 or k == 0:
        n(t0, BASS, b, B * 1.8, .62)
        if t0 >= 12.5: n(t0 + 2 * B, BASS, {'E2': 'A1', 'G1': 'D2'}.get(b, b), B * 1.6, .5)
    if 22.5 <= t0 < 32.5:  # the quote: a light tick of marimba, one step at a time
        for j in (1, 3, 5, 7): n(t0 + j * B / 2, M, arp[j].replace('3', '5').replace('4', '5'), .3, .3, .35)
n(33.75, BASS, 'A1', .9, .6)
mel = [ # beats from 7.5 s, pitch, beats held
    (0, 'F#5', 1.5), (1.5, 'E5', .5), (2, 'D5', 2), (4, 'E5', 1.5), (5.5, 'C#5', .5), (6, 'A4', 2),
    (8, 'D5', 1), (9, 'F#5', 1), (10, 'B5', 2), (12, 'A5', 1), (13, 'G5', 1), (14, 'D5', 2),
    (16, 'F#5', 2), (18, 'A5', 2), (20, 'G5', 1), (21, 'E5', 1), (22, 'C#5', 2),
    (24, 'D5', 2), (27, 'F#5', 1), (28, 'G5', 2), (31, 'B5', 1),
    (32, 'F#5', 1), (33, 'B5', 1), (34, 'D6', 2), (36, 'C#6', 1), (37, 'A5', 1), (38, 'E5', 1), (39, 'G5', 1),
    (40, 'B5', 1), (41, 'D6', 1), (42, 'C#6', 1), (43, 'E6', 1),
]
for b, p, d in mel: n(7.5 + b * B, G, p if S.midi(p) <= 84 else S.midi(p) - 12, d * B + .3, .66, .12)
# 35 s: the logo lands on the home chord and rings out.
for j, p in enumerate(['D2', 'A2', 'D3', 'F#3', 'A3', 'D4', 'F#4', 'D5']): n(35 + j * .035, G, p, 4.6, .68, -.2 + j * .06)
n(35, BASS, 'D2', 3.2, .62)
for j, p in enumerate(['A4', 'D5', 'F#5']): n(37.5 + j * B / 2, G, p, 2, .42, .15)
music = S.render(score, dur=DUR)[:N]
music = np.pad(music, ((0, N - len(music)), (0, 0)))
music = S.room(music, size=.32, mix=.14)[:N]
gate = np.ones(N); a, b = int(4.95 * SR), int(6.2 * SR)  # the silence is real
gate[a:b] = 0; f = int(.04 * SR); gate[a - f:a] = np.linspace(1, 0, f)
music *= gate[:, None]

# --- foley ------------------------------------------------------------------
fx = np.zeros((N, 2))
tt = np.arange(N) / SR
sp = np.interp(tt, np.arange(len(ev['speed'])) / ev['hz'], ev['speed'])
sp = X.lp(sp, 14).clip(0); pan = X.lp(np.interp(tt, np.arange(len(ev['pan'])) / ev['hz'], ev['pan']), 4).clip(-1, 1)
amp = np.sqrt(np.clip(sp, 0, None) / 5000)
rng = np.random.default_rng(3); w = rng.standard_normal(N)
bright = np.clip(sp / 6000, 0, 1)
pen = X.bp(w, 700, 2600) * (1 - bright) + X.bp(w, 1600, 5200) * bright
pen = pen * amp * (1 + .35 * X.lp(rng.standard_normal(N), 30) * 18)
pen *= np.where(tt < 5, .075, .036)
fx[:, 0] += pen * np.sqrt((1 - pan) / 2) * 1.41; fx[:, 1] += pen * np.sqrt((1 + pan) / 2) * 1.41

p0, p1, drop = ev['pull']['t0'], ev['pull']['t1'], ev['pull']['drop']
d = p1 - p0  # the thread going taut: a fibre creak that rises
u = np.arange(int(d * SR)) / SR / d
grains = (rng.random(len(u)) < (30 + 260 * u ** 2) / SR) * rng.random(len(u))
creak = X.bp(np.convolve(grains, np.exp(-np.arange(400) / 60), 'same'), 500, 3800)
add(fx, X.norm(creak) * u ** 1.2 * (1 - u ** 24), p0, .15)
add(fx, X.thump(1, 73), drop, .3)
def tap(at):
    k = X.lp(X.click(.62), 3200); add(fx, X.norm(k), at, .2, -.1)
tap(ev['ui']['tap1']); tap(ev['ui']['tap2'])
for at in (ev['ui']['s2'], ev['ui']['s3']): add(fx, X.lp(X.whoosh(.32), 2600), at - .05, .07)
add(fx, X.lp(X.whoosh(.7), 2200), 17.45, .09)  # the photograph sliding into its frame
c0, c1 = ev['ui']['s3'] + .3, ev['ui']['count']
for k in range(12): add(fx, X.norm(X.lp(X.click(.8 + k * .02), 3600)), c0 + (c1 - c0) * (k / 12) ** 1.5, .05)
for k, p in enumerate(['B4', 'F#5', 'B5']): add(music, S.note(M, p, .8, vel=.6), c1 + k * .02, .34, .1)

mix = music * .8 + fx
print('rms music %.1f dB, foley %.1f dB' % tuple(20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-9) for x in (music * .8, fx)))
fade = np.clip((DUR - tt) / .6, 0, 1)[:, None]
mix = np.stack([limit((mix * fade)[:, c], .89) for c in (0, 1)], 1)
sf.write(f'{HERE}/audio/raw.wav', mix, SR, subtype='PCM_16')
