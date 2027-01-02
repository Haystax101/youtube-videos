"""Original score for dark story 034 "bought google" (a former Google worker, late one night in his room, finds google.com
for sale for twelve dollars on the company's own domain shop, clicks buy, the payment goes through and the site's control
panel opens ("Wait, what? Did that actually just work?"); at the company an engineer panics ("Who just bought our
website?"); one minute later the sale is cancelled and the twelve dollars come back; you see, a glitch in its own shop
listed google.com as free; a website name is like a home address: whoever owns it gets the post; the reward of six
thousand and six dollars and thirteen cents spells google; he gives it to charity and the company doubles it; "Honest
hero, or just lucky?").
Music arm: sluth_existing (built from 033's score.py, itself from 032's, 031's, 030's, 029's and 027's: same contract,
timing helpers, guard, the GeneralUser GS orchestra). Here in D minor, LATE NIGHT: the WALK slowed to a sly creep (pizzicato
walking bass, brushed hat, soft rim) under a muted electric-piano chord each bar and a bassoon/clarinet answer: a man
alone at his laptop at night. It stops dead for "Wait, what?", turns into a quick panicky pulse with drums at the company,
cuts at "One minute later", and warms for the reward. Scenes: the ROOM (the creep), the OFFICE (the panic pulse), the
DIAGRAM (a patient pulse), the STREET (the sly figure), the payoff (warm).
Writes two stems:
  music.wav   the score (GeneralUser GS via pipeline/sf2.py)
  motif.wav   THE SOLD BELL (tone-built struck bells, every partial under 4 kHz): owning the website. OWNED is D major
              D'-F#'-A'; LOST is the same notes gone sour (D'-F'-Ab', detuned). Escalating: hook OWNED on "owned it";
              setting OWNED, small, on "available"; trick OWNED BIG on "opened up", LOST on "cancelled"; see LOST on
              "glitch ... free"; payoff GOOGLE, a six-note bell figure (G D D G B E) on "spell google"; cta resolved after
              "comments".
NEAR-SILENCE about 1 s before the turn: under "price of a sandwich?" up to "You see," (mixep gates the music to zero
there), then a low hit on "You". Everything is keyed to beat ids and words (WT) with fallbacks.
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
rng = np.random.default_rng(34)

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

# ---------------- 034: late night ----------------
CHORDS = [[50, 53, 57, 60], [43, 46, 50, 53], [46, 50, 53, 57], [45, 49, 52, 55]]   # Dm7 Gm7 Bbmaj7 A7 (with WALKB)
def night(a, b, g=1.0, bpm=72, tune=True):
    """LATE NIGHT: the WALK slowed to a creep, plus a muted e-piano chord on each bar's downbeat (the laptop glow)"""
    walk(a, b, 0.75 * g, bpm=bpm, tune=tune); q = 60 / bpm; t = a; i = 0
    while t < b - 0.3:
        e = env(t, a, b, 0.3) * g
        for k in CHORDS[i % 4]: n(t, EPIANO, k + 12, 70, 4 * q * 0.9, 0.05 * e)
        t += 4 * q; i += 1
def panic(a, b, g=1.0, bpm=138):
    """the company PANICKING: a quick string ostinato with drums, speeding up, over a low tremolo"""
    pulse(a, b, bpm, [38, 38, 39, 38], 0.45 * g, STR, accel=0.25, drums=True); pad(a, b, [38, 44, 50], TREM, 0.35 * g)
    t = a; i = 0
    while t < b - 0.05:
        drum(t, KICK if i % 2 == 0 else SNARE, 90, 0.12 * g * env(t, a, b, 0.1)); t += 60 / bpm; i += 1
def falling(t, g=1.0):   # a deflating clarinet run: the sale undone
    for i, k in enumerate([74, 72, 69, 65, 62]): n(t + i * 0.12, CLAR, k, 85, 0.3, 0.11 * g)

OWNED = [(74, 1), (78, 1), (81, 2)]                          # D' F#' A': it's his
OWNED_BIG = [(74, 1), (78, 1), (81, 1), (86, 1), (90, 3)]
LOST = [(81, 1), (77, 1), (74, 2)]                           # A' F' D' gone sour (played with broken > 0)
GOOGLE = [(79, 1), (74, 1), (74, 1), (79, 1), (83, 1), (76, 3)]   # G D D G B E: the letters
RESOLVED = [(81, 1), (78, 1), (74, 1), (86, 3)]

@guard
def c_hook():   # the creep from the first frame; a wink on "twelve dollars"; OWNED on "owned it"
    a = 0.05; tw = WT('hook', 'twelve'); ow = WT('hook', 'owned'); b = BS('stakes') - 0.04
    night(a, ow - 0.1, 0.9); n(WT('hook', 'google'), VIB, 86, 85, 0.6, 0.12); wink(WE('hook', 'dollars') + 0.02, 0.7)
    stab(ow, DMAJ, 0.35); jingle(ow + 0.05, tune=OWNED, step=0.11, g=0.5, what='hook: THE SOLD BELL: OWNED on "owned it"')
    pad(WE('hook', 'it') , b, [50, 54, 57], STR, 0.25)
