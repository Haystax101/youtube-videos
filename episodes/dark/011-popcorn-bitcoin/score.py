"""Original suspense score for dark story 011 "He Stole Billions From The Dark Web. Then He Called The Police."
(Jimmy Zhong, Silk Road). Music arm: suspense. Built from 010's score.py (same contract and timing helpers).
Writes two stems:
  music.wav   the score (GeneralUser GS via pipeline/sf2.py), E minor
  motif.wav   the COIN motif (tone-built), placed above the score by mixep.py. It is the "payout" half of the
              WITHDRAW motif; the mouse clicks themselves are in mixep.py at the same words:
                hook  one coin on "clicking", then TWO on "twice"
                trick two coins on "again", two on "twice", then a cascade that climbs with the 140 withdrawals
                score a coin pile on "fifty thousand bitcoin", a cash-register CHA-CHING on "dollars"
                rich  a cascade on "billions", cha-ching on "Lamborghini"
                slip  ONE sour, detuned coin on "eight hundred" (the slip)
                raid  a cascade out of the popcorn tin on "bitcoin"; three coins on "cash, gold, and silver"
                total the biggest cascade and cha-ching on "three point three six billion"
                end   the pair on "robbed", and ONE last coin on the final word "police"
Cues: hook (sly pizz and clarinet sting, a stab on "police"), who (a dark-web market groove: synth bass, kick, hats,
warm pad), trick (a woodblock tick that accelerates into a driving pulse as he fires off the withdrawals), score (it
stops dead on "stops", then a big brass win on "fifty thousand", a sly pizz on "nobody knows"), rich (a slow clock while
he waits, then a swaggering lounge groove from "explodes": walking bass, ride, Rhodes, muted trumpet), NEAR-SILENCE from
the end of "hotels" to "someone", turn (one low note, stabs on "breaks" and "calls", a hanging chord on "police"),
slip (uneasy: a flat-two pad, a sour celesta, a low pulse from "Federal"), visit (tiptoe pizz), raid (taiko march from
"warrant", hits on "popcorn", "basement", "safe", stabs on "cash, gold, silver"), total (a brass and choir reveal on
"three point three six billion"), court (low pad, low brass on "one year"), end (the market groove and the click/coin
motif return; a final hit with one coin on "police").
Everything is keyed to beat ids and words (WT) with fallbacks, so a new timeline (Chatterbox) never breaks it.
Usage: python3 score.py EP_DIR -> EP_DIR/music.wav, EP_DIR/motif.wav"""
import sys, json, os, re, traceback, numpy as np, soundfile as sf
REPO = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../..')); sys.path.insert(0, f'{REPO}/pipeline')
from sf2 import SoundFont, reverb
SR = 24000
here = sys.argv[1]

# ---------------- timing: beats by id, words by text, never a hard-coded second ----------------
tl = json.load(open(f'{here}/timeline.json')); B = tl['beats']
try: SCRIPT = json.load(open(f'{here}/script.json'))['beats']
except Exception: SCRIPT = []
IDS = [b.get('id') for b in SCRIPT]
def _norm(s): return re.sub(r"[^a-z0-9]", '', s.lower())
def BI(key):
    if isinstance(key, int): return max(0, min(len(B) - 1, key))
    return max(0, min(len(B) - 1, IDS.index(key) if key in IDS else 0))
def BS(key): return B[BI(key)]['start']
def BE(key):
    b = B[BI(key)]; return b.get('end') or (b['words'][-1]['e'] if b['words'] else b['start'] + 1)
