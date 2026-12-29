"""Original score for dark story 026 "Cheese Photo" (a Liverpool dealer, "Toffee Force", hid behind EncroChat, the
"secret" phone network the police were never supposed to read; French and Dutch police secretly hacked it and read every
message; he was just a nickname until he sent a photo of a block of Stilton in the palm of his hand; the picture was so
sharp that experts read the lines on his fingers and palm and matched them to Carl Stewart; thirteen and a half years).
Music arm: suspense / heist, in the 025 style (built from 025's score.py: same contract, timing helpers, guard, the
GeneralUser GS orchestra and the late-night jazz-noir GROOVE in D minor: walking upright bass, brushed ride, Rhodes,
vibes, a muted-trumpet wink). Scenes: the FLAT (the cocky groove, sly pizzicato and celesta), the COPS cyber unit (an
investigative string pulse, a climbing celesta/vibes arp for the enhance), Crown COURT (a heavy legal pulse, choir).
Writes two stems:
  music.wav   the score (GeneralUser GS via pipeline/sf2.py)
  motif.wav   THE PING (tone-built struck bells, every partial under 4 kHz): the secret phone's message tone, a rising
              fourth A-D, escalating: hook a first hint after the flash on "cheese"; phones on "Encro Chat"; noname the
              ping gone SOUR on "who he really was"; photo as the photo lands on the police wall; see the ping GROWN
              into the full D-major MATCH figure on "Carl Stewart"; analogy on "posting it"; payoff slow and sagging on
              "handed over his fingerprints"; cta resolved after "photo?".
NEAR-SILENCE from "can" in "Nobody can touch us!" to "But French and Dutch police" (21.38 s): mixep gates the music to
zero; a HARD low hit on "But". Everything is keyed to beat ids and words (WT) with fallbacks.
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
rng = np.random.default_rng(26)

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
PING = [(81, 1), (86, 2)]                                    # A D': THE PING, the secret phone's message tone (a rising fourth)
PING_SOUR = [(81, 1), (80, 2)]                               # A Ab: the ping gone wrong (nobody knows who he is)
MATCH = [(74, 1), (78, 1), (81, 1), (86, 1), (90, 3)]        # D F# A D' F#': THE MATCH, the ping grown into a D-major arpeggio
PING_RES = [(81, 1), (78, 1), (74, 1), (86, 3)]              # A F# D D': resolved (the CTA)
def sly(a, b, keys=(62, 65, 69, 65, 74, 72, 69, 65), step=0.24, g=1.0):
    """the SLY figure: staccato pizzicato with a celesta doubling every other note (the cocky dealer, playful)"""
    t = a; k = 0
    while t < b - 0.05:
        e = env(t, a, b, 0.2) * g; kk = keys[k % len(keys)]
        n(t, PIZZ, kk, 85 if k % 2 == 0 else 70, 0.2, 0.26 * e)
        if k % 2 == 0: n(t, CELESTA, kk + 12, 70, 0.3, 0.06 * e)
        if k % 4 == 0: n(t, PIZZ, 38, 90, 0.4, 0.22 * e)
        t += step; k += 1
def scanarp(a, b, g=1.0, rise=12, step0=0.2, step1=0.07):
    """the ENHANCE: a celesta/vibes arpeggio that speeds up and climbs as the photo is enhanced"""
    t = a; k = 0; KS = [62, 65, 69, 74]
    while t < b - 0.05:
        x = (t - a) / max(0.1, b - a); kk = KS[k % 4] + int(rise * x)
        n(t, CELESTA, kk + 12, 75, 0.25, 0.1 * g * env(t, a, b, 0.2)); n(t, VIB, kk, 70, 0.3, 0.05 * g * env(t, a, b, 0.2))
        t += step0 + (step1 - step0) * x; k += 1

@guard
def c_hook():   # a low vamp; a hit on "caught"; the groove sparse from "because"; a stab + THE PING first hint on "cheese"
    a = 0.05; ca = WT('hook', 'caught'); be = WT('hook', 'because'); ch = WT('hook', 'cheese'); b = BS('stakes') - 0.04
    n(a, CBASS, 26, 90, max(0.5, ca - a), 0.2); pad(a, ca, [38, 45, 50], WPAD, 0.5); n(WT('hook', 'drug'), VIB, 74, 75, 0.5, 0.1)
    hit(ca, 0.7); stab(ca, DM, 0.45); drum(ca, CRASH, 85, 0.05)
    groove(be - 0.05, ch - 0.08, 0.75, sparse=True, bpm=100); n(WT('hook', 'block'), CELESTA, 86, 75, 0.4, 0.08)
    CUTS.append((ch - 0.08, ch - 0.01)); stab(ch, DMAJ, 0.55); n(ch, TIMP, 38, 100, 0.4, 0.22); wink(ch + 0.3, 0.8)
    jingle(ch + 0.35, tune=PING, step=0.13, g=0.6, what='hook: THE PING first hint after the flash on "cheese"')
    pad(ch + 0.3, b, [38, 45, 50], STR, 0.3)
@guard
def c_stakes(): # a tremolo under the secret phone; celesta on the messages; a dim stab when it locks on "read"
    a = BS('stakes') - 0.03; ph = WT('stakes', 'phone'); ne = WT('stakes', 'never'); rd = WT('stakes', 'read'); b = BS('phones') - 0.05
    pad(a, rd, [38, 45, 50], TREM, 0.45); n(a, CELLO, 38, 85, max(0.5, rd - a), 0.2)
    ticks(a + 0.2, ne, 0.36, [62, 65, 69, 65], 0.5); n(ph, VIB, 74, 80, 0.5, 0.11); n(WT('stakes', 'police'), HORN, 57, 85, 0.6, 0.1)
    stab(ne, DIM, 0.4); pad(ne + 0.2, rd, [50, 53, 56], STR, 0.35)
    stab(rd - 0.2, DM, 0.5); n(rd - 0.2, TIMP, 38, 105, 0.5, 0.25); n(rd, CELESTA, 81, 75, 0.6, 0.08)
    pad(rd + 0.3, b, [38, 45, 50], WPAD, 0.3)
@guard
def c_phones(): # THE GROOVE for the gangs and their phones; stabs on "thousands"; a wink on "Encro Chat"; sly falling pizz for the vanishing messages
    a = BS('phones') - 0.04; th = WT('phones', 'thousands'); en = WT('phones', 'Encro'); me = WT('phones', 'Messages'); no = WT('phones', 'nobody')
    re_ = WT('phones', 'real'); b = BS('him') - 0.05
    groove(a, me - 0.05, 0.95, bpm=104); vibes(WT('phones', 'gangs'), [74, 77, 81, 79], 0.15, 0.85); stab(WT('phones', 'Britain'), DM, 0.35)
    stab(th, GM, 0.45); n(th, TIMP, 38, 95, 0.3, 0.18); n(WT('phones', 'secret'), CELESTA, 86, 78, 0.5, 0.1)
    wink(en + 0.1, 0.85); jingle(WT('phones', 'Chat'), tune=PING, step=0.12, g=0.45, what='phones: THE PING on "Encro Chat"')
    groove(me - 0.02, b, 0.65, sparse=True, bpm=104)
    for i, k in enumerate([81, 77, 74, 69]): n(me + 0.3 + i * 0.55, PIZZ, k, 90, 0.2, 0.22); n(me + 0.3 + i * 0.55, CELESTA, k + 12, 70, 0.3, 0.05)
    n(no, VIB, 74, 80, 0.5, 0.1); wink(re_ + 0.05, 0.7)
@guard
def c_him():    # the groove full for Liverpool; a horn on "Liverpool"; a brass terrace stab on "Toffee Force"; a dim stab on "heroin"; it thins into the hush
    a = BS('him') - 0.04; li = WT('him', 'Liverpool'); tf = WT('him', 'Toffee'); co = WT('him', 'cocaine'); he = WT('him', 'heroin'); nb = WT('him', 'Nobody')
    groove(a, nb - 0.05, 1.0, bpm=108); n(li, HORN, 62, 95, 0.8, 0.14); stab(li, DM, 0.35)
    for i, k in enumerate([62, 62, 65, 69]): n(tf + i * 0.14, BRASS, k, 105, 0.18 if i < 3 else 0.5, 0.15)   # a terrace chant on "Toffee Force"
    drum(tf, CRASH, 90, 0.06)
    stab(co, DIM, 0.4); stab(he, DIM, 0.5); n(he, TIMP, 38, 100, 0.4, 0.2)
    sly(nb - 0.05, nb + 0.6, step=0.2, g=0.6)                                          # "Nobody can ..." then nothing (the near-silence)
@guard
def c_hacked(): # a HARD low hit on "But"; the investigative pulse; a stab on "hacked"; the data arp on "reading every message"; a bright stab on "We're in."
    bu = WT('hacked', 'But'); ha = WT('hacked', 'hacked'); rd = WT('hacked', 'reading'); wi = WT('hacked', "We're", 2); b = BS('noname') - 0.05
    hit(bu, 1.0); n(bu, TBN, 26, 112, 1.6, 0.32); n(bu, TAIKO, 36, 120, 0.6, 0.3); n(bu, CHOIR, 50, 100, 1.2, 0.12)
    pulse(bu + 0.15, ha - 0.05, 100, [38, 38, 39, 38], 0.5, STR); n(WT('hacked', 'French'), HORN, 62, 90, 0.5, 0.12); n(WT('hacked', 'Dutch'), HORN, 65, 90, 0.5, 0.12)
    CUTS.append((ha - 0.07, ha - 0.01)); stab(ha, DIM, 0.6); n(ha, TIMP, 38, 110, 0.5, 0.26)
    pulse(ha + 0.3, wi - 0.05, 104, [38, 38, 41, 43], 0.45, STR, accel=0.2, drums=True)
    arp(rd, wi - 0.05, [74, 77, 81, 86], 0.1, CELESTA, 0.6)
    stab(wi, DMAJ, 0.55); n(wi, VIB, 86, 90, 0.8, 0.13); pad(wi + 0.3, b, [50, 54, 57], STR, 0.35)
@guard
def c_noname(): # the pulse low and patient; a wink on "nickname"; a dim stab and a cold tremolo on "Nobody knew who he was"
    a = BS('noname') - 0.03; ni = WT('noname', 'nickname'); nb = WT('noname', 'Nobody'); b = BS('photo') - 0.05
    pulse(a, nb - 0.05, 92, [38, 38, 36, 33], 0.4, STR); wink(ni + 0.15, 0.7)
    stab(nb, DIM, 0.5); n(nb, TIMP, 38, 100, 0.4, 0.2); pad(nb + 0.1, b, [50, 53, 56], TREM, 0.45); n(nb, CELLO, 38, 85, max(0.5, b - nb), 0.22)
    jingle(WT('noname', 'really'), tune=PING_SOUR, step=0.18, broken=0.4, g=0.5, what='noname: THE PING gone sour on "who he really was"')
@guard
def c_photo():  # the groove sparse (the flat); vibes "photo"; a wink "Look at this beauty"; a stab as it lands on the wall; celesta "Stilton"; a hold on "palm"
    a = BS('photo') - 0.04; ph = WT('photo', 'photo'); lk = WT('photo', 'Look'); bl = WT('photo', 'A', 3); st = WT('photo', 'Stilton'); pa = WT('photo', 'palm')
    b = BS('mystery') - 0.05
    groove(a, lk - 0.08, 0.8, sparse=True, bpm=100); vibes(ph, [74, 77, 81], 0.14, 0.8)
    CUTS.append((lk - 0.4, lk - 0.33)); wink(lk + 0.2, 1.0); n(WT('photo', 'beauty'), VIB, 86, 90, 0.8, 0.13); stab(WT('photo', 'beauty') + 0.25, DMAJ, 0.4)
    groove(lk + 0.6, bl - 0.08, 0.6, sparse=True, bpm=100)
    stab(bl - 0.05, DM, 0.45); jingle(bl, tune=PING, step=0.12, g=0.65, what='photo: THE PING as the photo lands on the police wall')
    pad(bl + 0.3, pa - 0.1, [50, 53, 57], STR, 0.35); ticks(bl + 0.5, pa - 0.1, 0.3, [62, 65, 69, 65], 0.6)   # the photo on the wall: patient pizz
    n(st, CELESTA, 86, 78, 0.5, 0.1); n(WT('photo', 'cheese'), CELESTA, 89, 78, 0.5, 0.1); wink(WT('photo', 'Spencer') + 0.05, 0.7)
    pad(pa - 0.1, b, [38, 45, 50], TREM, 0.4); n(pa, CELLO, 38, 85, max(0.5, b - pa), 0.18)
@guard
def c_mystery():   # the question: a held tremolo, a low cello, ticks; a dim stab on "who someone is?"
    a = BS('mystery') - 0.03; ph = WT('mystery', 'photo'); wh = WT('mystery', 'who'); b = BS('see') - 0.05
    pad(a, b, [38, 44, 50], TREM, 0.5); n(a, CELLO, 38, 85, max(0.5, b - a), 0.22); ticks(ph, wh - 0.05, 0.3, [62, 63, 62, 63], 0.55)
    n(WT('mystery', 'cheese'), CELESTA, 86, 75, 0.5, 0.09); stab(wh, DIM, 0.45); n(wh, TIMP, 38, 100, 0.4, 0.2)
@guard
def c_see():    # "You see": the pulse builds under the enhance (a climbing arp); "That's our man." a stab; the pulse to "Carl"; a big hit + THE MATCH
    a = BS('see') - 0.03; sh = WT('see', 'sharp'); fi = WT('see', 'fingers'); om = WT('see', "That's"); mt = WT('see', 'matched'); cs = WT('see', 'Carl')
    b = BS('analogy') - 0.05
    n(a, VIB, 74, 85, 0.6, 0.12); pad(a, sh, [50, 53, 57], STR, 0.35)
    pulse(sh - 0.1, om - 0.05, 98, [38, 38, 41, 43], 0.5, STR, accel=0.35, drums=True); scanarp(sh, om - 0.1, 0.9)
    stab(fi, GM, 0.4); stab(WT('see', 'palm'), A7, 0.45)
    stab(om, DMAJ, 0.5); n(om, TIMP, 38, 105, 0.4, 0.22)
    pulse(mt - 0.05, cs - 0.05, 110, [38, 41, 43, 45], 0.5, STR, accel=0.3, drums=True)
    CUTS.append((cs - 0.07, cs - 0.01)); hit(cs, 1.0); stab(cs, DMAJ, 0.8); n(cs, CHOIR, 50, 108, 1.6, 0.16); drum(cs, CRASH, 110, 0.1)
    jingle(cs + 0.05, tune=MATCH, step=0.1, g=0.95, what='see: THE MATCH, the ping grown into the full D-major figure on "Carl Stewart"')
    pad(cs + 0.5, b, [50, 54, 57], STR, 0.4)
@guard
def c_analogy():   # sly pizzicato for the signature; a wink on "posting it to the police"
    a = BS('analogy') - 0.03; po = WT('analogy', 'posting'); pl_ = WT('analogy', 'police'); b = BS('payoff') - 0.05
    sly(a, po - 0.05, step=0.24, g=0.75); n(WT('analogy', 'name'), CELESTA, 86, 78, 0.5, 0.1)
    wink(po + 0.1, 0.9); jingle(WT('analogy', 'it'), tune=PING, step=0.12, g=0.5, what='analogy: THE PING as he "posts it to the police"')
    stab(pl_, DM, 0.45); pad(pl_ + 0.2, b, [38, 45, 50], STR, 0.3)
@guard
def c_payoff(): # the legal pulse; a CUT + hit + choir on "years"; a sparse groove for the irony; THE PING sagging on "fingerprints"; the sly sting on "cheese."
    a = BS('payoff') - 0.04; yr = WT('payoff', 'years'); hd = WT('payoff', 'hid'); ha = WT('payoff', 'handed'); fp = WT('payoff', 'fingerprints')
    ch = WT('payoff', 'cheese'); b = BS('cta') - 0.05
    pulse(a, yr - 0.05, 92, [38, 38, 36, 33], 0.55, STR, drums=True); n(WT('payoff', 'thirteen'), HORN, 62, 95, 0.5, 0.13)
    CUTS.append((yr - 0.07, yr - 0.01)); hit(yr, 1.0); stab(yr, DM, 0.7); n(yr, CHOIR, 50, 105, 1.5, 0.15); n(yr, TBN, 26, 112, 1.2, 0.26)
    pad(hd - 0.1, ha, [38, 45, 50], STR, 0.35); n(WT('payoff', 'secret'), VIB, 74, 80, 0.5, 0.1); n(WT('payoff', 'money'), CELESTA, 86, 75, 0.5, 0.09)
    groove(ha - 0.05, ch - 0.08, 0.7, sparse=True, bpm=100)
    jingle(fp, tune=PING, step=0.2, slow=0.4, broken=0.2, broken_to=0.6, g=0.55, what='payoff: THE PING slow and sagging on "handed over his fingerprints"')
    CUTS.append((ch - 0.07, ch - 0.01)); wink(ch, 1.1); n(ch, VIB, 86, 90, 0.8, 0.14); stab(ch + 0.4, DMAJ, 0.45)   # the sly sting on "cheese."
@guard
def c_cta():    # the question under a tremolo; a soft resolving D-major chord after "photo?" with THE PING resolved
    wo = WT('cta', 'Would'); lw = LASTW('cta'); cd = max(lw['s'] + 0.1, lw['e'] - 0.03)
    pad(wo - 0.05, cd, [50, 53, 57], TREM, 0.45); n(wo, CBASS, 38, 85, max(0.5, cd - wo), 0.2); n(WT('cta', 'fingerprints'), CELESTA, 86, 75, 0.5, 0.09)
    for p, k, gg in [(STR, 50, 0.22), (STR, 54, 0.2), (STR, 57, 0.2), (STR, 62, 0.18), (CBASS, 38, 0.24), (EPIANO, 66, 0.1), (EPIANO, 69, 0.1)]:
        n(cd, p, k, 95, 1.6, gg)
    n(cd, VIB, 86, 90, 1.2, 0.13); drum(cd, RIDE, 90, 0.08)
    jingle(cd + 0.2, tune=PING_RES, step=0.14, slow=0.5, g=0.7, what='cta: THE PING resolved to D major after "photo?"')

def silence(x):
    for a_, b_ in CUTS:
        s, e = int(a_ * SR), int(b_ * SR); k = int(0.012 * SR)
        if 0 < s < e < len(x): x[s:s + k] *= np.linspace(1, 0, k); x[s + k:e] = 0; x[e:e + k] *= np.linspace(0, 1, k)
    return x
mix = silence(reverb(out, SR, 1.6, 0.22)[: int(T_END * SR)]); mix /= np.abs(mix).max() + 1e-9
sf.write(f'{here}/music.wav', mix.astype(np.float32), SR)
mb = silence(reverb(mot, SR, 1.2, 0.18)[: int(T_END * SR)]); mb /= np.abs(mb).max() + 1e-9
sf.write(f'{here}/motif.wav', mb.astype(np.float32), SR); print('music', round(len(mix) / SR, 1), 's + THE PING motif stem')
for t_, what in sorted(MOTIF): print(f'  {t_:7.2f}s  {what}')
