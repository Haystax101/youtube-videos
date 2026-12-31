"""Original score for dark story 031 "casino phone call" (2023: hackers find a real worker's name online, ring a giant Las
Vegas casino's help desk and pretend to be him ("Hi, I'm locked out. Can you reset my login?" / "No problem! Here's your
new password!"); with that one password they creep deeper inside; to throw them out the casino switches its own systems
off: slot machines dark, cash machines stopped, pen and paper, room keys dead ("My key doesn't work! Again!"); the casino
next door paid fifteen million, this one refused; so how did one phone call get past all that security?; you see, the
help desk's whole job was to be helpful; the bank-vault analogy; detectives find laptops in a teenager's home ("We know
it was you."); the refusal cost about a hundred million dollars; "Pay the hackers, or refuse?").
Music arm: sluth_existing (built from 030's score.py, itself from 029's and 027's: same contract, timing helpers, guard,
the GeneralUser GS orchestra and the late-night jazz-noir GROOVE in D minor: walking upright bass, brushed ride, Rhodes,
vibes, a muted-trumpet wink). One cue per beat. Scenes: the casino FLOOR (the groove, sly and busy), the help DESK at
night (the sly pizzicato caper), the teenager's BEDROOM (a cold tremolo), the dead floor and CORRIDOR (an investigative
pulse with drums, hits), the bank VAULT (the sly figure, a wink).
Writes two stems:
  music.wav   the score (GeneralUser GS via pipeline/sf2.py)
  motif.wav   THE OPEN DOOR (tone-built struck bells, every partial under 4 kHz): the help desk saying yes, D minor
              A-D'-F', escalating: hook a first hint on "one phone call"; trick the full figure, bright and major, on
              "No problem!"; inside climbing on "deeper and deeper"; chaos gone SOUR on "went dark"; see warm on
              "helpful"; payoff falling on "hundred million dollars"; cta resolved.
NEAR-SILENCE about 1 s before the turn: under "security?" up to "You see," (mixep gates the music to zero there), then a
low hit on "You". Everything is keyed to beat ids and words (WT) with fallbacks.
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
rng = np.random.default_rng(31)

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


# ---------------- cues ----------------
REL = [(81, 1), (86, 1), (89, 2)]                           # A D' F': THE OPEN DOOR, D minor
REL_EARLY = [(81, 1), (86, 1), (90, 1), (93, 2)]            # A D' F#' A': bright and major ("No problem!")
REL_SOUR = [(81, 1), (86, 1), (85, 2)]                      # A D' C#': gone sour ("went dark")
REL_FALL = [(89, 1), (86, 1), (81, 1), (77, 1), (74, 3)]    # F' D' A F D: falling ("hundred million dollars")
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
    """a celesta/vibes arpeggio that speeds up and climbs (the hackers going deeper)"""
    t = a; k = 0; KS = [62, 65, 69, 74]
    while t < b - 0.05:
        x = (t - a) / max(0.1, b - a); kk = KS[k % 4] + int(rise * x)
        n(t, CELESTA, kk + 12, 75, 0.25, 0.1 * g * env(t, a, b, 0.2)); n(t, VIB, kk, 70, 0.3, 0.05 * g * env(t, a, b, 0.2))
        t += step0 + (step1 - step0) * x; k += 1


@guard
def c_hook():   # a low vamp in the bedroom; the sparse groove from "slot" (the floor); a stab on "giant casino"; THE OPEN DOOR first hint on "phone call"
    a = 0.05; sl = WT('hook', 'slot'); ca = WT('hook', 'casino'); ph = WT('hook', 'phone'); b = BS('stakes') - 0.04
    n(a, CBASS, 26, 90, max(0.5, sl - a), 0.2); pad(a, sl, [38, 45, 50], WPAD, 0.5); n(WT('hook', 'switch'), VIB, 74, 75, 0.5, 0.1)
    groove(sl, ph - 0.05, 0.65, sparse=True, bpm=100); stab(ca, DM, 0.45); n(ca, TIMP, 38, 105, 0.4, 0.18)
    jingle(ph + 0.05, tune=REL, step=0.12, g=0.5, what='hook: THE OPEN DOOR first hint on "one phone call"')
    pad(ph + 0.1, b, [50, 53, 56], TREM, 0.3)
@guard
def c_stakes(): # a cold tremolo and cello (the bedroom); a horn on "police"; ticks on "gang"; a CUT + heavy hit on "fifteen"
    a = BS('stakes') - 0.03; po = WT('stakes', 'police'); fi = WT('stakes', 'fifteen'); b = BS('setting') - 0.05
    pad(a, fi - 0.08, [38, 45, 50], TREM, 0.4); n(a, CELLO, 38, 85, max(0.5, fi - a), 0.2); n(po, HORN, 57, 88, 0.6, 0.12)
    ticks(WT('stakes', 'gang'), fi - 0.1, 0.25, [62, 65, 69, 65], 0.5, accel=0.5)
    CUTS.append((fi - 0.08, fi - 0.01)); hit(fi, 0.75); stab(fi, DM, 0.5); pad(fi + 0.3, b, [38, 45, 50], WPAD, 0.3)
@guard
def c_setting():  # THE GROOVE, busy (the casino floor); vibes on "Las Vegas"; a stab on "cameras everywhere"; sparse from "But"; a wink on "forgets"
    a = BS('setting') - 0.04; lv = WT('setting', 'Las'); ca = WT('setting', 'cameras'); bu = WT('setting', 'But'); b = BS('trick') - 0.05
    groove(a, bu - 0.05, 0.85, bpm=106); vibes(lv + 0.05, [74, 77, 81, 79], 0.15, 0.8); stab(ca, GM, 0.35)
    groove(bu, b, 0.5, sparse=True, bpm=104, rhodes=False); wink(WT('setting', 'forgets') + 0.05, 0.8); n(WT('setting', 'help'), VIB, 81, 80, 0.5, 0.1)
@guard
def c_trick():  # the SLY figure as they find the name; a climb to "pretended to be him"; quiet under the call; a CUT + THE OPEN DOOR bright on "No problem!"; a wink on "password!"
    a = BS('trick') - 0.04; fo = WT('trick', 'found'); pr = WT('trick', 'pretended'); hi = WT('trick', 'Hi'); no = WT('trick', 'No')
    pw = WT('trick', 'password'); b = BS('inside') - 0.05
    groove(a, hi - 0.1, 0.45, sparse=True, bpm=104, rhodes=False); sly(fo, pr, step=0.24, g=0.7); climb(pr, hi - 0.1, 0.7, rise=5)
    pad(hi, no - 0.1, [50, 53, 57], TREM, 0.3); n(WT('trick', 'login'), VIB, 86, 80, 0.5, 0.1)
    CUTS.append((no - 0.1, no - 0.01)); stab(no, DMAJ, 0.45)
    jingle(no + 0.05, tune=REL_EARLY, step=0.1, g=0.6, what='trick: THE OPEN DOOR full and bright on "No problem!"')
    wink(pw + 0.05, 0.9); pad(pw + 0.3, b, [50, 54, 57], STR, 0.25)
@guard
def c_inside(): # the sly figure creeping, climbing "deeper and deeper" with THE OPEN DOOR climbing; the investigative pulse from "To throw"; a stab on "off"
    a = BS('inside') - 0.04; cr = WT('inside', 'crept'); de = WT('inside', 'deeper'); to = WT('inside', 'To', 2); of = WT('inside', 'off'); b = BS('chaos') - 0.05
    sly(a, de, step=0.22, g=0.65, up=3); climb(de, to - 0.1, 0.8, rise=9, step0=0.16, step1=0.06); n(cr, VIB, 74, 75, 0.5, 0.1)
    jingle(WT('inside', 'deeper', 2), tune=REL, step=0.1, g=0.4, rise=4, what='inside: THE OPEN DOOR climbing on "deeper and deeper"')
    pulse(to, of - 0.05, 96, [38, 38, 41, 43], 0.45, STR); stab(WT('inside', 'casino'), GM, 0.35)
    stab(of, DIM, 0.45); n(of, TIMP, 38, 100, 0.4, 0.18); pad(of + 0.2, b, [38, 44, 50], TREM, 0.35)
@guard
def c_chaos():  # a CUT + hit on "went dark" with THE OPEN DOOR gone SOUR; the pulse with drums quickening; stabs on "stopped"; a wink on "pen and paper";
                # the corridor's pulse from "Even"; hits on "My key doesn't work!" and "Again!"
    a = BS('chaos') - 0.04; dk = WT('chaos', 'dark'); st = WT('chaos', 'stopped'); pe = WT('chaos', 'pen'); ev = WT('chaos', 'Even')
    my = WT('chaos', 'My'); ag = WT('chaos', 'Again'); b = BS('demand') - 0.05
    pad(a, dk - 0.08, [38, 45, 50], TREM, 0.35)
    CUTS.append((dk - 0.08, dk - 0.01)); hit(dk, 0.75); stab(dk, DIM, 0.5)
    jingle(dk + 0.1, tune=REL_SOUR, step=0.15, broken=0.4, g=0.45, what='chaos: THE OPEN DOOR gone SOUR on "went dark"')
    pulse(dk + 0.4, ev - 0.05, 100, [38, 38, 41, 43], 0.45, STR, accel=0.2, drums=True); stab(st, GM, 0.4); wink(pe + 0.05, 0.7)
    pulse(ev, my - 0.08, 108, [38, 41, 43, 44], 0.5, STR, accel=0.3, drums=True); stab(WT('chaos', 'stuck'), DIM, 0.35)
    CUTS.append((my - 0.08, my - 0.01)); hit(my, 0.55); stab(my, DM, 0.4); hit(ag, 0.7); stab(ag, DIM, 0.5)
    pad(ag + 0.4, b, [38, 45, 50], WPAD, 0.3)
@guard
def c_demand(): # the low pulse (the money); a stab on "money"; a horn fanfare gone wrong on "fifteen million dollars"; a CUT + hit on "penny"
    a = BS('demand') - 0.03; mo = WT('demand', 'money'); fi = WT('demand', 'fifteen'); bu = WT('demand', 'But'); pe = WT('demand', 'penny'); b = BS('mystery') - 0.05
    pulse(a + 0.1, fi - 0.05, 92, [38, 38, 36, 33], 0.4, STR); stab(mo, GM, 0.4)
    for i, k in enumerate([62, 66, 69, 74]): n(fi + i * 0.09, BRASS, k, 100, 0.16 if i < 3 else 0.4, 0.1)
    stab(WT('demand', 'million'), DMAJ, 0.45); pad(WT('demand', 'dollars'), bu - 0.05, [50, 54, 57], STR, 0.25)
    sly(bu, pe - 0.08, step=0.22, g=0.55); CUTS.append((pe - 0.08, pe - 0.01)); hit(pe, 0.6); stab(pe, DM, 0.45)
@guard
def c_mystery():   # the question: a held tremolo, a low cello, ticks; a dim stab on "security" (then the near-silence)
    a = BS('mystery') - 0.03; ph = WT('mystery', 'phone'); se = WT('mystery', 'security'); b = WE('mystery', 'security') + 0.2
    pad(a, b, [38, 44, 50], TREM, 0.5); n(a, CELLO, 38, 85, max(0.5, b - a), 0.22); ticks(WT('mystery', 'how'), b - 0.1, 0.3, [62, 63, 62, 63], 0.55)
    n(ph, VIB, 81, 80, 0.5, 0.1); stab(se, DIM, 0.4)
@guard
def c_see():    # "You see": a low hit (the turn); a patient pulse; a stab on "strong"; THE OPEN DOOR warm on "helpful"; a CUT + hit on "ask."
    yo = WT('see', 'You'); lo = WT('see', 'locks'); sr_ = WT('see', 'strong'); he = WT('see', 'helpful'); ak = WT('see', 'ask'); b = BS('analogy') - 0.05
    hit(yo, 0.7); n(yo, VIB, 74, 85, 0.6, 0.12); pad(yo, lo, [50, 53, 57], STR, 0.35)
    pulse(lo - 0.1, ak - 0.08, 92, [38, 38, 41, 43], 0.4, STR); stab(sr_, GM, 0.4)
    jingle(he + 0.05, tune=REL, step=0.13, g=0.4, what='see: THE OPEN DOOR warm on "helpful"')
    CUTS.append((ak - 0.08, ak - 0.01)); hit(ak, 0.65); stab(ak, DIM, 0.5); n(ak, CELLO, 38, 85, max(0.5, b - ak), 0.2)
@guard
def c_analogy():   # the sly figure (the vault); vibes on "vault"; a wink on "anyone"; a dim stab on "theirs"
    a = BS('analogy') - 0.03; va = WT('analogy', 'vault'); an = WT('analogy', 'anyone'); th = LASTW('analogy')['s']; b = BS('caught') - 0.05
    sly(a, th - 0.05, step=0.24, g=0.7, up=3); n(va, VIB, 86, 85, 0.6, 0.12); n(va, CBASS, 38, 95, 0.8, 0.2); wink(an, 0.7)
    stab(th, DIM, 0.45); pad(th + 0.2, b, [50, 53, 56], TREM, 0.4)
@guard
def c_caught(): # a hit on "Detectives"; the heavy pulse with drums following the trail; a stab on "laptops"; a CUT + heavy hit on "We know it was you."; the legal pulse; a dim stab on "banned"
    de = WT('caught', 'Detectives'); la = WT('caught', 'laptops'); we = WT('caught', 'We'); ba = WT('caught', 'banned'); b = BS('payoff') - 0.05
    hit(de, 0.6); pulse(de + 0.1, we - 0.08, 96, [38, 38, 36, 33], 0.55, STR, drums=True); stab(la, GM, 0.45)
    CUTS.append((we - 0.08, we - 0.01)); hit(we, 0.8); stab(we, DM, 0.55); n(we, CHOIR, 50, 100, 1.2, 0.1)
    pulse(WT('caught', 'He') + 0.1, ba - 0.05, 90, [38, 36], 0.35, STR); stab(ba, DIM, 0.4); pad(ba + 0.3, b, [38, 45, 50], STR, 0.3)
@guard
def c_payoff(): # a sparse groove for the irony; a horn on "refused to pay?"; a CUT + heavy hit on "hundred"; THE OPEN DOOR falling on "million dollars"
    a = BS('payoff') - 0.04; re_ = WT('payoff', 'refused'); hu = WT('payoff', 'hundred'); mi = WT('payoff', 'million'); b = BS('cta') - 0.05
    groove(a, hu - 0.1, 0.6, sparse=True, bpm=100); n(re_, HORN, 62, 90, 0.5, 0.12); vibes(WT('payoff', 'attack'), [74, 77, 81], 0.15, 0.7)
    CUTS.append((hu - 0.1, hu - 0.01)); hit(hu, 0.85); stab(hu, DM, 0.55)
    jingle(mi, tune=REL_FALL, step=0.12, g=0.5, what='payoff: THE OPEN DOOR falling on "million dollars"')
    n(hu, CELLO, 38, 85, max(0.5, b - hu), 0.2)
@guard
def c_cta():    # the question under a tremolo; a soft resolving D-major chord after "comments" with THE OPEN DOOR resolved
    pa = WT('cta', 'Pay'); lw = LASTW('cta'); cd = max(lw['s'] + 0.1, lw['e'] - 0.03)
    pad(pa - 0.05, cd, [50, 53, 57], TREM, 0.45); n(pa, CBASS, 38, 85, max(0.5, cd - pa), 0.2); n(WT('cta', 'refuse'), CELESTA, 86, 75, 0.5, 0.09)
    for p, k, gg in [(STR, 50, 0.22), (STR, 54, 0.2), (STR, 57, 0.2), (STR, 62, 0.18), (CBASS, 38, 0.24), (EPIANO, 66, 0.1), (EPIANO, 69, 0.1)]:
        n(cd, p, k, 95, 1.6, gg)
    n(cd, VIB, 86, 90, 1.2, 0.13); drum(cd, RIDE, 90, 0.08)
    jingle(cd + 0.2, tune=REL_RES, step=0.14, slow=0.5, g=0.7, what='cta: THE OPEN DOOR resolved to D major after "comments"')

def silence(x):
    for a_, b_ in CUTS:
        s, e = int(a_ * SR), int(b_ * SR); k = int(0.012 * SR)
        if 0 < s < e < len(x): x[s:s + k] *= np.linspace(1, 0, k); x[s + k:e] = 0; x[e:e + k] *= np.linspace(0, 1, k)
    return x
mix = silence(reverb(out, SR, 1.6, 0.22)[: int(T_END * SR)]); mix /= np.abs(mix).max() + 1e-9
sf.write(f'{here}/music.wav', mix.astype(np.float32), SR)
mb = silence(reverb(mot, SR, 1.2, 0.18)[: int(T_END * SR)]); mb /= np.abs(mb).max() + 1e-9
sf.write(f'{here}/motif.wav', mb.astype(np.float32), SR); print('music', round(len(mix) / SR, 1), 's + THE OPEN DOOR motif stem')
for t_, what in sorted(MOTIF): print(f'  {t_:7.2f}s  {what}')
