"""Original score for dark story 027 "He Hacked A Jail To Free His Friend" (Konrads Voits, Michigan 2017: a fake copy of
the county's website with two v's for the w, a phone call to jail staff posing as the county's computer support, one
click installed his program, he changed his friend's release date to early; the staff checked the date against their
own hand-written records, the FBI was called, nobody got out early; seven years in federal prison).
Music arm: sluth_existing (built from 028's score.py: same contract, timing helpers, guard, the GeneralUser GS
orchestra and the late-night jazz-noir GROOVE in D minor: walking upright bass, brushed ride, Rhodes, vibes, a
muted-trumpet wink). One cue per beat. Scenes: the JAIL records office (a held tremolo, patient ticks), the hacker's DEN
(the cocky groove, sly pizzicato and celesta), the FBI office (an investigative string pulse), the federal COURT (a
heavy legal pulse, choir).
Writes two stems:
  music.wav   the score (GeneralUser GS via pipeline/sf2.py)
  motif.wav   THE RELEASE (tone-built struck bells, every partial under 4 kHz): the friend's way out, D minor A-D'-F',
              escalating: hook a first hint on "call"; stakes a half figure on "up"; change the figure bright and major
              on "early" (the date changed); see the figure gone SOUR on "Wait." (the paper says no); payoff the figure
              falling on "cell"; cta resolved.
NEAR-SILENCE about 1 s before the turn: under "everything is fine?" up to "You see," (mixep gates the music to zero
there), then a soft low hit on "You". Everything is keyed to beat ids and words (WT) with fallbacks.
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
rng = np.random.default_rng(27)

# ---------------- orchestra helpers (013-024, here in D minor) ----------------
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

# ---------------- the late-night JAZZ GROOVE ----------------
# bars of four beats: Dm9 Dm9 Gm9 A7b9; walking bass lines per bar; Rhodes voicings
WALK = [[38, 41, 45, 48], [50, 48, 45, 44], [43, 46, 50, 49], [45, 49, 52, 37]]
RH = [[53, 57, 60, 64], [53, 57, 60, 64], [53, 57, 58, 62], [55, 58, 61, 64]]
WALK_LOW = [[38, 38, 45, 38], [38, 38, 45, 44], [43, 43, 50, 43], [45, 45, 52, 37]]
def groove(a, b, g=1.0, bpm=104, sparse=False, ride=True, rhodes=True, bass=True, swing=0.64):
    """the GROOVE: a walking upright bass on every beat, a ride (ding, ding-a ding) and the pedal hat on 2 and 4, Rhodes
    comps on the and-of-2 and 4, a soft kick on 1; sparse = a two-feel bass, no comp on odd bars (the quiet caper)"""
    q = 60 / bpm; t0 = a; i = 0
    while t0 < b - 0.05:
        bar = (i // 4) % 4; bt = i % 4; e = env(t0, a, b, 0.2) * g
        if bass:
            if not sparse or bt in (0, 2): n(t0, ABASS, (WALK_LOW if sparse else WALK)[bar][bt], 100 if bt == 0 else 85, q * (1.8 if sparse else 0.9), 0.34 * e)
        if ride:
            drum(t0, RIDE, 70 if bt % 2 == 0 else 80, 0.05 * e)
            if bt in (1, 3): drum(t0 + q * swing, RIDE, 62, 0.035 * e); drum(t0, 44, 70, 0.05 * e)   # skip note + pedal hat
        if bt == 0 and not sparse: drum(t0, KICK, 70, 0.12 * e)
        if bt == 3 and i % 8 == 7: drum(t0, RIM, 70, 0.04 * e)
        if rhodes and not (sparse and (i // 4) % 2):
            if bt in (1, 3): [n(t0 + q * swing, EPIANO, k, 70, q * 0.5, 0.05 * e) for k in RH[bar]]
        t0 += q; i += 1
def vibes(t, keys, step=0.18, g=1.0):   # a vibraphone lick
    for i, k in enumerate(keys): n(t + i * step, VIB, k, 85, 0.6, 0.13 * g)
# ---------------- tone-built THE RELEASE (motif.wav; the jingle machinery from 024) ----------------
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


# ---------------- cues ----------------
REL = [(81, 1), (86, 1), (89, 2)]                           # A D' F': THE RELEASE (the friend's way out), D minor
REL_HALF = [(81, 1), (86, 2)]                               # A D': half the figure (his time "up")
REL_EARLY = [(81, 1), (86, 1), (90, 1), (93, 2)]            # A D' F#' A': bright and major ("early")
REL_SOUR = [(81, 1), (86, 1), (85, 2)]                      # A D' C#': gone sour ("Wait.")
REL_FALL = [(89, 1), (86, 1), (81, 1), (77, 1), (74, 3)]    # F' D' A F D: falling (into a cell himself)
REL_RES = [(81, 1), (78, 1), (74, 1), (86, 3)]              # A F# D D': resolved (the CTA)
def sly(a, b, keys=(62, 65, 69, 65, 74, 72, 69, 65), step=0.24, g=1.0, up=0):
    """the SLY figure: staccato pizzicato with a celesta doubling every other note; up = semitones climbed by the end"""
    t = a; k = 0
    while t < b - 0.05:
        e = env(t, a, b, 0.2) * g; kk = keys[k % len(keys)] + int(up * (t - a) / max(0.1, b - a))
        n(t, PIZZ, kk, 85 if k % 2 == 0 else 70, 0.2, 0.26 * e)
        if k % 2 == 0: n(t, CELESTA, kk + 12, 70, 0.3, 0.06 * e)
        if k % 4 == 0: n(t, PIZZ, 38, 90, 0.4, 0.22 * e)
        t += step; k += 1
def climb(a, b, g=1.0, rise=12, step0=0.2, step1=0.07):
    """a celesta/vibes arpeggio that speeds up and climbs (the program spreading through the network)"""
    t = a; k = 0; KS = [62, 65, 69, 74]
    while t < b - 0.05:
        x = (t - a) / max(0.1, b - a); kk = KS[k % 4] + int(rise * x)
        n(t, CELESTA, kk + 12, 75, 0.25, 0.1 * g * env(t, a, b, 0.2)); n(t, VIB, kk, 70, 0.3, 0.05 * g * env(t, a, b, 0.2))
        t += step0 + (step1 - step0) * x; k += 1

@guard
def c_hook():   # a low vamp; a stab + timpani on "jail"; the groove sparse; THE RELEASE first hint on "call"
    a = 0.05; ja = WT('hook', 'jail'); ph = WT('hook', 'phone'); ca = WT('hook', 'call'); b = BS('stakes') - 0.04
    n(a, CBASS, 26, 90, max(0.5, ja - a), 0.2); pad(a, ja, [38, 45, 50], WPAD, 0.5); n(WT('hook', 'friend'), VIB, 74, 75, 0.5, 0.1)
    stab(ja, DM, 0.5); n(ja, TIMP, 38, 105, 0.4, 0.2); groove(ja + 0.1, b, 0.65, sparse=True, bpm=100)
    n(ph, VIB, 81, 80, 0.4, 0.1)
    jingle(ca + 0.05, tune=REL, step=0.12, g=0.55, what='hook: THE RELEASE first hint on "call"')
@guard
def c_stakes(): # a cold tremolo; ticks counting down his time from "computers" to "up"; a horn on "friend's"; THE RELEASE half on "up"
    a = BS('stakes') - 0.03; co = WT('stakes', 'computers'); up = WT('stakes', 'up'); b = BS('setup') - 0.05
    pad(a, up, [38, 45, 50], TREM, 0.4); n(a, CELLO, 38, 85, max(0.5, up - a), 0.2); stab(WT('stakes', 'never'), DIM, 0.3)
    ticks(co, up - 0.05, 0.3, [62, 65, 69, 65], 0.55, accel=0.5); n(WT('stakes', "friend's"), HORN, 57, 88, 0.6, 0.12)
    stab(up, GM, 0.4); jingle(up + 0.05, tune=REL_HALF, step=0.14, g=0.45, what='stakes: THE RELEASE half figure on "time was up"')
    pad(up + 0.3, b, [38, 45, 50], WPAD, 0.3)
@guard
def c_setup():  # THE GROOVE (the story starts); vibes on "Michigan"; a dim stab + timpani on "locked up"
    a = BS('setup') - 0.04; mi = WT('setup', 'Michigan'); lo = WT('setup', 'locked'); b = BS('site') - 0.05
    groove(a, b, 0.85, bpm=100); vibes(mi + 0.1, [74, 77, 81, 79], 0.15, 0.8)
    stab(lo, DIM, 0.45); n(lo, TIMP, 38, 100, 0.4, 0.2); n(WT('setup', 'county'), HORN, 62, 90, 0.5, 0.1)
@guard
def c_site():   # the SLY figure as he builds the fake site; a wink on "w"; a brighter wink on "two v's"; a stab on "instead"
    a = BS('site') - 0.04; fk = WT('site', 'fake'); w_ = WT('site', 'w'); tv = WT('site', 'two'); ins = WT('site', 'instead'); b = BS('call') - 0.05
    sly(a, ins - 0.05, step=0.24, g=0.7); groove(a, b, 0.45, sparse=True, bpm=100, rhodes=False)
    stab(fk, GM, 0.35); n(WT('site', 'website'), VIB, 86, 80, 0.5, 0.1)
    wink(w_, 0.8); n(tv, VIB, 81, 85, 0.3, 0.12); n(tv + 0.2, VIB, 81, 85, 0.3, 0.12)
    stab(ins, A7, 0.45); wink(ins + 0.3, 0.7)
@guard
def c_call():   # the groove under the narration; a horn on "pretending"; a CUT and a sly hush under his line; a muted wink after "problem!"
    a = BS('call') - 0.04; pt = WT('call', 'pretending'); hi = WT('call', 'Hi'); su = WT('call', 'Sure'); pr = WT('call', 'problem')
    b = BS('inside') - 0.05
    groove(a, hi - 0.1, 0.8, bpm=104); n(pt, HORN, 62, 92, 0.6, 0.12); n(WT('call', 'support'), VIB, 74, 80, 0.5, 0.1)
    CUTS.append((hi - 0.12, hi - 0.02)); sly(hi, su - 0.05, step=0.3, g=0.45); n(hi, CELLO, 38, 80, max(0.5, su - hi), 0.15)
    stab(su, DMAJ, 0.35); wink(WE('call', 'problem') + 0.05, 0.9); groove(WE('call', 'problem') + 0.4, b, 0.5, sparse=True, bpm=104)
@guard
def c_inside(): # a CUT + low hit on "click"; the investigative pulse and a climbing arp as he reads; stabs on "warrants", "record"
    cl = WT('inside', 'click'); co = WT('inside', 'computer'); no = WT('inside', 'Now'); rd = WT('inside', 'read'); rc = WT('inside', 'record')
    b = BS('change') - 0.05
    CUTS.append((cl - 0.08, cl - 0.01)); hit(cl, 0.6); n(cl, VIB, 86, 90, 0.6, 0.12); pad(cl + 0.1, no, [50, 53, 57], TREM, 0.35)
    n(co, HORN, 62, 90, 0.5, 0.12)
    pulse(no - 0.05, rc - 0.05, 100, [38, 38, 41, 43], 0.45, STR, accel=0.3, drums=True); climb(rd, rc - 0.08, 0.8, rise=10)
    stab(WT('inside', 'warrants'), GM, 0.35); stab(WT('inside', 'files'), A7, 0.3)
    stab(rc, DIM, 0.5); n(rc, TIMP, 38, 105, 0.4, 0.2); pad(rc + 0.3, b, [50, 53, 56], TREM, 0.35)
@guard
def c_change(): # the sly groove; a stab on "file"; a CUT then a bright brassy stab + THE RELEASE major on "early"
    a = BS('change') - 0.04; fi = WT('change', 'file'); ch = WT('change', 'changed'); ea = WT('change', 'early'); b = BS('mystery') - 0.05
    groove(a, ea - 0.1, 0.75, sparse=True, bpm=104); stab(fi, GM, 0.35); n(ch, HORN, 62, 92, 0.5, 0.12)
    CUTS.append((ea - 0.1, ea - 0.01)); stab(ea, DMAJ, 0.6); drum(ea, CRASH, 95, 0.06); n(ea, TIMP, 38, 105, 0.4, 0.2)
    for i, k in enumerate([62, 66, 69, 74]): n(ea + 0.05 + i * 0.1, BRASS, k, 105, 0.16 if i < 3 else 0.5, 0.13)
    jingle(ea + 0.08, tune=REL_EARLY, step=0.1, g=0.65, what='change: THE RELEASE bright and major on "early"')
@guard
def c_mystery():   # the question: a held tremolo, a low cello, ticks; a dim stab on "computer" (then the near-silence)
    a = BS('mystery') - 0.03; ca = WT('mystery', 'catch'); cm = WT('mystery', 'computer')
    pad(a, cm + 0.4, [38, 44, 50], TREM, 0.5); n(a, CELLO, 38, 85, max(0.5, cm - a), 0.22); ticks(ca, cm - 0.05, 0.3, [62, 63, 62, 63], 0.55)
    stab(WT('mystery', 'hacker'), DIM, 0.4)
@guard
def c_see():    # "You see": a low hit (the turn); a patient pulse; a stab on "hand"; a CUT and THE RELEASE gone sour on "Wait."
    yo = WT('see', 'You'); ch = WT('see', 'checked'); ha = WT('see', 'hand'); wa = WT('see', 'Wait'); b = BS('analogy') - 0.05
    hit(yo, 0.7); n(yo, VIB, 74, 85, 0.6, 0.12); pad(yo, ch, [50, 53, 57], STR, 0.35)
    pulse(ch - 0.1, ha - 0.08, 92, [38, 38, 41, 43], 0.4, STR, drums=False); n(WT('see', 'records'), CELESTA, 86, 78, 0.5, 0.1)
    stab(ha, GM, 0.4)
    CUTS.append((wa - 0.08, wa - 0.01)); stab(wa, DIM, 0.55); n(wa, TIMP, 38, 105, 0.4, 0.22)
    jingle(wa + 0.05, tune=REL_SOUR, step=0.15, broken=0.35, g=0.5, what='see: THE RELEASE gone sour on "Wait. That\'s not right."')
    pad(wa + 0.3, b, [50, 53, 56], TREM, 0.4); n(wa, CELLO, 38, 85, max(0.5, b - wa), 0.2)
@guard
def c_analogy():   # the sly figure for the school; a vibes "grade"; a wink "computer"; a dim stab on "pen"
    a = BS('analogy') - 0.03; gr = WT('analogy', 'grade'); te = WT('analogy', 'teacher'); pe = WT('analogy', 'pen'); b = BS('caught') - 0.05
    sly(a, pe - 0.05, step=0.24, g=0.7); n(gr, VIB, 86, 85, 0.6, 0.12); wink(WT('analogy', 'computer'), 0.7); n(te, HORN, 62, 88, 0.5, 0.1)
    stab(pe, DIM, 0.5); n(pe, TIMP, 38, 100, 0.4, 0.2); pad(pe + 0.2, b, [50, 53, 56], TREM, 0.4)
@guard
def c_caught(): # a hit on "called"; the legal pulse; a stab on "Nobody"; a horn on "Konrads", a heavy stab on "Voits"
    ca = WT('caught', 'called'); no = WT('caught', 'Nobody'); ko = WT('caught', 'Konrads'); vo = WT('caught', 'Voits'); b = BS('payoff') - 0.05
    hit(ca, 0.8); pulse(ca + 0.1, ko - 0.05, 96, [38, 38, 36, 33], 0.55, STR, drums=True)
    stab(no, DM, 0.45); n(WT('caught', 'early'), HORN, 57, 90, 0.5, 0.12)
    n(ko, HORN, 62, 95, 0.6, 0.14); CUTS.append((vo - 0.07, vo - 0.01)); hit(vo, 0.8); stab(vo, DM, 0.6)
    pad(vo + 0.4, b, [38, 45, 50], STR, 0.35)
@guard
def c_payoff(): # a CUT + hit + choir on "years"; a sparse groove for the irony; THE RELEASE falling on "cell"; a CUT + heavy hit on "himself"
    a = BS('payoff') - 0.04; yr = WT('payoff', 'years'); tr = WT('payoff', 'tried'); ce = WT('payoff', 'cell'); hm = WT('payoff', 'himself')
    b = BS('cta') - 0.05
    n(a, CBASS, 38, 90, max(0.5, yr - a), 0.2); n(WT('payoff', 'seven'), HORN, 62, 95, 0.5, 0.13)
    CUTS.append((yr - 0.07, yr - 0.01)); hit(yr, 1.0); stab(yr, DM, 0.7); n(yr, CHOIR, 50, 105, 1.5, 0.15); n(yr, TBN, 26, 112, 1.2, 0.26)
    stab(WT('payoff', 'prison'), GM, 0.4)
    groove(tr - 0.05, hm - 0.1, 0.65, sparse=True, bpm=100); n(WT('payoff', 'friend'), VIB, 86, 85, 0.6, 0.12)
    jingle(ce, tune=REL_FALL, step=0.12, g=0.5, what='payoff: THE RELEASE falling on "cell"')
    CUTS.append((hm - 0.08, hm - 0.01)); hit(hm, 1.0); stab(hm, DM, 0.65); n(hm, TBN, 26, 112, 1.0, 0.24); wink(WE('payoff', 'himself') + 0.15, 0.9)
@guard
def c_cta():    # the question under a tremolo; a soft resolving D-major chord after "T?" with THE RELEASE resolved
    wo = WT('cta', 'Would'); lw = LASTW('cta'); cd = max(lw['s'] + 0.1, lw['e'] - 0.03)
    pad(wo - 0.05, cd, [50, 53, 57], TREM, 0.45); n(wo, CBASS, 38, 85, max(0.5, cd - wo), 0.2); n(WT('cta', 'website'), CELESTA, 86, 75, 0.5, 0.09)
    for p, k, gg in [(STR, 50, 0.22), (STR, 54, 0.2), (STR, 57, 0.2), (STR, 62, 0.18), (CBASS, 38, 0.24), (EPIANO, 66, 0.1), (EPIANO, 69, 0.1)]:
        n(cd, p, k, 95, 1.6, gg)
    n(cd, VIB, 86, 90, 1.2, 0.13); drum(cd, RIDE, 90, 0.08)
    jingle(cd + 0.2, tune=REL_RES, step=0.14, slow=0.5, g=0.7, what='cta: THE RELEASE resolved to D major after "I T?"')

def silence(x):
    for a_, b_ in CUTS:
        s, e = int(a_ * SR), int(b_ * SR); k = int(0.012 * SR)
        if 0 < s < e < len(x): x[s:s + k] *= np.linspace(1, 0, k); x[s + k:e] = 0; x[e:e + k] *= np.linspace(0, 1, k)
    return x
mix = silence(reverb(out, SR, 1.6, 0.22)[: int(T_END * SR)]); mix /= np.abs(mix).max() + 1e-9
sf.write(f'{here}/music.wav', mix.astype(np.float32), SR)
mb = silence(reverb(mot, SR, 1.2, 0.18)[: int(T_END * SR)]); mb /= np.abs(mb).max() + 1e-9
sf.write(f'{here}/motif.wav', mb.astype(np.float32), SR); print('music', round(len(mix) / SR, 1), 's + THE RELEASE motif stem')
for t_, what in sorted(MOTIF): print(f'  {t_:7.2f}s  {what}')