def _script_frac(bi, word, n):
    try:
        toks = [_norm(t) for t in ' '.join(l['text'] for l in SCRIPT[bi]['lines']).split()]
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
STR, TREM, PIZZ, CELLO, CBASS, TIMP, CHOIR, HORN, TBN, TPT, TUBA, CLAR, CELESTA, PIANO, TAIKO, HARP = 48, 44, 45, 42, 43, 47, 52, 60, 57, 56, 58, 71, 8, 0, 116, 46
EPIANO, SYNBASS, WPAD, WOOD, MUTE, BRASS, VIB, ABASS, TSAX = 4, 38, 89, 115, 59, 61, 11, 32, 66
KICK, SNARE, HAT, OHAT, RIDE, CRASH, CLAP, RIM = 36, 38, 42, 46, 51, 49, 39, 37
def n(t, prog, key, vel, dur, gain=1.0, bank=0):
    if t is None or t < 0 or t > T_END: return
    a = F.note(prog, key, int(min(127, vel)), dur, bank=bank) * gain
    s = int(t * SR); e = min(len(out), s + len(a)); out[s:e] += a[: e - s]
def drum(t, key, vel, g): n(t, 0, key, vel, 0.3, g, bank=128)
def env(t, a, b, fade=0.3): return float(np.clip(min((t - a) / fade + 1, (b - t) / fade + 1), 0, 1))
def put(buf, clip, t, g):
    if t is None or t < 0: return
    s = int(t * SR); e = min(len(buf), s + len(clip))
    if s < len(buf): buf[s:e] += clip[: e - s] * g
rng = np.random.default_rng(11)

# ---------------- tone-built COIN motif ----------------
def coin(f=2350.0, dur=0.55, sour=False):
    """one coin landing: a bright inharmonic metal ring (free-plate partials), a tiny strike, a short bounce"""
    L = int(dur * SR); t = np.arange(L) / SR; y = np.zeros(L)
    parts = [(1.0, 1.0, 0.22), (2.32, 0.55, 0.12), (3.86, 0.3, 0.07), (5.1, 0.16, 0.04)]
    if sour: parts = [(1.0, 1.0, 0.25), (1.06, 0.8, 0.25), (2.21, 0.4, 0.1)]   # a beating, detuned pair: wrong
    for r, a, d in parts:
        if f * r < 9000: y += a * np.sin(2 * np.pi * f * r * t + rng.random() * 6) * np.exp(-t / d)
    b = int(0.07 * SR)   # the bounce: a quieter second strike
    if L > b: y[b:] += 0.35 * y[:L - b]
    return y * np.minimum(1, t / 0.0006) * 0.6
COINF = [1975.5, 2217.5, 2349.3, 2637.0, 2793.8, 3136.0]
def coins(a, b, r0, r1, g=1.0):
    """a cascade: coins whose rate climbs r0 -> r1 per second, ends at b"""
    t = a
    while t < b:
        x = (t - a) / max(0.1, b - a); r = r0 + (r1 - r0) * x
        put(mot, coin(COINF[int(rng.integers(len(COINF)))] * rng.uniform(0.97, 1.03)), t, g * rng.uniform(0.45, 0.8) * env(t, a, b, 0.15))
        t += rng.uniform(0.6, 1.4) / max(0.5, r)
def chaching(t, g=1.0):
    """a cash register: the drawer 'ka' (a low damped knock) then the 'CHING' bell (two bright bell partials)"""
    L = int(1.6 * SR); tt = np.arange(L) / SR; y = np.zeros(L)
    for f, a, d in [(180, 0.9, 0.03), (420, 0.5, 0.02), (1100, 0.3, 0.008)]: y += a * np.sin(2 * np.pi * f * tt) * np.exp(-tt / d)
    s = int(0.11 * SR); u = tt[:L - s]
    for f, a, d in [(2093.0, 1.0, 0.5), (2637.0, 0.8, 0.45), (2093.0 * 2.76, 0.25, 0.12), (3136.0, 0.4, 0.3)]: y[s:] += a * np.sin(2 * np.pi * f * u) * np.exp(-u / d)
    put(mot, y * np.minimum(1, tt / 0.0008) * 0.6, t - 0.11, g)
def one(t, g=0.8, k=0): put(mot, coin(COINF[k % len(COINF)]), t, g)

