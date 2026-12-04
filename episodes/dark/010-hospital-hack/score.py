"""Original suspense score for dark story 010 "He Hacked A Children's Hospital. Disney Caught Him." Music arm: suspense.
Writes two stems:
  music.wav   the score (GeneralUser GS orchestra via pipeline/sf2.py), D minor
  motif.wav   two signature story sounds (tone-built), placed above the score by mixep.py:
              HEART MONITOR: the ward's beep. Gentle at the girl, stressed and doubled with an alarm tone while the
                network drowns, calm and steady when she goes home, once more on "on her way home" at the end.
              SHIP HORN: a deep two-reed horn (additive harmonics). A far hint in the cold open, full and huge when the
                cruise ship appears, a short blast as it docks in Miami, and the ironic sting on the final word "FBI".
(The third motif, the router chirps, is a sound effect in mixep.py.)
Cues: hook (cold sting, a horn hint, stab on "rescued"), girl (tender celesta and harp over an uneasy pad), trick (a
ticking pulse, "again and again" stabs), first (driving ostinato, hit on "offline"), flood (faster, accelerating, hit on
"buckles"), down (the peak, then a HARD CUT at the end of the beat), near-silence into "And then the twist.", home (one
low note, a warm major pad with a sour plink on "simply"), raid (taiko knocks on the search, then a slow clock of pizz
as he waits), boat (sea swell: rising and falling low strings, a rocking harp, stab on "trouble"), ship (brass lift and
absurd grandeur on "Disney", a sour drop on "FBI"), miami (a march, hits on "FBI" and "waiting"), court (low brass on
"ten years", a hanging chord on "no regrets"), end (motifs return; a final hit and the ship horn on "FBI").
Everything is keyed to beat ids and words (WT) with fallbacks, so a new timeline (Chatterbox) never breaks it.
Usage: python3 score.py EP_DIR -> EP_DIR/music.wav, EP_DIR/motif.wav"""
import sys, json, os, re, traceback, numpy as np, soundfile as sf
REPO = os.path.abspath(os.path.join(os.path.dirname(__file__), '../../..')); sys.path.insert(0, f'{REPO}/pipeline')
from sf2 import SoundFont, reverb
SR = 24000
here = sys.argv[1]

# ---------------- timing: beats by id, words by text, never a hard-coded second ----------------
tl = json.load(open(f'{here}/timeline.json')); B = tl['beats']
try: IDS = [b.get('id') for b in json.load(open(f'{here}/script.json'))['beats']]
except Exception: IDS = []
def _norm(s): return re.sub(r"[^a-z0-9]", '', s.lower())
def BI(key):
    if isinstance(key, int): return max(0, min(len(B) - 1, key))
    return max(0, min(len(B) - 1, IDS.index(key) if key in IDS else 0))
def BS(key): return B[BI(key)]['start']
def BE(key):
    b = B[BI(key)]; return b.get('end') or (b['words'][-1]['e'] if b['words'] else b['start'] + 1)
def _script_frac(bi, word, n):
    try:
        toks = [_norm(t) for t in ' '.join(l['text'] for l in json.load(open(f'{here}/script.json'))['beats'][bi]['lines']).split()]
        idx = [i for i, t in enumerate(toks) if t == _norm(word)]
        if idx: return idx[min(n, len(idx)) - 1] / max(1, len(toks))
    except Exception: pass
    return 0.0
def _word(key, word, n=1):
    bi = BI(key); ws = B[bi]['words']; k = _norm(word)
    hits = [w for w in ws if _norm(w['w']) == k] or [w for w in ws if k and (_norm(w['w']).startswith(k) or k.startswith(_norm(w['w'])) and len(_norm(w['w'])) > 2)]
    if n < 0 and hits: return hits[n]
    if hits: return hits[min(n, len(hits)) - 1]
    s, e = BS(bi), BE(bi); t = s + _script_frac(bi, word, max(1, n)) * (e - s)
    print(f'  [timing] "{word}" not in beat {key}; estimated {t:.2f}s', file=sys.stderr); return {'s': t, 'e': t + 0.3}
def WT(key, word, n=1): return _word(key, word, n)['s']
def WE(key, word, n=1): return _word(key, word, n)['e']
def LASTW(key, k=1):   # start/end of the k-th last word of a beat
    ws = B[BI(key)]['words']; w = ws[-min(k, len(ws))] if ws else {'s': BE(key), 'e': BE(key)}; return w