@guard
def c_stakes(): # the company: a cold tremolo; a pulse growing under "started landing in his inbox"; vibes on "inbox"
    a = BS('stakes') - 0.03; bi = WT('stakes', 'biggest'); st = WT('stakes', 'started'); ib = WT('stakes', 'inbox'); b = BS('setting') - 0.05
    pad(a, b, [38, 45, 50], TREM, 0.35); n(a, CELLO, 38, 85, max(0.5, b - a), 0.18); stab(bi, DM, 0.3)
    pulse(st - 0.1, b, 96, [38, 38, 43, 45], 0.4, STR, accel=0.3); vibes(ib, [74, 78, 81, 86], 0.1, 0.8)
@guard
def c_setting():  # the creep (late one night); vibes on "late"; the sly figure on "Just for fun"; a climb under "typed in google dot com"; OWNED small on "available"
    a = BS('setting') - 0.04; la = WT('setting', 'late'); ju = WT('setting', 'Just'); ty = WT('setting', 'typed'); av = WT('setting', 'available'); b = BS('trick') - 0.05
    night(a, ju - 0.05, 0.85); vibes(la + 0.05, [74, 77, 81, 79], 0.15, 0.7)
    sly(ju, ty - 0.05, step=0.22, g=0.5); climb(ty, av - 0.05, 0.6, rise=7)
    stab(av, DMAJ, 0.3); jingle(av + 0.05, tune=OWNED, step=0.1, g=0.35, what='setting: THE SOLD BELL: OWNED, small, on "available"')
    pad(WE('setting', 'available'), b, [50, 54, 57], STR, 0.2)
@guard
def c_trick():  # the creep, tense, on "card details"; a stab on "buy"; the score STOPS for "Wait, what?"; a climb through "payment went through";
                # OWNED BIG on "opened up"; the PANIC at the company from "Over"; a cut at "One"; LOST on "cancelled"; a wink on "came back"
    a = BS('trick') - 0.04; bu = WT('trick', 'buy'); wa = WT('trick', 'Wait'); wo = WE('trick', 'work'); pa = WT('trick', 'payment')
    op = WT('trick', 'opened'); ov = WT('trick', 'Over'); wh = WT('trick', 'Who'); we = WT('trick', 'website', 2); on = WT('trick', 'One')
    ca = WT('trick', 'cancelled'); cb = WT('trick', 'came'); b = BS('mystery') - 0.05
    sly(a, bu - 0.05, step=0.2, g=0.55); stab(bu, DDIM, 0.45); n(bu, TIMP, 38, 110, 0.6, 0.4)
    CUTS.append((wa - 0.09, wa - 0.01)); pad(wa, wo, [38, 44, 50], TREM, 0.25); n(WT('trick', 'actually'), VIB, 81, 75, 0.5, 0.1)
    climb(pa, op - 0.05, 0.6, rise=9); stab(op, DMAJ, 0.45)
    jingle(op + 0.05, tune=OWNED_BIG, step=0.11, g=0.6, what='trick: THE SOLD BELL: OWNED BIG on "opened up"')
    pad(op, ov - 0.05, [50, 54, 57, 62], STR, 0.3)
    panic(ov, on - 0.08, 1.0); stab(wh, DDIM, 0.4); stab(we, BB, 0.45); n(we, TBN, 38, 110, 0.6, 0.2)
    CUTS.append((on - 0.09, on - 0.01)); falling(on + 0.05, 0.8); pad(on, cb, [38, 44, 50], TREM, 0.25)
    stab(ca, DDIM, 0.4); jingle(ca + 0.05, tune=LOST, step=0.13, broken=0.5, g=0.55, what='trick: THE SOLD BELL: LOST on "cancelled"')
    wink(WE('trick', 'back') + 0.02, 0.8); pad(WE('trick', 'back') + 0.2, b, [50, 53, 57], STR, 0.2)
@guard
def c_mystery():   # the question: a held tremolo, a low cello, vibes on "biggest"; a dim stab on "sold" (then the near-silence)
    a = BS('mystery') - 0.03; so = WT('mystery', 'sold'); b = WT('mystery', 'price')
    pad(a, b, [38, 44, 50], TREM, 0.5); n(a, CELLO, 38, 85, max(0.5, b - a), 0.22); n(WT('mystery', 'biggest'), VIB, 81, 75, 0.5, 0.1)
    stab(so, DDIM, 0.35); n(so, TBN, 38, 95, 0.6, 0.16)
@guard
def c_see():    # "You see": a low hit (the turn); a patient pulse; a dim stab on "glitch"; LOST on "free"
    yo = WT('see', 'You'); sh = WT('see', 'sells'); gl = WT('see', 'glitch'); fr = WT('see', 'free'); b = BS('analogy') - 0.05
    lowhit(yo, 0.7); n(yo, VIB, 74, 85, 0.6, 0.12); pad(yo, sh, [50, 53, 57], STR, 0.3)
    pulse(sh - 0.05, gl - 0.08, 80, [38, 38, 43, 45], 0.4, STR); stab(gl, DDIM, 0.4)
    pad(gl, b, [50, 53, 56], TREM, 0.3); jingle(fr + 0.05, tune=LOST, step=0.12, broken=0.4, g=0.45, what='see: THE SOLD BELL: LOST on "listed ... as free"')