# ---------------- orchestra helpers ----------------
def hit(t, g=1.0):
    n(t, TIMP, 40, 125, 0.9, 0.9 * g); drum(t, KICK, 120, 0.5 * g)
    for k in [28, 40, 47]: n(t, TBN, k, 112, 0.8, 0.3 * g)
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
        if drums and i % 4 == 2: drum(t, SNARE, 70, 0.12 * e * g)
        t += s; i += 1
def ticks(a, b, step, keys, g=1.0, prog=PIZZ, accel=0.0):
    t = a; k = 0
    while t < b:
        x = (t - a) / max(0.1, b - a); n(t, prog, keys[k % len(keys)], 80, 0.2, 0.24 * g * env(t, a, b, 0.2)); t += step / (1 + accel * x); k += 1
def arp(a, b, keys, step, prog=CELESTA, g=1.0):
    t = a; k = 0
    while t < b - 0.1: n(t, prog, keys[k % len(keys)], 78, step * 2, 0.22 * g * env(t, a, b, 0.3)); t += step; k += 1
def groove(a, b, bpm, bass, g=1.0, pad_ch=None):
    """the dark-web market groove: synth bass in eighths, kick on 1 and 3, a clap on 2 and 4, closed hats"""
    q = 60 / bpm; t = a; i = 0
    while t < b - 0.05:
        e = env(t, a, b, 0.15) * g; k = bass[(i // 8) % len(bass)]
        n(t, SYNBASS, k if i % 8 not in (3, 6) else k + 12, 100 if i % 2 == 0 else 80, q * 0.4, 0.3 * e)
        if i % 4 == 0: drum(t, KICK, 110, 0.32 * e)
        if i % 4 == 2: drum(t, CLAP, 80, 0.14 * e)
        drum(t, HAT, 70 if i % 2 else 90, 0.09 * e)
        t += q / 2; i += 1
    if pad_ch: pad(a, b, pad_ch, WPAD, 1.1 * g)
def lounge(a, b, bpm, g=1.0):
    """the swagger: a walking acoustic bass, ride cymbal swing, Rhodes chords on 2 and 4, a muted trumpet lick"""
    q = 60 / bpm; t = a; i = 0
    walk = [40, 43, 45, 46, 47, 45, 43, 42, 40, 43, 45, 47, 48, 47, 45, 43]
    chords = [[52, 55, 59, 62], [52, 55, 59, 62], [57, 60, 64, 67], [54, 57, 60, 64]]
    while t < b - 0.05:
        e = env(t, a, b, 0.2) * g
        n(t, ABASS, walk[i % len(walk)], 100, q * 0.9, 0.42 * e)
        drum(t, RIDE, 85, 0.11 * e); drum(t + q * 0.66, RIDE, 60, 0.06 * e)
        if i % 2 == 1:
            drum(t, HAT if i % 4 == 1 else RIM, 70, 0.07 * e)
            for k in chords[(i // 4) % len(chords)]: n(t, EPIANO, k, 85, q * 0.7, 0.07 * e)
        if i % 8 == 0: drum(t, KICK, 90, 0.2 * e)
        t += q; i += 1
def fanfare(t, keys, g=1.0, step=0.12):
    for k, key in enumerate(keys): n(t + k * step, TPT, key, 112, 0.9, 0.24 * g); n(t + k * step, BRASS, key - 12, 105, 0.9, 0.18 * g)

# ---------------- cues ----------------
@guard
def c_hook():   # cold open: a sly sting (pizz walk, clarinet slide), one coin then two, a low stab on "police"
    a, b = 0.05, BS('who') - 0.15; p = WT('hook', 'police')
    hit(a, 0.6); pad(a, b, [40, 47, 52], TREM, 0.9)
    ticks(a + 0.1, WT('hook', 'caught'), 0.38, [64, 62, 59, 58, 55, 58], 0.9)
    n(WT('hook', 'billions'), CLAR, 59, 92, 0.5, 0.3); n(WT('hook', 'billions') + 0.25, CLAR, 64, 95, 0.9, 0.3)
    one(WT('hook', 'clicking'), 0.7, 2)
    tw = WT('hook', 'twice'); one(tw, 0.75, 1); one(tw + 0.16, 0.85, 3); stab(tw, [52, 55, 59], 0.45)
    pad(WT('hook', 'caught'), b, [40, 46, 52], STR, 1.0)
    stab(p, [52, 55, 58], 0.8); n(p, TIMP, 40, 110, 1.0, 0.5); n(p, TBN, 28, 105, 1.6, 0.3)
@guard
def c_who():    # the dark-web market: a moody groove (synth bass, kick, clap, hats) under a warm pad
    a, b = BS('who') - 0.05, BS('trick') - 0.05
    groove(a, b, 96, [40, 40, 43, 38], 1.3, [52, 55, 59])
    stab(WT('who', 'Silk'), [52, 55, 59], 0.5)
    arp(WT('who', 'bitcoin'), b, [76, 71, 67, 71], 0.31, VIB, 0.6)
@guard
def c_trick():  # the trick: a woodblock tick under the flaw, two stabs, then a driving pulse that accelerates
    a, b = BS('trick') - 0.05, BS('score') - 0.05; f = WT('trick', 'fires')
    pad(a, f, [40, 47, 52], STR, 0.8); ticks(a, f, 0.5, [76, 76], 0.9, WOOD, accel=0.8)
    stab(WT('trick', 'flaw'), [52, 55, 59], 0.5); stab(WT('trick', 'twice'), [52, 56, 59], 0.65)
    one(WT('trick', 'clicks'), 0.7, 0); one(WT('trick', 'again'), 0.75, 2)
    tw = WT('trick', 'twice'); one(tw, 0.75, 1); one(tw + 0.16, 0.85, 4)
    pulse(WT('trick', 'nine'), f, 108, [40, 40, 41, 40], 0.6, TREM)
    pulse(f, b, 124, [40, 40, 41, 43], 1.0, STR, accel=0.35, drums=True)
    coins(WT('trick', 'hundred'), b + 0.1, 3, 18, 0.9)   # the 140 withdrawals pay out faster and faster
@guard
def c_score():  # it stops dead on "stops"; a big brass win on "fifty thousand bitcoin"; sly pizz on "nobody knows"
    a, b = BS('score') - 0.05, BS('rich') - 0.05; f = WT('score', 'fifty'); nb = WT('score', 'nobody')
    n(WE('score', 'stops'), TIMP, 40, 90, 0.4, 0.4)
    pad(WE('score', 'stops') + 0.1, f, [40, 47, 52, 55], TREM, 0.9)
    hit(f, 1.0); fanfare(f, [64, 68, 71, 76], 1.0); pad(f, nb, [40, 52, 56, 59, 64], STR, 1.2); n(f, CHOIR, 64, 100, 1.8, 0.22)
    coins(WT('score', 'drained'), WE('score', 'bitcoin') + 0.4, 10, 22, 0.9)
    chaching(WT('score', 'dollars'), 0.9)
    ticks(nb, b, 0.3, [64, 62, 59, 58, 55, 52], 1.0); n(WT('score', 'him'), CLAR, 52, 90, 1.2, 0.3)
@guard
def c_rich():   # a slow clock while he waits; from "explodes" a swaggering lounge groove; hard stop after "hotels"
    a, stop = BS('rich') - 0.05, LASTW('rich')['e'] - 0.05; x = WT('rich', 'explodes')
    ticks(a, x, 0.6, [52, 47], 0.8, WOOD); pad(a, x, [40, 47, 52], STR, 0.7)
    hit(x, 0.7); stab(x, [52, 56, 59, 64], 0.7); lounge(x + 0.05, stop, 104, 1.0)
    coins(WT('rich', 'billions') - 0.2, WE('rich', 'billions') + 0.6, 6, 14, 0.7)
    lam = WT('rich', 'Lamborghini'); chaching(lam, 0.7)
    for k, key in enumerate([71, 74, 76, 79]): n(lam + 0.1 + k * 0.1, MUTE, key, 100, 0.4, 0.2)
    n(WT('rich', 'lake'), TSAX, 64, 90, 0.8, 0.22); n(WT('rich', 'hotels'), TSAX, 71, 95, 1.0, 0.22)
@guard
def c_turn():   # after the near-silence: one low note on "someone", stabs on "breaks" and "calls", hang on "police"
    i = WT('turn', 'someone'); b = BS('slip') - 0.05; c = WT('turn', 'calls'); p = WT('turn', 'police')
    n(i - 0.05, PIANO, 28, 92, 2.6, 0.6); n(i - 0.05, CELLO, 40, 85, 2.4, 0.35)
    pad(i + 0.4, c, [40, 46, 52], TREM, 1.0); stab(WT('turn', 'breaks'), [52, 55, 58], 0.7)
    ticks(WT('turn', 'Jimmy'), c, 0.45, [52, 53], 0.8)
    hit(c, 0.8); stab(c, [52, 55, 58], 0.8)
    pad(p, b, [40, 46, 52, 55], STR, 1.0); n(p, CHOIR, 58, 90, 2.0, 0.18)
@guard
def c_slip():   # uneasy: a flat-two pad, a sour coin on "eight hundred", a stab on "real", a low pulse from "Federal"
    a, b = BS('slip') - 0.05, BS('visit') - 0.05; fd = WT('slip', 'Federal')
    pad(a, fd, [40, 41, 47], STR, 0.85); ticks(a + 0.2, WT('slip', 'months'), 0.55, [64, 65], 0.7)
    arp(WT('slip', 'months'), fd, [76, 77, 71, 70], 0.45, CELESTA, 0.7)
    put(mot, coin(2217.5, 0.9, sour=True), WT('slip', 'eight'), 0.8)
    stab(WT('slip', 'real'), [52, 53, 58], 0.7)
    pulse(fd, b, 96, [40, 40, 41, 40], 0.7, TREM)
@guard
def c_visit():  # tiptoe pizz, a sly clarinet on "saying", a hush on "Really"
    a, b = BS('visit') - 0.05, BS('raid') - 0.05; r = WT('visit', 'Really')
    q = 0.26; t = a; i = 0
    while t < r:
        n(t, PIZZ, [52, 59, 55, 59, 52, 58, 55, 58][i % 8], 100 if i % 2 == 0 else 80, 0.2, 0.6 * env(t, a, r, 0.2))
        if i % 4 == 0: n(t, PIZZ, 40, 95, 0.3, 0.45 * env(t, a, r, 0.2))
        t += q; i += 1
    n(WT('visit', 'saying'), CLAR, 64, 85, 0.6, 0.25); n(WT('visit', 'saying') + 0.3, CLAR, 62, 85, 0.9, 0.25)
    pad(a, r, [40, 47], STR, 0.6); pad(r, b, [40, 46, 52], TREM, 1.2); stab(WT('visit', 'hiding'), [52, 55, 58], 0.55)
@guard
def c_raid():   # the raid: a taiko march from "warrant", hits on "popcorn", "basement", "safe"; cash, gold, silver
    a, b = BS('raid') - 0.05, BS('total') - 0.05; w = WT('raid', 'warrant')
    pad(a, w, [40, 47, 52], TREM, 0.9); ticks(a, w, 0.45, [40, 41], 1.0, TIMP)
    t = w; i = 0
    while t < b - 0.1:
        e = env(t, w, b, 0.2); drum(t, 41 if i % 4 else KICK, 100, 0.26 * e)
        if i % 2 == 0: n(t, TAIKO, 36, 100, 0.3, 0.25 * e)
        if i % 4 == 2: drum(t, SNARE, 75, 0.12 * e)
        t += 60 / 112 / 2; i += 1
    pulse(w, b, 112, [40, 40, 41, 40], 0.75, TBN)
    hit(w, 0.9); stab(w, [52, 55, 59], 0.7)
    pc = WT('raid', 'popcorn'); hit(pc, 0.8); stab(pc, [52, 56, 59], 0.7)
    coins(WT('raid', 'full'), WE('raid', 'bitcoin') + 0.5, 8, 16, 0.75)
    hit(WT('raid', 'basement'), 0.8); hit(WT('raid', 'safe'), 0.9); stab(WT('raid', 'concrete'), [52, 55, 58], 0.7)
    for k, (wd, ch) in enumerate([('cash', [52, 56, 59]), ('gold', [55, 59, 62]), ('silver', [57, 61, 64])]):
        st = WT('raid', wd); stab(st, ch, 0.7); one(st, 0.8, k + 2)
@guard
def c_total():  # the reveal: a rising pad, then brass + choir + the biggest coin cascade on "three point three six billion"
    a, b = BS('total') - 0.05, BS('court') - 0.05; t3 = WT('total', 'three'); bg = WT('total', 'biggest')
    pad(a, t3, [40, 47, 52, 55], STR, 1.0); pulse(a, t3, 112, [40, 40, 42, 43], 0.6, TREM)
    hit(t3, 1.1); fanfare(t3, [64, 68, 71, 76, 80], 1.1, 0.1); n(t3, CHOIR, 64, 105, 2.4, 0.26); pad(t3, bg, [40, 52, 56, 59, 64], STR, 1.3)
    chaching(WT('total', 'billion'), 0.9); coins(t3, WE('total', 'dollars') + 0.8, 12, 24, 0.85)
    stab(bg, [52, 56, 59, 64], 0.8); pad(bg, b, [45, 52, 57, 60], STR, 1.0)
@guard
def c_court():  # the courtroom: a low pad and ticks, a stab on "guilty", low brass on "one year", a hanging chord
    a, b = BS('court') - 0.05, BS('end') - 0.05; y = WT('court', 'year')
    pad(a, y, [40, 47, 52], STR, 1.3); n(a, CHOIR, 52, 80, max(0.5, y - a), 0.12); ticks(a, WT('court', 'judge'), 0.55, [40, 47], 1.3)
    stab(WT('court', 'guilty'), [52, 55, 59], 0.6)
    hit(y, 0.9); [n(y, p, k, 112, 2.2, gg) for p, k, gg in [(TBN, 28, 0.35), (TUBA, 28, 0.35), (TBN, 35, 0.3), (HORN, 40, 0.25)]]
    pad(WT('court', 'day'), b, [40, 46, 52, 55], TREM, 1.4)
@guard
def c_end():    # the motifs return: the market groove, the click/coin pair on "robbed", a sour turn, ONE coin on "police"
    a, end = BS('end') - 0.05, T_END - 0.9; th = WT('end', 'Then'); p = WT('end', 'police', -1)
    groove(a, th, 96, [40, 40, 43, 38], 0.75, [52, 55, 59])
    r = WT('end', 'robbed'); one(r, 0.7, 1); one(r + 0.16, 0.8, 3)
    coins(WT('end', 'away'), WT('end', 'ten') + 0.3, 4, 8, 0.5)
    pad(th, p, [40, 46, 52], TREM, 1.0); ticks(th, p, 0.4, [64, 62, 59, 58], 0.8)
    stab(WT('end', 'robbed', 2), [52, 55, 58], 0.6)
    hit(p, 1.0); stab(p, [52, 55, 58], 0.9); n(p, CELLO, 40, 90, 2.5, 0.3); one(p + 0.05, 1.0, 3)

mix = reverb(out, SR, 1.6, 0.22)[: int(T_END * SR)]; mix /= np.abs(mix).max() + 1e-9
sf.write(f'{here}/music.wav', mix.astype(np.float32), SR)
mb = reverb(mot, SR, 1.4, 0.2)[: int(T_END * SR)]; mb /= np.abs(mb).max() + 1e-9
sf.write(f'{here}/motif.wav', mb.astype(np.float32), SR); print('music', round(len(mix) / SR, 1), 's + coin motif stem')