def guard(fn):   # one broken cue never kills the soundtrack
    try: fn()
    except Exception: print(f'  [score] cue {fn.__name__} skipped:', traceback.format_exc().splitlines()[-1], file=sys.stderr)
    return fn

T_END = tl['duration'] + 0.8
F = SoundFont(f'{REPO}/models/GeneralUser-GS.sf2', SR)
out = np.zeros(int((T_END + 4) * SR)); mot = np.zeros_like(out)
STR, TREM, PIZZ, CELLO, CBASS, TIMP, CHOIR, HORN, TBN, TPT, TUBA, CLAR, CELESTA, PIANO, TAIKO, HARP, SNARE = 48, 44, 45, 42, 43, 47, 52, 60, 57, 56, 58, 71, 8, 0, 116, 46, 38
def n(t, prog, key, vel, dur, gain=1.0, bank=0):
    if t is None or t < 0 or t > T_END: return
    a = F.note(prog, key, int(min(127, vel)), dur, bank=bank) * gain
    s = int(t * SR); e = min(len(out), s + len(a)); out[s:e] += a[: e - s]
def drum(t, key, vel, g): n(t, 0, key, vel, 0.3, g, bank=128)
def env(t, a, b, fade=0.3): return float(np.clip(min((t - a) / fade + 1, (b - t) / fade + 1), 0, 1))
def hz(k): return 440.0 * 2 ** ((k - 69) / 12)
def put(buf, clip, t, g):
    if t is None or t < 0: return
    s = int(t * SR); e = min(len(buf), s + len(clip))
    if s < len(buf): buf[s:e] += clip[: e - s] * g

# ---------------- tone-built motif instruments ----------------
def beep(f=988.0, dur=0.13):
    """a bedside monitor beep: a pure sine with a soft square-ish edge (odd harmonics), click-free envelope"""
    L = int((dur + 0.05) * SR); t = np.arange(L) / SR
    y = np.sin(2 * np.pi * f * t) + 0.12 * np.sin(2 * np.pi * 3 * f * t)
    return y * np.minimum(1, t / 0.006) * np.clip((dur - t) / 0.02, 0, 1) * 0.8
def monitor(a, b, bpm, g=1.0, f=988.0, alarm=False, accel=0.0):
    """the heart monitor from a to b; alarm adds the falling two-tone alarm every few beats; accel raises the rate"""
    t = a; i = 0
    while t < b - 0.05:
        x = (t - a) / max(0.1, b - a)
        put(mot, beep(f), t, 0.55 * g * env(t, a, b, 0.3))
        if alarm and i % 3 == 2:
            put(mot, beep(f * 1.26, 0.18), t + 0.22, 0.35 * g); put(mot, beep(f, 0.18), t + 0.44, 0.3 * g)
        t += 60 / (bpm * (1 + accel * x)); i += 1
def horn(dur=3.0, f0=55.0, swell=0.4):
    """a big ship's horn: two slightly detuned reeds, a dense low harmonic stack, a slow swell and a soft release"""
    L = int(dur * SR); t = np.arange(L) / SR; y = np.zeros(L)
    vib = 1 + 0.003 * np.sin(2 * np.pi * 4.5 * t) * np.minimum(1, t / 0.8)
    for f in [f0, f0 * 1.007]:
        ph = 2 * np.pi * f * np.cumsum(vib) / SR
        for k in range(1, 16):
            if f * k < 2400: y += np.sin(ph * k + k * 0.7) / k ** 1.25 * (1 + 0.6 * (k == 3) + 0.4 * (k == 5))
    e = np.minimum(1, t / swell) ** 1.5 * np.clip((dur - t) / 0.9, 0, 1); y *= e
    return y / (np.abs(y).max() + 1e-9)

# ---------------- orchestra helpers ----------------
def hit(t, g=1.0):
    n(t, TIMP, 38, 125, 0.9, 0.9 * g); drum(t, 36, 120, 0.5 * g)
    for k in [26, 38, 45]: n(t, TBN, k, 112, 0.8, 0.3 * g)
def stab(t, ch, g=1.0):
    for k in ch: n(t, TBN, k - 12, 110, 0.5, 0.26 * g); n(t, HORN, k, 105, 0.5, 0.22 * g); n(t, STR, k + 12, 105, 0.35, 0.18 * g)
def pad(a, b, ch, prog=STR, g=1.0, oct=0):
    if b - a > 0.2:
        for k in ch: n(a, prog, k + oct, 80, max(0.3, b - a), 0.16 * g)
