"""Original score for dark story 028 "The Billionaire Who Couldn't Spend A Penny" (Ilya Lichtenstein hacked Bitfinex in
2016 and walked off with nearly 120,000 bitcoin; bitcoin keeps a public record of every coin, so he moved it in tiny
pieces through fake accounts, a dark web market and bitcoin cash machines; his wife Heather Morgan, the rapper
"Razzlekhan", helped, and buried gold coins; by 2022 the stash was worth four and a half billion dollars; the keys sat in
a file in his online storage; agents took back more than three and a half billion, the biggest seizure in Justice
Department history; five years and eighteen months).
Music arm: sluth_existing (built from 026's score.py: same contract, timing helpers, guard, the GeneralUser GS
orchestra and the late-night jazz-noir GROOVE in D minor: walking upright bass, brushed ride, Rhodes, vibes, a
muted-trumpet wink). One cue per beat. Scenes: the LOFT (the cocky groove, sly pizzicato and celesta), the COPS cyber
office (an investigative string pulse, a climbing celesta/vibes arp), the federal COURT (a heavy legal pulse, choir).
Writes two stems:
  music.wav   the score (GeneralUser GS via pipeline/sf2.py)
  motif.wav   THE FORTUNE (tone-built struck bells, every partial under 4 kHz): the stash's figure, D minor A-D'-F',
              escalating: hook a first hint on "billions"; hack the figure on "bitcoin" as he walks off with it;
              who a bright major version on "I'm rich!"; problem the figure gone SOUR on "forever"; grew the figure
              GROWN into the full D-major run on "four and a half billion dollars"; see a bright lock-open on "Got it.";
              seized the figure falling on "seizure"; payoff slow and sagging on "too scared to touch it"; cta resolved.
NEAR-SILENCE about 1 s before the turn: from "computer?" to "You see," (mixep gates the music to zero there), then a
soft low hit on "You". Everything is keyed to beat ids and words (WT) with fallbacks.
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
rng = np.random.default_rng(28)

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

# ---------------- the CASINO JAZZ GROOVE ----------------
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
# ---------------- tone-built THE TELL (motif.wav; the jingle machinery from 024) ----------------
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
FORT = [(81, 1), (86, 1), (89, 2)]                           # A D' F': THE FORTUNE (the stash), D minor
FORT_RICH = [(81, 1), (86, 1), (90, 2)]                      # A D' F#': "I'm rich!" (major)
FORT_SOUR = [(81, 1), (86, 1), (85, 2)]                      # A D' C#'... the figure gone sour (a public record)
FORT_BIG = [(74, 1), (78, 1), (81, 1), (86, 1), (90, 1), (93, 3)]   # D F# A D' F#' A': the full D-major run (four and a half billion)
FORT_FALL = [(89, 1), (86, 1), (81, 1), (77, 1), (74, 3)]   # F' D' A F D: the fortune taken back
FORT_RES = [(81, 1), (78, 1), (74, 1), (86, 3)]              # A F# D D': resolved (the CTA)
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
    """a celesta/vibes arpeggio that speeds up and climbs (the price rising)"""
    t = a; k = 0; KS = [62, 65, 69, 74]
    while t < b - 0.05:
        x = (t - a) / max(0.1, b - a); kk = KS[k % 4] + int(rise * x)
        n(t, CELESTA, kk + 12, 75, 0.25, 0.1 * g * env(t, a, b, 0.2)); n(t, VIB, kk, 70, 0.3, 0.05 * g * env(t, a, b, 0.2))
        t += step0 + (step1 - step0) * x; k += 1
def beat808(a, bars=1, bpm=96, g=1.0):
    """Razzlekhan's beat: a one-bar hip-hop pattern (kick, clap, closed hat, a synth-bass hit) from the GS kit"""
    q = 60 / bpm
    for br in range(bars):
        t0 = a + br * 4 * q
        for s_ in [0, 1.5, 2.5]: drum(t0 + s_ * q, KICK, 120, 0.32 * g)
        for s_ in [1, 3]: drum(t0 + s_ * q, CLAP, 100, 0.16 * g)
        for i in range(8): drum(t0 + i * q / 2, HAT, 70 + 20 * (i % 2 == 0), 0.05 * g)
        n(t0, SYNBASS, 38, 115, q * 1.4, 0.3 * g); n(t0 + 1.5 * q, SYNBASS, 38, 105, q * 0.8, 0.24 * g); n(t0 + 2.5 * q, SYNBASS, 41, 105, q * 1.2, 0.24 * g)

