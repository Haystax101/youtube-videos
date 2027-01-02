"""Original score for dark story 022 "The Christmas Hacker" (Kevin Mitnick, America's most wanted hacker, 1994-95:
he hides inside the phone network, rerouting his calls so every trace leads elsewhere; on Christmas Day he breaks into
security expert Tsutomu Shimomura's San Diego home computer and leaves mocking voicemails; Shimomura traces the mobile
phone modem to Raleigh and hunts the signal at night with a radio scanner, hot and cold, to one apartment; the FBI
knock at two in the morning; the nuclear-war-by-whistling claim; he ends up paid to teach security).
Music arm: suspense. A cold 1994 PHONE-NETWORK PULSE (a square-lead arpeggio in sixteenths over a synth bass and a soft
drum-machine kick, the sound of a modem-era hacker thriller), the investigative string pulse for the hunt, a heavy
legal pulse for the court. Built from 021's score.py (same contract, timing helpers, guard and orchestra helpers), in
D minor.
Writes two stems:
  music.wav   the score (GeneralUser GS via pipeline/sf2.py)
  motif.wav   THE CHRISTMAS MUSIC BOX (tone-built: an original carol-like lullaby in D minor on a sweet music-box
              pluck, every partial under 3.5 kHz), the story's Christmas turned sour:
              hook sweet on "Christmas Day", CUT DEAD on "robbed"; xmas sweet again on "Christmas Day", cut dead on
              "broke into"; the MOCKING box (wound down, sagging, a detuned second comb) under "I'm very disappointed,
              my son"; court the box nearly run down (slow, flat, falling) on "kept away from any phone"; payoff a sweet
              major-key ghost on "teaching the world", and the last wound-down phrase after the final word "top?".
Cues: hook (an atmosphere pad and the cold pulse, a stab on "FBI", the music box, a hit on "robbed", a celesta on
"find"), who (the pulse low, a vibe on "Kevin", a drop on "vanished", pizz ticks "city to city", the arp rising to
"mobile phone"), trick (a stab on "trick", the full pulse, a falling muted-brass misdirect on "somewhere else", the
investigative pulse from "Investigators", horns on "Apple" and "Motorola", rising strings to a hit on "numbers"), xmas
(the music box, a hit on "broke", a sunny harp for "San Diego", ticks for "copied his files", a stab on "turned
around", a wink on "rubbing it in", tremolo under the voicemail, the mocking box, a stab on "son"), hunt (the
investigative pulse with drums, horns on "different city", a thin rising tremolo to "network?"), NEAR-SILENCE from the
end of "network?" to "You" (mixep.py gates the music to zero), turn (a HARD hit on "You", a stab on "hide", a brass swell
on "shout into the air", a stab on "Carolina", a low creeping pulse for the night search, an ACCELERATING pulse from
"Like a game of hot and cold" in step with the scanner, a hit on "apartment", a held breath under "two in the morning",
a rest for the knocks, a hit on "door"), court (the legal pulse, timpani on "nuclear", a stab on "war", the score
thinned for the whistle, a BIG hit + choir on "locked up", a low choir on "solitary", the run-down box), payoff (the
pulse in F major, a wink on "break into them", tremolo from "The man", the sweet box, a celesta on "Was", the final
STING right as the last word "top?" ends).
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
SQLEAD, SAWPAD, BSN, OBOE, GLOCK, SYNBRASS, ATMOS = 80, 90, 70, 68, 9, 62, 99
KICK, SNARE, HAT, OHAT, RIDE, CRASH, CLAP, RIM = 36, 38, 42, 46, 51, 49, 39, 37
def n(t, prog, key, vel, dur, gain=1.0, bank=0):
    if t is None or t < 0 or t > T_END: return
    a = F.note(prog, key, int(min(127, vel)), dur, bank=bank) * gain
    if prog == MUTE and bank == 0 or bank == 128 and key in (CRASH, CLAP, RIM):   # bright/breathy: soften the 5-12 kHz top
        for _ in range(2): a = np.convolve(a, np.ones(4) / 4, 'same')
    s = int(t * SR); e = min(len(out), s + len(a)); out[s:e] += a[: e - s]
def drum(t, key, vel, g): n(t, 0, key, vel, 0.3, g, bank=128)
def env(t, a, b, fade=0.3): return float(np.clip(min((t - a) / fade + 1, (b - t) / fade + 1), 0, 1))
def put(buf, clip, t, g):
    if t is None or t < 0: return
    s = int(t * SR); e = min(len(buf), s + len(clip))
    if s < len(buf): buf[s:e] += clip[: e - s] * g
rng = np.random.default_rng(22)

# ---------------- orchestra helpers (013-020, in D minor) ----------------
def hit(t, g=1.0):
    n(t, TIMP, 38, 125, 0.9, 0.9 * g); drum(t, KICK, 120, 0.5 * g)
    for k in [26, 38, 45]: n(t, TBN, k, 112, 0.8, 0.3 * g)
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
DM, BB, GM, AM, DIM = [50, 53, 57], [46, 50, 53], [43, 46, 50], [45, 49, 52], [50, 53, 56]
def wink(t, g=1.0):   # a muted-trumpet "doo-dah" wink
    n(t, MUTE, 69, 95, 0.2, 0.22 * g); n(t + 0.2, MUTE, 74, 100, 0.5, 0.22 * g)
def doo(t, key=62, g=1.0):   # a muted-brass "doo"
    n(t, MUTE, key, 100, 0.35, 0.24 * g); n(t, BSN, key - 24, 95, 0.35, 0.2 * g)
def sparkle(t, g=1.0):   # a celesta sparkle, rising
    for i, k in enumerate([74, 81, 86, 89, 93]): n(t + i * 0.07, CELESTA, k, 80, 0.5, 0.13 * g * (1 - 0.1 * i))


# ---------------- tone-built CHRISTMAS MUSIC BOX motif (motif.wav) ----------------
MOTIF = []   # (time, what) for the report
CUTS = []    # (a, b): the score and motif are silenced here AFTER the reverb, so nothing rings on
NOTE = lambda k: 440 * 2 ** ((k - 69) / 12)
# an original carol-like lullaby in D minor, 3/4, in eighths: (midi, eighths)
CAROL = [(81, 2), (86, 1), (88, 1), (89, 2), (88, 1), (86, 1), (85, 2), (86, 4),
         (89, 2), (91, 1), (93, 1), (94, 2), (93, 1), (91, 1), (89, 2), (88, 4),
         (86, 2), (84, 1), (82, 1), (81, 2), (82, 1), (84, 1), (85, 2), (86, 4)]
# the same shape in F major for the payoff's sweet ghost
CAROL_MAJ = [(84, 2), (89, 1), (91, 1), (93, 2), (91, 1), (89, 1), (88, 2), (89, 4), (93, 2), (96, 1), (93, 1), (91, 2), (89, 4)]
def boxnote(f, dur, sour=0.0):
    """one MUSIC-BOX comb tooth (tones only): a sine with a quick 2nd and 3rd partial on the pluck (all under 4 kHz);
    sour = a sagging pitch (the spring running down) and a detuned second tooth"""
    L = int(dur * SR); t = np.arange(L) / SR
    wow = 1 - sour * (0.02 * t / max(0.05, dur) + 0.008 * np.sin(2 * np.pi * 2.3 * t)); ph = 2 * np.pi * np.cumsum(f * wow) / SR
    y = np.sin(ph) + (0.3 * np.sin(2 * ph) * np.exp(-t / 0.08) if f * 2 < 4000 else 0) + (0.12 * np.sin(3.01 * ph) * np.exp(-t / 0.03) if f * 3 < 4000 else 0)
    if sour > 0: y += 0.55 * sour * np.sin(ph * (1 - 0.025 * sour)) * np.exp(-t / 0.4)
    return y * np.exp(-t / (0.45 - 0.15 * sour)) * np.minimum(1, t / 0.002)
def musicbox(t, dur, sour=0.0, bpm=150, g=1.0, start=0, tune=None, sour_to=None, what='music box', cut=False, slow=0.0):
    """the MUSIC BOX from t for dur seconds (from note `start`, looping); sour ramps to sour_to; slow = the spring winding
    down (each note later than the last); cut = stops dead at the end"""
    if t is None or dur <= 0.1: return
    tune = tune or CAROL; MOTIF.append((round(t, 2), what)); s8 = 60 / bpm / 2; o = 0.0; i = start; seg = np.zeros(int((dur + 2) * SR))
    while o < dur - 0.05:
        k, ln = tune[i % len(tune)]; x = o / max(0.1, dur); sr_ = sour if sour_to is None else sour + (sour_to - sour) * x
        c = boxnote(NOTE(k) * (1 - 0.025 * sr_ * x), 1.2, sr_)
        put(seg, c * 0.13, o, 1.0); o += ln * s8 * (1 + slow * x + 0.2 * sr_ * x); i += 1
    if cut: s_ = int(dur * SR); k_ = int(0.006 * SR); seg[max(0, s_ - k_):s_] *= np.linspace(1, 0, min(k_, s_)); seg[s_:] = 0
    put(mot, seg, t, g)

# ---------------- the 1994 PHONE-NETWORK PULSE ----------------
CHORDS = [([50, 53, 57], 38), ([46, 50, 53], 34), ([43, 46, 50], 31), ([45, 49, 52], 33)]          # Dm Bb Gm A
CHORDS_MAJ = [([53, 57, 60], 41), ([46, 50, 53], 34), ([48, 52, 55], 36), ([53, 57, 60], 41)]     # F Bb C F
def netpulse(a, b, g=1.0, bpm=108, low=False, major=False, arp_g=1.0):
    """the PULSE: a square-lead arpeggio in sixteenths (soft), a synth bass on the eighths, a drum-machine kick on the
    beat and a rim on 2 and 4; low = no kick, the arp every other bar; major = the payoff's F major"""
    s = 60 / bpm / 4; t = a; i = 0; CH = CHORDS_MAJ if major else CHORDS
    while t < b - 0.03:
        e = env(t, a, b, 0.15) * g; st = i % 16; bar = i // 16; ch, root = CH[bar % 4]
        if st % 2 == 0: n(t, SYNBASS, root + (12 if st in (6, 14) else 0) - 12 + (12 if root < 40 else 0), 100 if st == 0 else 80, s * 1.6, 0.32 * e)
        if not (low and bar % 2):
            k = (ch + [ch[0] + 12])[[0, 1, 2, 3, 2, 1, 2, 3][st % 8]] + 12; n(t, SQLEAD, k, 75, s * 0.7, 0.045 * e * arp_g)
        if not low and st in (0, 8): drum(t, KICK, 96, 0.26 * e)
        if st in (4, 12): drum(t, RIM, 80, 0.05 * e)
        t += s; i += 1

