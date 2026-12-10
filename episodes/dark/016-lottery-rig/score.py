"""Original score for dark story 016 "The Lottery Rig" (Eddie Tipton: the Multi-State Lottery Association's own
information-security director hid code in the draw computer so its random numbers were predictable on secret dates;
a Hot Lotto ticket bought on camera in a Des Moines convenience store, December 2010, won $16.5m; the claim through a
New York lawyer for a Belize trust was refused; the store video went online in 2014, coworkers knew his voice; arrested
2015; the same trick in Colorado, Wisconsin, Kansas and Oklahoma; 25 years).
Music arm: suspense, a sly caper while he gets away with it, darker from the turn. Built from 015's score.py (same
contract, timing helpers and guard), in E minor.
Writes two stems:
  music.wav   the score (GeneralUser GS via pipeline/sf2.py)
  motif.wav   the tone-built LOTTERY motif (mixep.py adds the CCTV CAMERA beep/servo and the TICKET PRINTER chatter):
                LOTTERY  a bright bell-and-chime "winning number" DING, one per number as numbers appear: hook one on
                         "jackpot"; who a soft one on "winning"; trick three soft ones on "work them out"; draw five
                         climbing dings across "Every number matched" and the bigger HOT-BALL ding on "ticket", then
                         the JACKPOT: a rising chime fanfare on "Sixteen" and a chime shower on "million". From the
                         refusal it turns SOUR (the same ding low, detuned and falling): "refused", four small sour
                         dings on the states (the same trick again), the big one on "twenty five years", and one under
                         the final sting after "ticket?".
Cues: hook (the sly CAPER under "This man's job...", a stab on "cheating", a muted-brass wink on "cheated it", a hit +
brass fanfare with the ding on "jackpot"), who (the caper; celesta on "computer security", a wink on "America"),
trick (a cool glass-room pad, a glock "secret lines" figure, a stab on "weren't random", the caper sneaks back on "He
could work them out"), room (tremolo and pizz ticks like a clock; a stab on "Prosecutors"; a sly wink on "one second a
minute"), store (the caper in a festive glock/celesta jingle colour, a "doo" on "Hot Lotto", a wink on "ticket", a soft
stab on "camera filmed"), draw (a climbing pulse from "draw", the dings, a hit and brass FANFARE on "Sixteen" and a
bigger one on "million"), problem (a stop-time stab on "problem", the caper slower, bassoon on "show your face", a wink
on "claim the lottery"), lawyer (pizz ticking that accelerates from "less than two hours" to a stab on "deadline",
a muted-brass strut on "New York lawyer", glock on "Belize", tremolo on "Who owned it?", a stab on "wouldn't say"),
refused (a cold pad, a sour stab on "refused", a low fall to "never paid"), NEAR-SILENCE from the end of "...never
paid." to "online" (mixep.py gates the music to zero), video (a HARD low hit on "online", a dark drone, a rising pulse
to a stab on "recognised" and a hit on "voice"), more (a hit and crash on "arrested", a dark investigative pulse, a
stab on each state, a low brass on "brother"), court (low pad, a stab on "admitted", the LOW BRASS hit on "twenty five
years"), payoff (the caper returns faint and stops on "caught", a low hit on "camera", a tremolo under the question,
the final STING right after the last word "ticket?").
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
SQLEAD, SAWPAD, BSN, OBOE, GLOCK = 80, 90, 70, 68, 9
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
rng = np.random.default_rng(16)

# ---------------- orchestra helpers (013-014, in E minor) ----------------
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
def fanfare(t, keys, g=1.0, step=0.12):
    for k, key in enumerate(keys): n(t + k * step, TPT, key, 112, 0.9, 0.24 * g); n(t + k * step, BRASS, key - 12, 105, 0.9, 0.18 * g)
EM, CM, AM, BM, FM, DIM = [52, 55, 59], [48, 52, 55], [57, 60, 64], [54, 59, 63], [53, 57, 60], [52, 55, 58]

def wink(t, g=1.0):   # a muted-trumpet "doo-dah" wink
    n(t, MUTE, 71, 95, 0.2, 0.22 * g); n(t + 0.2, MUTE, 76, 100, 0.5, 0.22 * g)

# ---------------- tone-built LOTTERY motif (motif.wav) ----------------
def _glide(f0, f1, dur, dec, harm=(1.0, 0.15), att=0.002, curve=0.03):
    L = int(dur * SR); t = np.arange(L) / SR; f = f1 + (f0 - f1) * np.exp(-t / curve); ph = 2 * np.pi * np.cumsum(f) / SR
    y = sum(a * np.sin((k + 1) * ph) for k, a in enumerate(harm)) * np.exp(-t / dec)
    return y * np.minimum(1, t / att) * np.clip((dur - t) / 0.01, 0, 1)
def bell(f, dur=0.5, dec=0.2):
    L = int(dur * SR); t = np.arange(L) / SR
    y = np.sin(2 * np.pi * f * t) * np.exp(-t / dec) + 0.35 * np.sin(2 * np.pi * 2.0 * f * t) * np.exp(-t / (dec * 0.6)) + 0.12 * np.sin(2 * np.pi * 2.76 * f * t) * np.exp(-t / (dec * 0.3))
    return y * np.minimum(1, t / 0.0015) * np.clip((dur - t) / 0.01, 0, 1)
def _modes(spec, dur, att=0.0006):
    L = int(dur * SR); t = np.arange(L) / SR; y = np.zeros(L)
    for f, a, d in spec: y += a * np.sin(2 * np.pi * f * t + rng.random() * 6) * np.exp(-t / d)
    y *= np.minimum(1, t / att); return y / (np.abs(y).max() + 1e-9)
DINGS = []   # (time, kind) for the report
def ding(t, p=1.0, g=1.0):
    """a WINNING NUMBER: a bright bell with a chime a fifth and an octave up (a game-show ding), a tiny sparkle on top"""
    if t is None: return
    DINGS.append((round(t, 2), 'ding'))
    put(mot, bell(1318.5 * p, 0.9, 0.32) * 0.5, t, g); put(mot, bell(1975.5 * p, 1.0, 0.36) * 0.38, t + 0.012, g)
    put(mot, bell(2637.0 * p, 0.5, 0.12) * 0.16, t + 0.03, g)
def hotball(t, g=1.0):
    """the HOT BALL (the last, red number): a quick rising glide into a double ding with a low bell under it"""
    DINGS.append((round(t, 2), 'hotball'))
    put(mot, _glide(880, 1760, 0.18, 0.3, (1.0, 0.2), att=0.03, curve=0.06) * np.hanning(int(0.18 * SR)) * 0.35, t - 0.1, g)
    put(mot, bell(1760.0, 1.4, 0.5) * 0.55, t + 0.05, g); put(mot, bell(2217.5, 1.4, 0.5) * 0.45, t + 0.06, g)
    put(mot, bell(880.0, 1.6, 0.6) * 0.4, t + 0.05, g); put(mot, bell(2637.0, 1.2, 0.4) * 0.3, t + 0.16, g)
def jackpot(t, g=1.0, n_=8, shower=0):
    """the JACKPOT: a rising chime fanfare (E major), then a shower of high chimes for the big money"""
    DINGS.append((round(t, 2), f'jackpot x{n_}+{shower}'))
    for k, f in enumerate([1318.5, 1661.2, 1975.5, 2637.0, 3322.4, 3951.1, 2637.0, 3322.4][:n_]): put(mot, bell(f, 1.0, 0.35) * 0.4, t + k * 0.07, g)
    for k in range(shower):
        put(mot, bell(float(rng.choice([2637.0, 2959.9, 3322.4, 3951.1, 4434.9])) * rng.uniform(0.995, 1.005), 0.5, 0.1) * rng.uniform(0.12, 0.26),
            t + 0.5 + k * rng.uniform(0.04, 0.08), g)
def sour(t, g=1.0, size=1.0):
    """the SOUR ding: the same bell low, a semitone rub, falling, over a sub (the win turning bad)"""
    DINGS.append((round(t, 2), f'sour x{size}'))
    f = 659.3 / 2
    put(mot, _glide(f * 1.03, f * 0.93, 1.5 * size, 0.55 * size, (1.0, 0.35, 0.12), curve=0.3) * 0.5, t, g)
    put(mot, _glide(f * 1.5 * 1.06, f * 1.414 * 0.97, 1.4 * size, 0.45 * size, (1.0, 0.25), curve=0.3) * 0.38, t + 0.02, g)
    put(mot, _glide(f / 4, f / 4 * 0.95, 1.8 * size, 0.6 * size, (1.0, 0.1), att=0.01, curve=0.3) * 0.55, t, g)

# ---------------- 016's figures ----------------
def caper(a, b, g=1.0, q=0.2, shift=0, wood=True, fest=False):
    """the CAPER: bouncing pizz in E minor with bassoon and clarinet blurts and a woodblock (sly, playful);
    fest adds a light glock/celesta jingle on the off-beats (the Christmas store)"""
    t = a; i = 0
    fig = [52, 59, 55, 59, 52, 58, 57, 55]
    while t < b - 0.05:
        e = env(t, a, b, 0.12) * g
        n(t, PIZZ, fig[i % 8] + shift, 100 if i % 2 == 0 else 78, 0.2, 0.5 * e)
        if i % 4 == 0: n(t, PIZZ, 40 + shift, 95, 0.3, 0.42 * e)
        if i % 8 == 3: n(t, BSN, int(rng.choice([47, 48, 50])) + shift, 100, 0.18, 0.28 * e)
        if i % 16 == 6: n(t, CLAR, int(rng.choice([71, 72, 74, 76])) + shift, 100, 0.16, 0.24 * e)
        if wood and i % 4 == 2: n(t, WOOD, 76, 90, 0.1, 0.08 * e)
        if fest and i % 2 == 1: n(t, GLOCK if i % 4 == 1 else CELESTA, [83, 88, 86, 83][(i // 2) % 4] + shift, 80, 0.2, 0.12 * e)
        t += q; i += 1
def doo(t, key=64, g=1.0):   # a muted-brass "doo"
    n(t, MUTE, key, 100, 0.35, 0.24 * g); n(t, BSN, key - 24, 95, 0.35, 0.2 * g)
def run(a, b, keys, prog=HARP, g=1.0):
    if b <= a: return
    for k, key in enumerate(keys): n(a + (b - a) * k / len(keys), prog, key, 92, 0.5, 0.24 * g)

# ---------------- cues ----------------
@guard
def c_hook():   # the caper; a stab on "cheating"; a wink on "cheated it"; the first ding + fanfare + hit on "jackpot"
    a = 0.05; b = BS('who') - 0.1; so = WT('hook', 'So'); jp = WT('hook', 'jackpot')
    caper(a, so - 0.05, 1.1); pad(a, so, [40, 47, 52], WPAD, 0.7)
    stab(WT('hook', 'cheating'), DIM, 0.4); n(WT('hook', 'cheating'), CLAR, 64, 92, 0.5, 0.2)
    n(so, PIZZ, 40, 100, 0.3, 0.5); wink(WT('hook', 'cheated'), 0.8); caper(WT('hook', 'it', -1), jp - 0.05, 0.9, 0.18)
    ding(jp + 0.02, 1.0, 0.9); hit(jp, 0.55); fanfare(jp, [64, 68, 71, 76], 0.45, 0.09)
    stab(WT('hook', 'himself'), EM, 0.45); pad(WT('hook', 'himself'), b, [40, 47, 52], TREM, 0.6)
@guard
def c_who():    # the caper; celesta on "computer security"; a soft ding on "winning"; a wink on "America"
    a = BS('who') - 0.05; b = BS('trick') - 0.05
    caper(a, b, 1.1); pad(a, b, [40, 47, 52], WPAD, 0.6)
    for k, key in enumerate([76, 79, 83]): n(WT('who', 'computer') + k * 0.12, CELESTA, key, 90, 0.5, 0.26)
    n(WT('who', 'security'), CLAR, 71, 95, 0.4, 0.2)
    ding(WT('who', 'winning'), 1.0, 0.5); wink(WT('who', 'America'), 0.8)
@guard
def c_trick():  # a cool glass-room pad; glock on "secret lines"; a stab on "weren't random"; the caper sneaks back; 3 soft dings
    a = BS('trick') - 0.05; b = BS('room') - 0.05; an = WT('trick', 'And'); he = WT('trick', 'He', -1)
    pad(a, an, [40, 47, 52, 59], WPAD, 0.9); arp(a + 0.1, an - 0.05, [64, 71, 76, 79], 0.28, CELESTA, 0.35)
    n(WT('trick', 'glass'), VIB, 83, 85, 1.0, 0.22)
    caper(an, he - 0.05, 0.8, 0.22, wood=False); pad(an, b, [40, 46, 52], TREM, 0.6)
    sl = WT('trick', 'secret'); [n(sl + k * 0.14, GLOCK, key, 90, 0.4, 0.2) for k, key in enumerate([76, 79, 82])]
    stab(WT('trick', 'werent'), DIM, 0.45); n(WT('trick', 'random', 2), BSN, 40, 100, 0.5, 0.3)
    caper(he, b, 0.9, 0.2); wink(WT('trick', 'advance'), 0.7)
    for k, w in enumerate(['work', 'them', 'out']): ding(WT('trick', w), 1.0 + 0.06 * k, 0.32)
@guard
def c_room():   # tremolo; pizz ticks like a clock; a stab on "Prosecutors"; a sly wink on "one second a minute"
    a = BS('room') - 0.05; b = BS('store') - 0.05; pr = WT('room', 'Prosecutors')
    pad(a, b, [40, 46, 52], TREM, 0.8); ticks(a + 0.1, pr, 0.5, [64, 59], 0.9)
    n(WT('room', 'clock'), CELESTA, 76, 90, 0.8, 0.24)
    stab(pr, DIM, 0.5); n(pr, TIMP, 40, 105, 0.5, 0.35)
    ticks(pr + 0.3, b, 1.0, [71], 0.8, prog=GLOCK)
    wink(WT('room', 'second'), 0.7); n(WT('room', 'minute'), BSN, 40, 100, 0.4, 0.28)
@guard
def c_store():  # the festive caper; a "doo" on "Hot Lotto"; a wink on "ticket"; a soft stab on "camera filmed"
    a = BS('store') - 0.05; b = BS('draw') - 0.05; ca = WT('store', 'camera')
    caper(a, ca - 0.05, 1.05, 0.2, fest=True); pad(a, ca, [40, 47, 52], WPAD, 0.6)
    doo(WT('store', 'Hot'), 64, 0.9); n(WT('store', 'Lotto'), MUTE, 69, 100, 0.4, 0.22); wink(WT('store', 'ticket') + 0.25, 0.7)
    stab(ca, [52, 55, 58], 0.35); pad(ca, b, [40, 46, 52], TREM, 0.7); ticks(ca + 0.2, b, 0.35, [64, 63], 0.6)
@guard
def c_draw():   # a climbing pulse from "draw"; five dings + hot ball; a hit and fanfare on "Sixteen", a bigger one on "million"
    a = BS('draw') - 0.05; b = BS('problem') - 0.05; ev = WT('draw', 'Every'); mt = WE('draw', 'matched'); tk = WT('draw', 'ticket')
    sx = WT('draw', 'Sixteen'); ml = WT('draw', 'million')
    pad(a, ev, [40, 47, 52], STR, 0.8); pulse(WT('draw', 'draw'), sx - 0.05, 108, [40, 41, 43, 45], 0.7, STR, accel=0.3, drums=True)
    for k in range(5): ding(ev + (mt - ev) * k / 5, 1.0 + 0.0595 * k, 0.7 + 0.05 * k)
    hotball(tk, 0.9); n(tk, VIB, 83, 95, 1.0, 0.25)
    hit(sx, 0.8); fanfare(sx, [64, 68, 71, 76], 0.6, 0.1); jackpot(sx + 0.05, 0.8, 6, 0)
    pulse(sx + 0.3, b - 0.1, 124, [45, 47], 0.75, STR, drums=True)
    hit(ml, 0.9); fanfare(ml, [68, 71, 76, 80], 0.65, 0.1); jackpot(ml + 0.03, 1.0, 8, 14)
    [n(ml, p, k, 112, 0.8, gg) for p, k, gg in [(BRASS, 56, 0.22), (BRASS, 59, 0.2), (TBN, 40, 0.26)]]
@guard
def c_problem():# a stop-time stab on "problem"; the caper slower; bassoon on "face"; a wink on "claim the lottery"
    a = BS('problem') - 0.05; b = BS('lawyer') - 0.05; pb = WT('problem', 'problem'); an = WT('problem', 'And')
    pad(a, pb, [40, 47, 52], STR, 0.6)
    stab(pb, DIM, 0.55); n(pb, TIMP, 40, 110, 0.5, 0.4)
    caper(WT('problem', 'To'), an - 0.05, 0.8, 0.24, wood=False); pad(pb + 0.3, b, [40, 46, 52], TREM, 0.6)
    n(WT('problem', 'face'), BSN, 40, 105, 0.4, 0.32); n(WT('problem', 'face') + 0.25, BSN, 39, 100, 0.5, 0.28)
    caper(an, b, 0.9, 0.2); doo(WT('problem', 'boss'), 64, 0.7); wink(WT('problem', 'claim'), 0.8)
@guard
def c_lawyer(): # ticking that accelerates to "deadline"; a muted-brass strut on "New York lawyer"; glock on "Belize"; tremolo on "Who"
    a = BS('lawyer') - 0.05; b = BS('refused') - 0.05; ls = WT('lawyer', 'less'); dl = WT('lawyer', 'deadline'); wh = WT('lawyer', 'Who')
    pad(a, ls, [40, 47, 52], WPAD, 0.6); caper(a, ls - 0.05, 0.6, 0.26, wood=False)
    ticks(ls, dl, 0.32, [64, 65], 1.0, accel=0.9); pad(ls, dl, [40, 46, 52], TREM, 0.8)
    stab(dl, DIM, 0.55); n(dl, TIMP, 40, 115, 0.6, 0.45)
    nw = WT('lawyer', 'New'); [n(nw + k * 0.2, MUTE, key, 100, 0.22, 0.22) for k, key in enumerate([64, 67, 71, 69])]; caper(nw, wh - 0.05, 0.8, 0.2)
    bz = WT('lawyer', 'Belize'); [n(bz + k * 0.12, GLOCK, key, 90, 0.4, 0.18) for k, key in enumerate([76, 80, 83])]
    pad(wh, b, [40, 46, 52], TREM, 0.9); n(wh, CLAR, 64, 90, 0.5, 0.18)
    stab(WT('lawyer', 'say'), EM, 0.45); n(WT('lawyer', 'say'), BSN, 40, 100, 0.5, 0.3)
@guard
def c_refused():# a cold pad; a sour stab and sour ding on "refused"; a low fall to "never paid"; then the hush
    a = BS('refused') - 0.05; rf = WT('refused', 'refused'); end = WE('refused', 'paid')
    pad(a, end, [40, 47, 52], STR, 0.8); n(a, CELLO, 40, 85, max(0.5, rf - a), 0.24)
    stab(rf, [52, 55, 58], 0.6); n(rf, TIMP, 35, 115, 0.8, 0.45); sour(rf + 0.03, 0.9, 1.0)
    run(WT('refused', 'jackpot'), WT('refused', 'paid'), [64, 63, 59, 58, 55], PIZZ, 0.9); n(WT('refused', 'paid'), CBASS, 28, 100, 0.8, 0.35)
@guard
def c_video():  # (near-silence until "online", gated in mixep.py) a HARD low hit on "online"; dark pulse to "recognised"; hit on "voice"
    on = WT('video', 'online'); rc = WT('video', 'recognised'); vc = WT('video', 'voice'); b = BS('more') + 0.3
    hit(on, 1.1); stab(on, DIM, 0.8); n(on, TAIKO, 40, 127, 0.6, 0.4); n(on, TBN, 28, 115, 1.5, 0.35); n(on, CHOIR, 52, 100, 1.4, 0.16)
    pad(on + 0.2, b, [40, 46, 52], TREM, 1.0); n(on + 0.2, CELLO, 40, 90, max(0.5, b - on), 0.3)
    pulse(WT('video', 'within'), rc - 0.05, 96, [40, 40, 41, 43], 0.7, STR, accel=0.4)
    stab(rc, EM, 0.6); n(rc, CHOIR, 64, 95, 1.0, 0.13)
    n(WT('video', 'knew'), CELESTA, 70, 85, 0.6, 0.22); hit(vc, 0.8); stab(vc, DIM, 0.6)
@guard
def c_more():   # a hit and crash on "arrested"; a dark investigative pulse; a stab and a small sour ding on each state; brass on "brother"
    a = BS('more') - 0.05; b = BS('court') - 0.05; ar = WT('more', 'arrested'); th = WT('more', 'Then')
    hit(ar, 0.9); stab(ar, DIM, 0.75); drum(ar, CRASH, 115, 0.28); n(ar, TAIKO, 40, 127, 0.6, 0.35)
    pad(ar, b, [40, 46, 52], STR, 0.9); pulse(th, b - 0.05, 104, [40, 41, 43, 41], 0.75, STR, accel=0.25, drums=True)
    for k, w in enumerate(['Colorado', 'Wisconsin', 'Kansas', 'Oklahoma']):
        t = WT('more', w); stab(t, [52, 55, 58], 0.28 + 0.06 * k); sour(t + 0.03, 0.35 + 0.08 * k, 0.5)
    br = WT('more', 'brother'); [n(br, p, k, 110, 0.9, gg) for p, k, gg in [(TBN, 40, 0.3), (HORN, 52, 0.22)]]
@guard
def c_court():  # low pad; a stab on "admitted"; glock on "predict the winning numbers"; the LOW BRASS hit + big sour ding on "twenty five years"
    a = BS('court') - 0.05; b = BS('payoff') - 0.05; ad = WT('court', 'admitted'); tw = WT('court', 'twenty')
    pad(a, tw, [40, 47, 52], STR, 1.3); pad(a, tw, [28, 40], CBASS, 1.0); n(a, CHOIR, 52, 80, max(0.5, tw - a), 0.13)
    stab(ad, EM, 0.6)
    ticks(WT('court', 'He', 2), WT('court', 'judge'), 0.45, [40, 47], 1.3)
    wn = WT('court', 'winning'); [n(wn + k * 0.13, GLOCK, key, 85, 0.4, 0.14) for k, key in enumerate([76, 79, 83])]
    hit(tw, 1.4); n(tw, TIMP, 35, 127, 1.2, 0.8); [n(tw, p, k, 120, 2.8, gg) for p, k, gg in [(TBN, 40, 0.55), (TUBA, 28, 0.6), (TBN, 47, 0.45), (HORN, 52, 0.4), (BRASS, 40, 0.4)]]
    sour(WT('court', 'years') + 0.05, 0.9, 1.2)
    pad(WT('court', 'years') + 0.3, b + 0.2, [40, 46, 52, 55], TREM, 1.0)
@guard
def c_payoff(): # the caper faint, stops on "caught"; a low hit on "camera"; a tremolo under the question; the final STING after "ticket?"
    a = BS('payoff') - 0.05; cg = WT('payoff', 'caught'); cm = WT('payoff', 'camera'); wo = WT('payoff', 'Would'); lw = LASTW('payoff')
    cd = max(lw['s'] + 0.12, lw['e'] - 0.05)   # the sting lands as the last word finishes, so it never masks it
    caper(a, cg - 0.03, 0.75, 0.2); n(WT('payoff', 'guarded'), CELESTA, 83, 85, 0.6, 0.2)
    stab(cg, DIM, 0.45); hit(cm, 0.7); stab(cm, EM, 0.5)
    pad(cm + 0.2, cd, [40, 46, 52], TREM, 1.0); n(cm + 0.2, CELLO, 40, 85, max(0.5, cd - cm - 0.2), 0.26)
    n(wo, CLAR, 64, 85, 0.4, 0.16); n(WT('payoff', 'claiming'), CLAR, 67, 85, 0.5, 0.16)
    hit(cd, 0.9); stab(cd, EM, 0.75); n(cd, CHOIR, 64, 105, 2.0, 0.16); drum(cd, CRASH, 110, 0.22)
    [n(cd, p, k, 112, 2.6, gg) for p, k, gg in [(TBN, 28, 0.26), (TUBA, 28, 0.24), (HORN, 52, 0.18), (TPT, 71, 0.13)]]
    sour(cd + 0.02, 0.9, 1.3)

mix = reverb(out, SR, 1.6, 0.22)[: int(T_END * SR)]; mix /= np.abs(mix).max() + 1e-9
sf.write(f'{here}/music.wav', mix.astype(np.float32), SR)
mb = reverb(mot, SR, 1.4, 0.2)[: int(T_END * SR)]; mb /= np.abs(mb).max() + 1e-9
sf.write(f'{here}/motif.wav', mb.astype(np.float32), SR); print('music', round(len(mix) / SR, 1), 's + lottery motif stem')
print('lottery dings:', DINGS)
