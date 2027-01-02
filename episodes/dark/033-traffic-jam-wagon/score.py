"""Original score for dark story 033 "traffic jam wagon" (early 2020, Berlin: an artist slowly pulls a little red wagon of
ninety-nine phones, every one running the same map app, down an empty street and up and down a bridge; on the map the road
turns from green to red; a grumpy driver is rerouted ("A traffic jam? Here? Forget it, I'm going round!"); he walks it right
past the map company's own glass office ("Wow, terrible traffic out here today!"); so how can one little wagon fool the
biggest map in the world?; you see, the map counts phones, not cars: lots of slow phones on a road = a jam, painted red;
the teacher counting school bags instead of children; the company wasn't even angry: it loved creative uses "whether by
car, cart, or camel"; "Genius art, or a dangerous prank?").
Music arm: sluth_existing (built from 032's score.py, itself from 031's, 030's, 029's and 027's: same contract, timing
helpers, guard, the GeneralUser GS orchestra). Here in D minor, the WALK: a pizzicato walking bass at the artist's slow
walking pace with a brushed hat and a sly bassoon/clarinet line on top (the wagon trundling), which stops dead for the
driver and struts past the office. Scenes: the STREET and BRIDGE (the walk), the CAR (a cold tremolo, a grumpy low brass),
the OFFICE (the walk, cheekier), the DIAGRAM (a patient pulse), the CLASSROOM (the sly figure), the payoff (warm).
Writes two stems:
  music.wav   the score (GeneralUser GS via pipeline/sf2.py)
  motif.wav   THE MAP (tone-built struck bells, every partial under 4 kHz): the road's colour on the map. GREEN is D major
              D'-F#'-A'; RED is the same notes gone sour (D'-F'-Ab', detuned). Escalating: hook green on "map", RED on
              "traffic jam"; trick green on "green", RED big on "red"; see RED on "paints the road red"; payoff GREEN
              resolved on "camel"; cta resolved after "comments".
NEAR-SILENCE about 1 s before the turn: under "map in the world?" up to "You see," (mixep gates the music to zero there),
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
rng = np.random.default_rng(33)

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

# ---------------- tone-built THE OPEN DOOR (motif.wav; the jingle machinery from 024) ----------------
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
def grump(t, g=1.0):    # the grumpy driver: a low tuba/trombone "hmph" falling a tone
    n(t, TUBA, 41, 100, 0.35, 0.22 * g); n(t + 0.3, TUBA, 39, 100, 0.5, 0.22 * g); n(t, TBN, 53, 90, 0.35, 0.1 * g); n(t + 0.3, TBN, 51, 90, 0.5, 0.1 * g)

GREEN = [(74, 1), (78, 1), (81, 2)]                         # D' F#' A': the road is green
RED = [(74, 1), (77, 1), (80, 2)]                           # D' F' Ab': gone red (played with broken > 0)
RED_BIG = [(74, 1), (77, 1), (80, 1), (86, 1), (80, 3)]
GREEN_RES = [(81, 1), (78, 1), (74, 1), (86, 3)]            # A F# D D': resolved

@guard
def c_hook():   # the WALK from the first frame (he is already pulling the wagon); THE MAP green on "map", RED on "traffic jam" with a dim stab
    a = 0.05; ma = WT('hook', 'map'); tr = WT('hook', 'traffic'); b = BS('stakes') - 0.04
    walk(a, tr - 0.1, 0.8); sparkle(WT('hook', 'wagon'), ma - 0.1, 0.5, 1.5, 3.0)
    jingle(ma + 0.05, tune=GREEN, step=0.11, g=0.45, what='hook: THE MAP green on "map"')
    stab(tr, DDIM, 0.4); jingle(WT('hook', 'jam') + 0.02, tune=RED, step=0.12, broken=0.35, g=0.5, what='hook: THE MAP turns RED on "traffic jam"')
    pad(WT('hook', 'jam'), b, [38, 45, 50], TREM, 0.3)
@guard
def c_stakes(): # the CAR: a cold tremolo and cello; vibes on "phones"; a falling figure on "sent the other way"; a wink on "wasn't there"
    a = BS('stakes') - 0.03; ph = WT('stakes', 'phones'); se = WT('stakes', 'sent'); wa = WT('stakes', 'wasnt'); b = BS('setting') - 0.05
    pad(a, se, [38, 45, 50], TREM, 0.35); n(a, CELLO, 38, 85, max(0.5, b - a), 0.18); vibes(ph, [74, 78, 81], 0.12, 0.7)
    for i, k in enumerate([69, 67, 65, 62]): n(se + i * 0.16, CLAR, k, 85, 0.3, 0.1)
    pulse(WT('stakes', 'other'), wa - 0.1, 90, [38, 38, 43, 45], 0.35, STR); wink(WE('stakes', 'there') + 0.02, 0.7)
@guard
def c_setting():  # the WALK (the artist); vibes on "artist"; the PHONES sparkle growing from "ninety-nine"; a climb under "every one was running the same map app"
    a = BS('setting') - 0.04; ar = WT('setting', 'artist'); nn = WT('setting', 'ninetynine'); ev = WT('setting', 'every', 2); b = BS('trick') - 0.05
    walk(a, ev - 0.05, 0.75); vibes(ar + 0.05, [74, 77, 81, 79], 0.15, 0.8)
    sparkle(nn, ev, 0.8, 3.0, 9.0); stab(WE('setting', 'phones'), DMAJ, 0.3)
    climb(ev, WT('setting', 'app'), 0.6, rise=7); jingle(WT('setting', 'map') + 0.05, tune=GREEN, step=0.1, g=0.4, what='setting: THE MAP green on "same map app"')
@guard
def c_trick():  # the WALK, slower, on the bridge; THE MAP green on "green", RED (big) on "red"; the score STOPS for the driver: grump + stabs;
                # the WALK struts from "So he took" past the office; a wink after "today!"
    a = BS('trick') - 0.04; gr = WT('trick', 'green'); re_ = WT('trick', 'red'); aa = WT('trick', 'A', 2); fo = WT('trick', 'Forget')
    so = WT('trick', 'So'); wo = WT('trick', 'Wow'); b = BS('mystery') - 0.05
    walk(a, gr - 0.05, 0.75, bpm=78); climb(WT('trick', 'turned'), re_ - 0.05, 0.5, rise=4)
    jingle(gr + 0.02, tune=GREEN, step=0.09, g=0.45, what='trick: THE MAP green on "green"')
    stab(re_, DDIM, 0.45); jingle(re_ + 0.05, tune=RED_BIG, step=0.11, broken=0.5, g=0.6, what='trick: THE MAP RED, big, on "red"')
    CUTS.append((aa - 0.09, aa - 0.01)); grump(aa, 0.8); pad(aa, so - 0.05, [38, 44, 50], TREM, 0.35); stab(WT('trick', 'Here'), DDIM, 0.35)
    stab(fo, BB, 0.35); n(WT('trick', 'round'), TBN, 45, 100, 0.5, 0.18)
    walk(so, wo - 0.05, 0.75, bpm=88, strut=1.0); n(WT('trick', 'office'), VIB, 86, 85, 0.6, 0.12)
    sly(wo, b, step=0.2, g=0.5); wink(WE('trick', 'today') + 0.02, 0.8)
@guard
def c_mystery():   # the question: a held tremolo, a low cello, soft vibes; a dim stab on "fool" (then the near-silence)
    a = BS('mystery') - 0.03; fo = WT('mystery', 'fool'); b = WT('mystery', 'map')
    pad(a, b, [38, 44, 50], TREM, 0.5); n(a, CELLO, 38, 85, max(0.5, b - a), 0.22); n(WT('mystery', 'little'), VIB, 81, 75, 0.5, 0.1)
    stab(fo, DDIM, 0.35); n(WT('mystery', 'biggest'), TBN, 38, 95, 0.6, 0.16)
@guard
def c_see():    # "You see": a low hit (the turn); a patient pulse; vibes on "phones"; a dim stab on "stuck"; THE MAP RED on "paints the road red"
    yo = WT('see', 'You'); ca = WT('see', 'cars'); co = WT('see', 'counts'); wh = WT('see', 'When'); st = WT('see', 'stuck'); pa = WT('see', 'paints')
    b = BS('analogy') - 0.05
    lowhit(yo, 0.7); n(yo, VIB, 74, 85, 0.6, 0.12); pad(yo, wh, [50, 53, 57], STR, 0.3); stab(ca, DM, 0.3)
    vibes(co + 0.1, [74, 78, 81], 0.13, 0.8); pulse(wh - 0.05, st - 0.08, 80, [38, 38, 43, 45], 0.4, STR)
    sparkle(WT('see', 'phones', 2), st, 0.5, 2.0, 3.0); stab(st, DDIM, 0.35)
    pad(pa, b, [50, 53, 56], TREM, 0.3); jingle(pa + 0.1, tune=RED_BIG, step=0.12, broken=0.4, g=0.5, what='see: THE MAP RED on "paints the road red"')
@guard
def c_analogy():   # the sly figure (the classroom); vibes on "teacher"; a stab on "children"; the sparkle on "ninety-nine bags"; a wink on "full class"
    a = BS('analogy') - 0.03; te = WT('analogy', 'teacher'); ch = WT('analogy', 'children'); nn = WT('analogy', 'ninetynine'); fu = WT('analogy', 'full')
    b = BS('payoff') - 0.05
    sly(a, nn - 0.05, step=0.22, g=0.65, up=3); n(te, VIB, 86, 85, 0.6, 0.12); stab(ch, GM, 0.3)
    sparkle(nn, fu, 0.7, 4.0, 10.0); stab(fu, DMAJ, 0.35); wink(WE('analogy', 'class') + 0.02, 0.8)
    pad(WE('analogy', 'class') + 0.2, b, [50, 54, 57], STR, 0.25)
@guard
def c_payoff(): # warm strings (the company not angry); a horn on "loved"; three bright notes on "car, cart, or camel"; THE MAP GREEN resolved on "camel"
    a = BS('payoff') - 0.04; an = WT('payoff', 'angry'); lo = WT('payoff', 'loved'); ca = WT('payoff', 'car'); ct = WT('payoff', 'cart'); cm = WT('payoff', 'camel')
    b = BS('cta') - 0.05
    pad(a, lo, [50, 54, 57], STR, 0.3); n(an, BSN, 50, 85, 0.5, 0.1); n(an + 0.25, BSN, 45, 85, 0.6, 0.1)
    n(lo, HORN, 62, 90, 0.8, 0.13); walk(lo, cm - 0.08, 0.5, bpm=92, tune=False, strut=1.0)
    for t_, k in [(ca, 74), (ct, 78), (cm, 81)]: n(t_, BRASS, k, 100, 0.25, 0.1); n(t_, GLOCK, k + 12, 80, 0.3, 0.05)
    stab(cm, DMAJ, 0.4); pad(cm, b, [50, 54, 57], STR, 0.3)
    jingle(cm + 0.25, tune=GREEN_RES, step=0.12, g=0.45, what='payoff: THE MAP GREEN resolved on "camel"')
@guard
def c_cta():    # the question under a tremolo; the walk, far, rolling away; a soft resolving D-major chord after "comments" with THE MAP resolved
    ge = WT('cta', 'Genius'); lw = LASTW('cta'); cd = max(lw['s'] + 0.1, lw['e'] - 0.03)
    pad(ge - 0.05, cd, [50, 53, 57], TREM, 0.4); n(ge, CBASS, 38, 85, max(0.5, cd - ge), 0.2); n(WT('cta', 'dangerous'), CELESTA, 86, 75, 0.5, 0.09)
    walk(WT('cta', 'Tell') - 0.1, cd, 0.4, bpm=84, tune=False)
    for p, k, gg in [(STR, 50, 0.22), (STR, 54, 0.2), (STR, 57, 0.2), (STR, 62, 0.18), (CBASS, 38, 0.24), (EPIANO, 66, 0.1), (EPIANO, 69, 0.1)]:
        n(cd, p, k, 95, 1.6, gg)
    n(cd, VIB, 86, 90, 1.2, 0.13); drum(cd, RIDE, 90, 0.08)
    jingle(cd + 0.2, tune=GREEN_RES, step=0.14, slow=0.5, g=0.7, what='cta: THE MAP resolved to D major after "comments"')

def silence(x):
    for a_, b_ in CUTS:
        s, e = int(a_ * SR), int(b_ * SR); k = int(0.012 * SR)
        if 0 < s < e < len(x): x[s:s + k] *= np.linspace(1, 0, k); x[s + k:e] = 0; x[e:e + k] *= np.linspace(0, 1, k)
    return x
mix = silence(reverb(out, SR, 1.6, 0.22)[: int(T_END * SR)]); mix /= np.abs(mix).max() + 1e-9
sf.write(f'{here}/music.wav', mix.astype(np.float32), SR)
mb = silence(reverb(mot, SR, 1.2, 0.18)[: int(T_END * SR)]); mb /= np.abs(mb).max() + 1e-9
sf.write(f'{here}/motif.wav', mb.astype(np.float32), SR); print('music', round(len(mix) / SR, 1), 's + THE MAP motif stem')
for t_, what in sorted(MOTIF): print(f'  {t_:7.2f}s  {what}')