@guard
def c_hook():   # a low vamp; a stab + THE FORTUNE hint on "billions"; a CUT and a dim stab as the lock lands on "spend"; a cold tremolo to the end
    a = 0.05; bi = WT('hook', 'billions'); co = WT('hook', 'spend'); b = BS('stakes') - 0.04
    n(a, CBASS, 26, 90, max(0.5, bi - a), 0.2); pad(a, bi, [38, 45, 50], WPAD, 0.5); n(WT('hook', 'sitting'), VIB, 74, 75, 0.5, 0.1)
    stab(bi, DMAJ, 0.45); drum(bi, CRASH, 80, 0.04); groove(bi + 0.1, co - 0.08, 0.7, sparse=True, bpm=100)
    jingle(bi + 0.1, tune=FORT, step=0.12, g=0.55, what='hook: THE FORTUNE first hint on "billions"')
    CUTS.append((co - 0.08, co - 0.01)); hit(co, 0.6); stab(co, DIM, 0.55)
    pad(co + 0.2, b, [50, 53, 56], TREM, 0.4); n(co, CELLO, 38, 85, max(0.5, b - co), 0.2)
@guard
def c_stakes(): # ticks walking the trail coin by coin; a horn on "police"; a dim stab + timpani on "door"
    a = BS('stakes') - 0.03; co = WT('stakes', 'coin'); po = WT('stakes', 'police'); dr = WT('stakes', 'door'); b = BS('hack') - 0.05
    pad(a, dr, [38, 45, 50], TREM, 0.4); n(a, CELLO, 38, 85, max(0.5, dr - a), 0.2)
    ticks(co, dr - 0.05, 0.28, [62, 65, 69, 65], 0.55, accel=0.6); n(co, CELESTA, 86, 75, 0.4, 0.09); n(po, HORN, 57, 88, 0.6, 0.12)
    stab(dr, DM, 0.55); n(dr, TIMP, 38, 110, 0.5, 0.26); pad(dr + 0.3, b, [38, 45, 50], WPAD, 0.3)
@guard
def c_hack():   # THE GROOVE for the hack; vibes "hacker"; a stab on "broke"; a wink "Bitfinex"; a climbing arp on "walked off"; a big stab + THE FORTUNE on "bitcoin"
    a = BS('hack') - 0.04; hk = WT('hack', 'hacker'); br = WT('hack', 'broke'); bf = WT('hack', 'Bitfinex'); wo = WT('hack', 'walked')
    bc = WT('hack', 'bitcoin', 2); b = BS('who') - 0.05
    groove(a, wo - 0.05, 0.95, bpm=104); vibes(hk, [74, 77, 81, 79], 0.15, 0.85); stab(br, GM, 0.4); n(br, TIMP, 38, 95, 0.3, 0.18)
    wink(bf + 0.1, 0.85); climb(wo, bc - 0.05, 0.9, rise=10); pulse(wo, bc - 0.05, 104, [38, 41, 43, 45], 0.35, STR, accel=0.3)
    CUTS.append((bc - 0.07, bc - 0.01)); stab(bc, DMAJ, 0.6); drum(bc, CRASH, 95, 0.06); n(bc, TIMP, 38, 105, 0.4, 0.2)
    jingle(bc + 0.05, tune=FORT, step=0.11, g=0.7, what='hack: THE FORTUNE on "bitcoin" as he walks off with it')
    groove(bc + 0.4, b, 0.55, sparse=True, bpm=104)
