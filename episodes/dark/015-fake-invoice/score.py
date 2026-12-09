"""Original score for dark story 015 "The Fake Invoice" (Evaldas Rimasauskas: the Lithuanian businessman who registered a
company with the same name as the hardware maker Quanta and billed Google and Facebook with fake invoices, 2013-2015;
Facebook paid about $99m, Google about $23m; traced, arrested in Lithuania in 2017, guilty plea in New York, 5 years).
Music arm: suspense, but sly and playful during the scam, darker from the turn. Built from 014's score.py (same
contract, timing helpers and guard), in E minor.
Writes two stems:
  music.wav   the score (GeneralUser GS via pipeline/sf2.py)
  motif.wav   the tone-built EMAIL and PAYMENT motifs (mixep.py adds the PRINTER motif, tone-built whirr + recorded
              sheet-out, and the clicks/keys at the same words):
                EMAIL    a "sent" flick and a two-note "new mail" ping: hook "sent Google"; who "bills"; trick none;
                         emails: "emailed", then a cluster of three on "Every email" (busier); more: one on "sent
                         another bill", two on "And another".
                PAYMENT  a "ka-ching": a register clack and a two-bell ring, climbing in pitch with every payment:
                         hook "paid" (1.0), paid "Pay it" (1.06), small wire hops on "Latvia", "Cyprus", "Hungary",
                         "Hong Kong"; more "bill" (1.12), "another" (1.26); total: a run on "kept paying" (1.33),
                         "ninety nine million" (1.5, the biggest, a shower of coins), "twenty three million" (1.68).
                         Then the money is TRACED: the same chime played low and falling (sinister) on "same man", and
                         on "forty nine million" (the money going back); the sinister one under the last word "bill?".
Cues: hook (the sly CAPER figure under "He sent Google a bill", a stab on "never ordered", a wink and ka-ching on
"paid", a stab on "it"), who (the caper: bouncing pizz, bassoon and clarinet blurts, woodblock; celesta on "laptop",
a stop-time stab on "hack", a wink on "bills"), trick (the caper walks on, a muted-brass "doo" on "Quanta", a glock
"same name" figure, a bright chord on "match"), emails (pizz with typewriter-like woodblock, clarinet wink on "polite
reminder"), paid (warm pad on "trusted", a muted-brass wink on "Pay it", a rising harp run as the money flies), more
(the caper faster, a semitone higher; a sour stab on "questions", bassoon on "forged", a stab on "bosses"), total
(a climbing pulse to a brass fanfare on "ninety nine million" and a bigger one on "twenty three million"),
NEAR-SILENCE from the end of "...twenty three million." to "owner" (mixep.py gates the music to zero), turn (a HARD
low hit on "owner", then a dark drone), trace (a dark investigative pulse that accelerates, stabs on "bank after
bank" and "country after country", a hit on "Lithuania"), arrest (a hit and crash on "arrested", taiko tread to "sent
over"), secret (tremolo, a sly-but-dark pizz, a stab on "fooled", celesta on "Reporters"), court (low pad, a stab on
"guilty", the LOW BRASS hit on "five years", a falling sour chime on "forty nine million", a calm vibraphone on
"Google says"), end (the caper returns faint and stops on "never checked", a low hit, a tremolo under the question,
the final STING right after the last word "bill?").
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
rng = np.random.default_rng(15)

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

# ---------------- tone-built EMAIL and PAYMENT motifs (motif.wav) ----------------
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
def sent(t, g=1.0):
    """an email SENT: a quick tonal flick up and one tick"""
    put(mot, _glide(600, 1800, 0.16, 0.2, (1.0, 0.2), att=0.04, curve=0.05) * np.hanning(int(0.16 * SR)) * 0.45, t, g)
    put(mot, bell(2349.3, 0.25, 0.06) * 0.25, t + 0.14, g)
def ping(t, g=1.0, f=1318.5):
    """a NEW MAIL ping: two soft bell notes rising a fifth"""
    put(mot, bell(f, 0.5, 0.14) * 0.55, t, g); put(mot, bell(f * 1.4983, 0.8, 0.26) * 0.5, t + 0.085, g)
def email(t, g=1.0, f=1318.5):   # sent, then the ping as it lands
    sent(t, g * 0.8); ping(t + 0.2, g, f)
def kaching(t, p=1.0, g=1.0, coins=0):
    """the PAYMENT ka-ching: a register clack ("ka"), then two bells a major third apart ("ching"), coins for the big ones"""
    put(mot, _modes([(310, 1.0, 0.02), (1240, 0.7, 0.009), (2480, 0.5, 0.005), (3720, 0.25, 0.003)], 0.12) * 0.55, t, g)
    put(mot, _modes([(260, 1.0, 0.025), (1050, 0.6, 0.01), (2100, 0.4, 0.005)], 0.12) * 0.35, t + 0.06, g)
    put(mot, bell(1568.0 * p, 1.1, 0.42) * 0.55, t + 0.12, g); put(mot, bell(1975.5 * p, 1.3, 0.5) * 0.5, t + 0.15, g)
    for k in range(coins):
        put(mot, bell(float(rng.choice([2637.0, 3136.0, 3520.0, 3951.1])) * rng.uniform(0.99, 1.01), 0.35, 0.07) * rng.uniform(0.12, 0.25), t + 0.25 + k * rng.uniform(0.04, 0.07), g)
def hop(t, p=1.0, g=1.0):   # a wire hop: one small high chime (the money jumping to another country)
    put(mot, _glide(1400 * p, 2093 * p, 0.12, 0.2, (1.0, 0.15), att=0.02, curve=0.03) * np.hanning(int(0.12 * SR)) * 0.4, t, g)
    put(mot, bell(2093.0 * p, 0.45, 0.12) * 0.35, t + 0.08, g)
def kadark(t, g=1.0, size=1.0):
    """the SINISTER ka-ching: the same two bells, low and falling, a semitone rub over a sub (the money traced back)"""
    f = 392.0
    put(mot, _modes([(180, 1.0, 0.04), (720, 0.5, 0.012)], 0.15) * 0.4, t, g)
    put(mot, _glide(f * 1.02, f * 0.94, 1.4 * size, 0.5 * size, (1.0, 0.3, 0.1), curve=0.25) * 0.5, t + 0.08, g)
    put(mot, _glide(f * 1.26 * 1.02, f * 1.19 * 0.97, 1.3 * size, 0.42 * size, (1.0, 0.2), curve=0.25) * 0.4, t + 0.1, g)
    put(mot, _glide(f / 4, f / 4 * 0.96, 1.8 * size, 0.6 * size, (1.0, 0.1), att=0.01, curve=0.3) * 0.6, t + 0.06, g)

# ---------------- 015's figures ----------------
def caper(a, b, g=1.0, q=0.2, shift=0, wood=True):
    """the SCAM: bouncing pizz in E minor with bassoon and clarinet blurts and a woodblock (sly, playful, staged)"""
    t = a; i = 0
    fig = [52, 59, 55, 59, 52, 58, 57, 55]
    while t < b - 0.05:
        e = env(t, a, b, 0.12) * g
        n(t, PIZZ, fig[i % 8] + shift, 100 if i % 2 == 0 else 78, 0.2, 0.5 * e)
        if i % 4 == 0: n(t, PIZZ, 40 + shift, 95, 0.3, 0.42 * e)
        if i % 8 == 3: n(t, BSN, int(rng.choice([47, 48, 50])) + shift, 100, 0.18, 0.28 * e)
        if i % 16 == 6: n(t, CLAR, int(rng.choice([71, 72, 74, 76])) + shift, 100, 0.16, 0.24 * e)
        if wood and i % 4 == 2: n(t, WOOD, 76, 90, 0.1, 0.08 * e)
        t += q; i += 1
def doo(t, key=64, g=1.0):   # a muted-brass "doo"
    n(t, MUTE, key, 100, 0.35, 0.24 * g); n(t, BSN, key - 24, 95, 0.35, 0.2 * g)
def run(a, b, keys, prog=HARP, g=1.0):   # an even run of notes from a to b
    if b <= a: return
    for k, key in enumerate(keys): n(a + (b - a) * k / len(keys), prog, key, 92, 0.5, 0.24 * g)

# ---------------- cues ----------------
@guard
def c_hook():   # the caper under "He sent Google a bill", a stab on "never ordered", the first ka-ching on "paid"
    a = 0.05; b = BS('who') - 0.1; an = WT('hook', 'And'); pd = WT('hook', 'paid'); it = WT('hook', 'it', -1)
    caper(a, an - 0.05, 1.1); pad(a, an, [40, 47, 52], WPAD, 0.7)
    email(WT('hook', 'Google', 1), 0.7)
    stab(WT('hook', 'never'), DIM, 0.4); n(WT('hook', 'never'), CLAR, 64, 92, 0.6, 0.2)
    n(an, PIZZ, 40, 100, 0.3, 0.5); doo(WT('hook', 'just'), 64, 0.8)
    kaching(pd + 0.03, 1.0, 0.8); wink(pd + 0.1, 0.7)
    hit(it, 0.55); stab(it, EM, 0.5); pad(it, b, [40, 47, 52], TREM, 0.6)
@guard
def c_who():    # the caper; celesta on "laptop"; stop-time stab on "hack"; a wink and email on "bills"
    a = BS('who') - 0.05; b = BS('trick') - 0.05; hk = WT('who', 'hack'); he2 = WT('who', 'He', 2)
    caper(a, hk - 0.05, 1.2); pad(a, b, [40, 47, 52], WPAD, 0.6)
    for k, key in enumerate([76, 79, 83]): n(WT('who', 'laptop') + k * 0.12, CELESTA, key, 90, 0.5, 0.26)
    n(WT('who', 'simple'), CLAR, 71, 95, 0.25, 0.22); n(WT('who', 'idea'), CLAR, 76, 95, 0.5, 0.22)
    stab(hk, DIM, 0.5); n(hk, TIMP, 40, 110, 0.5, 0.4)
    caper(he2, b, 0.9, 0.2); wink(WT('who', 'send', -1), 0.8); email(WT('who', 'bills') + 0.05, 0.75, 1396.9)
@guard
def c_trick():  # the caper walks on; a "doo" on each "Quanta"; a glock "same name" figure; a bright chord on "match"
    a = BS('trick') - 0.05; b = BS('emails') - 0.05; mt = WT('trick', 'match')
    caper(a, mt - 0.05, 1.1, 0.2); pad(a, b, [40, 47, 52, 55], STR, 0.6)
    doo(WT('trick', 'Quanta'), 64, 0.9); n(WT('trick', 'Quanta') + 0.25, MUTE, 69, 100, 0.4, 0.22)
    for k, key in enumerate([76, 79]): n(WT('trick', 'exact') + k * 0.4, GLOCK, key, 90, 0.4, 0.2)
    for k, key in enumerate([76, 79]): n(WT('trick', 'Same', -1) + k * 0.24, GLOCK, key, 90, 0.4, 0.2)
    wink(WT('trick', 'registered'), 0.6)
    stab(mt, [52, 56, 59], 0.45); n(mt, VIB, 83, 90, 1.0, 0.25); caper(mt + 0.4, b, 0.7)
@guard
def c_emails(): # the caper on pizz + woodblock (typing); emails land; a clarinet wink on "polite reminder"
    a = BS('emails') - 0.05; b = BS('paid') - 0.05
    caper(a, b, 1.0, 0.19); pad(a, b, [40, 47, 52], WPAD, 0.6)
    email(WT('emails', 'emailed'), 0.8, 1318.5)
    ev = WT('emails', 'Every'); [email(ev + k * 0.22, 0.65, f) for k, f in enumerate([1318.5, 1480.0, 1568.0])]
    n(WT('emails', 'invoice'), GLOCK, 83, 95, 0.5, 0.22)
    p = WT('emails', 'polite'); n(p, CLAR, 76, 95, 0.2, 0.24); n(p + 0.18, CLAR, 79, 95, 0.2, 0.24); n(p + 0.36, CLAR, 76, 95, 0.4, 0.24)
    doo(WT('emails', 'pay', -1), 59, 0.8)
@guard
def c_paid():   # a warm pad on "trusted"; "Pay it." a wink and the ka-ching; a harp run as the money flies; wire hops
    a = BS('paid') - 0.05; b = BS('more') - 0.05; tr = WT('paid', 'trusted'); py = WT('paid', 'Pay'); an = WT('paid', 'And')
    caper(a, tr, 0.8, 0.21); pad(tr, py, [45, 52, 57, 60], WPAD, 1.2); n(tr, VIB, 76, 85, 1.2, 0.22); n(WT('paid', 'supplier'), VIB, 81, 85, 1.2, 0.2)
    n(py, PIZZ, 40, 105, 0.3, 0.55); wink(py, 0.8); kaching(WT('paid', 'it', 1) + 0.05, 1.06, 0.95, coins=3)
    fl = WT('paid', 'flew'); run(fl - 0.1, fl + 0.6, [64, 67, 71, 74, 76, 79, 83], HARP, 1.0)
    pulse(an, b, 104, [40, 43], 0.55, PIZZ)
    for k, w in enumerate([('Latvia', 1), ('Cyprus', 1), ('Hungary', 1), ('Hong', 1)]): hop(WT('paid', *w), 1.0 + 0.06 * k, 0.6)
@guard
def c_more():   # another bill, and another (ka-ching climbs); a sour stab on "questions"; bassoon on "forged"; stab on "bosses"
    a = BS('more') - 0.05; b = BS('total') - 0.05; wh = WT('more', 'When'); bs = WT('more', 'bosses')
    caper(a, wh - 0.05, 1.2, 0.18, shift=1); pad(a, wh, [41, 48, 53], WPAD, 0.6)
    email(WT('more', 'sent') + 0.05, 0.7, 1396.9); kaching(WT('more', 'bill') + 0.15, 1.122, 0.9, coins=3)
    an = WT('more', 'another', 2); email(an - 0.25, 0.6, 1480.0); email(an, 0.6, 1568.0); kaching(an + 0.3, 1.26, 0.95, coins=5)
    stab(WT('more', 'questions'), DIM, 0.45); pad(wh, bs, [40, 46, 52], TREM, 0.8); ticks(wh, bs, 0.3, [64, 63], 0.7)
    n(WT('more', 'forged'), BSN, 40, 105, 0.4, 0.34); n(WT('more', 'forged') + 0.25, BSN, 39, 100, 0.5, 0.3)
    stab(bs, EM, 0.5); doo(bs + 0.25, 64, 0.6)
@guard
def c_total():  # a climbing pulse to fanfares on the two totals; ka-chings climbing to the top on "twenty three million"
    a = BS('total') - 0.05; fb = WT('total', 'Facebook'); m1 = WT('total', 'million', 1); m2 = WT('total', 'million', 2)
    end = WE('total', 'million', 2)
    pulse(a, fb - 0.05, 112, [40, 41, 43, 45], 0.75, STR, accel=0.25, drums=True); pad(a, fb, [40, 47, 52], STR, 0.8)
    kp = WT('total', 'paying'); [kaching(kp + k * 0.24, 1.26 + 0.03 * k, 0.45) for k in range(3)]
    pulse(fb, end, 124, [45, 47], 0.85, STR, drums=True)
    hit(m1, 0.8); fanfare(m1, [64, 67, 71, 76], 0.6, 0.1); kaching(m1 + 0.05, 1.498, 1.0, coins=8)
    hit(m2, 0.9); fanfare(m2, [67, 71, 74, 79], 0.65, 0.1); kaching(m2 + 0.05, 1.682, 1.0, coins=10)
    [n(m2, p, k, 112, 0.6, gg) for p, k, gg in [(BRASS, 55, 0.22), (BRASS, 59, 0.2), (TBN, 43, 0.26)]]
@guard
def c_turn():   # (near-silence until "owner", gated in mixep.py) a HARD low hit on "owner", then a dark drone into the trace
    ow = WT('turn', 'owner'); b = BS('trace') + 0.4
    hit(ow, 1.1); stab(ow, DIM, 0.8); n(ow, TAIKO, 40, 127, 0.6, 0.4); n(ow, TBN, 28, 115, 1.5, 0.35); n(ow, CHOIR, 52, 100, 1.4, 0.16)
    pad(ow + 0.2, b, [40, 46, 52], TREM, 1.0); n(ow + 0.2, CELLO, 40, 90, max(0.5, b - ow), 0.3)
    n(WT('turn', 'passport'), CELESTA, 70, 85, 0.6, 0.22); n(WT('turn', 'home'), CELESTA, 67, 85, 0.8, 0.22)
@guard
def c_trace():  # a dark investigative pulse that accelerates; stabs on "bank after bank", "country after country"; hit on "Lithuania"
    a = BS('trace') - 0.05; b = BS('arrest') - 0.05; li = WT('trace', 'Lithuania'); sm = WT('trace', 'same')
    pad(a, li, [40, 46, 52], STR, 1.0); pulse(a + 0.1, li - 0.05, 100, [40, 40, 41, 43], 0.75, STR, accel=0.35, drums=True)
    for w, k in [('bank', 1), ('bank', 2), ('country', 1), ('country', 2)]: stab(WT('trace', w, k), [52, 55, 58], 0.28 + 0.05 * k)
    n(WT('trace', 'every'), CHOIR, 64, 90, max(0.4, li - WT('trace', 'every')), 0.13)
    kadark(sm, 0.85, 1.0)
    hit(li, 1.0); stab(li, EM, 0.8); n(li, TBN, 28, 110, 1.3, 0.3); pad(li + 0.3, b + 0.2, [40, 46, 52], TREM, 0.9)
@guard
def c_arrest(): # a hit and crash on "arrested"; a taiko tread to "sent over"
    a = BS('arrest') - 0.05; b = BS('secret') - 0.05; ar = WT('arrest', 'arrested'); ov = WT('arrest', 'over')
    pad(a, ar, [40, 47, 52], TREM, 0.9); ticks(a, ar, 0.3, [64, 65], 0.8, accel=0.4)
    hit(ar, 0.9); stab(ar, DIM, 0.75); drum(ar, CRASH, 115, 0.28); n(ar, TAIKO, 40, 127, 0.6, 0.35)
    t = ar + 0.45; i = 0
    while t < ov - 0.05: n(t, TAIKO, 40, 100 if i % 2 == 0 else 80, 0.3, 0.12 if i % 2 == 0 else 0.07); n(t, TIMP, 40 if i % 2 == 0 else 35, 90, 0.3, 0.2); t += 60 / 110; i += 1
    pad(ar, b, [40, 46, 52, 55], STR, 0.9); stab(ov, EM, 0.55)
@guard
def c_secret(): # tremolo; a sly-but-dark pizz; a stab on "fooled"; celesta on "Reporters"; a bright chord on "weeks"
    a = BS('secret') - 0.05; b = BS('court') - 0.05; fo = WT('secret', 'fooled'); rp = WT('secret', 'Reporters')
    pad(a, rp, [40, 46, 52], TREM, 0.9); caper(a + 0.1, fo, 0.8, 0.22, wood=False)
    stab(fo, DIM, 0.5); n(fo, BSN, 40, 100, 0.5, 0.3)
    ticks(fo + 0.3, rp, 0.28, [64, 62], 0.6)
    arp(rp, WE('secret', 'weeks'), [64, 67, 71, 76], 0.14, CELESTA, 0.4); stab(WT('secret', 'weeks'), [52, 55, 59, 64], 0.4)
    pad(WT('secret', 'weeks'), b + 0.2, [40, 47, 52], STR, 0.7)
@guard
def c_court():  # low pad; a stab on "guilty"; the LOW BRASS hit on "five years"; a falling sour chime on "forty nine million"
    a = BS('court') - 0.05; b = BS('end') - 0.05; gl = WT('court', 'guilty'); fv = WT('court', 'five'); fn = WT('court', 'forty'); gs = WT('court', 'Google')
    pad(a, fv, [40, 47, 52], STR, 1.3); pad(a, fv, [28, 40], CBASS, 1.0); n(a, CHOIR, 52, 80, max(0.5, fv - a), 0.13)
    ticks(WT('court', 'He', 1), gl, 0.45, [40, 47], 1.3)
    stab(gl, EM, 0.6)
    hit(fv, 1.4); n(fv, TIMP, 35, 127, 1.2, 0.8); [n(fv, p, k, 120, 2.8, gg) for p, k, gg in [(TBN, 40, 0.55), (TUBA, 28, 0.6), (TBN, 47, 0.45), (HORN, 52, 0.4), (BRASS, 40, 0.4)]]
    pad(WT('court', 'years') + 0.3, gs, [40, 46, 52, 55], TREM, 1.1)
    kadark(WT('court', 'million') + 0.05, 0.7, 0.8)
    pad(gs, b + 0.2, [45, 52, 57, 60], WPAD, 0.8)
    t = gs; i = 0
    while t < b - 0.2: n(t, VIB, [69, 76, 72, 79][i % 4], 78, 1.0, 0.18 * env(t, gs, b, 0.3)); t += 0.5; i += 1
@guard
def c_end():    # the caper returns faint, stops on "never"; a low hit; a tremolo under the question; the final STING after "bill?"
    a = BS('end') - 0.05; nv = WT('end', 'never'); wo = WT('end', 'Would'); lw = LASTW('end')
    cd = max(lw['s'] + 0.12, lw['e'] - 0.05)   # the sting lands as the last word finishes, so it never masks it
    caper(a, nv - 0.03, 0.75, 0.2)
    hit(nv, 0.7); stab(nv, DIM, 0.55)
    pad(nv + 0.2, cd, [40, 46, 52], TREM, 1.0); n(nv + 0.2, CELLO, 40, 85, max(0.5, cd - nv - 0.2), 0.26)
    n(wo, CLAR, 64, 85, 0.4, 0.16); n(WT('end', 'paid'), CLAR, 67, 85, 0.5, 0.16)
    hit(cd, 0.9); stab(cd, EM, 0.75); n(cd, CHOIR, 64, 105, 2.0, 0.16); drum(cd, CRASH, 110, 0.22)
    [n(cd, p, k, 112, 2.6, gg) for p, k, gg in [(TBN, 28, 0.26), (TUBA, 28, 0.24), (HORN, 52, 0.18), (TPT, 71, 0.13)]]
    kadark(cd + 0.02, 0.9, 1.3)

mix = reverb(out, SR, 1.6, 0.22)[: int(T_END * SR)]; mix /= np.abs(mix).max() + 1e-9
sf.write(f'{here}/music.wav', mix.astype(np.float32), SR)
mb = reverb(mot, SR, 1.4, 0.2)[: int(T_END * SR)]; mb /= np.abs(mb).max() + 1e-9
sf.write(f'{here}/motif.wav', mb.astype(np.float32), SR); print('music', round(len(mix) / SR, 1), 's + email/payment motif stem')
