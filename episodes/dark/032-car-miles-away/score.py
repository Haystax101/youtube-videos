"""Original score for dark story 032 "car miles away" (2015: two hackers in a house basement take over a reporter's SUV on
a busy highway from miles away: freezing air from the vents, the radio at full volume ("Hey! I can't turn it down!"), the
wipers squirting fluid, their grinning faces on the dashboard screen; then they cut the power to the wheels and the car
crawls with trucks roaring past ("Guys, it's not funny! Make it go!"); so how do you break into a car while it's racing down
the road?; you see, the radio was always on the mobile network and wired to the engine and brakes; the letterbox-into-the-
safe analogy; they told the car maker first, and it called back one point four million cars; "Heroes, or way too reckless?").
Music arm: sluth_existing (built from 031's score.py, itself from 030's, 029's and 027's: same contract, timing helpers,
guard, the GeneralUser GS orchestra). Here in E minor, the HIGHWAY DRIVE: a synth-bass eighth ostinato with a tight hat and
pizzicato on top (the car moving), which slows to a crawl when the power is cut. Scenes: the CABIN and the HIGHWAY (the
drive), the BASEMENT (the sly pizzicato caper and a cold tremolo), the DIAGRAM (a patient pulse), the recall BOARD (warm).
Writes three stems:
  music.wav   the score (GeneralUser GS via pipeline/sf2.py)
  motif.wav   THE REMOTE (tone-built struck bells, every partial under 4 kHz): the hackers' reach, E minor B-E'-G',
              escalating: hook a first hint on "miles away"; trick bright on "grinning faces"; cut gone SOUR on "wheels";
              see warm on "everything else"; payoff resolved major on "fix them"; cta resolved.
  radio.wav   THE RADIO at full volume: an ORIGINAL upbeat jingle (invented here, no real song: square lead, brass stabs,
              slap bass, a four-on-the-floor kit in A major), which mixep.py squashes through the car's small speakers.
NEAR-SILENCE about 1 s before the turn: under "down the road?" up to "You see," (mixep gates the music to zero there),
then a low hit on "You". Everything is keyed to beat ids and words (WT) with fallbacks.
Usage: python3 score.py EP_DIR -> EP_DIR/music.wav, EP_DIR/motif.wav, EP_DIR/radio.wav"""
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
rng = np.random.default_rng(32)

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