@guard
def c_who():    # the groove sparse; a horn on "Ilya"; vibes "New York"; a CUT then a brassy major stab + THE FORTUNE bright on "I'm rich!"
    a = BS('who') - 0.04; ad = WT('who', 'admitted'); il = WT('who', 'Ilya'); ny = WT('who', 'New'); ri = WT('who', "I'm"); b = BS('problem') - 0.05
    groove(a, ri - 0.1, 0.75, sparse=True, bpm=100); stab(ad, DIM, 0.35); n(il, HORN, 62, 95, 0.8, 0.14); stab(il, DM, 0.35)
    vibes(ny, [74, 77, 81], 0.14, 0.8)
    CUTS.append((ri - 0.1, ri - 0.01)); stab(ri, DMAJ, 0.7); drum(ri, CRASH, 105, 0.08); n(ri, TIMP, 38, 110, 0.4, 0.22)
    for i, k in enumerate([62, 66, 69, 74]): n(ri + 0.05 + i * 0.1, BRASS, k, 108, 0.16 if i < 3 else 0.6, 0.15)   # a brass fanfare
    jingle(WE('who', 'rich') + 0.05, tune=FORT_RICH, step=0.1, g=0.6, what='who: THE FORTUNE bright and major on "I\'m rich!"')
    groove(WE('who', 'rich') + 0.2, b, 0.8, bpm=108)
@guard
def c_problem(): # a CUT + low hit on "But"; a dim pad; patient ticks on "public record"; THE FORTUNE sour on "forever"
    bu = WT('problem', 'But'); pr = WT('problem', 'problem'); pu = WT('problem', 'public'); fo = WT('problem', 'forever'); b = BS('launder') - 0.05
    CUTS.append((bu - 0.07, bu - 0.01)); hit(bu, 0.8); n(bu, TBN, 26, 110, 1.2, 0.26); stab(pr, DIM, 0.5)
    pad(pr + 0.2, b, [50, 53, 56], TREM, 0.45); n(pr, CELLO, 38, 85, max(0.5, b - pr), 0.22)
    ticks(pu, fo - 0.05, 0.3, [62, 63, 62, 63], 0.55); n(WT('problem', 'coin'), CELESTA, 86, 75, 0.4, 0.09)
    jingle(fo, tune=FORT_SOUR, step=0.16, broken=0.35, g=0.5, what='problem: THE FORTUNE gone sour on "forever"')
@guard
def c_launder(): # the SLY figure, climbing and getting smaller (tiny pieces); stabs "fake accounts", "dark web market"; a wink on "cash machines"
    a = BS('launder') - 0.04; ti = WT('launder', 'tiny'); fa = WT('launder', 'fake'); dw = WT('launder', 'dark'); cm = WT('launder', 'cash'); b = BS('heather') - 0.05
    sly(a, ti, step=0.24, g=0.7); sly(ti, cm, step=0.16, g=0.65, keys=(74, 77, 81, 77, 86, 84, 81, 77), up=5)
    groove(a, b, 0.45, sparse=True, bpm=104, rhodes=False)
    stab(fa, GM, 0.35); stab(dw, DIM, 0.45); n(dw, TIMP, 38, 100, 0.4, 0.18)
    wink(cm + 0.05, 0.9); n(WT('launder', 'machines') + 0.1, VIB, 86, 85, 0.6, 0.12)
@guard
def c_heather(): # the groove full for Heather; a brass hit on "Razzlekhan"; a CUT and HER BEAT under "Shake it!"; the groove; a low falling pizz on "buried"
    a = BS('heather') - 0.04; he = WT('heather', 'Heather'); rz = WT('heather', 'Razzlekhan'); sh = WT('heather', 'Shake')
    an = WT('heather', 'And'); go = WT('heather', 'gold'); bu = WT('heather', 'buried'); b = BS('grew') - 0.05
    groove(a, rz - 0.05, 0.9, bpm=104); vibes(he, [74, 77, 81, 79], 0.15, 0.8)
    for i, k in enumerate([62, 65, 69]): n(rz + i * 0.12, BRASS, k, 105, 0.15 if i < 2 else 0.4, 0.14)
    CUTS.append((sh - 0.12, sh - 0.02)); beat808(sh - 0.02, 1, bpm=110, g=1.0)
    groove(an + 0.9, bu - 0.05, 0.6, sparse=True, bpm=104)
    n(go, CELESTA, 86, 80, 0.5, 0.1); n(go + 0.15, CELESTA, 90, 80, 0.5, 0.08)
    for i, k in enumerate([57, 53, 50, 45, 38]): n(bu + i * 0.16, PIZZ, k, 95, 0.25, 0.24)   # down into the ground
    n(bu, TIMP, 38, 100, 0.5, 0.2); pad(bu + 0.3, b, [38, 45, 50], STR, 0.3)