# ---------------- cues ----------------
@guard
def c_hook():   # atmosphere + the cold pulse; stab "FBI"; the MUSIC BOX on "Christmas Day", CUT DEAD on "robbed"; hit; celesta "find"
    a = 0.05; b = BS('who') - 0.08; fb = WT('hook', 'FBI'); ch = WT('hook', 'Christmas'); ro = WT('hook', 'robbed'); fi = WT('hook', 'find')
    pad(a, b, [38, 45, 50, 57], ATMOS, 0.7); n(a, CELLO, 38, 90, max(0.5, fb - a), 0.24)
    netpulse(a + 0.1, fb - 0.05, 0.8, low=True)
    n(WT('hook', 'invisible'), CELESTA, 81, 75, 0.6, 0.12); stab(fb, DM, 0.5); n(fb, TIMP, 38, 100, 0.4, 0.26)
    pad(WT('hook', 'Then'), ro, [50, 53, 57], STR, 0.35)
    musicbox(ch - 0.05, ro - 0.12 - (ch - 0.05), 0.0, bpm=160, g=1.0, cut=True, what='hook: the MUSIC BOX carol on "Christmas Day", cut dead before "robbed"')
    CUTS.append((ro - 0.12, ro - 0.02)); MOTIF.append((round(ro - 0.12, 2), 'hook: SCORE CUT DEAD just before "robbed"'))
    hit(ro, 0.9); stab(ro, DIM, 0.7); n(ro, CHOIR, 50, 100, 1.2, 0.14)
    pad(ro + 0.4, b, [38, 44, 50], TREM, 0.6); n(fi, CELESTA, 86, 78, 0.6, 0.12); n(WT('hook', 'him'), CELESTA, 85, 75, 0.9, 0.1)