# ---------------- E minor and the HIGHWAY DRIVE ----------------
EM, CM, DMJ, B7, AM, EDIM, EMAJ, GM_ = [52, 55, 59], [48, 52, 55], [50, 54, 57], [47, 51, 54], [45, 48, 52], [52, 55, 58], [52, 56, 59], [43, 47, 50]
DRV = [40, 40, 52, 40, 40, 50, 40, 47]           # synth-bass eighths, bar 1 (E), then C, D, B
DRV_ROOT = [40, 36, 38, 35]
def drive(a, b, g=1.0, bpm=116, decel=0.0, hat=True, pizz=True, kick=True, top=True):
    """the HIGHWAY DRIVE: synth-bass eighths over a four-bar E C D B loop, a tight closed hat on the off-beats, a soft kick
    on 1 and 3, a pizzicato figure on top; decel = slows to (1 - decel) of the tempo by b and drops a fifth (the crawl)"""
    t = a; i = 0
    while t < b - 0.03:
        x = (t - a) / max(0.1, b - a); s = 60 / (bpm * (1 - decel * x)) / 2; e = env(t, a, b, 0.15) * g
        bar = (i // 8) % 4; st = i % 8; root = DRV_ROOT[bar]; k = root + (DRV[st] - 40)
        n(t, SYNBASS, k - int(round(5 * decel * x)) * (decel > 0), 100 if st % 4 == 0 else 80, s * 0.8, 0.22 * e)
        if kick and st % 4 == 0: drum(t, KICK, 85, 0.13 * e)
        if hat and st % 2 == 1: drum(t, HAT, 65, 0.03 * e)
        if hat and st == 4 and bar % 2: drum(t, RIM, 60, 0.04 * e)
        if pizz and st in (0, 3, 6): n(t, PIZZ, root + 24 + (0, 7, 12)[(st // 3) % 3], 80, 0.2, 0.15 * e)
        if top and st == 0 and bar == 0: n(t, STR, root + 36, 70, s * 7, 0.07 * e)
        t += s; i += 1
def vibes(t, keys, step=0.18, g=1.0):
    for i, k in enumerate(keys): n(t + i * step, VIB, k, 85, 0.6, 0.13 * g)
def wink(t, g=1.0):   # a muted-trumpet "doo-dah" wink
    n(t, MUTE, 71, 95, 0.2, 0.22 * g); n(t + 0.2, MUTE, 76, 100, 0.5, 0.22 * g)
def sly(a, b, keys=(64, 67, 71, 67, 76, 74, 71, 67), step=0.24, g=1.0, up=0):
    """the SLY figure (the basement caper): staccato pizzicato with a celesta doubling every other note"""
    t = a; k = 0
    while t < b - 0.05:
        e = env(t, a, b, 0.2) * g; kk = keys[k % len(keys)] + int(up * (t - a) / max(0.1, b - a))
        n(t, PIZZ, kk, 85 if k % 2 == 0 else 70, 0.2, 0.26 * e)
        if k % 2 == 0: n(t, CELESTA, kk + 12, 70, 0.3, 0.06 * e)
        if k % 4 == 0: n(t, PIZZ, 40, 90, 0.4, 0.22 * e)
        t += step; k += 1
def climb(a, b, g=1.0, rise=12, step0=0.2, step1=0.07):
    t = a; k = 0; KS = [64, 67, 71, 76]
    while t < b - 0.05:
        x = (t - a) / max(0.1, b - a); kk = KS[k % 4] + int(rise * x)
        n(t, CELESTA, kk + 12, 75, 0.25, 0.1 * g * env(t, a, b, 0.2)); n(t, VIB, kk, 70, 0.3, 0.05 * g * env(t, a, b, 0.2))
        t += step0 + (step1 - step0) * x; k += 1
def lowhit(t, g=1.0):   # hit() a tone lower, in E
    n(t, TIMP, 40, 125, 0.9, 0.9 * g); drum(t, KICK, 120, 0.5 * g)
    for k in [28, 40, 47]: n(t, TBN, k, 112, 0.8, 0.3 * g)

REM = [(83, 1), (88, 1), (91, 2)]                           # B E' G': THE REMOTE, E minor
REM_BRIGHT = [(83, 1), (88, 1), (92, 1), (95, 2)]           # B E' G#' B': bright and major ("grinning faces")
REM_SOUR = [(83, 1), (88, 1), (87, 2)]                      # B E' D#': gone sour ("wheels")
REM_RES = [(83, 1), (80, 1), (76, 1), (88, 3)]              # B G# E E': resolved

@guard
def c_hook():   # the DRIVE from the first word (the car on the highway); quiet sly pizz under "laptops" (the basement); a stab + CUT on "off"; THE REMOTE first hint on "miles away"
    a = 0.05; la = WT('hook', 'laptops'); of = WT('hook', 'off'); mi = WT('hook', 'miles'); b = BS('stakes') - 0.04
    drive(a, la - 0.05, 0.7, top=False); sly(la, of - 0.05, step=0.16, g=0.5)
    CUTS.append((of - 0.07, of - 0.01)); stab(of, EM, 0.45); n(of, TIMP, 40, 105, 0.4, 0.18)
    drive(of + 0.35, mi - 0.05, 0.55, pizz=False)
    jingle(mi + 0.05, tune=REM, step=0.12, g=0.5, what='hook: THE REMOTE first hint on "miles away"'); pad(mi, b, [40, 47, 52], TREM, 0.35)
@guard
def c_stakes(): # a cold tremolo and cello (he's still inside); brass swell + low hit on "huge trucks"; ticks quickening to the setting
    a = BS('stakes') - 0.03; dr = WT('stakes', 'driver'); hu = WT('stakes', 'huge'); b = BS('setting') - 0.05
    pad(a, hu - 0.05, [40, 47, 52], TREM, 0.4); n(a, CELLO, 40, 85, max(0.5, b - a), 0.2); n(dr, HORN, 59, 85, 0.6, 0.1)
    lowhit(hu, 0.6); stab(hu, CM, 0.4); ticks(WT('stakes', 'flying'), b, 0.2, [64, 67, 71, 67], 0.5, accel=0.6)
@guard
def c_setting():  # the DRIVE (the reporter driving); vibes on "reporter"; the sly caper from "But" (the secret); quiet under "Remember..."; a wink on "panic!"
    a = BS('setting') - 0.04; rp = WT('setting', 'reporter'); at = WT('setting', 'attacked'); bu = WT('setting', 'But'); re_ = WT('setting', 'Remember')
    pa = WT('setting', 'panic'); b = BS('trick') - 0.05
    drive(a, bu - 0.05, 0.8); vibes(rp + 0.05, [76, 79, 83, 81], 0.15, 0.8); stab(at, EDIM, 0.35)
    sly(bu, re_ - 0.1, step=0.24, g=0.6); pad(re_, pa, [52, 55, 59], TREM, 0.25); wink(WE('setting', 'panic') + 0.02, 0.8)
@guard
def c_trick():  # the DRIVE, driving harder; a stab on "freezing" (vents); a CUT on "radio" (the radio owns the car now); a stab on "Hey!";
                # the DRIVE back from "Then the wipers"; a climb to "grinning faces" and THE REMOTE bright on "faces"
    a = BS('trick') - 0.04; fr = WT('trick', 'freezing'); ra = WT('trick', 'radio'); he = WT('trick', 'Hey'); th = WT('trick', 'Then')
    gr = WT('trick', 'grinning'); fa = WT('trick', 'faces'); b = BS('cut') - 0.05
    drive(a, ra - 0.1, 0.75, bpm=118); stab(fr, EM, 0.4)
    CUTS.append((ra - 0.1, ra - 0.01)); pad(WT('trick', 'volume'), th - 0.05, [40, 47], CBASS, 0.2)   # the score gives way to the radio
    stab(he, EDIM, 0.35)
    drive(th, gr - 0.05, 0.6, bpm=118, hat=True); climb(WT('trick', 'fluid'), gr - 0.05, 0.6, rise=5)
    stab(fa, EMAJ, 0.45); jingle(fa + 0.05, tune=REM_BRIGHT, step=0.1, g=0.6, what='trick: THE REMOTE bright on "grinning faces"')
    pad(WT('trick', 'screen'), b, [52, 56, 59], STR, 0.25)
@guard
def c_cut():    # the DRIVE up to "cut"; a CUT + heavy hit on "power"; THE REMOTE gone SOUR on "wheels"; the DRIVE decelerating to the crawl;
                # a low drone under "nowhere to pull over"; hits on "Make it go!"
    a = BS('cut') - 0.04; cu = WT('cut', 'cut'); po = WT('cut', 'power'); wh = WT('cut', 'wheels'); pr = WT('cut', 'pressed')
    cr = WT('cut', 'crawl'); gu = WT('cut', 'Guys'); mk = WT('cut', 'Make'); b = BS('mystery') - 0.05
    drive(a, cu - 0.05, 0.8, bpm=120)
    CUTS.append((cu - 0.08, po - 0.01)); lowhit(po, 0.8); stab(po, EDIM, 0.5)
    jingle(wh + 0.05, tune=REM_SOUR, step=0.15, broken=0.4, g=0.45, what='cut: THE REMOTE gone SOUR on "wheels"')
    drive(pr, cr + 0.3, 0.55, bpm=116, decel=0.55, hat=False, top=False); stab(WT('cut', 'nothing'), EDIM, 0.35)
    pad(cr, gu - 0.05, [40, 46, 52], TREM, 0.45); n(cr, CBASS, 28, 90, max(0.5, gu - cr), 0.25); n(cr, CELLO, 40, 85, max(0.5, gu - cr), 0.2)
    ticks(WT('cut', 'nowhere'), gu - 0.1, 0.22, [64, 65, 64, 65], 0.5, accel=0.5)
    stab(gu, EM, 0.35); CUTS.append((mk - 0.08, mk - 0.01)); lowhit(mk, 0.75); stab(mk, EDIM, 0.5); stab(WT('cut', 'go'), EDIM, 0.45)
    pad(WE('cut', 'go') + 0.1, b, [40, 47, 52], WPAD, 0.3)
@guard
def c_mystery():   # the question: a held tremolo, a low cello, ticks; a dim stab on "racing" (then the near-silence)
    a = BS('mystery') - 0.03; ra = WT('mystery', 'racing'); b = WT('mystery', 'down')
    pad(a, b, [40, 46, 52], TREM, 0.5); n(a, CELLO, 40, 85, max(0.5, b - a), 0.22); ticks(WT('mystery', 'how'), b - 0.1, 0.3, [64, 65, 64, 65], 0.55)
    n(WT('mystery', 'car'), VIB, 83, 80, 0.5, 0.1); stab(ra, EDIM, 0.35)
@guard
def c_see():    # "You see": a low hit (the turn); a patient pulse; vibes on "network"; stabs on "engine" and "brakes"; a CUT + hit on "everything", THE REMOTE warm on "else"
    yo = WT('see', 'You'); ne = WT('see', 'network'); bu = WT('see', 'But'); en = WT('see', 'engine'); br = WT('see', 'brakes')
    ev = WT('see', 'everything'); b = BS('analogy') - 0.05
    lowhit(yo, 0.7); n(yo, VIB, 76, 85, 0.6, 0.12); pad(yo, WT('see', 'radio'), [52, 55, 59], STR, 0.35)
    pulse(WT('see', 'radio') - 0.05, ev - 0.08, 96, [40, 40, 43, 45], 0.4, STR); vibes(ne, [76, 79, 83], 0.15, 0.7); n(WT('see', 'music'), CELESTA, 88, 70, 0.4, 0.08)
    stab(bu, CM, 0.3); stab(en, EDIM, 0.4); stab(br, EDIM, 0.45)
    CUTS.append((ev - 0.08, ev - 0.01)); lowhit(ev, 0.6); stab(ev, EM, 0.45)
    jingle(WT('see', 'else') + 0.05, tune=REM, step=0.13, g=0.4, what='see: THE REMOTE warm on "everything else"')
@guard
def c_analogy():   # the sly figure (the house); vibes on "letterbox"; a dim stab + wink on "safe"
    a = BS('analogy') - 0.03; le = WT('analogy', 'letterbox'); sa = WT('analogy', 'safe'); b = BS('payoff') - 0.05
    sly(a, sa - 0.05, step=0.22, g=0.7, up=3); n(le, VIB, 88, 85, 0.6, 0.12); n(le, CBASS, 40, 95, 0.8, 0.2)
    stab(sa, EDIM, 0.45); wink(sa + 0.3, 0.7); pad(sa + 0.2, b, [52, 55, 58], TREM, 0.35)
@guard
def c_payoff(): # warm strings as they share it first (heroes); a brass lift on "first"; a CUT + hit on "called back"; a fanfare on "million"; THE REMOTE resolved on "fix them"
    a = BS('payoff') - 0.04; fi = WT('payoff', 'first'); da = WT('payoff', 'Days'); ca = WT('payoff', 'called'); mi = WT('payoff', 'million')
    fx_ = WT('payoff', 'fix'); b = BS('cta') - 0.05
    pad(a, fi, [52, 55, 59], STR, 0.35); sly(a + 0.1, fi - 0.05, step=0.26, g=0.4); stab(fi, CM, 0.35); n(fi, HORN, 64, 90, 0.6, 0.12)
    drive(da, ca - 0.08, 0.5, bpm=112, hat=True, pizz=True)
    CUTS.append((ca - 0.08, ca - 0.01)); lowhit(ca, 0.7); stab(ca, EM, 0.5)
    for i, k in enumerate([64, 68, 71, 76]): n(mi + i * 0.09, BRASS, k, 100, 0.16 if i < 3 else 0.5, 0.1)
    stab(WT('payoff', 'cars'), EMAJ, 0.4); pad(fx_, b, [52, 56, 59], STR, 0.3)
    jingle(fx_ + 0.05, tune=REM_RES, step=0.12, g=0.45, what='payoff: THE REMOTE resolved major on "fix them"')
@guard
def c_cta():    # the question under a tremolo; a soft resolving E-major chord after "comments" with THE REMOTE resolved
    he = WT('cta', 'Heroes'); lw = LASTW('cta'); cd = max(lw['s'] + 0.1, lw['e'] - 0.03)
    pad(he - 0.05, cd, [52, 55, 59], TREM, 0.45); n(he, CBASS, 40, 85, max(0.5, cd - he), 0.2); n(WT('cta', 'reckless'), CELESTA, 88, 75, 0.5, 0.09)
    for p, k, gg in [(STR, 52, 0.22), (STR, 56, 0.2), (STR, 59, 0.2), (STR, 64, 0.18), (CBASS, 40, 0.24), (EPIANO, 68, 0.1), (EPIANO, 71, 0.1)]:
        n(cd, p, k, 95, 1.6, gg)
    n(cd, VIB, 88, 90, 1.2, 0.13); drum(cd, RIDE, 90, 0.08)
    jingle(cd + 0.2, tune=REM_RES, step=0.14, slow=0.5, g=0.7, what='cta: THE REMOTE resolved to E major after "comments"')

def silence(x):
    for a_, b_ in CUTS:
        s, e = int(a_ * SR), int(b_ * SR); k = int(0.012 * SR)
        if 0 < s < e < len(x): x[s:s + k] *= np.linspace(1, 0, k); x[s + k:e] = 0; x[e:e + k] *= np.linspace(0, 1, k)
    return x
mix = silence(reverb(out, SR, 1.6, 0.22)[: int(T_END * SR)]); mix /= np.abs(mix).max() + 1e-9
sf.write(f'{here}/music.wav', mix.astype(np.float32), SR)
mb = silence(reverb(mot, SR, 1.2, 0.18)[: int(T_END * SR)]); mb /= np.abs(mb).max() + 1e-9
sf.write(f'{here}/motif.wav', mb.astype(np.float32), SR); print('music', round(len(mix) / SR, 1), 's + THE REMOTE motif stem')
for t_, what in sorted(MOTIF): print(f'  {t_:7.2f}s  {what}')

# ---------------- THE RADIO: an original jingle, 12 s, A major, 128 bpm (mixep places and squashes it) ----------------
out[:] = 0
q = 60 / 128; RL = 12.0
BASSL = [33, 33, 45, 33, 38, 38, 50, 38, 40, 40, 52, 40, 37, 37, 49, 40]   # A D E C#m-ish slap bass, eighths
CH = [[57, 61, 64], [62, 66, 69], [64, 68, 71], [61, 64, 68]]
LEAD = [76, 78, 81, 78, 76, 73, 76, None, 74, 76, 78, 74, 73, 71, 69, None]   # the hook, quarter notes, invented
t = 0.0; i = 0
while t < RL - 0.05:
    bar = (i // 8) % 4
    n(t, FBASS, BASSL[(bar * 4 + (i % 8) // 2) % 16], 110, q * 0.45, 0.35)
    if i % 2 == 0: drum(t, KICK, 120, 0.5)
    if i % 4 == 2: drum(t, SNARE, 110, 0.3); drum(t, CLAP, 100, 0.2)
    drum(t, HAT, 90 if i % 2 else 70, 0.08)
    if i % 8 == 3 or i % 8 == 6: [n(t, BRASS, k, 112, q * 0.3, 0.12) for k in CH[bar]]
    if i % 2 == 0:
        lk = LEAD[(i // 2) % 16]
        if lk: n(t, SQLEAD, lk, 110, q * 0.9, 0.16)
    if i % 16 == 0: [n(t, SAWPAD, k - 12, 90, q * 8, 0.08) for k in CH[bar]]
    t += q / 2; i += 1
rad = out[: int((RL + 0.5) * SR)].copy(); rad /= np.abs(rad).max() + 1e-9
sf.write(f'{here}/radio.wav', rad.astype(np.float32), SR); print('radio jingle', RL, 's (original)')
