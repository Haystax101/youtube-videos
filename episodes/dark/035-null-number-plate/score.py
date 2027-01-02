"""Original score for dark story 035 "null number plate" (a California computer security expert puts the word NULL on his
number plate as a joke, hoping ticket computers will read it as blank and skip his car ("Null! Good luck finding that in
your system!"); then he pays one small parking ticket, his address is linked to NULL, and envelopes of tickets for
strangers' cars pile up at his door ("Whose car is this? That's not even mine!"); you see, when a warden couldn't read a
plate, the computer filled the gap with the word null, so every one of those tickets matched his; like naming your dog
Nobody and getting blamed whenever nobody ate the cake; he kept the plate and the tickets kept on coming; "Genius joke, or
terrible idea?").
Music arm: sluth_existing (built from 034's score.py, itself from 033's, 032's, 031's, 030's, 029's and 027's: same
contract, timing helpers, guard, the GeneralUser GS orchestra). Here in D minor / D major, SUNNY and SLY turning COMIC:
the WALK at a bright strut (pizzicato walking bass, brushed hat, soft rim) with a marimba answer in the sun, the SLY
pizzicato figure for his joke, the score stopping dead for his own lines; from "And soon" an OOMPAH (tuba and bassoon on
the beat, pizzicato after it) speeding up as the envelopes pile up, trombone wah-wah falls for the backfire. Scenes: the
STREET (the sunny strut), the HOUSE (cold tremolo / the oompah), the GARAGE (the sly figure), the CITY STREET (a tense
sly run), the DIAGRAM (a patient pulse), the KITCHEN (a jaunty bassoon), the payoff (the strut, slowed, with a fall).
Writes two stems:
  music.wav   the score (GeneralUser GS via pipeline/sf2.py)
  motif.wav   THE NULL BELL (tone-built struck bells, every partial under 4 kHz): the word null. EMPTY is a bare open fifth
              D'-A' (nothing there); SMUG is D major climbing D'-F#'-A'-D''; MATCHED is the same notes gone sour (detuned,
              flattened). Escalating: hook EMPTY on "null"; setting EMPTY, small, on "null means empty"; trick SMUG after
              "system!", MATCHED on "linked to the word null"; see MATCHED BIG on "filled the gap with the word null" and on
              "matched his"; cta resolved after "comments".
NEAR-SILENCE about 1 s before the turn: under "end up with him?" up to "You see," (mixep gates the music to zero there),
then a low hit on "You". Everything is keyed to beat ids and words (WT) with fallbacks.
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
SQLEAD, SAWPAD, BSN, OBOE, GLOCK, SYNBRASS, ATMOS, MARIMBA, FBASS = 80, 90, 70, 68, 9, 62, 99, 12, 33
KICK, SNARE, HAT, OHAT, RIDE, CRASH, CLAP, RIM = 36, 38, 42, 46, 51, 49, 39, 37
def n(t, prog, key, vel, dur, gain=1.0, bank=0):
    if t is None or t < 0 or t > T_END: return
    a = F.note(prog, key, int(min(127, vel)), dur, bank=bank) * gain
    if prog == MUTE and bank == 0 or bank == 128 and key in (CRASH, CLAP, RIM, SNARE):   # bright/breathy: soften the 5-12 kHz top
        for _ in range(2): a = np.convolve(a, np.ones(4) / 4, 'same')
    s = int(t * SR); e = min(len(out), s + len(a)); out[s:e] += a[: e - s]
def drum(t, key, vel, g): n(t, 0, key, vel, 0.3, g, bank=128)
def env(t, a, b, fade=0.3): return float(np.clip(min((t - a) / fade + 1, (b - t) / fade + 1), 0, 1))
def put(buf, clip, t, g):
    if t is None or t < 0: return
    s = int(t * SR); e = min(len(buf), s + len(clip))
    if s < len(buf): buf[s:e] += clip[: e - s] * g
rng = np.random.default_rng(35)

# ---------------- orchestra helpers (013-024; the D minor chord names are kept, E minor below) ----------------
def hit(t, g=1.0):
    n(t, TIMP, 36, 125, 0.9, 0.9 * g); drum(t, KICK, 120, 0.5 * g)
    for k in [24, 36, 43]: n(t, TBN, k, 112, 0.8, 0.3 * g)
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
        if drums and i % 4 == 2: drum(t, SNARE, 70, 0.1 * e * g)
        t += s; i += 1
def ticks(a, b, step, keys, g=1.0, prog=PIZZ, accel=0.0):
    t = a; k = 0
    while t < b:
        x = (t - a) / max(0.1, b - a); n(t, prog, keys[k % len(keys)], 80, 0.2, 0.24 * g * env(t, a, b, 0.2)); t += step / (1 + accel * x); k += 1
def arp(a, b, keys, step, prog=CELESTA, g=1.0):
    t = a; k = 0
    while t < b - 0.1: n(t, prog, keys[k % len(keys)], 78, step * 2, 0.22 * g * env(t, a, b, 0.3)); t += step; k += 1
def wink(t, g=1.0):   # a muted-trumpet "doo-dah" wink
    n(t, MUTE, 69, 95, 0.2, 0.22 * g); n(t + 0.2, MUTE, 74, 100, 0.5, 0.22 * g)
DM, GM, BB, A7, DIM, DMAJ = [50, 53, 57], [43, 46, 50], [46, 50, 53], [45, 49, 52], [50, 53, 56], [50, 54, 57]

# ---------------- tone-built THE NULL BELL (motif.wav; the jingle machinery from 024) ----------------
MOTIF = []   # (time, what) for the report
CUTS = []    # (a, b): the score and motif are silenced here AFTER the reverb, so nothing rings on
NOTE = lambda k: 440 * 2 ** ((k - 69) / 12)
JINGLE = [(74, 1), (78, 1), (81, 1), (86, 2), (81, 1), (86, 1), (90, 1), (93, 3)]   # D F# A D', A D' F#' A'
JINGLE_SHORT = [(74, 1), (78, 1), (81, 1), (86, 3)]
def wbell(f, dur, broken=0.0):
    """one WIN BELL: a struck bell (partials 1, 2, 3 and an inharmonic 2.76, all under 4 kHz) with a bright onset and a
    ringing tail; broken = detuned, sagging, a sour second tone"""
    L = int(dur * SR); t = np.arange(L) / SR
    wow = 1 - broken * (0.04 * t / max(0.05, dur) + 0.012 * np.sin(2 * np.pi * 5.5 * t)); ph = 2 * np.pi * np.cumsum(f * wow) / SR
    y = np.zeros(L)
    for k, a, d in [(1, 1.0, 0.35), (2, 0.45, 0.18), (2.76, 0.25, 0.08), (3, 0.15, 0.06)]:
        if f * k < 4000: y += a * np.sin(k * ph) * np.exp(-t / d)
    if broken > 0: y += 0.5 * broken * np.sin(ph * (1 - 0.035 * broken)) * np.exp(-t / 0.3)
    return y * np.minimum(1, t / 0.002) * 0.5
def jingle(t, dur=None, step=0.11, tune=None, g=1.0, broken=0.0, broken_to=None, slow=0.0, start=0, what='win jingle',
           shift=0, rise=0.0, cut=False):
    """the WIN JINGLE from t: notes every `step` (x their length) for dur seconds (default one pass of the tune);
    rise = semitones climbed over the run (the rollup); slow = the phrase winding down; cut = stops dead"""
    if t is None: return
    tune = tune or JINGLE; dur = dur or sum(l for _, l in tune) * step; MOTIF.append((round(t, 2), what))
    seg = np.zeros(int((dur + 2) * SR)); o = 0.0; i = start
    while o < dur - 0.03:
        k, ln = tune[i % len(tune)]; x = o / max(0.1, dur); br = broken if broken_to is None else broken + (broken_to - broken) * x
        put(seg, wbell(NOTE(k + shift + rise * x), 0.9, br), o, 0.13); o += ln * step * (1 + slow * x); i += 1
    if cut: s_ = int(dur * SR); k_ = int(0.006 * SR); seg[max(0, s_ - k_):s_] *= np.linspace(1, 0, min(k_, s_)); seg[s_:] = 0
    put(mot, seg, t, g)




# ---------------- D minor and the WALK ----------------
DM, GM, BB, A7, DDIM, DMAJ, FM, CM_ = [50, 53, 57], [43, 46, 50], [46, 50, 53], [45, 49, 52], [50, 53, 56], [50, 54, 57], [41, 45, 48], [48, 52, 55]
WALKB = [(38, 45, 41, 45), (43, 50, 46, 50), (34, 41, 38, 41), (33, 40, 37, 45)]   # pizz walking bass, a bar each: Dm Gm Bb A
def walk(a, b, g=1.0, bpm=84, brush=True, tune=True, strut=0.0):
    """the WALK: a pizzicato walking bass in quarters at the artist's slow pace over Dm Gm Bb A, a brushed hat on the
    off-beats and a soft rim on 2 and 4, a sly clarinet/bassoon answer every other bar; strut = a cheekier swing (office)"""
    q = 60 / bpm; t = a; i = 0
    while t < b - 0.05:
        e = env(t, a, b, 0.2) * g; bar = (i // 4) % 4; st = i % 4
        n(t, PIZZ, WALKB[bar][st], 95 if st == 0 else 78, q * 0.9, 0.3 * e); n(t, CBASS, WALKB[bar][st] - 12 if WALKB[bar][st] > 40 else WALKB[bar][st], 80, q * 0.5, 0.1 * e)
        if brush: drum(t + q * (0.5 + 0.12 * strut), HAT, 50, 0.025 * e)
        if brush and st in (1, 3): drum(t, RIM, 55, 0.03 * e)
        if tune and st == 0 and (i // 4) % 2 == 1:
            root = WALKB[bar][0] + 24; prog = CLAR if (i // 8) % 2 else BSN
            for j, d in enumerate((0, 3, 7, 5)): n(t + j * q / 2 * (1 + 0.15 * strut * (j % 2)), prog, root + d - (12 if prog == BSN else 0), 80, q * 0.45, 0.1 * e)
        t += q; i += 1
def vibes(t, keys, step=0.18, g=1.0):
    for i, k in enumerate(keys): n(t + i * step, VIB, k, 85, 0.6, 0.13 * g)
def sly(a, b, keys=(62, 65, 69, 65, 74, 72, 69, 65), step=0.24, g=1.0, up=0):
    """the SLY figure: staccato pizzicato with a celesta doubling every other note"""
    t = a; k = 0
    while t < b - 0.05:
        e = env(t, a, b, 0.2) * g; kk = keys[k % len(keys)] + int(up * (t - a) / max(0.1, b - a))
        n(t, PIZZ, kk, 85 if k % 2 == 0 else 70, 0.2, 0.26 * e)
        if k % 2 == 0: n(t, CELESTA, kk + 12, 70, 0.3, 0.06 * e)
        if k % 4 == 0: n(t, PIZZ, 38, 90, 0.4, 0.22 * e)
        t += step; k += 1
def sparkle(a, b, g=1.0, r0=3.0, r1=10.0):
    """the PHONES: celesta/glockenspiel sparkles at random D-major notes, the rate growing r0 -> r1 per s"""
    t = a
    while t < b - 0.05:
        x = (t - a) / max(0.1, b - a); k = int(rng.choice([74, 78, 81, 86, 90, 93]))
        n(t, CELESTA if rng.random() < 0.6 else GLOCK, k, 70, 0.3, 0.06 * g * env(t, a, b, 0.2)); t += 1 / (r0 + (r1 - r0) * x)
def climb(a, b, g=1.0, rise=12, step0=0.2, step1=0.07):
    t = a; k = 0; KS = [62, 65, 69, 74]
    while t < b - 0.05:
        x = (t - a) / max(0.1, b - a); kk = KS[k % 4] + int(rise * x)
        n(t, CELESTA, kk + 12, 75, 0.25, 0.1 * g * env(t, a, b, 0.2)); n(t, VIB, kk, 70, 0.3, 0.05 * g * env(t, a, b, 0.2))
        t += step0 + (step1 - step0) * x; k += 1
def lowhit(t, g=1.0):   # hit() in D
    n(t, TIMP, 38, 125, 0.9, 0.9 * g); drum(t, KICK, 120, 0.5 * g)
    for k in [26, 38, 45]: n(t, TBN, k, 112, 0.8, 0.3 * g)

# ---------------- 035: sunny, sly, turning comic ----------------
def strut(a, b, g=1.0, bpm=96, tune=True):
    """the SUNNY STRUT: the WALK at a brighter pace with a cheekier swing, and a marimba answer each other bar (California sun)"""
    walk(a, b, 0.8 * g, bpm=bpm, tune=tune, strut=0.6); q = 60 / bpm; t = a; i = 0
    while t < b - 0.3:
        e = env(t, a, b, 0.3) * g
        if i % 2 == 1:
            for j, k in enumerate((74, 78, 81, 78)): n(t + j * q / 2, MARIMBA, k, 80, q * 0.5, 0.08 * e)
        t += 4 * q; i += 1
def oompah(a, b, g=1.0, bpm=116, accel=0.35):
    """the OOMPAH: tuba and bassoon on the beat, pizzicato chords after it, speeding up (the envelopes piling up)"""
    t = a; i = 0; BASS = [38, 45, 43, 45, 38, 45, 33, 45]; CH = [DM, DM, GM, A7]
    while t < b - 0.05:
        x = (t - a) / max(0.1, b - a); q = 60 / (bpm * (1 + accel * x)); e = env(t, a, b, 0.1) * g
        n(t, TUBA, BASS[i % 8], 100, q * 0.45, 0.2 * e); n(t, BSN, BASS[i % 8] + 12, 85, q * 0.4, 0.07 * e)
        for k in CH[(i // 2) % 4]: n(t + q / 2, PIZZ, k + 12, 80, q * 0.3, 0.1 * e)
        if i % 2 == 1: drum(t + q / 2, RIM, 70, 0.05 * e)
        t += q; i += 1
def wahwah(t, g=1.0, start=62):   # a trombone wah-wah fall: the backfire
    for i, k in enumerate([start, start - 1, start - 2, start - 4]): n(t + i * 0.26, TBN, k, 95, 0.24 if i < 3 else 0.7, 0.16 * g)
def jaunty(a, b, g=1.0, step=0.2):   # a JAUNTY bassoon/clarinet tune (the dog called Nobody)
    tune = [62, 66, 69, 66, 71, 69, 66, 62, 64, 67, 71, 69]; t = a; k = 0
    while t < b - 0.05:
        e = env(t, a, b, 0.15) * g; kk = tune[k % len(tune)]
        n(t, BSN, kk - 12, 85, step * 0.8, 0.12 * e); n(t, CLAR, kk + 12, 70, step * 0.6, 0.05 * e)
        if k % 2 == 0: n(t, PIZZ, 38 if (k // 4) % 2 == 0 else 45, 90, 0.3, 0.18 * e)
        t += step; k += 1

EMPTY = [(74, 1), (81, 3)]                                   # D' A': a bare open fifth, nothing there
SMUG = [(74, 1), (78, 1), (81, 1), (86, 3)]                  # D' F#' A' D'': his joke
MATCHED = [(81, 1), (77, 1), (74, 2)]                        # A' F' D' gone sour (played with broken > 0)
MATCHED_BIG = [(81, 1), (77, 1), (74, 1), (69, 1), (65, 3)]
RESOLVED = [(81, 1), (78, 1), (74, 1), (86, 3)]

@guard
def c_hook():   # the sly figure from the first frame; a stab and EMPTY on "null"; the strut on "plate"; a wink on "tickets"
    a = 0.05; nu = WT('hook', 'null'); pl = WT('hook', 'plate'); tw = WT('hook', 'twelve'); ti = WT('hook', 'tickets'); b = BS('stakes') - 0.04
    sly(a, nu - 0.05, step=0.2, g=0.6); stab(nu, DDIM, 0.3)
    jingle(nu + 0.05, tune=EMPTY, step=0.14, g=0.45, what='hook: THE NULL BELL: EMPTY on "null"')
    strut(pl - 0.05, ti - 0.05, 0.9); climb(tw, ti - 0.05, 0.5, rise=7)
    stab(ti, DM, 0.4); n(ti, TIMP, 38, 110, 0.6, 0.3); wink(WE('hook', 'tickets') + 0.02, 0.8)
@guard
def c_stakes(): # cold: a tremolo, a low cello; a comic bassoon on "never even seen"
    a = BS('stakes') - 0.03; no = WT('stakes', 'none'); ne = WT('stakes', 'never'); b = BS('setting') - 0.05
    pad(a, b, [38, 45, 50], TREM, 0.35); n(a, CELLO, 38, 85, max(0.5, b - a), 0.18); stab(no, DM, 0.25)
    sly(WT('stakes', 'because'), ne - 0.05, step=0.22, g=0.45)
    for i, k in enumerate([50, 49, 48, 45]): n(ne + i * 0.2, BSN, k, 90, 0.25 if i < 3 else 0.5, 0.14)
@guard
def c_setting():  # the strut in the sun; vibes on "California"; the sly figure on "clever joke" with a wink; EMPTY small on "null means empty"; a thin high string on "nothing is there"
    a = BS('setting') - 0.04; ca = WT('setting', 'California'); cl = WT('setting', 'clever'); jo = WE('setting', 'joke'); nu = WT('setting', 'null')
    no = WT('setting', 'nothing'); b = BS('trick') - 0.05
    strut(a, cl - 0.05, 0.85); vibes(ca + 0.05, [74, 78, 81, 86], 0.12, 0.7)
    sly(cl, nu - 0.05, step=0.2, g=0.5); wink(jo + 0.02, 0.7)
    jingle(nu + 0.05, tune=EMPTY, step=0.13, g=0.35, what='setting: THE NULL BELL: EMPTY, small, on "null means empty"')
    n(no, STR, 86, 70, max(0.5, b - no), 0.08); n(no, STR, 93, 60, max(0.5, b - no), 0.05)
@guard
def c_trick():  # the strut under his plan; a climb to "skip"; the score STOPS for "Null!"; SMUG after "system!";
                # at "Then" a tense sly run (the city street), a stab on "paid", MATCHED on "null"; from "And soon" the OOMPAH
                # speeding up through "piling up"; a cut at "Whose"; a big wah-wah after "mine!"
    a = BS('trick') - 0.04; sk = WT('trick', 'skip'); nu = WT('trick', 'Null'); sy = WE('trick', 'system'); th = WT('trick', 'Then')
    pa = WT('trick', 'paid'); nu2 = WT('trick', 'null', 2); so = WT('trick', 'And', 3); pi = WT('trick', 'piling'); do = WT('trick', 'door')
    wh = WT('trick', 'Whose'); mi = WE('trick', 'mine'); b = BS('mystery') - 0.05
    strut(a, sk - 0.05, 0.75); climb(WT('trick', 'read'), sk - 0.05, 0.5, rise=7); stab(sk, DMAJ, 0.3)
    pad(WE('trick', 'car'), nu - 0.1, [50, 54, 57], STR, 0.2)
    CUTS.append((nu - 0.09, nu - 0.01)); n(WT('trick', 'Good'), PIZZ, 62, 80, 0.2, 0.15)
    stab(sy + 0.02, DMAJ, 0.35); jingle(sy + 0.06, tune=SMUG, step=0.1, g=0.5, what='trick: THE NULL BELL: SMUG after "system!"')
    sly(th - 0.03, nu2 - 0.05, step=0.18, g=0.55, up=3); stab(pa, DDIM, 0.35); n(pa, TIMP, 38, 105, 0.5, 0.3)
    stab(nu2, DDIM, 0.45); n(nu2, TBN, 38, 110, 0.6, 0.2)
    jingle(nu2 + 0.05, tune=MATCHED, step=0.13, broken=0.5, g=0.55, what='trick: THE NULL BELL: MATCHED on "linked to the word null"')
    oompah(so - 0.03, wh - 0.1, 1.0, bpm=112, accel=0.45); stab(pi, DM, 0.3); stab(do, BB, 0.45); n(do, TIMP, 38, 115, 0.6, 0.35)
    CUTS.append((wh - 0.09, wh - 0.01)); pad(wh, mi, [38, 44, 50], TREM, 0.2)
    wahwah(mi + 0.05, 1.0); pad(mi + 1.0, b, [50, 53, 57], STR, 0.2)
@guard
def c_mystery():   # the question: a held tremolo, a low cello, vibes on "stranger's" (then the near-silence)
    a = BS('mystery') - 0.03; b = WT('mystery', 'end')
    pad(a, b, [38, 44, 50], TREM, 0.5); n(a, CELLO, 38, 85, max(0.5, b - a), 0.22); n(WT('mystery', 'stranger'), VIB, 81, 75, 0.5, 0.1)
    stab(WT('mystery', 'ticket'), DDIM, 0.3)
@guard
def c_see():    # "You see": a low hit (the turn); a patient pulse; MATCHED BIG on "null"; a stab and MATCHED on "matched his"
    yo = WT('see', 'You'); wa = WT('see', 'warden'); nu = WT('see', 'null'); no = WT('see', 'Now'); ma = WT('see', 'matched'); b = BS('analogy') - 0.05
    lowhit(yo, 0.7); n(yo, VIB, 74, 85, 0.6, 0.12); pad(yo, wa, [50, 53, 57], STR, 0.3)
    pulse(wa - 0.05, nu - 0.08, 84, [38, 38, 43, 45], 0.4, STR, accel=0.15); stab(nu, DDIM, 0.45)
    jingle(nu + 0.05, tune=MATCHED_BIG, step=0.12, broken=0.45, g=0.5, what='see: THE NULL BELL: MATCHED BIG on "filled the gap with the word null"')
    pulse(no - 0.05, ma - 0.08, 92, [38, 41, 43, 45], 0.45, STR, accel=0.3); stab(ma, DDIM, 0.5); n(ma, TIMP, 38, 115, 0.6, 0.35)
    jingle(ma + 0.05, tune=MATCHED, step=0.12, broken=0.55, g=0.45, what='see: THE NULL BELL: MATCHED on "matched his"')
    pad(WE('see', 'his', 2), b, [50, 53, 56], TREM, 0.25)
@guard
def c_analogy():   # the jaunty bassoon (the kitchen); a wink on "Nobody"; a stab on "blamed"; a comic wah-wah after "cake"
    a = BS('analogy') - 0.03; nb = WE('analogy', 'Nobody'); bl = WT('analogy', 'blamed'); ca = WE('analogy', 'cake'); b = BS('payoff') - 0.05
    jaunty(a, ca - 0.1, 0.9); wink(nb + 0.02, 0.6); stab(bl, GM, 0.3); n(WT('analogy', 'cake'), TIMP, 38, 100, 0.4, 0.25)
    wahwah(ca + 0.02, 0.6, start=60)
@guard
def c_payoff(): # the strut, slowed; a question chord on "changed his plate"; a wink on "kept it"; the oompah again, small, under "the tickets kept on coming"; a wah-wah fall
    a = BS('payoff') - 0.04; pl = WT('payoff', 'plate'); bu = WT('payoff', 'But'); ke = WT('payoff', 'kept'); ti = WT('payoff', 'tickets'); co = WE('payoff', 'coming'); b = BS('cta') - 0.05
    strut(a, bu - 0.05, 0.6, bpm=88, tune=False); stab(pl, GM, 0.25)
    wink(WE('payoff', 'it') + 0.02, 0.8); oompah(ti - 0.05, co, 0.6, bpm=116, accel=0.25); wahwah(co + 0.02, 0.7)
@guard
def c_cta():    # the question under a tremolo; the strut, far; a soft resolving D-major chord after "comments" with the bell resolved
    ge = WT('cta', 'Genius'); lw = LASTW('cta'); cd = max(lw['s'] + 0.1, lw['e'] - 0.03)
    pad(ge - 0.05, cd, [50, 53, 57], TREM, 0.4); n(ge, CELLO, 38, 80, max(0.5, cd - ge), 0.16)   # 034's sustained contrabass here read 17 dB over the score; n(WT('cta', 'terrible'), CELESTA, 86, 75, 0.5, 0.09)
    walk(WT('cta', 'Tell') - 0.1, cd, 0.4, bpm=90, tune=False)
    for p, k, gg in [(STR, 50, 0.22), (STR, 54, 0.2), (STR, 57, 0.2), (STR, 62, 0.18), (CBASS, 38, 0.24), (MARIMBA, 66, 0.1), (MARIMBA, 69, 0.1)]:
        n(cd, p, k, 95, 1.6, gg)
    n(cd, VIB, 86, 90, 1.2, 0.13); drum(cd, RIDE, 90, 0.08)
    jingle(cd + 0.2, tune=RESOLVED, step=0.14, slow=0.5, g=0.7, what='cta: THE NULL BELL resolved to D major after "comments"')

def silence(x):
    for a_, b_ in CUTS:
        s, e = int(a_ * SR), int(b_ * SR); k = int(0.012 * SR)
        if 0 < s < e < len(x): x[s:s + k] *= np.linspace(1, 0, k); x[s + k:e] = 0; x[e:e + k] *= np.linspace(0, 1, k)
    return x
mix = silence(reverb(out, SR, 1.6, 0.22)[: int(T_END * SR)]); mix /= np.abs(mix).max() + 1e-9
sf.write(f'{here}/music.wav', mix.astype(np.float32), SR)
mb = silence(reverb(mot, SR, 1.2, 0.18)[: int(T_END * SR)]); mb /= np.abs(mb).max() + 1e-9
sf.write(f'{here}/motif.wav', mb.astype(np.float32), SR); print('music', round(len(mix) / SR, 1), 's + THE NULL BELL motif stem')
for t_, what in sorted(MOTIF): print(f'  {t_:7.2f}s  {what}')