@guard
def c_who():    # the pulse low; vibe "Kevin"; a drop on "vanished"; pizz ticks "city to city"; arp rising to "mobile phone"
    a = BS('who') - 0.05; b = BS('trick') - 0.06; va = WT('who', 'vanished'); mo = WT('who', 'moved'); la = WT('who', 'laptop')
    netpulse(a, va - 0.05, 0.75, low=True); pad(a, va, [38, 45, 50], WPAD, 0.4)
    n(WT('who', 'Kevin'), VIB, 81, 85, 0.7, 0.14); n(WT('who', 'nineteen'), CLAR, 57, 88, 0.5, 0.14)
    stab(WT('who', 'warrant'), DIM, 0.35); n(WT('who', 'release'), BSN, 38, 100, 0.5, 0.2)
    hit(va, 0.5); n(va, CELESTA, 93, 70, 1.0, 0.1); pad(va + 0.2, mo, [38, 44], TREM, 0.6)   # gone: a hit, then thin air
    ticks(mo, la, 0.32, [62, 65, 69, 65], 0.7, accel=0.3); n(WT('who', 'fake'), MUTE, 69, 95, 0.4, 0.16)
    netpulse(WT('who', 'kept') - 0.05, b + 0.1, 0.85)
    for i, k in enumerate([62, 65, 69, 74]): n(la + i * (b - la) / 4, STR, k, 88, (b - la) / 4 + 0.2, 0.11)
