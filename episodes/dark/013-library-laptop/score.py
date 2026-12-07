"""Original suspense score for dark story 013 "The Dark Web King Was Caught By A Fake Argument" (Ross Ulbricht, Silk
Road; the Glen Park library arrest, 1 Oct 2013). Music arm: suspense. Built from 012's score.py (same contract and
timing helpers), a tone lower (D minor) and cooler/quieter: synth pads and a soft square-lead arp, less brass.
Writes two stems:
  music.wav   the score (GeneralUser GS via pipeline/sf2.py), D minor, synth-led
  motif.wav   the tone-built LAPTOP SCREEN motif (placed above the score by mixep.py, which adds the physical lid
              snap and the heavy lock CLUNK at the same words):
                hook    one soft "logged in" blip on "open"
                lock    the ENCRYPT motif on "locks": a scramble of blips, three falling notes, a low "dunn";
                        the LOGIN motif (two rising notes) on "logged in"
                plan    a shorter encrypt motif on "lid" (the slam he would do)
                library the login motif on "logs in"
                grab    a held, brighter login on "Still logged in" (they have it, unlocked)
                end     the biggest encrypt motif on "lock", and a last small one after "argue" (too late)
Cues: hook (tremolo pad, a quiet square arp, a stab on "argument", a low hit on "open"), who (a cool synth groove:
synth bass, soft kick and hats under a warm pad, an arp from "Silk", a little pirate brass fanfare on "Dread Pirate
Roberts", a sly clarinet on "nobody"), lock (a woodblock clock that tightens from "moment" to "shuts", a hit and low
choir on "locks", a pizz pulse from "catch"), slip (investigative pizz and celesta on "Altoid", a rising choir from
"His", a hit on "Gmail"), ids (a pulse from "border" that stops on "His." with a hit, a timpani tread under the
knock, a sly stab on "questions"), plan (a stab on "burst", a hit on "slams", sly pizz on "wait, and watch", a celesta
lead-in on "public"), library (calm and cool: vibraphone and celesta over a warm pad, a soft heartbeat pulse from
"opens"; it ends with "Silk Road"), NEAR-SILENCE from the end of "...logs in to Silk Road." to "arguing" (mixep.py
gates it), turn (the SLY fake-drama cue from "arguing": bouncing pizz, bassoon and clarinet blurts, a stab on
"Loudly", a hold while he turns, a wink and a hit on "agents"), grab (a driving pulse from "slides", rising stabs on
each "Still", a brass-and-choir hit on "Everything"), court (low pad and ticks, a stab on "convicted", a LOW BRASS
hit on "life", a hanging tremolo), pardon (lighter but uneasy: vibraphone and celesta in F with a sour flat sixth,
a soft pizz pulse, a bright chord on "pardons", a rising arp on "walks free"), end (the groove returns faint, a hit
on "break", the sly figure reprised from "beaten", a final low hit on "argue").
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
rng = np.random.default_rng(13)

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
# D minor versions of the hits (012's are in E)
def hit(t, g=1.0):
    n(t, TIMP, 38, 122, 0.9, 0.85 * g); drum(t, KICK, 115, 0.45 * g)
    for k in [26, 38, 45]: n(t, TBN, k, 108, 0.8, 0.26 * g)
DM, BB, GM, AM, DIM = [50, 53, 57], [46, 50, 53], [55, 58, 62], [57, 61, 64], [50, 53, 56]

# ---------------- tone-built LAPTOP SCREEN motif ----------------
def blip(f, dur=0.07, g=1.0, dec=0.035):
    """one UI blip: a round sine with a little odd-harmonic edge, fast decay"""
    L = int(dur * SR); t = np.arange(L) / SR
    y = (np.sin(2 * np.pi * f * t) + 0.18 * np.sin(2 * np.pi * 3 * f * t)) * np.exp(-t / dec)
    return y * np.minimum(1, t / 0.002) * np.clip((dur - t) / 0.01, 0, 1) * 0.6 * g
def encrypt(t, size=1.0, g=1.0):
    """the ENCRYPT motif: a fast scramble of random high blips, three falling notes (A5 F5 D5), a low 'dunn'"""
    k = int(6 + 8 * size); s = t
    for i in range(k):
        f = float(rng.choice([1567.98, 1760.0, 1975.5, 2093.0, 2349.3, 2637.0])) * rng.uniform(0.98, 1.02)
        put(mot, blip(f, 0.04, 1, 0.012), s, g * 0.45 * (1 - 0.5 * i / k)); s += 0.032
    for j, f in enumerate([880.0, 698.46, 587.33]): put(mot, blip(f, 0.16, 1, 0.07), s + 0.03 + j * 0.1, g * 0.8)
    L = int(1.1 * size * SR); u = np.arange(L) / SR
    d = (np.sin(2 * np.pi * 146.83 * u) + 0.4 * np.sin(2 * np.pi * 293.66 * u)) * np.exp(-u / (0.3 * size)) * np.minimum(1, u / 0.004) * 0.6
    put(mot, d, s + 0.35, g * 0.9)
def login(t, g=1.0, hold=0.0):
    """the LOGIN motif: two rising notes (D5 A5), optionally held as a soft bell"""
    put(mot, blip(587.33, 0.12, 1, 0.05), t, g * 0.7); put(mot, blip(880.0, 0.25 + hold, 1, 0.09 + hold * 0.4), t + 0.1, g * 0.8)
    if hold: put(mot, blip(1174.66, 0.3 + hold, 1, 0.1 + hold * 0.3), t + 0.2, g * 0.4)
def sly(a, b, g=1.0):
    """the fake-drama figure: bouncing pizz in D minor with bassoon and clarinet blurts (a soap opera row, staged)"""
    q = 0.21; t = a; i = 0
    fig = [50, 57, 53, 57, 50, 56, 53, 56]
    while t < b - 0.05:
        e = env(t, a, b, 0.12) * g
        n(t, PIZZ, fig[i % 8], 100 if i % 2 == 0 else 78, 0.2, 0.5 * e)
        if i % 4 == 0: n(t, PIZZ, 38, 95, 0.3, 0.4 * e)
        if i % 8 == 3: n(t, BSN, int(rng.choice([45, 46, 48])), 100, 0.18, 0.28 * e)
        if i % 8 == 6: n(t, CLAR, int(rng.choice([69, 70, 72, 74])), 100, 0.16, 0.24 * e)
        t += q; i += 1

# ---------------- cues ----------------
@guard
def c_hook():   # cold open: tremolo pad, a quiet square arp, stab on "argument", a login blip and a low hit on "open"
    a, b = 0.05, BS('who') - 0.12; op = WT('hook', 'open', -1); ar = WT('hook', 'argument')
    hit(a, 0.45); pad(a, b, [38, 45, 50], TREM, 0.85)
    arp(a + 0.1, ar, [62, 69, 65, 74, 69, 65], 0.19, SQLEAD, 0.28)
    stab(ar, DM, 0.5); n(ar + 0.25, CLAR, 57, 90, 0.2, 0.22); n(ar + 0.45, CLAR, 56, 90, 0.5, 0.22)
    pad(WT('hook', 'All'), op, [38, 44, 50], STR, 1.0); ticks(WT('hook', 'All'), op, 0.3, [62, 61], 0.7)
    hit(op, 0.8); stab(op, DIM, 0.7); n(op, CELLO, 38, 90, 1.2, 0.3); login(op + 0.05, 0.6)
@guard
def c_who():    # the cool synth groove; arp from "Silk"; pirate brass on "Dread Pirate Roberts"; sly clarinet on "nobody"
    a, b = BS('who') - 0.05, BS('lock') - 0.05; dr = WT('who', 'Dread')
    groove(a, b, 88, [38, 38, 41, 36], 0.95, DM)
    arp(WT('who', 'Silk'), dr - 0.1, [74, 69, 65, 69, 72, 69], 0.17, SQLEAD, 0.24)
    fanfare(dr, [62, 65, 69], 0.5, 0.2); stab(WT('who', 'Roberts'), DM, 0.45)
    arp(WT('who', 'On'), b, [74, 69, 65, 69], 0.17, SQLEAD, 0.2)
    n(WT('who', 'nobody'), CLAR, 62, 92, 0.4, 0.26); n(WT('who', 'nobody') + 0.25, CLAR, 61, 92, 0.8, 0.26)
@guard
def c_lock():   # a clock tightening from "moment" to "shuts"; a hit, low choir and the ENCRYPT motif on "locks"; pizz from "catch"
    a, b = BS('lock') - 0.05, BS('slip') - 0.05; mo = WT('lock', 'moment'); sh = WT('lock', 'shuts'); lk = WT('lock', 'locks')
    ca = WT('lock', 'catch'); og = WT('lock', 'logged')
    pad(a, mo, DM, WPAD, 1.0); arp(a, mo, [74, 69, 65, 69], 0.2, CELESTA, 0.35)
    stab(WT('lock', 'diary'), DM, 0.35)
    pad(mo, lk, [38, 45, 50], TREM, 0.9); ticks(mo, sh, 0.45, [76, 76], 0.8, WOOD, accel=1.2)
    hit(lk, 1.0); stab(lk, DIM, 0.75); n(lk, TBN, 26, 110, 1.4, 0.3); encrypt(lk + 0.05, 1.0, 0.85)
    pad(lk + 0.3, ca, [38, 44, 50, 53], TREM, 1.0); n(lk + 0.3, CHOIR, 56, 85, max(0.5, ca - lk - 0.3), 0.14)
    pulse(ca, b, 100, [38, 38, 41, 38], 0.6, PIZZ); stab(WT('lock', 'open'), DM, 0.45); login(og, 0.65)
@guard
def c_slip():   # investigative: tiptoe pizz, celesta on "Altoid", a rising choir from "His", a hit on "Gmail"
    a, b = BS('slip') - 0.05, BS('ids') - 0.05; al = WT('slip', 'Altoid'); hi_ = WT('slip', 'His'); gm = WT('slip', 'Gmail')
    pad(a, hi_, [38, 45, 50], STR, 0.8); ticks(a, hi_, 0.42, [62, 60, 57, 60], 0.7)
    for k, key in enumerate([74, 77, 81]): n(al + k * 0.14, CELESTA, key, 90, 0.6, 0.35)
    n(WT('slip', 'Months'), VIB, 69, 90, 1.0, 0.3); stab(WT('slip', 'email'), [50, 53, 57], 0.35)
    pad(hi_, gm, [38, 45, 50, 53], STR, 1.1); n(hi_, CHOIR, 62, 90, max(0.4, gm - hi_), 0.16)
    hit(gm, 0.95); stab(gm, DM, 0.8); n(gm, CELLO, 38, 90, 1.5, 0.3)
@guard
def c_ids():    # a pulse from "border" stopping on "His."; a timpani tread under the knock; a sly stab on "questions"
    a, b = BS('ids') - 0.05, BS('plan') - 0.05; hs = WT('ids', 'His'); ag = WT('ids', 'Agents')
    pulse(WT('ids', 'border'), hs - 0.03, 108, [38, 38, 39, 41], 0.75, STR, accel=0.25, drums=True)
    stab(WT('ids', 'nine'), DM, 0.4)
    hit(hs, 1.0); stab(hs, DIM, 0.85)
    pad(hs + 0.2, b, [38, 44, 50], TREM, 0.9)
    t = ag; i = 0
    while t < WT('ids', 'door') - 0.05: n(t, TIMP, 38 if i % 2 == 0 else 33, 90, 0.4, 0.28); t += 0.45; i += 1
    q = WT('ids', 'questions'); n(q, PIZZ, 50, 100, 0.2, 0.45); n(q + 0.2, PIZZ, 56, 100, 0.2, 0.45); n(q + 0.4, BSN, 38, 100, 0.5, 0.3)
@guard
def c_plan():   # a stab on "burst", a hit on "slams" (+ the shorter encrypt motif on "lid"), sly pizz to "watch", celesta lead-in
    a, b = BS('plan') - 0.05, BS('library') - 0.05; sl = WT('plan', 'slams'); w_ = WT('plan', 'wait')
    pad(a, sl, [38, 45, 50], STR, 0.8); stab(WT('plan', 'burst'), DM, 0.5)
    hit(sl, 0.9); stab(sl, DIM, 0.7); encrypt(WT('plan', 'lid') + 0.1, 0.6, 0.6)
    q = 0.3; t = w_; i = 0
    while t < WE('plan', 'watch'):
        n(t, PIZZ, [50, 57, 53, 56][i % 4], 95, 0.2, 0.45 * env(t, w_, WE('plan', 'watch'), 0.15)); t += q; i += 1
    pad(WE('plan', 'watch'), b, DM, WPAD, 0.9); arp(WT('plan', 'public'), b + 0.3, [74, 77, 81, 77], 0.2, CELESTA, 0.4)
@guard
def c_library():  # calm and cool: vibraphone and celesta over a warm pad; a soft heartbeat pulse from "opens"; ends with "Silk Road"
    a, e = BS('library') - 0.05, WE('library', 'Road', -1) - 0.05; op = WT('library', 'opens')
    pad(a, e, [38, 45, 50, 53, 57], WPAD, 1.0)
    t = a; i = 0
    while t < op:
        n(t, VIB, [62, 65, 69, 72, 69, 65][i % 6], 80, 0.9, 0.24 * env(t, a, op, 0.3)); t += 0.38; i += 1
    stab(WT('library', 'twenty'), DM, 0.3)
    t = op; i = 0
    while t < e - 0.1:   # a heartbeat: two soft low thumps, quickening a little
        x = (t - op) / max(0.1, e - op)
        n(t, TIMP, 38, 80, 0.3, 0.22 * (0.7 + 0.5 * x)); n(t + 0.18, TIMP, 38, 65, 0.3, 0.14 * (0.7 + 0.5 * x)); t += 0.8 - 0.2 * x; i += 1
    pad(op, e, [38, 44, 50], TREM, 0.7); login(WT('library', 'logs'), 0.6)
@guard
def c_turn():   # after the near-silence: the SLY fake-argument cue from "arguing", a stab on "Loudly", a hold, a wink + hit on "agents"
    ar = WT('turn', 'arguing'); ld = WT('turn', 'Loudly'); ro = WT('turn', 'Ross'); th = WT('turn', 'They'); ag = WT('turn', 'agents')
    b = BS('grab') - 0.05
    stab(ar, DIM, 0.55); sly(ar + 0.05, ro, 1.0); stab(ld, [50, 53, 56, 62], 0.6)
    pad(ro, th, [38, 44, 50], TREM, 1.0); n(ro, CELLO, 38, 90, max(0.5, th - ro), 0.3)
    n(th, MUTE, 69, 95, 0.25, 0.22); n(th + 0.22, MUTE, 74, 100, 0.6, 0.22)
    hit(ag, 1.0); stab(ag, DM, 0.85); pad(ag + 0.2, b, [38, 45, 50, 53], STR, 1.0)
@guard
def c_grab():   # a driving pulse from "slides"; rising stabs on each "Still" (+ a held login); a brass-and-choir hit on "Everything"
    a, b = BS('grab') - 0.05, BS('court') - 0.05; sl = WT('grab', 'slides'); ev = WT('grab', 'Everything')
    pad(a, sl, [38, 44, 50], TREM, 0.9)
    pulse(sl, ev - 0.03, 118, [38, 38, 41, 43], 0.85, STR, accel=0.2, drums=True); arp(sl, ev, [74, 69, 65, 69], 0.13, SQLEAD, 0.2)
    stab(WT('grab', 'Still', 1), [53, 57, 60], 0.55); stab(WT('grab', 'Still', 2), [55, 58, 62], 0.65)
    login(WT('grab', 'logged') + 0.05, 0.75, hold=0.4)
    hit(ev, 1.0); stab(ev, [50, 53, 57, 62], 0.9); n(ev, CHOIR, 62, 95, max(0.6, b - ev), 0.18); pad(ev, b, DM + [62], STR, 1.1)
@guard
def c_court():  # low pad and ticks, a stab on "convicted", the LOW BRASS hit on "life", a hanging tremolo
    a, b = BS('court') - 0.05, BS('pardon') - 0.05; lf = WT('court', 'life')
    pad(a, lf, [38, 45, 50], STR, 1.1); n(a, CHOIR, 50, 80, max(0.5, lf - a), 0.11); ticks(a, WT('court', 'convicted'), 0.55, [38, 45], 1.1)
    stab(WT('court', 'convicted'), DM, 0.55)
    hit(lf, 0.95); [n(lf, p, k, 112, 2.4, gg) for p, k, gg in [(TBN, 26, 0.36), (TUBA, 26, 0.36), (TBN, 33, 0.3), (HORN, 38, 0.25)]]
    pad(WT('court', 'prison'), b, [38, 44, 50, 53], TREM, 1.2)
@guard
def c_pardon(): # lighter but uneasy: vibraphone and celesta in F with a sour flat sixth (Db), soft pizz, a chord on "pardons"
    a, b = BS('pardon') - 0.05, BS('end') - 0.05; pd = WT('pardon', 'pardons'); wk = WT('pardon', 'walks')
    pad(a, b, [41, 48, 53, 57], WPAD, 0.9)
    t = a; i = 0
    while t < b - 0.1:
        n(t, VIB, [65, 69, 72, 73, 72, 69][i % 6], 82, 0.8, 0.22 * env(t, a, b, 0.3))
        if i % 2 == 0: n(t, PIZZ, [41, 48][(i // 2) % 2], 90, 0.3, 0.3 * env(t, a, b, 0.3))
        t += 0.3; i += 1
    for k in [53, 57, 60, 65]: n(pd, HORN if k < 60 else STR, k, 95, 1.2, 0.18)
    n(pd, CELESTA, 77, 95, 1.0, 0.3); arp(wk, b + 0.3, [72, 77, 81, 84, 81], 0.14, CELESTA, 0.45)
    n(WE('pardon', 'free') + 0.05, VIB, 61, 85, 1.2, 0.25)   # the sour note under "free"
@guard
def c_end():    # the groove returns faint; a hit + the ENCRYPT motif on "lock"; the sly figure from "beaten"; a last low hit on "argue"
    a = BS('end') - 0.05; lk = WT('end', 'lock'); bk = WT('end', 'break'); bt = WT('end', 'beaten'); ar = WT('end', 'argue', -1)
    groove(a, bk, 88, [38, 38, 41, 36], 0.5, DM)
    hit(lk, 0.75); encrypt(lk + 0.05, 1.4, 0.9)
    stab(bk, DIM, 0.6); pad(bk, ar, [38, 44, 50], TREM, 0.9)
    sly(bt, ar - 0.1, 0.75)
    hit(ar, 1.0); stab(ar, DM, 0.85); n(ar, CELLO, 38, 90, 2.5, 0.3); n(ar, TBN, 26, 105, 2.0, 0.25)
    encrypt(WE('end', 'argue', -1) + 0.35, 0.5, 0.5)

mix = reverb(out, SR, 1.6, 0.22)[: int(T_END * SR)]; mix /= np.abs(mix).max() + 1e-9
sf.write(f'{here}/music.wav', mix.astype(np.float32), SR)
mb = reverb(mot, SR, 1.4, 0.2)[: int(T_END * SR)]; mb /= np.abs(mb).max() + 1e-9
sf.write(f'{here}/motif.wav', mb.astype(np.float32), SR); print('music', round(len(mix) / SR, 1), 's + laptop screen motif stem')