@guard
def c_grew():   # the investigative pulse ACCELERATING and climbing with the price; a climbing arp; a big hit + choir + THE FORTUNE in full on "billion"
    a = BS('grew') - 0.04; ri = WT('grew', 'rising'); bi = WT('grew', 'billion'); b = BS('mystery') - 0.05
    pulse(a, bi - 0.05, 100, [38, 38, 41, 43], 0.5, STR, accel=0.45, drums=True); climb(a + 0.3, bi - 0.08, 0.85, rise=14)
    n(ri, HORN, 62, 95, 0.6, 0.13); n(WT('grew', 'stash'), VIB, 74, 85, 0.5, 0.12)
    CUTS.append((bi - 0.07, bi - 0.01)); hit(bi, 1.0); stab(bi, DMAJ, 0.8); n(bi, CHOIR, 50, 108, 1.6, 0.16); drum(bi, CRASH, 110, 0.1)
    jingle(bi + 0.05, tune=FORT_BIG, step=0.1, g=0.95, what='grew: THE FORTUNE grown into the full D-major run on "four and a half billion dollars"')
    pad(bi + 0.5, b, [50, 54, 57], STR, 0.4)
@guard
def c_mystery():   # the question: a held tremolo, a low cello, ticks; a dim stab on "computer?" (then the near-silence)
    a = BS('mystery') - 0.03; fo = WT('mystery', 'fortune'); cm = WT('mystery', 'computer')
    pad(a, cm + 0.3, [38, 44, 50], TREM, 0.5); n(a, CELLO, 38, 85, max(0.5, cm - a), 0.22); ticks(fo, cm - 0.05, 0.3, [62, 63, 62, 63], 0.55)
    stab(WT('mystery', 'lives'), DIM, 0.4)
@guard
def c_see():    # "You see": a low hit (the turn); the pulse builds under "secret keys"; a stab "file"; a CUT then a bright stab + the lock-open on "Got it."
    yo = WT('see', 'You'); ke = WT('see', 'keys'); fi = WT('see', 'file'); go = WT('see', 'Got'); b = BS('analogy') - 0.05
    hit(yo, 0.7); n(yo, VIB, 74, 85, 0.6, 0.12); pad(yo, ke, [50, 53, 57], STR, 0.35)
    pulse(ke - 0.1, go - 0.08, 96, [38, 38, 41, 43], 0.45, STR, accel=0.3, drums=True); climb(WT('see', 'And'), go - 0.1, 0.8, rise=10)
    n(WT('see', 'passwords'), CELESTA, 86, 78, 0.5, 0.1); stab(fi, GM, 0.4); stab(WT('see', 'storage'), A7, 0.45)
    CUTS.append((go - 0.08, go - 0.01)); stab(go, DMAJ, 0.6); n(go, TIMP, 38, 105, 0.4, 0.22); drum(go, CRASH, 95, 0.06)
    jingle(go + 0.05, tune=FORT_RES, step=0.09, g=0.6, what='see: THE FORTUNE as a bright lock-open on "Got it."')
    pad(go + 0.4, b, [50, 54, 57], STR, 0.35)
@guard
def c_analogy():   # the sly figure for the painting; vibes "painting"; a wink "You own it"; a dim stab on "everyone knows"
    a = BS('analogy') - 0.03; pa = WT('analogy', 'painting'); ow = WT('analogy', 'own'); ev = WT('analogy', 'everyone'); b = BS('seized') - 0.05
    sly(a, ev - 0.05, step=0.24, g=0.7); n(pa, VIB, 86, 85, 0.6, 0.12); wink(ow, 0.8)
    stab(ev, DIM, 0.5); n(ev, TIMP, 38, 100, 0.4, 0.2); pad(ev + 0.2, b, [50, 53, 56], TREM, 0.4)
@guard
def c_seized(): # a hit on "Agents"; the legal pulse; a stab on "billion"; THE FORTUNE falling; a big hit + choir on "seizure"
    ag = WT('seized', 'Agents'); bi = WT('seized', 'billion'); sz = WT('seized', 'seizure'); b = BS('payoff') - 0.05
    hit(ag, 0.8); pulse(ag + 0.1, sz - 0.05, 96, [38, 38, 36, 33], 0.55, STR, drums=True); n(WT('seized', 'took'), HORN, 62, 95, 0.5, 0.13)
    stab(bi, DM, 0.5); jingle(bi + 0.1, tune=FORT_FALL, step=0.12, g=0.55, what='seized: THE FORTUNE falling as it is taken back on "billion"')
    CUTS.append((sz - 0.07, sz - 0.01)); hit(sz, 1.0); stab(sz, DM, 0.7); n(sz, CHOIR, 50, 105, 1.5, 0.15); n(sz, TBN, 26, 112, 1.2, 0.26)
    pad(sz + 0.4, b, [38, 45, 50], STR, 0.35)
