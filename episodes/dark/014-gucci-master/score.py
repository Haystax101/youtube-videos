"""Original score for dark story 014 "The Billionaire Gucci Master" (Ray Hushpuppi: the Dubai show-off who posed as a
New York banker called "Malik", took more than $1.1 million in fees from a Qatari businessman, and was caught by his
own birthday posts; Dubai Police raid, June 2020; 11 years in a US prison). Music arm: suspense, but swaggering first.
Built from 013's score.py (same contract, timing helpers and guard), in E minor.
Writes two stems:
  music.wav   the score (GeneralUser GS via pipeline/sf2.py, its 808/909 kit for the trap groove)
  motif.wav   the tone-built PHONE and MONEY motifs (mixep.py adds the recorded camera shutters, the cash-counter
              riffle and the door at the same words):
                PHONE  a "like" pop (a bubbly upward blip and a small heart chime) for every post he shows off:
                       hook "showed off" / "millions" / "internet" (a little flurry), who: 1 on "Instagram", a
                       follower flurry on "millions", 2 on "jets", 3 on "Rolls-Royces", 5 on "Gucci" (busier each
                       time); fbi: one each on "photo", "Instagram", "Snapchat", a bright one on the first "birthday"
                       and the SINISTER one (the same gesture, low, falling, a semitone rub and a sub) on the second
                       "birthday" (the visa match); a darker one on the hook's "birthday"; haul: a dense flurry on
                       "phones packed with fraud files"; end: a flurry on "whole world could see", the sinister pop
                       under the last word.
                MONEY  a payment "sent" swoosh-chime (a tonal upward glide into a two-note bell) on "fee", "tax",
                       "another fee", "pays", "sends", each a step higher; small "sent" chimes for the crew's fake
                       invoices ("sends", "pay").
Cues: hook (the swagger trap groove under the show-off, cut on "And" to a tremolo, ticks to "birthday", a low hit and
stab on "posts"), who (the full trap groove: 808 sub, kick, half-time clap, hats with rolls, Rhodes chords, a bell
riff; a brass fanfare on "Billionaire Gucci Master"; a sly clarinet on "property"; the groove dies on "He isn't." with
a falling muted-trumpet wah), trick (a warm hopeful pad and vibraphone for the school, the SLY "Malik" cue of bouncing
pizz, bassoon and clarinet from "friendly", a muted-trumpet wink on each "Malik", a stab on "None", a hit on
"Hushpuppi" and the groove creeping back), fees (a pizz pulse that climbs a semitone at each fee with rising stabs, a
hanging chord on "nearly", the swagger groove on the cash from "In the end", a fanfare on "million", a hit on "never
existed", a calm vibraphone takeaway on "A real bank"), crew (a darker phrygian groove, a sly stab on "Premier
League", a hit on "club"), fbi (tension: a stab on "gift", investigative pizz from "Agents", celesta on "Ramon", a
rising choir and pulse from the first "birthday", a HIT on "It's him", a timpani tread to "knock"), NEAR-SILENCE from
the end of "...knock on his door." to "storm" (mixep.py gates the music to zero), raid (a HARD hit, crash and choir
on "storm", a driving drum pulse, a hit on "same moment"), haul (a big brass chord on "forty million", the groove
mocking on "luxury cars", a dissonant stab on "fraud"), court (low pad and ticks, a stab on "guilty", a LOW BRASS
hit on "eleven years", a hanging tremolo), end (the groove returns faint and stops on "That was the problem.", a low
hit on "problem", a tremolo, and the final STING on the last word "could").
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
SQLEAD, SAWPAD, BSN, OBOE, GLOCK = 80, 90, 70, 68, 9
KICK, SNARE, HAT, OHAT, RIDE, CRASH, CLAP, RIM = 36, 38, 42, 46, 51, 49, 39, 37
def n(t, prog, key, vel, dur, gain=1.0, bank=0):
    if t is None or t < 0 or t > T_END: return
    a = F.note(prog, key, int(min(127, vel)), dur, bank=bank) * gain
    s = int(t * SR); e = min(len(out), s + len(a)); out[s:e] += a[: e - s]
def drum(t, key, vel, g): n(t, 0, key, vel, 0.3, g, bank=128)
def d808(t, key, vel, g, dur=0.4): n(t, 25, key, vel, dur, g, bank=128)   # the 808/909 kit for the trap groove
def env(t, a, b, fade=0.3): return float(np.clip(min((t - a) / fade + 1, (b - t) / fade + 1), 0, 1))
def put(buf, clip, t, g):
    if t is None or t < 0: return
    s = int(t * SR); e = min(len(buf), s + len(clip))
    if s < len(buf): buf[s:e] += clip[: e - s] * g
rng = np.random.default_rng(14)

# ---------------- orchestra helpers (013's, in E minor) ----------------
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

def trap(a, b, bpm=140, roots=(40, 40, 36, 38), g=1.0, lead=True, keys=True, dark=False):
    """the SWAGGER: a trap groove at half-time feel. 808 sub on the kicks, a half-time clap, 8th hats with 16th rolls,
    Rhodes minor-seventh chords on each bar, a cool bell riff (dark=True: phrygian, no riff, chords lower)"""
    s16 = 60 / bpm / 4; t = a; i = 0
    kicks = {0, 6, 10}; kicks2 = {0, 3, 6, 11}
    riff = [(0, 71), (3, 74), (6, 76), (8, 74), (10, 71), (12, 69)]
    while t < b - 0.03:
        e = env(t, a, b, 0.12) * g; st = i % 16; bar = i // 16; r = roots[bar % len(roots)]
        ks = kicks if bar % 2 == 0 else kicks2
        if st in ks:
            d808(t, KICK, 118, 0.34 * e)
            nxt = min([k for k in sorted(ks) if k > st] + [16]); n(t, SYNBASS, r, 112, (nxt - st) * s16 * 0.95, 0.36 * e)
        if st in (4, 12) and bar % 2 == 1 and not dark: n(t, SYNBASS, r + 12 if st == 4 else r + 7, 95, s16 * 1.5, 0.18 * e)
        if st == 8: d808(t, CLAP, 105, 0.2 * e); d808(t, SNARE, 80, 0.08 * e)
        roll = bar % 2 == 1 and st >= 12
        if st % 2 == 0 or roll: d808(t, HAT, 70 if st % 4 else 90, (0.05 if roll else 0.065) * e, 0.1)
        if keys and st == 0:
            ch = {40: [52, 55, 59, 62], 36: [48, 52, 55, 59], 38: [50, 54, 57, 60], 41: [53, 56, 60, 63]}.get(r, [r + 12, r + 15, r + 19, r + 22])
            for k in ch: n(t, EPIANO, k - (12 if dark else 0), 80, s16 * 7, 0.085 * e)
            if st == 0 and not dark: n(t + s16 * 10, EPIANO, ch[-1], 70, s16 * 3, 0.05 * e)
        if lead and not dark and bar % 2 == 0:
            for s_, k in riff:
                if st == s_: n(t, GLOCK, k + 12, 82, s16 * 2, 0.11 * e); n(t, EPIANO, k, 80, s16 * 2, 0.06 * e)
        t += s16; i += 1
def sly(a, b, g=1.0):
    """the MALIK figure: bouncing pizz in E minor with bassoon and clarinet blurts (a smooth fake banker, staged)"""
    q = 0.21; t = a; i = 0
    fig = [52, 59, 55, 59, 52, 58, 55, 58]
    while t < b - 0.05:
        e = env(t, a, b, 0.12) * g
        n(t, PIZZ, fig[i % 8], 100 if i % 2 == 0 else 78, 0.2, 0.5 * e)
        if i % 4 == 0: n(t, PIZZ, 40, 95, 0.3, 0.4 * e)
        if i % 8 == 3: n(t, BSN, int(rng.choice([47, 48, 50])), 100, 0.18, 0.28 * e)
        if i % 8 == 6: n(t, CLAR, int(rng.choice([71, 72, 74, 76])), 100, 0.16, 0.24 * e)
        t += q; i += 1
def wink(t, g=1.0):   # a muted-trumpet "doo-dah" wink
    n(t, MUTE, 71, 95, 0.2, 0.22 * g); n(t + 0.2, MUTE, 76, 100, 0.5, 0.22 * g)
def wah(t, g=1.0):    # the groove dying: a falling muted-trumpet wah and a low clarinet
    for k, key in enumerate([64, 63, 62, 59]): n(t + k * 0.16, MUTE, key, 100 - k * 6, 0.22 if k < 3 else 0.7, 0.24 * g)
    n(t, CLAR, 52, 90, 0.9, 0.2 * g); n(t, SYNBASS, 40, 100, 0.5, 0.3 * g)

# ---------------- tone-built PHONE and MONEY motifs (motif.wav) ----------------
def _glide(f0, f1, dur, dec, harm=(1.0, 0.15), att=0.002, curve=0.03):
    L = int(dur * SR); t = np.arange(L) / SR; f = f1 + (f0 - f1) * np.exp(-t / curve); ph = 2 * np.pi * np.cumsum(f) / SR
    y = sum(a * np.sin((k + 1) * ph) for k, a in enumerate(harm)) * np.exp(-t / dec)
    return y * np.minimum(1, t / att) * np.clip((dur - t) / 0.01, 0, 1)
def bell(f, dur=0.5, dec=0.2):
    L = int(dur * SR); t = np.arange(L) / SR
    y = np.sin(2 * np.pi * f * t) * np.exp(-t / dec) + 0.35 * np.sin(2 * np.pi * 2.0 * f * t) * np.exp(-t / (dec * 0.6)) + 0.12 * np.sin(2 * np.pi * 2.76 * f * t) * np.exp(-t / (dec * 0.3))
    return y * np.minimum(1, t / 0.0015) * np.clip((dur - t) / 0.01, 0, 1)
def pop(t, f=880.0, g=1.0):
    """the LIKE pop: a bubbly upward blip and, just after, a small bright heart chime a fifth up"""
    put(mot, _glide(f * 0.62, f, 0.11, 0.045, (1.0, 0.2, 0.05), curve=0.018) * 0.7, t, g)
    put(mot, bell(f * 1.5, 0.3, 0.09) * 0.35, t + 0.055, g)
def popdark(t, g=1.0, size=1.0):
    """the SINISTER like: the same gesture played low and falling, a semitone rub over a sub (the like that caught him)"""
    f = 233.08
    put(mot, _glide(f * 1.25, f, 0.18, 0.08, (1.0, 0.25, 0.08), curve=0.03) * 0.7, t, g)
    put(mot, _glide(f * 0.98, f * 0.94, 1.4 * size, 0.45 * size, (1.0, 0.3, 0.1), curve=0.2) * 0.55, t + 0.06, g)
    put(mot, _glide(f * 1.06, f * 0.995, 1.2 * size, 0.38 * size, (1.0, 0.2), curve=0.2) * 0.4, t + 0.06, g)
    put(mot, _glide(f / 2, f / 2 * 0.97, 1.6 * size, 0.55 * size, (1.0, 0.1), att=0.01, curve=0.3) * 0.6, t + 0.04, g)
def flurry(a, b, count, g=1.0, base=880.0):
    """a spread of likes landing from a to b (followers piling in); pitches from a bright pentatonic"""
    if b <= a: b = a + 0.3
    for k in range(count):
        t = a + (b - a) * (k + rng.uniform(0, 0.8)) / count
        pop(t, base * float(rng.choice([1.0, 1.122, 1.335, 1.498, 1.682])), g * rng.uniform(0.5, 0.85))
def paid(t, pitch=1.0, g=1.0):
    """the payment SENT motif: a tonal upward swoosh into a two-note bell (E6 then B6), transposed by pitch"""
    put(mot, _glide(330 * pitch, 1320 * pitch, 0.34, 0.5, (1.0, 0.3, 0.1), att=0.12, curve=0.12) * np.hanning(int(0.34 * SR)) * 0.5, t, g)
    put(mot, bell(1318.5 * pitch, 0.6, 0.22) * 0.5, t + 0.28, g); put(mot, bell(1975.5 * pitch, 0.9, 0.3) * 0.45, t + 0.4, g)
def sent(t, g=1.0):
    """a small email/invoice SENT: a quick tonal flick up and one tick"""
    put(mot, _glide(600, 1800, 0.16, 0.2, (1.0, 0.2), att=0.04, curve=0.05) * np.hanning(int(0.16 * SR)) * 0.5, t, g)
    put(mot, bell(2349.3, 0.25, 0.06) * 0.3, t + 0.14, g)

# ---------------- cues ----------------
@guard
def c_hook():   # the swagger groove under the show-off, cut on "And"; tremolo, ticks to "birthday", a low hit and stab on "posts"
    a, b = 0.05, BS('who') - 0.12; an = WT('hook', 'And'); bd = WT('hook', 'birthday'); po = WT('hook', 'posts')
    trap(a, an - 0.05, 140, (40, 36), 0.9)
    fanfare(WT('hook', 'millions'), [64, 67, 71], 0.35, 0.1); stab(WT('hook', 'internet'), EM, 0.35)
    pop(WT('hook', 'showed'), 880, 0.6); pop(WT('hook', 'millions'), 1046.5, 0.65); flurry(WT('hook', 'whole'), an - 0.1, 4, 0.7)
    hit(an, 0.55); pad(an, b, [40, 47, 52], TREM, 0.9); n(an, CELLO, 40, 90, max(0.5, bd - an), 0.28)
    ticks(WT('hook', 'FBI'), bd, 0.3, [64, 63], 0.8, accel=0.6)
    popdark(bd, 0.55, 0.6); stab(bd, DIM, 0.45)
    hit(po, 0.75); stab(po, EM, 0.55)
@guard
def c_who():    # the full trap groove, likes on every flex (busier each time), a fanfare on "Billionaire", dying on "He isn't."
    a = BS('who') - 0.05; isn = WT('who', 'isnt', -1); he = WT('who', 'He', -1) if WT('who', 'He', -1) < isn else isn - 0.4
    trap(a, he - 0.02, 140, (40, 40, 36, 38), 1.0)
    pop(WT('who', 'Instagram'), 880, 0.75); flurry(WT('who', 'millions'), WE('who', 'followers'), 6, 0.6)
    j = WT('who', 'jets'); pop(j, 988, 0.8); pop(j + 0.18, 1174.7, 0.7)
    r = WT('who', 'Rolls-Royces'); [pop(r + k * 0.16, f, 0.8) for k, f in enumerate([1046.5, 1318.5, 1174.7])]
    gu = WT('who', 'Gucci'); [pop(gu + k * 0.12, f, 0.85) for k, f in enumerate([1174.7, 1318.5, 1568.0, 1318.5, 1760.0])]
    bl = WT('who', 'Billionaire'); fanfare(bl, [64, 67, 71, 76], 0.55, 0.14); stab(WT('who', 'Master'), EM, 0.5)
    n(WT('who', 'property'), CLAR, 64, 92, 0.3, 0.24); n(WT('who', 'property') + 0.25, CLAR, 66, 92, 0.6, 0.24)
    wah(he, 0.9); stab(isn, DIM, 0.4)
@guard
def c_trick():  # a warm pad for the school; the SLY Malik cue from "friendly"; a wink on each "Malik"; stab on "None"; hit on "Hushpuppi"
    a, b = BS('trick') - 0.05, BS('fees') - 0.05; fr = WT('trick', 'friendly'); no = WT('trick', 'None'); hp = WT('trick', 'Hushpuppi', -1)
    pad(a, fr, [45, 52, 57, 60], WPAD, 1.4); pad(a, fr, [45, 52, 57], STR, 0.8)
    t = a + 0.2; i = 0
    while t < fr - 0.2: n(t, VIB, [69, 72, 76, 79, 76, 72][i % 6], 80, 0.9, 0.32 * env(t, a, fr, 0.3)); t += 0.36; i += 1
    sly(fr, no - 0.05, 1.4); pad(fr, no, [40, 47, 52], WPAD, 0.8); wink(WT('trick', 'Malik', 1), 0.9); wink(WT('trick', 'Malik', 2), 0.7)
    stab(no, DIM, 0.55); pad(no, hp, [40, 46, 52], TREM, 1.0); n(no, CELLO, 40, 90, max(0.5, hp - no), 0.28)
    hit(hp, 0.9); stab(hp, EM, 0.7); trap(hp + 0.3, b, 140, (40,), 0.45, lead=False)
@guard
def c_fees():   # a pizz pulse climbing a semitone per fee + rising stabs + the payment chime; the groove on the cash; a calm takeaway
    a, b = BS('fees') - 0.05, BS('crew') - 0.05
    f1 = WT('fees', 'fee', 1); tx = WT('fees', 'tax'); f2 = WT('fees', 'fee', 2); ev = WT('fees', 'Every'); pays = WT('fees', 'pays')
    nr = WT('fees', 'nearly'); en = WT('fees', 'In'); sd = WT('fees', 'sends'); mil = WT('fees', 'million'); nv = WT('fees', 'never', 1)
    re_ = max(WE('fees', 'existed') + 0.1, WT('fees', 'real') - 0.22)
    pulse(a, tx - 0.05, 100, [40], 0.55, PIZZ); pulse(tx, f2 - 0.05, 104, [41], 0.6, PIZZ); pulse(f2, nr, 110, [42, 43], 0.7, PIZZ, accel=0.15)
    stab(f1, EM, 0.35); stab(tx, FM, 0.42); stab(f2, [54, 58, 61], 0.5)
    paid(f1 + 0.05, 1.0, 0.75); paid(tx + 0.05, 1.122, 0.8); paid(f2 + 0.15, 1.26, 0.85); paid(pays, 1.335, 0.6)
    pad(nr, en, [43, 50, 55, 57], STR, 1.0); n(nr, CHOIR, 67, 85, max(0.4, en - nr), 0.12)
    paid(sd, 1.498, 0.95)
    trap(en, nv - 0.03, 140, (40, 36), 0.9); fanfare(mil, [64, 67, 71, 76], 0.5, 0.11)
    hit(nv, 0.75); stab(nv, DIM, 0.6); pad(nv, re_, [40, 46, 52], TREM, 1.0)
    pad(re_, b, [45, 52, 57, 60], WPAD, 0.9)
    t = re_; i = 0
    while t < b - 0.2: n(t, VIB, [69, 76, 72, 79][i % 4], 78, 1.0, 0.2 * env(t, re_, b, 0.3)); t += 0.5; i += 1
@guard
def c_crew():   # a darker phrygian groove; invoice "sent" flicks; small payment chimes on "pay"; sly stab on "Premier", hit on "club"
    a, b = BS('crew') - 0.05, BS('fbi') - 0.05; pr = WT('crew', 'Prosecutors'); cl = WT('crew', 'club')
    trap(a, pr - 0.05, 140, (40, 41, 40, 38), 0.65, dark=True)
    sent(WT('crew', 'sends') + 0.05, 0.6); sent(WT('crew', 'invoices') + 0.1, 0.55)
    pp = WT('crew', 'pay'); paid(pp, 1.0, 0.4); paid(pp + 0.35, 1.06, 0.35)
    pad(pr, cl, [40, 46, 52], TREM, 0.9); ticks(pr, cl, 0.32, [64, 65], 0.7)
    stab(WT('crew', 'Premier'), [52, 55, 58, 61], 0.45); n(WT('crew', 'rob'), BSN, 40, 100, 0.3, 0.3)
    hit(cl, 0.7); stab(cl, EM, 0.55); n(cl + 0.15, MUTE, 64, 95, 0.7, 0.2)
@guard
def c_fbi():    # tension: a stab on "gift", pizz from "Agents", a rising choir + pulse from "birthday", a HIT on "It's him", a tread to "knock"
    a = BS('fbi') - 0.05; gf = WT('fbi', 'gift'); ag = WT('fbi', 'Agents'); bh = WT('fbi', 'Behind')
    b1 = WT('fbi', 'birthday', 1); b2 = WT('fbi', 'birthday', 2); it = WT('fbi', 'Its'); nw = WT('fbi', 'Now'); kn = WT('fbi', 'knock')
    pad(a, bh, [40, 47, 52], STR, 0.8); n(a, CELLO, 40, 85, max(0.5, gf - a), 0.24)
    pop(WT('fbi', 'photo'), 880, 0.55); stab(gf, EM, 0.45)
    ticks(ag, bh, 0.3, [64, 62, 59, 62], 0.8)
    pop(WT('fbi', 'Instagram'), 988, 0.45); pop(WT('fbi', 'Snapchat'), 1046.5, 0.45)
    pad(bh, b1, [40, 46, 52, 55], TREM, 0.9)
    for k, key in enumerate([76, 79, 83]): n(WT('fbi', 'Ramon') + k * 0.14, CELESTA, key, 90, 0.6, 0.32)
    stab(WT('fbi', 'Abbas'), DIM, 0.4)
    pop(b1, 1174.7, 0.6)
    pulse(b1 + 0.1, it - 0.04, 104, [40, 40, 41, 43], 0.75, STR, accel=0.3, drums=True)
    pad(b1, it, [40, 47, 52, 55], STR, 1.1); n(b1, CHOIR, 64, 90, max(0.4, it - b1), 0.15); n(b2, CHOIR, 67, 95, max(0.3, it - b2), 0.13)
    popdark(b2 + 0.05, 0.9, 1.0); stab(WT('fbi', 'visa'), DIM, 0.45)
    hit(it, 1.05); stab(it, EM, 0.9); n(it, CHOIR, 64, 95, 1.2, 0.18); n(it, TBN, 28, 110, 1.4, 0.3)
    pad(it + 0.3, kn, [40, 46, 52], TREM, 0.9)
    t = nw; i = 0
    while t < kn - 0.05: n(t, TIMP, 40 if i % 2 == 0 else 35, 92, 0.4, 0.3); t += 0.42; i += 1
    n(kn, TBN, 28, 105, 0.5, 0.28); n(kn, CBASS, 28, 100, 0.6, 0.3)
@guard
def c_raid():   # after the near-silence: a HARD hit, crash and choir on "storm"; a driving drum pulse; a hit on "same moment"
    st = WT('raid', 'storm'); sm = WT('raid', 'same'); b = BS('haul') - 0.05
    hit(st, 1.2); stab(st, DIM, 0.95); drum(st, CRASH, 120, 0.35); n(st, CHOIR, 64, 110, 1.5, 0.18); n(st, TAIKO, 40, 127, 0.6, 0.4)
    pulse(st + 0.15, sm - 0.03, 132, [40, 40, 41, 40], 0.6, STR, accel=0.15, drums=True)
    t = st + 0.15; i = 0
    while t < sm - 0.05: n(t, TAIKO, 40, 105 if i % 4 == 0 else 80, 0.3, 0.12 if i % 4 == 0 else 0.06); t += 60 / 132; i += 1
    hit(sm, 0.85); stab(sm, EM, 0.7); pad(sm + 0.2, b + 0.2, [40, 46, 52], TREM, 1.0)
@guard
def c_haul():   # a big brass chord on "forty million"; the groove mocking on "luxury cars"; phone likes flood in; a sour stab on "fraud"
    a, b = BS('haul') - 0.05, BS('court') - 0.05; fo = WT('haul', 'forty'); fl = WT('haul', 'fleet'); ph = WT('haul', 'phones'); fr = WT('haul', 'fraud')
    pad(a, fo, [40, 47, 52], STR, 0.9); ticks(a, fo, 0.3, [64, 67], 0.6)
    hit(fo, 0.85); fanfare(fo, [64, 67, 71, 76], 0.65, 0.09); [n(fo, p, k, 110, 1.6, gg) for p, k, gg in [(BRASS, 52, 0.25), (BRASS, 55, 0.22), (BRASS, 59, 0.22), (TBN, 40, 0.28)]]
    trap(fl - 0.05, ph - 0.05, 140, (40, 36), 0.65, lead=True)
    flurry(ph, WE('haul', 'files'), 12, 0.75, 1046.5)
    pad(ph, b, [40, 46, 52], TREM, 0.9); stab(fr, [52, 55, 58, 61], 0.55)
@guard
def c_court():  # a plane-lift swell, low pad and ticks, a stab on "guilty", the LOW BRASS hit on "eleven years", a hanging tremolo
    a, b = BS('court') - 0.05, BS('end') - 0.05; gl = WT('court', 'guilty'); el = WT('court', 'eleven')
    pad(a, el, [40, 47, 52], STR, 1.4); pad(a, el, [28, 40], CBASS, 1.0); n(a, CHOIR, 52, 80, max(0.5, el - a), 0.14)
    arp(WT('court', 'plane'), WT('court', 'He', -1), [64, 67, 71, 76], 0.14, CELESTA, 0.35)
    ticks(WT('court', 'He', -1), el, 0.5, [40, 47], 1.5)
    stab(gl, EM, 0.55); stab(WT('court', 'judge'), DIM, 0.35)
    hit(el, 1.0); [n(el, p, k, 114, 2.6, gg) for p, k, gg in [(TBN, 28, 0.38), (TUBA, 28, 0.38), (TBN, 35, 0.3), (HORN, 40, 0.26)]]
    pad(WT('court', 'years'), b + 0.2, [40, 46, 52, 55], TREM, 1.4)
@guard
def c_end():    # the groove returns faint, stops on "That"; a low hit on "problem"; tremolo; the final STING on the last "could"
    a = BS('end') - 0.05; th = WT('end', 'That'); pr = WT('end', 'problem'); lw = LASTW('end')
    cd = max(lw['s'] + 0.12, lw['e'] - 0.15)   # the sting lands as the last word finishes, so it never masks it
    trap(a, th - 0.03, 140, (40, 36), 0.55)
    flurry(WT('end', 'whole', 1), WE('end', 'him'), 7, 0.6)
    wah(th - 0.02, 0.6); hit(pr, 0.7); stab(pr, DIM, 0.55)
    pad(pr + 0.2, cd, [40, 46, 52], TREM, 1.0); n(pr + 0.2, CELLO, 40, 85, max(0.5, cd - pr - 0.2), 0.26)
    hit(cd, 0.85); stab(cd, EM, 0.75); n(cd, CHOIR, 64, 105, 2.0, 0.16); drum(cd, CRASH, 110, 0.22)
    [n(cd, p, k, 112, 2.6, gg) for p, k, gg in [(TBN, 28, 0.26), (TUBA, 28, 0.24), (HORN, 52, 0.18), (TPT, 71, 0.13)]]
    popdark(cd + 0.02, 0.9, 1.3)

mix = reverb(out, SR, 1.6, 0.22)[: int(T_END * SR)]; mix /= np.abs(mix).max() + 1e-9
sf.write(f'{here}/music.wav', mix.astype(np.float32), SR)
mb = reverb(mot, SR, 1.4, 0.2)[: int(T_END * SR)]; mb /= np.abs(mb).max() + 1e-9
sf.write(f'{here}/motif.wav', mb.astype(np.float32), SR); print('music', round(len(mix) / SR, 1), 's + phone/money motif stem')