@guard
def c_trick():  # stab "trick"; the full pulse; a misdirect on "somewhere else"; investigative pulse; horns; strings to a hit on "numbers"
    a = BS('trick') - 0.05; b = BS('xmas') - 0.05; tk = WT('trick', 'trick'); tr = WT('trick', 'traced'); so = WT('trick', 'somewhere')
    iv = WT('trick', 'Investigators'); tw = WT('trick', 'twenty'); nu = WT('trick', 'numbers')
    stab(tk, DIM, 0.45); n(tk, TIMP, 38, 105, 0.4, 0.3)
    netpulse(tk + 0.2, tr - 0.05, 0.9, bpm=110); n(WT('trick', 'reroute'), BRASS, 62, 95, 0.5, 0.12)
    for i, k in enumerate([62, 63, 64, 65]): n(tr + i * 0.12, STR, k + 12, 90, 0.3, 0.1)   # the trace closing in...
    n(so, MUTE, 74, 100, 0.25, 0.22); n(so + 0.25, MUTE, 69, 100, 0.25, 0.22); n(so + 0.5, MUTE, 62, 95, 0.6, 0.2)   # ...and gone
    pulse(iv, nu - 0.05, 100, [38, 38, 41, 40], 0.5, STR, drums=True); pad(iv, nu, [38, 45, 50], WPAD, 0.35)
    for i, w in enumerate(['Apple', 'Motorola']): n(WT('trick', w), HORN, [62, 65][i], 100, 0.5, 0.15)
    stab(WT('trick', 'code'), DIM, 0.4)
    for i, k in enumerate([50, 52, 53, 55]): n(tw + i * (nu - tw) / 4, STR, k + 12, 92, (nu - tw) / 4 + 0.2, 0.13)
    hit(nu, 0.7); stab(nu, DM, 0.55); pad(nu + 0.3, b, [38, 45], TREM, 0.5)