@guard
def c_payoff(): # a CUT + hit + choir on "years"; a stab on "months"; a sparse groove for the irony; THE FORTUNE sagging on "too scared"; the sly sting on "it."
    a = BS('payoff') - 0.04; yr = WT('payoff', 'years'); mo = WT('payoff', 'months'); st = WT('payoff', 'stole'); sc = WT('payoff', 'scared')
    lw = LASTW('payoff'); b = BS('cta') - 0.05
    n(a, CBASS, 38, 90, max(0.5, yr - a), 0.2); n(WT('payoff', 'five'), HORN, 62, 95, 0.5, 0.13)
    CUTS.append((yr - 0.07, yr - 0.01)); hit(yr, 1.0); stab(yr, DM, 0.7); n(yr, CHOIR, 50, 105, 1.5, 0.15); n(yr, TBN, 26, 112, 1.2, 0.26)
    stab(mo, GM, 0.45); n(mo, TIMP, 38, 100, 0.4, 0.2)
    groove(st - 0.05, lw['s'] - 0.08, 0.7, sparse=True, bpm=100); n(WT('payoff', 'fortunes'), VIB, 86, 85, 0.6, 0.12)
    jingle(sc - 0.1, tune=FORT, step=0.2, slow=0.4, broken=0.2, broken_to=0.6, g=0.55, what='payoff: THE FORTUNE slow and sagging on "too scared to touch it"')
    CUTS.append((lw['s'] - 0.07, lw['s'] - 0.01)); wink(lw['s'], 1.1); n(lw['s'], VIB, 86, 90, 0.8, 0.14); stab(lw['s'] + 0.4, DM, 0.45)
@guard
def c_cta():    # the question under a tremolo; a soft resolving D-major chord after "back?" with THE FORTUNE resolved
    wo = WT('cta', 'Would'); lw = LASTW('cta'); cd = max(lw['s'] + 0.1, lw['e'] - 0.03)
    pad(wo - 0.05, cd, [50, 53, 57], TREM, 0.45); n(wo, CBASS, 38, 85, max(0.5, cd - wo), 0.2); n(WT('cta', 'bitcoin'), CELESTA, 86, 75, 0.5, 0.09)
    for p, k, gg in [(STR, 50, 0.22), (STR, 54, 0.2), (STR, 57, 0.2), (STR, 62, 0.18), (CBASS, 38, 0.24), (EPIANO, 66, 0.1), (EPIANO, 69, 0.1)]:
        n(cd, p, k, 95, 1.6, gg)
    n(cd, VIB, 86, 90, 1.2, 0.13); drum(cd, RIDE, 90, 0.08)
    jingle(cd + 0.2, tune=FORT_RES, step=0.14, slow=0.5, g=0.7, what='cta: THE FORTUNE resolved to D major after "back?"')

def silence(x):
    for a_, b_ in CUTS:
        s, e = int(a_ * SR), int(b_ * SR); k = int(0.012 * SR)
        if 0 < s < e < len(x): x[s:s + k] *= np.linspace(1, 0, k); x[s + k:e] = 0; x[e:e + k] *= np.linspace(0, 1, k)
    return x
mix = silence(reverb(out, SR, 1.6, 0.22)[: int(T_END * SR)]); mix /= np.abs(mix).max() + 1e-9
sf.write(f'{here}/music.wav', mix.astype(np.float32), SR)
mb = silence(reverb(mot, SR, 1.2, 0.18)[: int(T_END * SR)]); mb /= np.abs(mb).max() + 1e-9
sf.write(f'{here}/motif.wav', mb.astype(np.float32), SR); print('music', round(len(mix) / SR, 1), 's + THE FORTUNE motif stem')
for t_, what in sorted(MOTIF): print(f'  {t_:7.2f}s  {what}')