def pulse(a, b, bpm, keys, g=1.0, prog=STR, accel=0.0, drums=False):
    """eighth-note ostinato with a bass on each bar and timpani on the downbeat; accel speeds it up toward b"""
    t = a; i = 0
    while t < b:
        x = (t - a) / max(0.1, b - a); s = 60 / (bpm * (1 + accel * x)) / 2
        e = env(t, a, b, 0.1); k = keys[(i // 8) % len(keys)]
        n(t, prog, k, 95 if i % 2 == 0 else 70, s * 0.8, 0.26 * e * g)
        if i % 4 == 0: n(t, CBASS, k - 12, 100, s * 3, 0.3 * e * g)
        if i % 8 == 0: n(t, TIMP, k - 12 if k - 12 > 35 else k, 90, 0.3, 0.25 * e * g)
        if drums and i % 4 == 2: drum(t, 38, 70, 0.12 * e * g)
        t += s; i += 1
def ticks(a, b, step, keys, g=1.0, prog=PIZZ):
    for k, t in enumerate(np.arange(a, b, step)): n(t, prog, keys[k % len(keys)], 80, 0.2, 0.24 * g * env(t, a, b, 0.2))
def arp(a, b, keys, step, prog=CELESTA, g=1.0):
    t = a; k = 0
    while t < b - 0.1: n(t, prog, keys[k % len(keys)], 78, step * 2, 0.22 * g * env(t, a, b, 0.3)); t += step; k += 1

# ---------------- cues ----------------
@guard
def c_hook():   # cold open: a low hit, tremolo, a far horn hint under "cruise ship", stab on "rescued"
    a, b = 0.05, BS('girl') - 0.15
    hit(a, 0.7); pad(a, b, [38, 45, 50], TREM, 1.1); n(a, CHOIR, 50, 90, b - a, 0.14)
    stab(WT('hook', 'hospital'), [50, 53, 56], 0.6)
    put(mot, horn(2.2, 55.0), WT('hook', 'cruise') - 0.2, 0.25)
    stab(WT('hook', 'rescued'), [50, 54, 57], 0.8); n(WT('hook', 'rescued'), TIMP, 38, 110, 1.0, 0.5)
@guard
def c_girl():   # Boston: tender celesta and harp, an uneasy pad (a flattened 6th), clarinet sigh on "fought"
    a, b = BS('girl') - 0.05, BS('trick') - 0.05
    pad(a, b, [38, 45, 50, 53], STR, 0.9); arp(a + 0.3, b, [62, 65, 69, 70, 69, 65], 0.42, CELESTA, 0.9)
    arp(a + 0.51, b, [50, 57, 58, 57], 0.84, HARP, 0.8)
    n(WT('girl', 'fought'), CLAR, 69, 88, 1.0, 0.3); n(WT('girl', 'fought') + 0.6, CLAR, 70, 85, 1.4, 0.28)
    monitor(WT('girl', 'hospital'), b + 0.3, 66, 0.8)
@guard
def c_trick():  # the trick: pizz ticks while he reads; a ticking pulse as the routers wake; stabs on "again and again"
    a, b = BS('trick') - 0.05, BS('first') - 0.05; r = WT('trick', 'secretly')
    pad(a, r, [38, 45, 50], STR, 0.8); ticks(a, r, 0.4, [62, 65, 69, 65], 0.8)
    ticks(r, b, 0.22, [74, 69, 74, 72], 0.7); pulse(WT('trick', 'Now'), b, 100, [50, 50, 49, 50], 0.7, TREM)
    stab(WT('trick', 'again', 1), [50, 53, 57], 0.4); stab(WT('trick', 'again', 2), [50, 53, 57], 0.55)
    hit(WT('trick', 'once'), 0.6)
@guard
def c_first():  # driving ostinato; a hit on "offline"; the whole army turns on the hospital
    a, b = BS('first') - 0.05, BS('flood') - 0.05; o = WT('first', 'offline')
    pulse(a, b, 112, [50, 50, 48, 46], 0.95, STR, drums=True)
    hit(o, 0.7); stab(o, [50, 53, 57], 0.6)
    stab(WT('first', 'army'), [46, 50, 53], 0.6); pad(WT('first', 'hospital'), b, [38, 45], TREM, 1.0)
@guard
def c_flood():  # faster and accelerating, a choir swell under the doorbell image, a hit on "buckles" and on "down"
    a, b = BS('flood') - 0.05, BS('down') - 0.05
    pulse(a, b, 126, [50, 51, 50, 46], 1.05, STR, accel=0.25, drums=True); pulse(a, b, 126, [62, 63, 62, 58], 0.4, TREM)
    n(WT('flood', 'Imagine'), CHOIR, 50, 95, 3.0, 0.2)
    hit(WT('flood', 'buckles'), 0.9); stab(WT('flood', 'buckles'), [50, 53, 56], 0.8)
    hit(WT('flood', 'down'), 1.1); stab(WT('flood', 'down'), [46, 50, 53, 56], 0.9)
@guard
def c_down():   # the peak, held under the damage; then a HARD CUT at the end of "six hundred thousand dollars"
    a = BS('down') - 0.05; stop = LASTW('down')['e'] - 0.03
    pulse(a, stop, 132, [50, 51, 50, 51], 1.15, STR, accel=0.35, drums=True); pad(a, stop, [38, 50, 56], TREM, 1.3)
    stab(WT('down', 'weeks'), [50, 53, 56], 0.7); hit(WT('down', 'six'), 0.8)
    for k in range(4): n(stop - 1.2 + k * 0.3, TIMP, 38, 80 + k * 12, 0.3, 0.3 + 0.1 * k)
    monitor(WT('down', 'doctors'), stop, 118, 1.0, alarm=True, accel=0.3)
@guard
def c_home():   # after the silence: one low note on "Two", a warm major pad (ironic), the calm monitor; a sour plink
    i = WT('home', 'Two'); b = BS('raid') - 0.05
    n(i - 0.05, PIANO, 26, 90, 2.4, 0.6); n(i - 0.05, CELLO, 38, 85, 2.2, 0.35)
    pad(i + 0.4, WT('home', 'Not'), [41, 48, 53, 57], STR, 0.9); arp(WT('home', 'judge'), WT('home', 'Not'), [77, 72, 69, 72], 0.5, CELESTA, 0.8)
    pad(WT('home', 'Not'), b, [41, 47, 53, 56], STR, 0.8)                      # the major turns uneasy
    n(WT('home', 'simply'), PIZZ, 75, 90, 0.3, 0.4); n(WT('home', 'go'), PIZZ, 62, 90, 0.4, 0.35)
    monitor(WT('home', 'Justina'), b + 0.2, 58, 0.6)
@guard
def c_raid():   # the search: taiko knocks, hits on "search" and "computers"; then a slow pizz clock while he waits
    a, b = BS('raid') - 0.05, BS('boat') - 0.05; s = WT('raid', 'search'); w = WT('raid', 'But')
    t = a; i = 0
    while t < w:
        drum(t, 41 if i % 4 else 36, 100, 0.28)
        if i % 2 == 0: n(t, TAIKO, 36, 100, 0.3, 0.25)
        t += 60 / 108 / 2; i += 1
    pulse(a, w, 108, [38, 38, 37, 38], 0.75, TBN)
    hit(s, 0.9); stab(s, [50, 53, 57], 0.7); stab(WT('raid', 'computers'), [50, 53, 56], 0.6)
    pad(w, b, [38, 44, 50], TREM, 0.9); ticks(WT('raid', 'waits'), b, 0.7, [50, 49], 1.0)
@guard
def c_boat():   # the escape: sea swell in the low strings (rise and fall), a rocking harp in 6/8, stab on "trouble"
    a, b = BS('boat') - 0.05, BS('ship') - 0.05; tr = WT('boat', 'trouble')
    t = a; i = 0; sw = 2.4
    while t < b - 0.3:   # each swell: a cello/bass note that rises and falls
        k = [38, 41, 36, 38][i % 4]; n(t, CELLO, k, 70 + 20 * (i % 2), sw * 1.1, 0.32 * env(t, a, b, 0.3)); n(t, CBASS, k - 12, 70, sw * 1.1, 0.2)
        t += sw; i += 1
    arp(a + 0.2, tr, [50, 57, 62, 65, 62, 57], 0.26, HARP, 0.9)
    stab(tr, [50, 53, 56], 0.8); pad(tr, b, [38, 45, 51], TREM, 1.1)
@guard
def c_ship():   # the rescue: a brass lift and absurd grandeur on "Disney" (D major), a sour drop on "FBI"
    a, b = BS('ship') - 0.05, BS('miami') - 0.05; d = WT('ship', 'Disney'); f = WT('ship', 'FBI')
    pad(a, d, [43, 50, 55, 59], STR, 1.0)
    for k, key in enumerate([62, 66, 69, 74]): n(WT('ship', 'giant') + k * 0.16, TPT, key, 100, 0.7, 0.22)
    put(mot, horn(3.6, 49.0, 0.5), WT('ship', 'ship') - 0.1, 0.75)
    hit(d, 0.7); stab(d, [50, 54, 57], 1.0); pad(d, WT('ship', 'Then'), [38, 50, 54, 57, 62], STR, 1.2); n(d, CHOIR, 62, 100, 1.6, 0.25)
    for k, key in enumerate([74, 78, 81, 86]): n(d + 0.1 + k * 0.14, TPT, key, 110, 0.8, 0.24)
    stab(f, [50, 53, 56], 0.9); pad(f + 0.3, b, [38, 44, 50], TREM, 0.9)
@guard
def c_miami():  # the arrest: a snare-and-pizz march, a short horn blast as she docks, hits on "FBI" and "waiting"
    a, b = BS('miami') - 0.05, BS('court') - 0.05; q = 60 / 116
    t = a; i = 0
    while t < b - 0.2:
        e = env(t, a, b, 0.2); n(t, PIZZ, [38, 45][i % 2], 100, q * 0.8, 0.4 * e); drum(t + q / 2, SNARE, 70, 0.15 * e)
        if i % 2 == 0: drum(t, 36, 90, 0.2 * e)
        t += q; i += 1
    put(mot, horn(1.4, 49.0, 0.15), WT('miami', 'docks'), 0.5)
    hit(WT('miami', 'FBI'), 0.9); stab(WT('miami', 'FBI'), [50, 53, 57], 0.8)
    hit(WT('miami', 'waiting'), 1.1); stab(WT('miami', 'waiting'), [50, 53, 56, 59], 1.0)
@guard
def c_court():  # the courtroom: a low pad, low brass on "ten years", a hanging chord on "no regrets"
    a, b = BS('court') - 0.05, BS('end') - 0.05; t10 = WT('court', 'ten')
    pad(a, t10, [38, 45, 50], STR, 0.9); ticks(a, WT('court', 'guilty'), 0.55, [38, 45], 0.9)
    stab(WT('court', 'guilty'), [50, 53, 57], 0.6)
    hit(t10, 1.0); [n(t10, p, k, 112, 2.2, gg) for p, k, gg in [(TBN, 26, 0.35), (TUBA, 26, 0.35), (TBN, 33, 0.3), (HORN, 38, 0.25)]]
    pad(WT('court', 'regrets') - 0.2, b, [38, 44, 50, 53], TREM, 1.0); n(WT('court', 'regrets'), CHOIR, 56, 90, 2.0, 0.18)
@guard
def c_end():    # the motifs return: celesta of the girl, the calm monitor on "home", the horn hint, a final hit on "FBI"
    a, end = BS('end') - 0.05, T_END - 0.9; f = WT('end', 'FBI')
    pad(a, f, [38, 45, 50], STR, 0.85); ticks(a, WT('end', 'girl'), 0.5, [62, 65, 69, 65], 0.7)
    arp(WT('end', 'girl'), WT('end', 'Then'), [62, 65, 69, 70, 69, 65], 0.42, CELESTA, 0.8)
    monitor(WT('end', 'home'), WT('end', 'Then'), 60, 0.55)
    n(WT('end', 'Disney'), TPT, 74, 95, 0.9, 0.2); n(WT('end', 'Disney') + 0.15, TPT, 78, 95, 0.9, 0.2)
    hit(f, 1.0); stab(f, [50, 53, 56], 0.9); n(f, CELLO, 38, 90, 2.5, 0.3)
    put(mot, horn(3.2, 49.0, 0.25), f - 0.05, 0.85)

mix = reverb(out, SR, 1.6, 0.22)[: int(T_END * SR)]; mix /= np.abs(mix).max() + 1e-9
sf.write(f'{here}/music.wav', mix.astype(np.float32), SR)
mb = reverb(mot, SR, 1.8, 0.25)[: int(T_END * SR)]; mb /= np.abs(mb).max() + 1e-9
sf.write(f'{here}/motif.wav', mb.astype(np.float32), SR); print('music', round(len(mix) / SR, 1), 's + monitor/horn motif stem')
