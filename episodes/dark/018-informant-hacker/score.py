"""Original score for dark story 018 "The Informant Hacker" (Albert Gonzalez, a Miami hacker who worked as a Secret
Service informant while his crew sat outside clothes stores on a busy Miami road, got onto the weak shop wifi, reached
the company network and planted a program that copied card numbers as shoppers paid: 45 million cards, cash rolling in,
a $75,000 birthday party, a money-counting machine that broke. By day the Secret Service, by night the stores. The turn:
agents copied a Ukrainian card seller's laptop, years of chats with the supplier "seg-vek"; one of seg-vek's crew was in
a prison cell with a thumb drive holding Gonzalez's photo, credit report and sister's address, "insurance": seg-vek was
their own informant. May 2008, a Miami Beach hotel room; a barrel of $1.1 million dug up in his parents' backyard; twenty
years).
Music arm: suspense. A cool MIAMI NIGHT CAPER (fingered bass, muted brass, vibes and e-piano on the off-beats, congas,
rim and clave; no hats or shakers, which read as static) while he gets away with it, a party version for the birthday,
then a darker investigative pulse from the turn. Built from 017's score.py (same contract, timing helpers and guard), in
E minor.
Writes two stems:
  music.wav   the score (GeneralUser GS via pipeline/sf2.py)
  motif.wav   signature motif 1, tone-built: the WIFI CONNECT chime (three rising bell-sine notes) and the CARD TERMINAL
              BEEP (a clean short square-ish beep at 2.4 kHz) each time a shopper pays. hook: a beep on each "card";
              trick: a faint searching blip on "wifi", the CONNECT chime on "got in", a second one on "network", then one
              beep per word of "card numbers every time a shopper paid"; haul: the beeps multiply into a flurry from
              "copied" to "cards", thinning out under "sold them"; double: two cool beeps on "night"; payoff: the beeps
              return SOUR and slow (low, detuned) on "exactly who he was" and a declined double-beep after "him?".
              (mixep.py carries motif 2, the CASH counter, and motif 3, the FILE tick.)
Cues: hook (the caper from the start, a stab on "At the same time", a dark low hit on "biggest"), who (the caper; a doo
on "Miami", a wink on "fake", brass pomp on "Secret Service", a stab on "huge", a warm horn and an ironic wink on
"trusted him"), trick (a stab on "trick", the caper rolling on "drove", vibes on "wifi", a shimmer on "got in", a low
clarinet creep on "network", a stab on "planted", rising pizz under the paying shoppers), haul (the pulse doubles under
the flurry, a stab on "million", the caper back on "cash", the PARTY groove (four-on-the-floor kick, brass) from
"birthday" to "dollars", a fanfare on "party", the groove stumbling on "broke", a bassoon on "by hand"), double (the
caper cool and low, a bright vibe chord on "By day", a low muted brass on "By night", a stab on "protect"), NEAR-SILENCE
from the end of "protect." to "Then" (mixep.py gates the music to zero), pivot (a HARD low hit on "Then", a stab on
"crack", a dark pulse from "Agents", a stab on "Ukraine", the pulse speeding up under the chats, a low choir on
"seg-vek", a stab on "prison cell"), file (a tense tremolo, a stab on each file item, a stop and the BIG hit on "their
own informant"), caught (a hit on "found", a pulse, an ironic brass on "parents' backyard", a stab on "one point one
million"), court (a stab and timpani on "twenty years"), payoff (the caper faint and slow, a stab on "friends", tremolo
from "And in the end", a stab on "exactly", the final STING right after the last word "him?").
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
rng = np.random.default_rng(18)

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

FBASS, CONGA_H, CONGA_L, CONGA_O, CLAVE, BONGO = 33, 63, 64, 62, 75, 60
def wink(t, g=1.0):   # a muted-trumpet "doo-dah" wink
    n(t, MUTE, 71, 95, 0.2, 0.22 * g); n(t + 0.2, MUTE, 76, 100, 0.5, 0.22 * g)
def doo(t, key=64, g=1.0):   # a muted-brass "doo"
    n(t, MUTE, key, 100, 0.35, 0.24 * g); n(t, BSN, key - 24, 95, 0.35, 0.2 * g)


# ---------------- tone-built WIFI CONNECT + CARD TERMINAL BEEP motif (motif.wav) ----------------
MOTIF = []   # (time, what) for the report
def _env(L, att, dur, rel=0.01):
    t = np.arange(L) / SR; return t, np.minimum(1, t / att) * np.clip((dur - t) / rel, 0, 1)
def tbeep(f=2400.0, dur=0.085):
    """a card terminal BEEP: a clean square-ish tone (fundamental + soft odd harmonics), flat, a hard little stop"""
    L = int(dur * SR); t, e = _env(L, 0.002, dur, 0.006)
    y = np.sin(2 * np.pi * f * t) + 0.18 * np.sin(2 * np.pi * 3 * f * t) + 0.06 * np.sin(2 * np.pi * 5 * f * t)
    return y * e
def sourbeep(f=1180.0, dur=0.32):
    """the SOUR beep: low, two detuned tones beating, sagging in pitch (a card declined)"""
    L = int(dur * SR); t, e = _env(L, 0.004, dur, 0.04); sag = f * (1 - 0.04 * t / dur); ph = 2 * np.pi * np.cumsum(sag) / SR
    y = np.sin(ph) + 0.8 * np.sin(ph * 1.012) + 0.15 * np.sin(3 * ph)
    return y * e * np.exp(-t / (dur * 1.5))
def bellsine(f, dur=0.9, dec=0.3):
    L = int(dur * SR); t, e = _env(L, 0.003, dur, 0.05)
    return (np.sin(2 * np.pi * f * t) + 0.25 * np.sin(2 * np.pi * 2.01 * f * t) * np.exp(-t / (dec * 0.4))) * np.exp(-t / dec) * e
def beep(t, g=1.0, p=1.0, what='beep'):
    if t is None: return
    MOTIF.append((round(t, 2), what)); put(mot, tbeep(2400 * p) * 0.45, t, g)
def sour(t, g=1.0, p=1.0, what='sour beep'):
    MOTIF.append((round(t, 2), what)); put(mot, sourbeep(1180 * p) * 0.5, t, g)
def connect(t, g=1.0, what='CONNECT chime'):
    """the WIFI CONNECT chime: three rising bell-sine notes (E6 G#6 B6), the last one held"""
    MOTIF.append((round(t, 2), what))
    for k, f in enumerate([1318.5, 1661.2, 1975.5]): put(mot, bellsine(f, 1.1 if k == 2 else 0.5, 0.35 if k == 2 else 0.12) * 0.4, t + k * 0.09, g)
def search_blip(t, g=1.0):   # a faint wifi "searching" blip pair
    MOTIF.append((round(t, 2), 'searching blip'))
    put(mot, bellsine(1975.5, 0.2, 0.05) * 0.3, t, g); put(mot, bellsine(1975.5, 0.2, 0.05) * 0.25, t + 0.32, g)


# ---------------- the MIAMI NIGHT CAPER ----------------
CHORDS = [([52, 55, 59, 62], 40), ([48, 52, 55, 59], 36), ([57, 60, 64, 67], 45), ([51, 54, 57, 59], 47)]   # Em7 Cmaj7 Am7 B7
def caper(a, b, g=1.0, bpm=98, party=False, low=False, perc=1.0, sparse=False):
    """the CAPER: a syncopated fingered bass, e-piano/vibes off-beat chords, congas, rim and clave on a son-clave grid,
    a muted-trumpet riff every other bar; party adds a four-on-the-floor kick, brass stabs and a hotter bass; low is the
    cool after-dark version (no brass, softer chords); sparse drops the chords to every other bar"""
    s = 60 / bpm / 4; t = a; i = 0
    bassp = {0: 0, 3: 0, 6: 12, 8: 7, 10: 0, 11: 3, 14: 5}
    while t < b - 0.03:
        e = env(t, a, b, 0.15) * g; st = i % 16; bar = i // 16; ch, root = CHORDS[bar % 4]
        if st in bassp:
            bk = root + bassp[st] - 12; bk += 12 if bk < 28 else 0
            n(t, FBASS, bk, 105 if st in (0, 10) else 85, s * 1.6, (0.55 if party else 0.45) * e)
        if not low:
            if st in (2, 10) and not (sparse and bar % 2): [n(t, EPIANO, k, 80, s * 1.3, 0.13 * e) for k in ch]
        else:
            if st == 2 and bar % 2 == 0: [n(t, VIB, k + 12, 70, s * 6, 0.07 * e) for k in ch[:3]]
        if st in (0, 3, 6, 10, 12): drum(t, CLAVE, 80, 0.05 * e * perc)
        if st in (4, 12): drum(t, RIM, 80, 0.03 * e * perc)
        if st in (7, 15): drum(t, CONGA_H, 85, 0.16 * e * perc)
        if st in (6, 14): drum(t, CONGA_L, 95, 0.32 * e * perc)
        if party:
            if st % 4 == 0: drum(t, KICK, 112, 0.42 * e)
            if st in (2, 10): [n(t, BRASS, k, 105, s * 1.2, 0.09 * e) for k in ch[:3]]
        elif st == 0 and bar % 2 == 0: drum(t, KICK, 95, 0.25 * e)
        if not low and bar % 2 == 1 and st in (12, 13, 14):
            n(t, MUTE, [71, 74, 76][st - 12] + (0 if bar % 4 == 1 else -2), 95, s * 1.2, 0.16 * e)
        t += s; i += 1


# ---------------- cues ----------------
@guard
def c_hook():   # the caper from the start; a beep on each "card"; a stab on "At the same time"; a dark hit on "biggest"
    a = 0.05; b = BS('who') - 0.08; at = WT('hook', 'At'); bg = WT('hook', 'biggest')
    caper(a, at - 0.05, 1.0, low=False, sparse=True); pad(a, at, [40, 47, 52], WPAD, 0.6)
    doo(WT('hook', 'Secret'), 64, 0.6)
    beep(WT('hook', 'card') + 0.05, 0.35, 1.0, 'hook: terminal beep on "card thieves"')
    stab(at, DIM, 0.45); pad(at, b, [40, 46, 52], TREM, 0.8); n(at, CELLO, 40, 90, max(0.5, b - at), 0.3)
    hit(bg, 0.65); stab(bg, DIM, 0.55); beep(WT('hook', 'card', 2) + 0.05, 0.45, 1.0, 'hook: terminal beep on "card thief"')
    n(WT('hook', 'America'), CHOIR, 52, 95, 0.9, 0.12)
@guard
def c_who():    # the caper; a doo on "Miami"; a wink on "fake"; brass pomp on "Secret Service"; a stab on "huge"; "trusted him"
    a = BS('who') - 0.05; b = BS('trick') - 0.06
    caper(a, b - 0.3, 0.95); pad(a, b, [40, 47, 52], WPAD, 0.45)
    doo(WT('who', 'Miami'), 64, 0.8); wink(WT('who', 'fake'), 0.8); n(WT('who', 'jail'), BSN, 40, 100, 0.4, 0.26)
    ss = WT('who', 'Secret'); [n(ss + k * 0.13, HORN, key, 100, 0.4, 0.16) for k, key in enumerate([59, 64, 67, 71])]
    stab(WT('who', 'huge'), EM, 0.4); n(WT('who', 'online'), VIB, 83, 85, 0.6, 0.16)
    tr = WT('who', 'trusted'); n(tr, HORN, 64, 95, 0.9, 0.2); n(tr, HORN, 59, 95, 0.9, 0.16); wink(WE('who', 'him') + 0.02, 0.85)
@guard
def c_trick():  # a stab on "trick"; the caper rolling on "drove"; vibes on "wifi"; a shimmer on "got in"; a creep on "network"
    a = BS('trick') - 0.05; b = BS('haul') - 0.05; tk = WT('trick', 'trick'); dr = WT('trick', 'drove'); ou = WT('trick', 'Outside')
    stab(tk, DIM, 0.45); n(tk, TIMP, 40, 105, 0.4, 0.3); pad(a, dr, [40, 46, 52], TREM, 0.5)
    caper(dr - 0.05, ou - 0.05, 1.0, bpm=98)
    n(WT('trick', 'wifi'), VIB, 83, 90, 1.0, 0.2); search_blip(WT('trick', 'wifi') + 0.05, 0.3)
    pad(ou, b, [40, 47, 52, 59], WPAD, 0.8); ticks(ou, WT('trick', 'got'), 0.3, [64, 63], 0.6)
    gi = WT('trick', 'got'); arp(gi, gi + 1.0, [76, 79, 83, 88], 0.08, CELESTA, 0.5); connect(gi + 0.12, 0.6, 'trick: CONNECT chime on "got in"')
    nw = WT('trick', 'network'); caper(WT('trick', 'From'), WT('trick', 'planted') - 0.05, 0.8, low=True)
    n(WT('trick', 'reached'), CLAR, 52, 92, 0.6, 0.2); n(nw, CLAR, 55, 92, 0.7, 0.2); connect(nw + 0.1, 0.35, 'trick: a softer CONNECT on "network"')
    pl = WT('trick', 'planted'); stab(pl, DIM, 0.45); n(pl, BSN, 40, 100, 0.5, 0.26)
    qu = WT('trick', 'quietly'); ticks(qu, b, 0.18, [52, 55, 59, 62, 64], 0.7, accel=0.4)
    for k, w in enumerate(['card', 'numbers', 'every', 'time', 'shopper', 'paid']):
        beep(WT('trick', w) + 0.04, 0.3 + 0.04 * k, 1.0, f'trick: shopper beep on "{w}"')
@guard
def c_haul():   # the flurry of beeps; the caper back on "cash"; the PARTY from "birthday"; the groove stumbling on "broke"
    a = BS('haul') - 0.05; b = BS('double') - 0.05; cp = WT('haul', 'copied'); cd = WT('haul', 'cards'); ca = WT('haul', 'cash')
    bd = WT('haul', 'birthday'); dl = WE('haul', 'dollars'); wh = WT('haul', 'When'); br = WT('haul', 'broke')
    pulse(a, ca - 0.1, 98, [40, 40, 43, 45], 0.55, STR, accel=0.35, drums=True); pad(a, ca, [40, 47, 52], STR, 0.5)
    # the FLURRY: shopper beeps multiplying from "copied" to "cards", thinning out under "sold them"
    t = a + 0.15; k = 0
    while t < cd + 0.3:
        x = np.clip((t - a) / max(0.1, cd + 0.3 - a), 0, 1); beep(t, 0.22 + 0.2 * x, 1.0 + 0.05 * rng.standard_normal() * x, 'haul: flurry')
        t += (0.42 - 0.34 * x) * rng.uniform(0.7, 1.2); k += 1
    t = cd + 0.35
    while t < ca - 0.2: beep(t, 0.22 * env(t, cd, ca, 0.6), 1.0, 'haul: flurry thinning'); t += rng.uniform(0.25, 0.55)
    stab(WT('haul', 'million'), EM, 0.5); n(WT('haul', 'million'), TIMP, 40, 110, 0.5, 0.34)
    caper(ca, bd - 0.05, 1.05); doo(ca, 64, 0.8); n(WT('haul', 'rolled'), TPT, 76, 100, 0.5, 0.18)
    caper(bd, dl + 0.1, 1.1, bpm=112, party=True); fanfare(WT('haul', 'party'), [64, 67, 71, 76], 0.8)
    stab(WT('haul', 'seventy'), EM, 0.35); n(WT('haul', 'thousand'), TPT, 79, 105, 0.6, 0.18)
    caper(dl + 0.1, br - 0.05, 0.75, low=True)
    n(br, BSN, 47, 100, 0.25, 0.3); n(br + 0.2, BSN, 43, 100, 0.25, 0.3); n(br + 0.4, BSN, 40, 100, 0.6, 0.3)   # the groove stumbles
    n(br, TBN, 41, 100, 0.6, 0.22)
    caper(WT('haul', 'complained'), b, 0.7, low=True); wink(WT('haul', 'hand'), 0.85)
@guard
def c_double(): # the caper cool and low; a bright vibe chord on "By day"; a low muted brass on "By night"; a stab on "protect"
    a = BS('double') - 0.05; d1 = WT('double', 'By'); d2 = WT('double', 'By', 2); pr = WT('double', 'protect'); pe = WE('double', 'protect')
    caper(a, d1 - 0.05, 0.85, low=True); pad(a, pe, [40, 47, 52], WPAD, 0.5)
    n(WT('double', 'paying'), CLAR, 64, 92, 0.6, 0.18)
    [n(d1, VIB, k, 92, 1.2, 0.18) for k in [64, 71, 76, 79]]; doo(WT('double', 'Secret'), 64, 0.7)
    n(d2, MUTE, 52, 100, 1.0, 0.24); n(d2, TBN, 40, 100, 1.0, 0.2); pad(d2, pe, [40, 46, 52], TREM, 0.8)
    beep(WT('double', 'night') + 0.05, 0.25, 0.92, 'double: a cool beep on "night"'); beep(WT('double', 'robbed') + 0.05, 0.25, 0.92, 'double: a cool beep on "robbed"')
    stab(pr, DIM, 0.45); n(pr, TIMP, 40, 100, 0.4, 0.3)
@guard
def c_pivot():  # (near-silence until "Then", gated in mixep.py) a HARD low hit on "Then"; a stab on "crack"; the dark pulse
    th = WT('pivot', 'Then'); b = BS('file') - 0.05; cr = WT('pivot', 'crack'); ag = WT('pivot', 'Agents'); uk = WT('pivot', 'Ukraine')
    hit(th, 1.1); stab(th, DIM, 0.8); n(th, TAIKO, 40, 127, 0.6, 0.4); n(th, TBN, 28, 115, 1.5, 0.35); n(th, CHOIR, 52, 100, 1.4, 0.16)
    stab(cr, DIM, 0.6); pad(th + 0.2, b, [40, 46, 52], TREM, 1.0); n(th + 0.2, CELLO, 40, 90, max(0.5, b - th), 0.3)
    pulse(ag, b, 100, [40, 40, 41, 43], 0.6, STR, accel=0.25, drums=True); n(ag, SYNBASS, 28, 100, max(0.5, b - ag), 0.18)
    stab(uk, EM, 0.5); n(uk, TIMP, 40, 105, 0.4, 0.3)
    n(WT('pivot', 'chats'), CLAR, 64, 92, 0.6, 0.16); sv = WT('pivot', 'segvek'); n(sv, CHOIR, 52, 105, 1.2, 0.18); n(sv, TBN, 40, 105, 1.0, 0.24)
    stab(WT('pivot', 'prison'), DIM, 0.6); n(WT('pivot', 'prison'), TIMP, 35, 110, 0.6, 0.38)
@guard
def c_file():   # a tense tremolo; a stab per file item; a stop and the BIG hit on "their own informant"
    a = BS('file') - 0.05; b = BS('caught') - 0.05; th = WT('file', 'their'); inf = WT('file', 'informant', -1)
    pad(a, th - 0.1, [40, 46, 52], TREM, 0.9); n(a, CELLO, 40, 90, max(0.5, th - a), 0.26)
    ticks(a + 0.1, WT('file', 'A'), 0.36, [40, 47], 0.8); n(WT('file', 'strange'), CLAR, 64, 90, 0.6, 0.16)
    for k, w in enumerate(['photo', 'credit', 'sisters']): stab(WT('file', w), DIM, 0.3 + 0.08 * k)
    pulse(WT('file', 'insurance'), th - 0.15, 104, [40, 41, 43, 41], 0.6, STR, accel=0.3)
    hit(th, 0.8); hit(inf, 1.15); stab(inf, DIM, 0.9); n(inf, TAIKO, 40, 127, 0.6, 0.35); drum(inf, CRASH, 110, 0.18); n(inf, CHOIR, 52, 105, 1.6, 0.18)
    pad(inf + 0.3, b + 0.2, [40, 46, 52, 55], TREM, 0.9)
@guard
def c_caught(): # a hit on "found"; a pulse; an ironic brass on "parents' backyard"; a stab on "one point one million"
    a = BS('caught') - 0.05; b = BS('court') - 0.05; fo = WT('caught', 'found'); he = WT('caught', 'He'); dg = WT('caught', 'dug'); mi = WT('caught', 'million')
    pad(a, fo, [40, 46, 52], TREM, 0.7); pulse(a + 0.1, fo - 0.05, 100, [40, 41], 0.45, STR)
    hit(fo, 0.9); stab(fo, DIM, 0.6); pulse(fo + 0.3, he - 0.05, 104, [40, 41, 43, 41], 0.55, STR, drums=True)
    doo(WT('caught', 'parents'), 64, 0.8); n(WT('caught', 'backyard'), MUTE, 71, 95, 0.4, 0.18)
    pad(he, b, [40, 47, 52], STR, 0.6); ticks(WT('caught', 'barrel'), dg, 0.4, [40, 47], 0.7)
    n(WT('caught', 'Inside'), TIMP, 40, 100, 0.4, 0.3); stab(mi, EM, 0.55); n(mi, TPT, 76, 100, 0.6, 0.16)
@guard
def c_court():  # a stab and timpani on "twenty years"
    a = BS('court') - 0.05; b = BS('payoff') - 0.05; tw = WT('court', 'twenty')
    pad(a, b + 0.3, [40, 47, 52], STR, 1.0); pad(a, b + 0.3, [28, 40], CBASS, 1.0)
    stab(tw, DIM, 0.65); n(tw, TIMP, 35, 118, 0.9, 0.45); n(WT('court', 'prison'), TBN, 40, 100, 0.8, 0.24)
@guard
def c_payoff(): # the caper faint and slow; a stab on "friends"; tremolo from "And in the end"; the final STING after "him?"
    a = BS('payoff') - 0.05; fr = WT('payoff', 'friends'); an = WT('payoff', 'And'); ex = WT('payoff', 'exactly'); wo = WT('payoff', 'Would'); lw = LASTW('payoff')
    cd = max(lw['s'] + 0.12, lw['e'] - 0.05)   # the sting lands as the last word finishes, so it never masks it
    caper(a, fr, 0.65, bpm=84, low=True); stab(fr, DIM, 0.4)
    pad(an, cd, [40, 46, 52], TREM, 0.9); n(an, CELLO, 40, 85, max(0.5, cd - an), 0.26)
    n(WT('payoff', 'file'), CELESTA, 76, 85, 0.6, 0.16); stab(ex, DIM, 0.5); n(ex, TIMP, 40, 110, 0.5, 0.32)
    for k, w in enumerate(['exactly', 'who', 'was']): sour(WT('payoff', w) + 0.05, 0.3 + 0.05 * k, 1.0 - 0.06 * k, f'payoff: SOUR beep on "{w}"')
    n(wo, CLAR, 64, 85, 0.4, 0.16); n(WT('payoff', 'trusted'), CLAR, 67, 85, 0.5, 0.16)
    hit(cd, 0.9); stab(cd, EM, 0.75); n(cd, CHOIR, 64, 105, 2.0, 0.16); drum(cd, CRASH, 110, 0.2)
    [n(cd, p, k, 112, 2.6, gg) for p, k, gg in [(TBN, 28, 0.26), (TUBA, 28, 0.24), (HORN, 52, 0.18), (TPT, 71, 0.13)]]
    sour(cd + 0.35, 0.4, 0.9, 'payoff: declined beep 1 after "him?"'); sour(cd + 0.75, 0.35, 0.84, 'payoff: declined beep 2')

mix = reverb(out, SR, 1.6, 0.22)[: int(T_END * SR)]; mix /= np.abs(mix).max() + 1e-9
sf.write(f'{here}/music.wav', mix.astype(np.float32), SR)
mb = reverb(mot, SR, 1.2, 0.16)[: int(T_END * SR)]; mb /= np.abs(mb).max() + 1e-9
sf.write(f'{here}/motif.wav', mb.astype(np.float32), SR); print('music', round(len(mix) / SR, 1), 's + wifi/beep motif stem')
from collections import Counter
print('motif:', [m_ for m_ in MOTIF if 'flurry' not in m_[1]], '| flurry beeps:', sum('flurry' in m_[1] for m_ in MOTIF))
