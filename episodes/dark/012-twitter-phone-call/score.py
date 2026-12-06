"""Original suspense/hacker score for dark story 012 "A Teenager Hacked Twitter With A Phone Call" (Graham Ivan
Clark, the July 2020 Twitter hack). Music arm: suspense. Built from 011's score.py (same contract and timing helpers).
Writes two stems:
  music.wav   the score (GeneralUser GS via pipeline/sf2.py), E minor, synth-led (hacker groove, square-lead arps)
  motif.wav   the tone-built NOTIFICATION PING motif and the coins, placed above the score by mixep.py:
                hook   one lone ping on "accounts" (a taste of what is coming)
                tweets ONE ping per famous name, each a step higher: Elon, Bill, Barack, Joe, Apple
                chaos  a flood of pings from "About a hundred and thirty accounts" that climbs to ~26 a second and is
                       cut dead on "stops" (mixep.py drops the lock CLUNK there)
                money  a coin trickle from "send" to "gang", a cash-register CHA-CHING on "dollars"
                end    one last, slower ping on the final word "door"
Cues: hook (tremolo pad, a quiet square-lead arp, a stab on "Earth", a low hit on "phone call"), who (the hacker
groove: synth bass, kick, clap, hats, warm pad, an arp from "hacker"), trick (a woodblock clock that tightens to a stab
on "phone", a tremolo pulse while he calls round, a sly clarinet on "fix it"), fake (a hit on "fake", a pulse that
accelerates to "buzzes", a sly stab on "tap yes"), keys (a rising pad and choir from "secret", a dark brass hit on
"Graham"), tweets (a driving pulse with drums from "start", a rising stab on every name), chaos (it accelerates, then
stops DEAD on "stops" with a hit and a held tremolo), money (the groove struts back with a muted trumpet lick on
"dollars", ending at "gang"), NEAR-SILENCE from the end of "gang" to the end of "trail", turn (one low note after
"trail", a stab on "Kirk", a hit on "Graham"), arrest (a low timpani tread, a brass stab on "mastermind"), bail (tiptoe
pizz, then comic chaos from "Pranksters": squeaky clarinet and bassoon blurts, cut dead on "down"), court (low pad,
low brass on "three years"), end (the groove returns, drops out on "teenager", a final hit on "door").
Everything is keyed to beat ids and words (WT) with fallbacks, so a new timeline (Chatterbox) never breaks it.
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
rng = np.random.default_rng(12)

# ---------------- tone-built COIN motif ----------------
def coin(f=2350.0, dur=0.55, sour=False):
    """one coin landing: a bright inharmonic metal ring (free-plate partials), a tiny strike, a short bounce"""
    L = int(dur * SR); t = np.arange(L) / SR; y = np.zeros(L)
    parts = [(1.0, 1.0, 0.22), (2.32, 0.55, 0.12), (3.86, 0.3, 0.07), (5.1, 0.16, 0.04)]
    if sour: parts = [(1.0, 1.0, 0.25), (1.06, 0.8, 0.25), (2.21, 0.4, 0.1)]   # a beating, detuned pair: wrong
    for r, a, d in parts:
        if f * r < 9000: y += a * np.sin(2 * np.pi * f * r * t + rng.random() * 6) * np.exp(-t / d)
    b = int(0.07 * SR)   # the bounce: a quieter second strike
    if L > b: y[b:] += 0.35 * y[:L - b]
    return y * np.minimum(1, t / 0.0006) * 0.6
COINF = [1975.5, 2217.5, 2349.3, 2637.0, 2793.8, 3136.0]
def coins(a, b, r0, r1, g=1.0):
    """a cascade: coins whose rate climbs r0 -> r1 per second, ends at b"""
    t = a
    while t < b:
        x = (t - a) / max(0.1, b - a); r = r0 + (r1 - r0) * x
        put(mot, coin(COINF[int(rng.integers(len(COINF)))] * rng.uniform(0.97, 1.03)), t, g * rng.uniform(0.45, 0.8) * env(t, a, b, 0.15))
        t += rng.uniform(0.6, 1.4) / max(0.5, r)
def chaching(t, g=1.0):
    """a cash register: the drawer 'ka' (a low damped knock) then the 'CHING' bell (two bright bell partials)"""
    L = int(1.6 * SR); tt = np.arange(L) / SR; y = np.zeros(L)
    for f, a, d in [(180, 0.9, 0.03), (420, 0.5, 0.02), (1100, 0.3, 0.008)]: y += a * np.sin(2 * np.pi * f * tt) * np.exp(-tt / d)
    s = int(0.11 * SR); u = tt[:L - s]
    for f, a, d in [(2093.0, 1.0, 0.5), (2637.0, 0.8, 0.45), (2093.0 * 2.76, 0.25, 0.12), (3136.0, 0.4, 0.3)]: y[s:] += a * np.sin(2 * np.pi * f * u) * np.exp(-u / d)
    put(mot, y * np.minimum(1, tt / 0.0008) * 0.6, t - 0.11, g)
def one(t, g=0.8, k=0): put(mot, coin(COINF[k % len(COINF)]), t, g)

# ---------------- orchestra helpers ----------------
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
def groove(a, b, bpm, bass, g=1.0, pad_ch=None):
    """the dark-web market groove: synth bass in eighths, kick on 1 and 3, a clap on 2 and 4, closed hats"""
    q = 60 / bpm; t = a; i = 0
    while t < b - 0.05:
        e = env(t, a, b, 0.15) * g; k = bass[(i // 8) % len(bass)]
        n(t, SYNBASS, k if i % 8 not in (3, 6) else k + 12, 100 if i % 2 == 0 else 80, q * 0.4, 0.3 * e)
        if i % 4 == 0: drum(t, KICK, 110, 0.32 * e)
        if i % 4 == 2: drum(t, CLAP, 80, 0.14 * e)
        drum(t, HAT, 70 if i % 2 else 90, 0.09 * e)
        t += q / 2; i += 1
    if pad_ch: pad(a, b, pad_ch, WPAD, 1.1 * g)
def lounge(a, b, bpm, g=1.0):
    """the swagger: a walking acoustic bass, ride cymbal swing, Rhodes chords on 2 and 4, a muted trumpet lick"""
    q = 60 / bpm; t = a; i = 0
    walk = [40, 43, 45, 46, 47, 45, 43, 42, 40, 43, 45, 47, 48, 47, 45, 43]
    chords = [[52, 55, 59, 62], [52, 55, 59, 62], [57, 60, 64, 67], [54, 57, 60, 64]]
    while t < b - 0.05:
        e = env(t, a, b, 0.2) * g
        n(t, ABASS, walk[i % len(walk)], 100, q * 0.9, 0.42 * e)
        drum(t, RIDE, 85, 0.11 * e); drum(t + q * 0.66, RIDE, 60, 0.06 * e)
        if i % 2 == 1:
            drum(t, HAT if i % 4 == 1 else RIM, 70, 0.07 * e)
            for k in chords[(i // 4) % len(chords)]: n(t, EPIANO, k, 85, q * 0.7, 0.07 * e)
        if i % 8 == 0: drum(t, KICK, 90, 0.2 * e)
        t += q; i += 1
def fanfare(t, keys, g=1.0, step=0.12):
    for k, key in enumerate(keys): n(t + k * step, TPT, key, 112, 0.9, 0.24 * g); n(t + k * step, BRASS, key - 12, 105, 0.9, 0.18 * g)

SQLEAD, SAWPAD, BSN, OBOE = 80, 90, 70, 68
# ---------------- tone-built NOTIFICATION PING ----------------
def ping(f=1318.5, g=1.0):
    """a social-app notification 'pop': a fast upward bloop into a round sine note, then a soft fifth above"""
    L = int(0.32 * SR); t = np.arange(L) / SR
    fr = f * (0.62 + 0.38 * np.minimum(1, t / 0.022)); ph = 2 * np.pi * np.cumsum(fr) / SR
    y = (np.sin(ph) + 0.18 * np.sin(2 * ph)) * np.exp(-t / 0.07)
    s = int(0.055 * SR); u = t[:L - s]; y[s:] += 0.55 * np.sin(2 * np.pi * f * 1.498 * u) * np.exp(-u / 0.09)
    return y * np.minimum(1, t / 0.0015) * 0.7 * g
PINGF = [1046.5, 1174.7, 1318.5, 1396.9, 1568.0, 1760.0, 2093.0]
def flood(a, b, r0, r1, g=1.0):
    """a flood of notifications: rate climbs r0 -> r1 per second, pitches all over the scale, cut dead at b"""
    t = a
    while t < b:
        x = (t - a) / max(0.1, b - a); r = r0 + (r1 - r0) * x ** 1.4
        c = ping(PINGF[int(rng.integers(len(PINGF)))] * rng.choice([1, 1, 0.5, 2 / 1.5]), 1)
        cut_ = int(max(0, b - t) * SR)
        if cut_ < len(c): c = c[:cut_]; c[-min(len(c), 48):] *= np.linspace(1, 0, min(len(c), 48))
        put(mot, c, t, g * rng.uniform(0.4, 0.8) * (0.6 + 0.4 * x)); t += rng.uniform(0.6, 1.4) / max(0.5, r)

# ---------------- cues ----------------
@guard
def c_hook():   # cold open: tremolo pad, a quiet square-lead arp, a ping on "accounts", stab on "Earth", hit on "phone call"
    a, b = 0.05, BS('who') - 0.12; ph = WT('hook', 'phone')
    hit(a, 0.55); pad(a, b, [40, 47, 52], TREM, 0.9)
    arp(a + 0.1, WT('hook', 'Earth') + 0.3, [64, 71, 67, 76, 71, 67], 0.19, SQLEAD, 0.35)
    put(mot, ping(1318.5), WT('hook', 'accounts') + 0.1, 0.7)
    stab(WT('hook', 'Earth'), [52, 55, 59], 0.6)
    pad(WT('hook', 'All'), ph, [40, 46, 52], STR, 1.0); ticks(WT('hook', 'All'), ph, 0.3, [64, 63], 0.8)
    hit(ph, 0.9); stab(ph, [52, 55, 58], 0.8); n(ph, CELLO, 40, 90, 1.4, 0.3)
@guard
def c_who():    # the hacker groove: synth bass, kick, clap, hats under a warm pad; a square arp from "hacker"
    a, b = BS('who') - 0.05, BS('trick') - 0.05
    groove(a, b, 94, [40, 40, 43, 38], 1.2, [52, 55, 59])
    stab(WT('who', 'Graham'), [52, 55, 59], 0.45)
    arp(WT('who', 'hacker'), b, [76, 71, 67, 71, 74, 71], 0.16, SQLEAD, 0.32)
@guard
def c_trick():  # a woodblock clock tightening to "phone"; a tremolo pulse while he calls; a sly clarinet on "fix it"
    a, b = BS('trick') - 0.05, BS('fake') - 0.05; ph = WT('trick', 'phone'); s = WT('trick', 'says')
    pad(a, ph, [40, 47, 52], STR, 0.8); ticks(a, ph, 0.5, [76, 76], 0.8, WOOD, accel=0.9)
    stab(WT('trick', 'breaking'), [52, 53, 59], 0.45)
    hit(ph, 0.7); stab(ph, [52, 55, 59], 0.6)
    pulse(WT('trick', 'calls'), s, 104, [40, 40, 41, 40], 0.65, TREM)
    n(WT('trick', 'fix'), CLAR, 59, 92, 0.4, 0.3); n(WT('trick', 'fix') + 0.22, CLAR, 64, 95, 0.8, 0.3)
    ticks(s, b, 0.3, [64, 62, 59, 58, 55, 58], 0.85)
    stab(WT('trick', 'sends'), [52, 55, 58], 0.55)
@guard
def c_fake():   # a hit on "fake"; a pulse that accelerates to "buzzes"; a sly stab on "tap yes"
    a, b = BS('fake') - 0.05, BS('keys') - 0.05; fk = WT('fake', 'fake'); bz = WT('fake', 'buzzes'); tp = WT('fake', 'tap')
    pad(a, fk, [40, 47, 52], TREM, 0.8)
    hit(fk, 0.9); stab(fk, [52, 55, 58], 0.8)
    pulse(WT('fake', 'Every'), bz, 112, [40, 40, 41, 43], 0.8, STR, accel=0.3, drums=True)
    pad(bz, b, [40, 46, 52], TREM, 1.0); n(bz, TIMP, 40, 90, 0.5, 0.35)
    stab(tp, [52, 56, 59], 0.5); n(WT('fake', 'him'), CLAR, 52, 90, 1.0, 0.28)
@guard
def c_keys():   # a rising pad and choir from "secret"; a dark brass hit on "now, so can Graham"
    a, b = BS('keys') - 0.05, BS('tweets') - 0.05; sc = WT('keys', 'secret'); g_ = WT('keys', 'Graham')
    pad(a, sc, [40, 47, 52], STR, 0.8)
    pad(sc, g_, [40, 47, 52, 55], STR, 1.1); n(sc, CHOIR, 64, 90, max(0.5, g_ - sc), 0.16)
    arp(sc, g_, [76, 79, 83, 79, 88, 83], 0.2, CELESTA, 0.55)
    stab(WT('keys', 'Now'), [52, 55, 59], 0.5)
    hit(g_, 1.0); stab(g_, [52, 55, 58, 64], 0.9); n(g_, TBN, 28, 110, 1.2, 0.3)
@guard
def c_tweets(): # from "start" a driving pulse with drums; a rising stab under every famous name; a sly tick on the scam
    a, b = BS('tweets') - 0.05, BS('chaos') - 0.05; st = WT('tweets', 'start')
    pad(a, st, [40, 47, 52], TREM, 0.9); ticks(a, st, 0.35, [64, 63], 0.7)
    hit(st, 0.8)
    pulse(st, b, 120, [40, 40, 41, 43], 0.85, STR, drums=True)
    arp(st, b, [76, 71, 67, 71], 0.125, SQLEAD, 0.22)
    for k, (nm, ch) in enumerate([('Elon', [52, 55, 59]), ('Bill', [53, 57, 60]), ('Barack', [55, 59, 62]),
                                  ('Joe', [57, 60, 64]), ('Apple', [59, 62, 66])]):
        t = WT('tweets', nm); stab(t, ch, 0.45 + 0.08 * k); put(mot, ping(PINGF[k]), t - 0.04, 0.7 + 0.05 * k)
    n(WT('tweets', 'thousand'), CLAR, 64, 92, 0.5, 0.25); n(WT('tweets', 'two'), CLAR, 71, 95, 0.9, 0.25)
@guard
def c_chaos():  # the flood: an accelerating pulse that stops DEAD on "stops"; a hit; a held tremolo after
    a, b = BS('chaos') - 0.05, BS('money') - 0.05; sp = WT('chaos', 'stops')
    pulse(a, sp - 0.03, 124, [40, 41, 40, 43], 1.0, STR, accel=0.45, drums=True)
    pad(a, sp - 0.03, [40, 46, 52], TREM, 0.8)
    stab(WT('chaos', 'panics'), [52, 55, 58], 0.6)
    flood(WT('chaos', 'About'), sp - 0.02, 3, 26, 0.85)
    hit(sp, 1.1); stab(sp, [52, 55, 58], 0.9)
    pad(sp + 0.3, b, [40, 46, 52, 55], TREM, 1.1); n(sp + 0.3, CHOIR, 58, 85, max(0.5, b - sp - 0.3), 0.14)
@guard
def c_money():  # the groove struts back; coins from "send", a muted-trumpet lick + CHA-CHING on "dollars"; ends at "gang"
    a, e = BS('money') - 0.05, WE('money', 'gang') - 0.05; d = WT('money', 'dollars')
    groove(a, e, 100, [40, 40, 43, 45], 1.0, [52, 55, 59])
    coins(WT('money', 'send'), e, 3, 14, 0.8); chaching(d, 0.9)
    for k, key in enumerate([71, 74, 76, 79]): n(d + 0.1 + k * 0.1, MUTE, key, 100, 0.4, 0.2)
@guard
def c_turn():   # after the near-silence: one low note after "trail", tremolo from "Two", a stab on "Kirk", a hit on "Graham"
    tr = WE('turn', 'trail'); b = BS('arrest') - 0.05; k_ = WT('turn', 'Kirk'); g_ = WT('turn', 'Graham')
    n(tr, PIANO, 28, 92, 2.6, 0.6); n(tr, CELLO, 40, 85, 2.4, 0.35)
    pad(tr + 0.4, k_, [40, 46, 52], TREM, 1.0)
    ticks(WT('turn', 'chats'), k_, 0.42, [52, 53], 0.8)
    stab(k_, [52, 55, 58], 0.75); hit(g_, 1.0); stab(g_, [52, 55, 58], 0.9)
    pad(g_ + 0.2, b, [40, 46, 52, 55], STR, 1.0)
@guard
def c_arrest(): # a low timpani tread under the street, a stab after the knocks, brass on "mastermind"
    a, b = BS('arrest') - 0.05, BS('bail') - 0.05; kn = WT('arrest', 'knock'); m_ = WT('arrest', 'mastermind')
    pad(a, b, [40, 47, 52], STR, 0.8)
    t = a; i = 0
    while t < kn - 0.1: n(t, TIMP, 40 if i % 2 == 0 else 35, 90, 0.4, 0.3 * env(t, a, kn, 0.2)); t += 0.5; i += 1
    stab(WE('arrest', 'door') + 0.05, [52, 55, 58], 0.55)
    hit(m_, 0.9); stab(m_, [52, 55, 58], 0.8); n(m_, TBN, 28, 110, 1.2, 0.3)
@guard
def c_bail():   # tiptoe pizz to "Pranksters"; then comic chaos (squeaky clarinet and bassoon blurts); cut dead on "down"
    a, b = BS('bail') - 0.05, BS('court') - 0.05; pr = WT('bail', 'Pranksters'); dn = WT('bail', 'down')
    q = 0.26; t = a; i = 0
    while t < pr - 0.05:
        n(t, PIZZ, [52, 59, 55, 59, 52, 58, 55, 58][i % 8], 100 if i % 2 == 0 else 80, 0.2, 0.55 * env(t, a, pr, 0.2))
        if i % 4 == 0: n(t, PIZZ, 40, 95, 0.3, 0.4 * env(t, a, pr, 0.2))
        t += q; i += 1
    n(WT('bail', 'public'), CLAR, 64, 90, 0.7, 0.25)
    t = pr; i = 0
    while t < dn - 0.15:
        p = [CLAR, BSN, OBOE, PIZZ][int(rng.integers(4))]; k = int(rng.choice([55, 58, 61, 66, 70, 73, 47, 43]))
        n(t, p, k, 105, 0.15, 0.22 * env(t, pr, dn, 0.1)); t += rng.uniform(0.12, 0.3); i += 1
    pad(pr, dn, [40, 46, 52], TREM, 0.8)
    n(dn, PIANO, 28, 95, 1.5, 0.5); n(dn, CBASS, 28, 95, 1.2, 0.3)
@guard
def c_court():  # the courtroom: low pad and ticks, a stab on "guilty", low brass on "three years", a hanging chord
    a, b = BS('court') - 0.05, BS('end') - 0.05; y = WT('court', 'three')
    pad(a, y, [40, 47, 52], STR, 1.2); n(a, CHOIR, 52, 80, max(0.5, y - a), 0.12); ticks(a, WT('court', 'guilty'), 0.55, [40, 47], 1.2)
    stab(WT('court', 'guilty'), [52, 55, 59], 0.6)
    hit(y, 0.9); [n(y, p, k, 112, 2.2, gg) for p, k, gg in [(TBN, 28, 0.35), (TUBA, 28, 0.35), (TBN, 35, 0.3), (HORN, 40, 0.25)]]
    pad(WT('court', 'juvenile'), b, [40, 46, 52, 55], TREM, 1.3)
@guard
def c_end():    # the hacker groove returns; it drops out on "teenager"; ticks; a final hit and one last ping on "door"
    a, tg = BS('end') - 0.05, WT('end', 'teenager') - 0.05; d = WT('end', 'door', -1)
    groove(a, tg, 94, [40, 40, 43, 38], 0.8, [52, 55, 59])
    arp(a, tg, [76, 71, 67, 71], 0.16, SQLEAD, 0.25)
    stab(WT('end', 'team'), [52, 55, 59], 0.5)
    pad(tg, d, [40, 46, 52], TREM, 1.0); ticks(tg, d, 0.4, [64, 62, 59, 58], 0.8)
    hit(d, 1.0); stab(d, [52, 55, 58], 0.9); n(d, CELLO, 40, 90, 2.5, 0.3); put(mot, ping(1046.5), d + 0.05, 0.9)

mix = reverb(out, SR, 1.6, 0.22)[: int(T_END * SR)]; mix /= np.abs(mix).max() + 1e-9
sf.write(f'{here}/music.wav', mix.astype(np.float32), SR)
mb = reverb(mot, SR, 1.4, 0.2)[: int(T_END * SR)]; mb /= np.abs(mb).max() + 1e-9
sf.write(f'{here}/motif.wav', mb.astype(np.float32), SR); print('music', round(len(mix) / SR, 1), 's + ping/coin motif stem')