@guard
def c_xmas():   # the MUSIC BOX, cut on "broke"; harp "San Diego"; ticks "copied"; stab "turned"; wink "rubbing"; tremolo; the MOCKING box
    a = BS('xmas') - 0.05; b = BS('hunt') - 0.05; ch = WT('xmas', 'Christmas'); br = WT('xmas', 'broke'); sd = WT('xmas', 'San')
    co = WT('xmas', 'copied'); sk = WT('xmas', 'ski'); tu = WT('xmas', 'turned'); an = WT('xmas', 'And'); ru = WT('xmas', 'rubbing')
    ah = WT('xmas', 'Ah'); im = WT('xmas', "I'm"); so = WT('xmas', 'son')
    pad(a, br, [50, 53, 57], STR, 0.3)
    musicbox(ch - 0.05, br - 0.12 - (ch - 0.05), 0.0, bpm=160, g=1.0, start=0, cut=True, what='xmas: the MUSIC BOX again on "Christmas Day", cut dead before "broke into"')
    CUTS.append((br - 0.12, br - 0.02)); hit(br, 1.0); stab(br, DIM, 0.75); n(br, TBN, 26, 115, 1.0, 0.26)
    pulse(br + 0.3, co - 0.05, 98, [38, 38, 41, 43], 0.45, STR, drums=True); n(WT('xmas', 'Tsutomu'), HORN, 62, 95, 0.6, 0.14)
    n(sd, HARP, 77, 85, 0.8, 0.14); n(sd + 0.15, HARP, 81, 85, 0.8, 0.14); n(sd + 0.3, HARP, 84, 85, 0.9, 0.14)   # the sunny coast
    ticks(co, sk - 0.1, 0.22, [62, 65, 69], 0.7, accel=0.5)
    n(sk, CELESTA, 84, 78, 0.5, 0.11); n(sk + 0.2, CELESTA, 89, 78, 0.6, 0.11)
    stab(tu, DM, 0.5); n(tu, TIMP, 38, 105, 0.4, 0.3); pad(tu + 0.3, an, [38, 45], TREM, 0.4)
    netpulse(an - 0.05, ah - 0.15, 0.7, low=True); wink(ru + 0.1, 0.9)
    pad(ah - 0.1, b, [38, 44, 50], TREM, 0.6); n(ah, CELLO, 38, 85, max(0.5, b - ah), 0.22)
    musicbox(im, so - im + 0.4, 0.8, bpm=104, g=1.0, start=16, sour_to=1.0, slow=0.4, what='xmas: the MOCKING music box (sagging, detuned) under "I\'m very disappointed, my son"')
    stab(so, DIM, 0.4)
@guard
def c_hunt():   # the investigative pulse with drums; horns on "different city"; a thin rising tremolo to "network?"
    a = BS('hunt') - 0.05; so = WT('hunt', 'So'); di = WT('hunt', 'different'); ne = LASTW('hunt')['e']
    pulse(a + 0.05, so - 0.05, 102, [38, 38, 41, 43], 0.55, STR, accel=0.25, drums=True); netpulse(a + 0.05, so - 0.05, 0.5, low=True)
    for i, w in enumerate(['internet', 'clue']): n(WT('hunt', w), HORN, [62, 64][i], 100, 0.4, 0.14)
    stab(di, DIM, 0.45); n(WT('hunt', 'city'), HORN, 65, 100, 0.5, 0.16)
    pad(so, ne, [38, 44, 50], TREM, 0.7); n(so, CELLO, 38, 85, max(0.5, ne - so), 0.24)
    for i, k in enumerate([74, 75, 77, 80]): n(so + i * (ne - so) / 4, STR, k, 85, (ne - so) / 4 + 0.15, 0.09)
    n(WT('hunt', 'network'), CELESTA, 80, 75, 0.7, 0.12)
