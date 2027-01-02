"""Layered impacts with real weight (george, 2 Jan 2027: "better sfx ... gunshot bangs, scuffed turf"). One recorded thud sounds small on a phone, so every
big hit is a stack: a sharp transient (a gunshot or slap, filtered), a body (punch, fall), a low thump, and debris or a tail. All CC0 from Freesound.
Library: /mnt/project-files/gary-tries-it/sfx-hits (HITS_ROOT overrides), ids and titles in its sources.txt.
  from hits import hit                     hit('body') -> mono float array at 48 kHz whose loudest moment is hit.PRE seconds in
  python3 pipeline/hits.py MIX.wav CUES.json OUT.wav      lays cues [{"t": 0.42, "k": "body", "g": 1.0}] over a finished mix, then -14 LUFS
Kinds: body (ball or fist into a person), turf (ball into the ground), bat (bat on ball), foot (a heavy running step), whoosh (past the lens), gasp, bang (gunshot)."""
import os, sys, json, subprocess, numpy as np, soundfile as sf
ROOT = os.environ.get('HITS_ROOT', '/mnt/project-files/gary-tries-it/sfx-hits'); SR = 48000; PRE = 0.06
# file, gain, offset of its loudest moment from the hit (s), low cut, high cut, length kept after the hit (s), speed
KINDS = {
 'body': [('gun/415912', .34, 0, 120, 2600, .35, .8), ('bat/111739', .55, 0, 0, 5000, .5, .9), ('bat2/344394', .42, 0, 150, 7000, .35, .85), ('punch/564230', .5, .005, 0, 400, .6, .8), ('boom/102130', .6, .005, 0, 300, .45, .8), ('gun/127845', .22, 0, 30, 500, 1.3, .9)],
 'turf': [('debris/540272', .5, 0, 60, 6000, .3, .85), ('debris/504626', .4, 0, 80, 5000, .6, .9), ('boom/102130', .38, .004, 0, 250, .35, 1.1), ('gun/166191', .10, 0, 500, 5000, .12, .8), ('debris/569745', .35, .18, 300, 7000, .7, 1)],
 'bat':  [('gun/166191', .26, 0, 350, 6000, .16, 1), ('bat2/457039', .5, 0, 0, 9000, .2, 1), ('bat2/162886', .6, 0, 100, 8000, .5, 1), ('boom/102130', .32, .003, 0, 300, .3, 1.2), ('gun/127845', .10, 0, 60, 900, 1.1, 1.1)],
 'foot': [('debris/540272', .4, 0, 50, 3500, .25, .8), ('boom/102130', .28, 0, 0, 200, .25, 1), ('debris/321478', .12, .03, 400, 6000, .3, 1.1)],
 'whoosh': [('whoosh/683101', .5, 0, 150, 7000, .3, 1.1), ('whoosh/346373', .35, 0, 80, 5000, .2, 1)],
 'gasp': [('gasp/324898', .5, .25, 150, 6000, 1.6, 1)],
 'bang': [('gun/415912', .7, 0, 0, 9000, 1.2, 1), ('gun/166191', .4, 0, 200, 12000, .6, 1), ('boom/102130', .5, .004, 0, 250, .4, .8), ('gun/127845', .35, 0, 30, 700, 2.2, 1)]}
_c = {}
def _rd(name):
    if name not in _c:
        x, sr = sf.read(f'{ROOT}/{name}.wav', dtype='float32'); x = x.mean(1) if x.ndim > 1 else x
        if sr != SR: x = np.interp(np.arange(int(len(x) * SR / sr)) * sr / SR, np.arange(len(x)), x)
        _c[name] = x / (np.abs(x).max() + 1e-9)
    return _c[name]
def _band(x, lo, hi):
    X = np.fft.rfft(x, len(x) + 2400); f = np.fft.rfftfreq(len(x) + 2400, 1 / SR); w = np.ones_like(f)
    if lo: w *= 1 / (1 + (lo / np.maximum(f, 1)) ** 4)
    w *= 1 / (1 + (f / hi) ** 4); return np.fft.irfft(X * w)[:len(x)]
def hit(kind, seed=0):
    out = np.zeros(int(3 * SR), dtype='float32'); r = np.random.default_rng(seed + 7)
    for name, g, off, lo, hi, keep, sp in KINDS[kind]:
        sp = sp * (1 + (r.random() - .5) * .1); x = _rd(name); x = np.interp(np.arange(0, len(x) - 1, sp), np.arange(len(x)), x); x = _band(x, lo, hi); x = x / (np.abs(x).max() + 1e-9)
        k = int(np.abs(x).argmax()); pre = int((PRE if kind not in ('whoosh', 'gasp') else .25) * SR); a = max(0, k - pre); y = x[a:k + int(keep * SR)].copy(); n = int(.35 * keep * SR); y[-min(n, len(y)):] *= np.linspace(1, 0, min(n, len(y))) ** 1.5
        m = min(len(y), int(.008 * SR)); y[:m] *= np.linspace(0, 1, m); s = int((.25 + off) * SR) - (k - a); s0 = max(0, s); y = y[s0 - s:]; out[s0:s0 + len(y)] += g * y[:len(out) - s0]
    return np.tanh(out * 1.3)   # soft saturation glues the layers; the loudest moment sits 0.25 s in
def lay(buf, cues):
    for i, c in enumerate(cues):
        h = hit(c['k'], i) * c.get('g', 1); s = int((c['t'] - .25) * SR); a = max(0, -s); s = max(0, s); n = min(len(h) - a, len(buf) - s)
        if n > 0: buf[s:s + n] += h[a:a + n]
    return buf
if __name__ == '__main__':
    x, sr = sf.read(sys.argv[1], dtype='float32'); x = x.mean(1) if x.ndim > 1 else x; assert sr == SR
    fx = lay(np.zeros(len(x), 'float32'), json.load(open(sys.argv[2]))); y = x + fx; w = int(.004 * SR); e = np.abs(y); pk = np.array([e[i:i + w].max() for i in range(0, len(e), w)]); pk = np.maximum.reduce([np.roll(pk, j) for j in range(-2, 3)])
    g = np.minimum(1, .84 / (pk + 1e-9)); rel = np.empty_like(g); q = 1.
    for i, v in enumerate(g): q = min(v, q + .02); rel[i] = q   # a fast limiter: hits stay loud, nothing clips
    y = y * np.interp(np.arange(len(y)), np.arange(len(rel)) * w + w / 2, rel); sf.write('/tmp/_hits.wav', y, SR)
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', '/tmp/_hits.wav', '-af', 'loudnorm=I=-14:TP=-1.2:LRA=11', '-ar', '48000', sys.argv[3]], check=True)