@guard
def c_analogy():   # the sly figure (the street); vibes on "home address"; a stab on "post"; a wink on "went to him"
    a = BS('analogy') - 0.03; ho = WT('analogy', 'home'); po = WT('analogy', 'post'); so = WT('analogy', 'so'); b = BS('payoff') - 0.05
    sly(a, po - 0.05, step=0.22, g=0.6, up=3); vibes(ho, [74, 78, 81], 0.12, 0.8); stab(po, GM, 0.3)
    night(so, WT('analogy', 'post', 2) - 0.05, 0.6, bpm=84, tune=False); stab(WT('analogy', 'post', 2), DM, 0.3); wink(WE('analogy', 'him') + 0.02, 0.8)
    pad(WE('analogy', 'him') + 0.2, b, [50, 54, 57], STR, 0.2)
@guard
def c_payoff(): # warm strings; a horn on "reward"; bright notes climbing on the figures; GOOGLE on "spell google"; a big warm chord on "doubled"
    a = BS('payoff') - 0.04; re_ = WT('payoff', 'reward'); si = WT('payoff', 'six'); ce = WT('payoff', 'cents'); sq = WT('payoff', 'Squint')
    go = WT('payoff', 'google'); ch = WT('payoff', 'charity'); do = WT('payoff', 'doubled'); b = BS('cta') - 0.05
    pad(a, sq, [50, 54, 57], STR, 0.3); n(re_, HORN, 62, 90, 0.8, 0.14)
    for w_, nn_, k in [('six', 1, 74), ('thousand', 1, 78), ('six', 2, 81), ('dollars', 1, 86), ('thirteen', 1, 88), ('cents', 1, 90)]:
        t_ = WT('payoff', w_, nn_); n(t_, BRASS, k, 100, 0.25, 0.09); n(t_, GLOCK, k + 12 if k < 88 else k, 80, 0.3, 0.05)
    sly(sq, go - 0.05, step=0.2, g=0.45); stab(go, DMAJ, 0.35)
    jingle(go + 0.1, tune=GOOGLE, step=0.12, g=0.55, what='payoff: THE SOLD BELL: GOOGLE (G D D G B E) on "spell google"')
    night(WT('payoff', 'He', -1) - 0.05, do - 0.05, 0.6, bpm=84, tune=False)
    stab(do, DMAJ, 0.5); n(do, HORN, 66, 95, 1.0, 0.14); pad(do, b, [50, 54, 57, 62], STR, 0.35)
@guard
def c_cta():    # the question under a tremolo; the creep, far; a soft resolving D-major chord after "comments" with the bell resolved
    ho = WT('cta', 'Honest'); lw = LASTW('cta'); cd = max(lw['s'] + 0.1, lw['e'] - 0.03)
    pad(ho - 0.05, cd, [50, 53, 57], TREM, 0.4); n(ho, CBASS, 38, 85, max(0.5, cd - ho), 0.2); n(WT('cta', 'lucky'), CELESTA, 86, 75, 0.5, 0.09)
    walk(WT('cta', 'Tell') - 0.1, cd, 0.4, bpm=76, tune=False)
    for p, k, gg in [(STR, 50, 0.22), (STR, 54, 0.2), (STR, 57, 0.2), (STR, 62, 0.18), (CBASS, 38, 0.24), (EPIANO, 66, 0.1), (EPIANO, 69, 0.1)]:
        n(cd, p, k, 95, 1.6, gg)
    n(cd, VIB, 86, 90, 1.2, 0.13); drum(cd, RIDE, 90, 0.08)
    jingle(cd + 0.2, tune=RESOLVED, step=0.14, slow=0.5, g=0.7, what='cta: THE SOLD BELL resolved to D major after "comments"')

def silence(x):
    for a_, b_ in CUTS:
        s, e = int(a_ * SR), int(b_ * SR); k = int(0.012 * SR)
        if 0 < s < e < len(x): x[s:s + k] *= np.linspace(1, 0, k); x[s + k:e] = 0; x[e:e + k] *= np.linspace(0, 1, k)
    return x
mix = silence(reverb(out, SR, 1.6, 0.22)[: int(T_END * SR)]); mix /= np.abs(mix).max() + 1e-9
sf.write(f'{here}/music.wav', mix.astype(np.float32), SR)
mb = silence(reverb(mot, SR, 1.2, 0.18)[: int(T_END * SR)]); mb /= np.abs(mb).max() + 1e-9
sf.write(f'{here}/motif.wav', mb.astype(np.float32), SR); print('music', round(len(mix) / SR, 1), 's + THE SOLD BELL motif stem')
for t_, what in sorted(MOTIF): print(f'  {t_:7.2f}s  {what}')