@guard
def c_turn():   # (near-silence until "You") HARD hit; stab "hide"; swell "shout"; stab "Carolina"; night creep; ACCELERATING "Like"..."apartment"
    a = WT('turn', 'You'); b = BS('court') - 0.05; hi = WT('turn', 'hide'); sh = WT('turn', 'shout'); tr = WT('turn', 'traced')
    ca = WT('turn', 'Carolina'); fl = WT('turn', 'flew'); li = WT('turn', 'Like'); ap = WT('turn', 'apartment'); tw = WT('turn', 'two')
    kn = WT('turn', 'knocked'); do = WT('turn', 'door')
    hit(a, 1.1); stab(a, DIM, 0.8); n(a, TAIKO, 38, 127, 0.6, 0.4); n(a, TBN, 26, 115, 1.5, 0.35); n(a, CHOIR, 50, 100, 1.4, 0.16)
    pad(a + 0.5, hi, [38, 45, 50], STR, 0.5); stab(hi, DM, 0.5)
    for i, k in enumerate([62, 65, 69, 74]): n(sh + i * 0.08, BRASS, k, 100, 0.9, 0.12)   # the phone SHOUTS
    n(sh, CHOIR, 57, 95, 1.2, 0.12)
    netpulse(tr - 0.05, ca, 0.8, bpm=108); stab(ca, DIM, 0.5); n(ca, TIMP, 38, 105, 0.4, 0.3)
    pulse(fl, li - 0.05, 88, [38, 38, 36, 34], 0.4, PIZZ); pad(fl, li, [38, 45, 50], WPAD, 0.4); n(WT('turn', 'night'), CLAR, 62, 85, 0.6, 0.13)
    # hot and cold: the pulse speeding up with the scanner (mixep), strings climbing, to a hit on "apartment"
    pulse(li, ap - 0.03, 92, [38, 38, 41, 43], 0.55, STR, accel=1.4, drums=True)
    for i, k in enumerate([50, 52, 53, 55, 57, 58]): n(li + i * (ap - li) / 6, STR, k + 12, 92, (ap - li) / 6 + 0.2, 0.12)
    hit(ap, 1.0); stab(ap, DIM, 0.7); n(ap, CHOIR, 50, 105, 1.2, 0.15)
    pad(tw - 0.1, kn - 0.05, [38, 44, 50], TREM, 0.65); n(tw, CELLO, 38, 85, max(0.5, kn - tw), 0.24)   # held breath
    n(WT('turn', 'online'), CELESTA, 80, 75, 0.6, 0.1)
    hit(do, 0.8); stab(do, DM, 0.6); pad(do + 0.3, b, [38, 45, 50], STR, 0.4)
