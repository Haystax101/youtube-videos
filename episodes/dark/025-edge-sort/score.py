"""Original score for dark story 025 "Edge Sort" (Phil Ivey and his friend won millions at baccarat by EDGE SORTING:
the tiny pattern on the back of some purple cards is printed slightly off, so a card turned around looks a little
different; at the Borgata in Atlantic City in 2012 he asked for a Mandarin-speaking dealer, one exact brand of purple
cards and an automatic shuffling machine; his friend asked the dealer to turn good cards around "for luck", and the
machine shuffled them but never turned them back; nine point six million dollars; the same trick in London, where the
casino refused to pay, studied the tapes and kept his winnings; he lost all the way to the Supreme Court; the Borgata
sued too and a judge ordered him to hand back ten point one million dollars; "he got the casino to do it for him").
Music arm: suspense / heist. A late-night CASINO JAZZ-NOIR GROOVE in D minor (walking upright bass, brushed ride and
pedal hat, Rhodes comps, vibraphone licks, a muted-trumpet wink) for Atlantic City; SLY PLAYFUL pizzicato and celesta
for the trick; a posh LONDON CHAMBER cue (a piano and a string quartet, pizzicato cello) for the London casino; a tense
low tremolo and an investigative string pulse for the tapes; a heavy legal pulse for the courts; the groove back,
resolving to D major, for the payoff. Built from 024's score.py (same contract, timing helpers, guard and helpers).
Writes two stems:
  music.wav   the score (GeneralUser GS via pipeline/sf2.py)
  motif.wav   THE TELL (tone-built): a little struck-bell figure (A F D, a sly falling third; every partial under 4 kHz)
              that sounds whenever the flaw on the card backs gives a card away, escalating: hook a first hint on
              "card"; trick single cold notes on "slightly off", the full figure on "spot that difference"; turn_cards
              the figure bright and sure on "marked"; run the figure climbing on "bet big" and "nine point six
              million"; turn the figure thin and detuned, heard back off the tapes, on "cards being turned"; court the
              figure slow and sagging on "the next card"; payoff a last wound-down figure resolving to D major after
              "cards?".
Cues: hook (a Rhodes + bass vamp, a hit on "millions", a stab on "card", vibes "poker", a hit on "cheating"), trick
(sly pizzicato ticks and celesta, a wink on "different", the groove low from "His friend"), setup (the full groove from
"So in twenty twelve", stabs on the three strange requests, a wink on "superstitious"), turn_cards (the sly groove, a
pizz run on "turn it around", a held tremolo under the machine, a rising pulse "Hand after hand", a stab on "marked"),
run (the groove at full swing, a hit on "bet big", climbing hits on the four trips, a hit + choir on "nine point six
million dollars", then the LONDON chamber cue from "That same summer", thinning to nothing by the near-silence),
NEAR-SILENCE from the end of "London." (57.45 s) to "But" (58.66 s): mixep gates the music to zero; turn (a HARD low
hit on "But", a stab on "refused", the investigative pulse on "studied the tapes", a sting on "lost", choir on
"Supreme Court"), court (the legal pulse, a hit on "ordered", choir on "ten point one million", the score thinning to
lone pizzicato under "nobody is meant to know the next card"), payoff (a sparse groove, a sly STING on the last
"him", a soft resolving D-major chord as the last word "cards?" ends).
Everything is keyed to beat ids and words (WT) with fallbacks, so a new timeline never breaks it.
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
rng = np.random.default_rng(25)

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
TELL = [(81, 1), (77, 1), (74, 2)]                          # A F D: the sly falling figure
TELL_FULL = [(81, 1), (77, 1), (74, 1), (81, 1), (86, 3)]   # ... and up to the high D: "got it"
TELL_RES = [(81, 1), (78, 1), (74, 1), (86, 3)]             # A F# D D': resolved to D major (the payoff)
def chamber(a, b, g=1.0, bpm=84):
    """the LONDON CHAMBER cue: a piano's rolling arpeggios over a string quartet (cello pizzicato on the beat, a viola
    and violin sustaining the chord): Dm Gm/D A7 Dm, posh and quiet"""
    q = 60 / bpm; t = a; i = 0
    CH = [([50, 53, 57, 62], 38), ([50, 55, 58, 62], 38), ([49, 52, 55, 61], 33), ([50, 53, 57, 62], 38)]
    while t < b - 0.05:
        e = env(t, a, b, 0.3) * g; bar = (i // 4) % 4; bt = i % 4; ch, root = CH[bar]
        if bt == 0:
            n(t, PIZZ, root, 90, q, 0.22 * e); pad(t, min(b, t + 4 * q), [ch[1] + 12, ch[3] + 12], STR, 0.55 * e)
            n(t, CELLO, root, 75, 4 * q, 0.12 * e)
        if bt == 2: n(t, PIZZ, root + 7, 80, q, 0.16 * e)
        for j, k in enumerate([ch[0], ch[2], ch[3], ch[2] + 12]):   # the piano rolls quavers
            n(t + j * q / 2 * 0.5, PIANO, k + 12, 62 + 6 * (j == 0), q * 1.6, 0.07 * e)
        t += q; i += 1
def sly(a, b, keys=(62, 65, 69, 65, 74, 72, 69, 65), step=0.24, g=1.0):
    """the SLY figure: staccato pizzicato with a celesta doubling every other note (the trick, playful)"""
    t = a; k = 0
    while t < b - 0.05:
        e = env(t, a, b, 0.2) * g; kk = keys[k % len(keys)]
        n(t, PIZZ, kk, 85 if k % 2 == 0 else 70, 0.2, 0.26 * e)
        if k % 2 == 0: n(t, CELESTA, kk + 12, 70, 0.3, 0.06 * e)
        if k % 4 == 0: n(t, PIZZ, 38, 90, 0.4, 0.22 * e)
        t += step; k += 1

@guard
def c_hook():   # a Rhodes + bass vamp; a hit on "millions"; a stab on "card"; vibes "poker players"; a hit on "cheating"
    a = 0.05; b = BS('trick') - 0.06; mi = WT('hook', 'millions'); ca = WT('hook', 'card'); on = WT('hook', 'One')
    ju = WT('hook', 'judge'); ch = WT('hook', 'cheating')
    n(a, CBASS, 26, 90, max(0.5, mi - a), 0.2); pad(a, mi, [38, 45, 50], WPAD, 0.5)
    hit(mi, 0.6); stab(mi, DM, 0.45); drum(mi, CRASH, 85, 0.06)
    groove(mi + 0.3, ca - 0.05, 0.75, sparse=True)
    stab(ca, DIM, 0.45); n(ca, TIMP, 38, 100, 0.4, 0.22)
    jingle(ca + 0.05, tune=TELL, step=0.13, g=0.7, what='hook: THE TELL first hint on "touching a card"')
    groove(on - 0.05, ju - 0.05, 0.85, bpm=104); vibes(WT('hook', 'poker'), [69, 72, 74, 77], 0.15, 0.9)
    wink(WT('hook', 'exactly') + 0.1, 0.7)
    pad(ju - 0.05, ch, [50, 53, 56], TREM, 0.55); n(ju, CELLO, 38, 85, max(0.5, ch - ju), 0.22)
    CUTS.append((ch - 0.08, ch - 0.01)); hit(ch, 0.9); stab(ch, DIM, 0.7); n(ch, CHOIR, 50, 100, 1.2, 0.14)
    pad(ch + 0.4, b, [38, 45, 50], STR, 0.3)
@guard
def c_trick():  # the sly figure for the card close-ups; celesta on "tiny pattern"; tell notes "slightly off"; wink "different"; groove "His friend"
    a = BS('trick') - 0.03; b = BS('setup') - 0.06; ti = WT('trick', 'tiny'); sl = WT('trick', 'slightly')
    tu = WT('trick', 'turned'); di = WT('trick', 'different'); hi = WT('trick', 'His'); sp = WT('trick', 'spot'); fa = WT('trick', 'face')
    pad(a, ti, [38, 45, 50], TREM, 0.35); n(WT('trick', 'closely'), VIB, 74, 75, 0.6, 0.1); n(WT('trick', 'back'), VIB, 77, 75, 0.6, 0.09)
    sly(ti - 0.05, tu - 0.05, step=0.26, g=0.8)
    n(ti, CELESTA, 86, 80, 0.5, 0.11); n(WT('trick', 'pattern'), CELESTA, 89, 78, 0.5, 0.1)
    jingle(sl, tune=[(81, 2), (77, 2)], step=0.2, g=0.55, what='trick: THE TELL in single cold notes on "slightly off"')
    for i, k in enumerate([62, 65, 69, 74]): n(tu + i * 0.12, PIZZ, k, 95, 0.2, 0.24)   # a card turned around: a pizz flip
    vibes(WT('trick', 'around'), [81, 77], 0.16, 0.8)
    wink(di + 0.1, 0.8)
    groove(hi - 0.05, fa - 0.05, 0.7, sparse=True, bpm=100)
    jingle(sp + 0.05, tune=TELL_FULL, step=0.12, g=0.75, what='trick: THE TELL full on "spot that difference"')
    pad(fa - 0.05, b, [50, 53, 57], STR, 0.35); n(WT('trick', 'down'), VIB, 74, 75, 0.6, 0.1)
@guard
def c_setup():  # the full groove "So in twenty twelve"; vibes "Phil Ivey"; horn "Borgata"; three stabs on the requests; wink "superstitious"
    a = BS('setup') - 0.05; b = BS('turn_cards') - 0.05; ph = WT('setup', 'Phil'); bo = WT('setup', 'Borgata')
    st = WT('setup', 'strange'); r1 = WT('setup', 'A'); r2 = WT('setup', 'One'); r3 = WT('setup', 'And'); sh = WT('setup', 'shuffling')
    su = WT('setup', 'superstitious')
    groove(a, st - 0.05, 0.95, bpm=106); vibes(ph, [74, 77, 81, 79], 0.15, 0.9); n(bo, HORN, 62, 95, 0.8, 0.14); stab(WT('setup', 'Atlantic'), DM, 0.35)
    stab(st, DIM, 0.4); groove(st + 0.3, sh - 0.05, 0.8, bpm=106, sparse=True)
    for t_, ch in [(r1, DM), (r2, GM), (r3, A7)]: stab(t_, ch, 0.38); n(t_, TIMP, 38, 95, 0.3, 0.18)
    n(WT('setup', 'Mandarin'), VIB, 81, 80, 0.5, 0.1); n(WT('setup', 'purple'), CELESTA, 86, 78, 0.5, 0.1)
    pad(sh, su, [50, 53, 56], TREM, 0.45); n(sh, CELLO, 38, 85, max(0.5, su - sh), 0.2)
    wink(su + 0.25, 0.9); n(su + 0.7, VIB, 74, 75, 0.5, 0.1)
    pad(su + 0.4, b, [38, 45, 50], WPAD, 0.3)
@guard
def c_turn_cards():   # the sly groove; a pizz run on "turn it around"; the machine's tremolo; never turned back; Hand after hand; "marked"
    a = BS('turn_cards') - 0.04; tu = WT('turn_cards', 'turn'); lu = WT('turn_cards', 'luck'); ma = WT('turn_cards', 'machine')
    ne = WT('turn_cards', 'never'); ha = WT('turn_cards', 'Hand'); mk = WT('turn_cards', 'marked'); b = BS('run') - 0.04
    groove(a, tu - 0.05, 0.8, bpm=100, sparse=True); sly(a + 0.1, tu - 0.1, step=0.24, g=0.45)
    n(WT('turn_cards', 'good'), CELESTA, 86, 78, 0.5, 0.1)
    for i, k in enumerate([62, 65, 69, 74, 77]): n(tu + i * 0.1, PIZZ, k, 95, 0.2, 0.25)
    wink(lu, 0.9)
    pad(ma - 0.05, ha, [50, 53, 56], TREM, 0.5); n(ma, CELLO, 38, 85, max(0.5, ha - ma), 0.22)
    ticks(WT('turn_cards', 'shuffled'), ne - 0.05, 0.12, [62, 63, 62, 63], 0.6)
    stab(ne, DIM, 0.45); n(WT('turn_cards', 'back'), TIMP, 38, 100, 0.4, 0.24)
    pulse(ha - 0.05, mk - 0.05, 104, [38, 38, 41, 43], 0.45, STR, accel=0.25, drums=True)
    hit(mk, 0.6); stab(mk, DMAJ, 0.55)
    jingle(mk + 0.05, tune=TELL_FULL, step=0.1, g=0.85, what='turn_cards: THE TELL bright and sure on "the good cards were marked"')
    pad(mk + 0.3, b, [38, 45, 50], STR, 0.3)
@guard
def c_run():    # the groove at full swing; hit "bet big"; four trips climbing; hit + choir "nine point six million dollars"; London chamber; thinning
    a = BS('run') - 0.03; be = WT('run', 'bet'); ov = WT('run', 'Over'); ni = WT('run', 'nine'); do = WT('run', 'dollars')
    th = WT('run', 'That'); lo = WT('run', 'London'); le = WE('run', 'London')
    groove(a, ov - 0.05, 1.0, bpm=110); n(WT('run', 'flipped'), VIB, 81, 85, 0.4, 0.12)
    hit(be, 0.7); stab(WT('run', 'big'), DM, 0.6); drum(be, CRASH, 95, 0.08)
    jingle(be + 0.1, tune=TELL_FULL, step=0.09, rise=3, g=0.8, what='run: THE TELL climbing on "bet big"')
    for i, w in enumerate(['four', 'trips', 'walked']):
        t_ = WT('run', w); stab(t_, [DM, GM, A7][i], 0.4 + 0.1 * i); n(t_, TIMP, 38 + i * 2, 100, 0.3, 0.2)
    groove(ov + 0.1, ni - 0.05, 0.9, bpm=114)
    hit(ni, 1.0); stab(WT('run', 'million'), DMAJ, 0.8); n(ni, CHOIR, 50, 108, 1.6, 0.16); drum(ni, CRASH, 110, 0.12)
    jingle(WT('run', 'six'), tune=TELL_FULL, step=0.1, rise=5, g=0.95, what='run: THE TELL at its biggest on "nine point six million dollars"')
    pad(do + 0.2, th, [50, 54, 57], STR, 0.4)
    chamber(th - 0.1, le + 0.05, 0.9)                                                  # London: piano and a quartet
    n(WT('run', 'fortune'), CELESTA, 86, 75, 0.5, 0.09)
    n(lo, PIANO, 62, 55, 0.6, 0.05)                                                     # the last piano note, then nothing
@guard
def c_turn():   # a HARD low hit on "But"; a stab "refused"; the investigative pulse on the tapes; "kept every penny"; "sued"; "lost"; choir "Supreme Court"
    bu = WT('turn', 'But'); re_ = WT('turn', 'refused'); th = WT('turn', 'They'); ca = WT('turn', 'cards'); ke = WT('turn', 'kept')
    iv = WT('turn', 'Ivey'); lo = WT('turn', 'lost'); su = WT('turn', 'Supreme'); b = BS('court') - 0.05
    hit(bu, 1.0); n(bu, TBN, 26, 112, 1.6, 0.32); n(bu, TAIKO, 36, 120, 0.6, 0.3); pad(bu + 0.05, th, [38, 44, 50], TREM, 0.55)
    n(bu, CELLO, 38, 90, max(0.5, th - bu), 0.24)
    stab(re_, DIM, 0.7); n(re_, TIMP, 38, 110, 0.5, 0.28)
    pulse(th - 0.05, ke - 0.05, 98, [38, 38, 39, 38], 0.5, STR, drums=False); n(WT('turn', 'tapes'), HORN, 62, 90, 0.6, 0.12)
    jingle(ca, tune=TELL, step=0.16, broken=0.5, g=0.6, shift=-12, what='turn: THE TELL heard back off the tapes, thin and detuned, on "cards being turned"')
    stab(ke, DM, 0.55); n(WT('turn', 'penny'), CELESTA, 87, 75, 0.5, 0.09)
    pad(WT('turn', 'winnings'), iv, [38, 44, 50], TREM, 0.4)
    pulse(iv - 0.05, lo - 0.05, 92, [38, 38, 36, 33], 0.5, STR, drums=True); n(WT('turn', 'sued'), HORN, 62, 95, 0.5, 0.13)
    CUTS.append((lo - 0.07, lo - 0.01)); hit(lo, 0.8); stab(lo, DIM, 0.6)
    pad(lo + 0.3, su, [38, 44, 50], STR, 0.4)
    stab(su, DM, 0.6); n(su, CHOIR, 50, 105, 1.4, 0.15); n(su, TBN, 26, 112, 1.2, 0.26); n(su, TIMP, 38, 110, 0.6, 0.26)
    pad(su + 0.5, b, [38, 45, 50], STR, 0.3)
@guard
def c_court():  # the legal pulse; a hit on "ordered"; choir on "ten point one million"; "Not for fraud"; lone pizz under "the next card"
    a = BS('court') - 0.05; b = BS('payoff') - 0.05; od = WT('court', 'ordered'); te = WT('court', 'ten'); no = WT('court', 'Not')
    br = WT('court', 'breaking'); nb = WT('court', 'nobody'); nx = WT('court', 'next')
    pulse(a + 0.05, od - 0.05, 92, [38, 38, 36, 33], 0.5, STR, drums=True); n(WT('court', 'Borgata'), HORN, 62, 95, 0.5, 0.13)
    CUTS.append((od - 0.07, od - 0.01)); hit(od, 0.9); stab(od, DM, 0.6)
    pulse(od + 0.4, te - 0.05, 96, [38, 38, 41, 40], 0.4, STR)
    hit(te, 0.85); stab(WT('court', 'million'), DM, 0.7); n(te, CHOIR, 50, 105, 1.5, 0.15); n(te, TBN, 26, 112, 1.2, 0.26)
    pad(no - 0.05, br, [38, 45, 50], STR, 0.4); n(WT('court', 'fraud'), CLAR, 57, 85, 0.6, 0.12)
    pad(br, nb, [38, 44, 50], TREM, 0.45); n(br, CELLO, 38, 85, max(0.5, nb - br), 0.2)
    ticks(nb, nx - 0.05, 0.3, [62, 65, 69, 65], 0.7)                                  # nobody is meant to know ...
    jingle(nx, tune=TELL, step=0.22, slow=0.4, broken=0.2, broken_to=0.6, g=0.6, what='court: THE TELL slow and sagging on "the next card"')
    pad(nx + 0.4, b, [38, 45, 50], WPAD, 0.3)
@guard
def c_payoff(): # a sparse groove; the sly STING on the last "him"; the CTA under a tremolo; a soft resolving D-major chord after "cards?"
    a = BS('payoff') - 0.05; to = WT('payoff', 'touched'); he = WT('payoff', 'He', 2); hm = WT('payoff', 'him'); wo = WT('payoff', 'Would')
    lw = LASTW('payoff'); cd = max(lw['s'] + 0.1, lw['e'] - 0.03)
    groove(a, hm - 0.08, 0.75, sparse=True, bpm=100); n(to, VIB, 81, 80, 0.5, 0.11); n(WT('payoff', 'card'), CELESTA, 86, 78, 0.5, 0.1)
    vibes(he, [74, 77, 81], 0.14, 0.8)
    CUTS.append((hm - 0.07, hm - 0.01)); wink(hm, 1.1); n(hm, VIB, 86, 90, 0.8, 0.14); stab(hm + 0.4, DMAJ, 0.45)   # the sly sting on "him"
    pad(wo - 0.05, cd, [50, 53, 57], TREM, 0.45); n(wo, CBASS, 38, 85, max(0.5, cd - wo), 0.2)
    for p, k, gg in [(STR, 50, 0.22), (STR, 54, 0.2), (STR, 57, 0.2), (STR, 62, 0.18), (CBASS, 38, 0.24), (EPIANO, 66, 0.1), (EPIANO, 69, 0.1)]:
        n(cd, p, k, 95, 1.6, gg)                                                       # resolving: D major, soft
    n(cd, VIB, 86, 90, 1.2, 0.13); drum(cd, RIDE, 90, 0.08)
    jingle(cd + 0.2, tune=TELL_RES, step=0.14, slow=0.5, g=0.7, what='payoff: THE TELL resolved to D major after "cards?"')

def silence(x):
    for a_, b_ in CUTS:
        s, e = int(a_ * SR), int(b_ * SR); k = int(0.012 * SR)
        if 0 < s < e < len(x): x[s:s + k] *= np.linspace(1, 0, k); x[s + k:e] = 0; x[e:e + k] *= np.linspace(0, 1, k)
    return x
mix = silence(reverb(out, SR, 1.6, 0.22)[: int(T_END * SR)]); mix /= np.abs(mix).max() + 1e-9
sf.write(f'{here}/music.wav', mix.astype(np.float32), SR)
mb = silence(reverb(mot, SR, 1.2, 0.18)[: int(T_END * SR)]); mb /= np.abs(mb).max() + 1e-9
sf.write(f'{here}/motif.wav', mb.astype(np.float32), SR); print('music', round(len(mix) / SR, 1), 's + THE TELL motif stem')
for t_, what in sorted(MOTIF): print(f'  {t_:7.2f}s  {what}')