@guard
def c_court():  # the legal pulse; timpani "nuclear"; stab "war"; thinned for the whistle; BIG hit "locked up"; choir "solitary"; run-down box
    a = BS('court') - 0.05; b = BS('payoff') - 0.05; nu = WT('court', 'nuclear'); wa = WT('court', 'war'); wh = WT('court', 'whistling')
    sp = WT('court', 'spent'); lo = WT('court', 'locked'); so = WT('court', 'solitary'); ke = WT('court', 'kept')
    pulse(a + 0.05, nu - 0.05, 92, [38, 38, 36, 34], 0.5, STR, drums=True); n(WT('court', 'judge'), HORN, 62, 95, 0.5, 0.14)
    n(nu, TIMP, 38, 115, 0.5, 0.38); stab(wa, DIM, 0.6); n(wa, TBN, 26, 112, 0.8, 0.24)
    pad(wh - 0.1, sp, [38, 45], TREM, 0.4)   # thin: the whistle (mixep) carries it
    pulse(sp, lo - 0.05, 92, [38, 38, 36, 34], 0.45, STR, accel=0.3)
    hit(lo, 1.0); stab(WT('court', 'up'), DM, 0.7); n(lo, CHOIR, 50, 105, 1.4, 0.15); n(lo, TBN, 26, 115, 1.2, 0.28)
    pad(lo + 0.5, b, [38, 44, 50], STR, 0.5); n(so, CHOIR, 45, 95, 1.6, 0.13); n(so, CBASS, 26, 90, 1.4, 0.2)
    musicbox(ke, b - ke - 0.1, 1.0, bpm=80, g=0.9, start=19, slow=0.7, what='court: the music box nearly RUN DOWN on "kept away from any phone"')
@guard
def c_payoff(): # the pulse in F major; wink "break into them"; tremolo from "The man"; the sweet box; celesta "Was"; the final STING
    a = BS('payoff') - 0.05; th = WT('payoff', 'The'); te = WT('payoff', 'teaching'); wa = WT('payoff', 'Was')
    lw = LASTW('payoff'); cd = max(lw['s'] + 0.1, lw['e'] - 0.03)   # the sting lands as the last word finishes
    pad(a, th, [53, 57, 60], WPAD, 0.45); netpulse(WT('payoff', 'started') - 0.05, th - 0.05, 0.8, bpm=104, major=True)
    n(WT('payoff', 'security'), VIB, 81, 85, 0.6, 0.13); wink(WE('payoff', 'them') - 0.05, 0.9)
    pad(th, cd, [38, 44, 50], TREM, 0.6); n(th, CELLO, 41, 85, max(0.5, cd - th), 0.22); n(WT('payoff', 'whistle'), CELESTA, 86, 75, 0.6, 0.1)
    musicbox(te, wa - 0.1 - te, 0.0, bpm=150, g=0.85, tune=CAROL_MAJ, what='payoff: a sweet F-major MUSIC BOX ghost on "teaching the world"')
    n(wa, CELESTA, 81, 80, 0.4, 0.12); pad(wa, cd, [38, 45, 50], STR, 0.4)
    hit(cd, 0.9); stab(cd, DM, 0.75); n(cd, CHOIR, 62, 105, 2.0, 0.16); drum(cd, CRASH, 110, 0.18)
    [n(cd, p, k, 112, 2.4, gg) for p, k, gg in [(TBN, 26, 0.26), (TUBA, 26, 0.24), (HORN, 50, 0.18), (ATMOS, 62, 0.2)]]
    musicbox(cd + 0.3, 1.6, 1.0, bpm=96, g=0.9, start=20, slow=0.8, what='payoff: the last wound-down music-box phrase after "top?"')

def silence(x):
    for a_, b_ in CUTS:
        s, e = int(a_ * SR), int(b_ * SR); k = int(0.012 * SR)
        if 0 < s < e < len(x): x[s:s + k] *= np.linspace(1, 0, k); x[s + k:e] = 0; x[e:e + k] *= np.linspace(0, 1, k)
    return x
mix = silence(reverb(out, SR, 1.6, 0.22)[: int(T_END * SR)]); mix /= np.abs(mix).max() + 1e-9
sf.write(f'{here}/music.wav', mix.astype(np.float32), SR)
mb = silence(reverb(mot, SR, 1.2, 0.18)[: int(T_END * SR)]); mb /= np.abs(mb).max() + 1e-9
sf.write(f'{here}/motif.wav', mb.astype(np.float32), SR); print('music', round(len(mix) / SR, 1), 's + music-box motif stem')
for t_, what in sorted(MOTIF): print(f'  {t_:7.2f}s  {what}')
