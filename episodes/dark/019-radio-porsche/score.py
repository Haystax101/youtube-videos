"""Original score for dark story 019 "The Radio Porsche" (Kevin Poulsen, Los Angeles 1990: a radio station promises a
Porsche to the hundred-and-second caller when a certain song plays; thousands dial; Kevin has broken into the phone
company's computers, takes over every line into the station so everyone else gets a busy signal, counts the calls and
is caller one hundred and two; more contests, a second Porsche, cash, Hawaii; his luck runs out at a storage unit, the
FBI hunt, he phones the agents to taunt them; a TV tip show's phone lines go dead; the turn: stop relying on the
phones; tackled at a supermarket checkout; fifty-one months; "caught buying groceries").
Music arm: suspense. A cool LOS ANGELES 1990 SYNTH CAPER (synth bass, drum-machine kick and clap, e-piano off-beats,
a square-lead riff and a tenor-sax lick; no hats or shakers, which read as static) while he gets away with it, a hotter
prize version for the haul, then a darker investigative pulse for the FBI. Built from 018's score.py (same contract,
timing helpers, guard and orchestra helpers), in E minor.
Writes two stems:
  music.wav   the score (GeneralUser GS via pipeline/sf2.py)
  motif.wav   signature motifs 2 and 3, tone-built (mixep.py carries motif 1, the BELL PHONE ring):
              THE BUSY SIGNAL (US busy tone, 480 + 620 Hz, 0.5 s on / 0.5 s off): hook one line on "nobody else could
              get through"; trick the lines click on one by one from "took control of every phone line" and stack into
              a jammed chorus on "Everyone else got a busy signal", dropping out on "counted"; haul a quick callback on
              "rigged"; pivot one lone dead line after "went dead", fading into the hush; payoff a faint callback on
              "no phone call ever got through".
              THE RADIO JINGLE (a bright synth sting, E major: four rising notes and a held chord with a bell sparkle):
              hook a small one on "radio contest"; who the full jingle on "radio station ran a contest"; trick the WIN
              jingle (bigger, doubled, sparkle run) on "The Porsche was his"; haul one per prize, each brighter
              ("second Porsche", then "Hawaii"; "cash" gets the KA-CHING); run the jingle SOUR (minor, sagging) on "luck ran out"; payoff a
              last sour jingle right after "in?".
Cues: hook (the caper sparse from the start, a stab on "He made sure", tremolo to "through"), who (the caper; a doo on
"Kevin", a wink on "hacker", a lift on "Porsche", rising pizz and pulse under the dialling), trick (a stab on "trick",
a clarinet creep on "secretly broken into", the caper low from "So when", the pulse accelerating with the jammed lines,
a stab on "busy", counting ticks accelerating to "two", a rest on "picked up", a wink on "hello", a fanfare on
"Porsche was his"), haul (the PRIZE groove, a stab per prize, a wink on "lucky caller"), run (a hit on "ran out", a
creep under the storage unit, the dark pulse from "The FBI", a low choir on "run", a cheeky muted brass on "taunt"),
pivot (a low hit on "Then", the investigative pulse, a TV-theme brass on "television show", the pulse stopping dead on
"dead", a thin tremolo to "him?"), NEAR-SILENCE from the end of "him?" to "You" (mixep.py gates the music to zero),
caught (a HARD hit on "You", a pulse, an ironic brass on "shopping", slow ticks on "They waited", accelerating to the
hit on "tackled"), court (a stab and timpani on "fifty one months", brass on "longest"), payoff (the caper faint and
slow, tremolo from "But in the end", a stab on "caught", the final STING right after the last word "in?").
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
SQLEAD, SAWPAD, BSN, OBOE, GLOCK, SYNBRASS = 80, 90, 70, 68, 9, 62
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
rng = np.random.default_rng(19)

# ---------------- orchestra helpers (013-018, in E minor) ----------------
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
def doo(t, key=64, g=1.0):   # a muted-brass "doo"
    n(t, MUTE, key, 100, 0.35, 0.24 * g); n(t, BSN, key - 24, 95, 0.35, 0.2 * g)


# ---------------- tone-built BUSY SIGNAL + RADIO JINGLE motifs (motif.wav) ----------------
MOTIF = []   # (time, what) for the report
def busytone(dur, off=0.0, det=1.0):
    """one US BUSY line: 480 + 620 Hz together, 0.5 s on / 0.5 s off (5 ms soft edges); off shifts the cadence"""
    L = int(dur * SR); t = np.arange(L) / SR; ph = (t + off) % 1.0
    gate = np.clip(np.minimum(ph / 0.005, (0.5 - ph) / 0.005), 0, 1)
    y = (np.sin(2 * np.pi * 480 * det * t) + np.sin(2 * np.pi * 620 * det * t)) * 0.5
    y += 0.06 * np.sin(2 * np.pi * 960 * det * t) + 0.04 * np.sin(2 * np.pi * 1100 * det * t)   # a little line colour
    e = np.minimum(1, t / 0.01) * np.clip((dur - t) / 0.02, 0, 1)
    return y * gate * e
def busy(a, b, g=1.0, off=0.0, det=1.0, what='busy line'):
    """one busy line from a to b (phase locked to its own start, so it always opens on a tone)"""
    if a is None or b - a < 0.1: return
    MOTIF.append((round(a, 2), what)); put(mot, busytone(b - a, off, det) * 0.32, a, g)
def jam(starts, end, g=1.0, fade_from=None, what='line'):
    """the lines going busy one by one: each start adds a line (its own cadence phase and a tiny detune), all held to
    end; fade_from pulls the whole stack down toward end"""
    for k, a in enumerate(starts):
        if end - a < 0.15: continue
        y = busytone(end - a, (k * 0.37) % 1.0, 1 + 0.0025 * ((k % 5) - 2)) * 0.32 * (1.0 - 0.04 * min(k, 10))
        if fade_from is not None:
            t = a + np.arange(len(y)) / SR; y = y * np.clip(1 - (t - fade_from) / max(0.2, end - fade_from) * 0.85, 0.15, 1)
        put(mot, y, a, g / np.sqrt(1 + 0.35 * k))   # more lines, a denser wall, not a much louder one
    MOTIF.append((round(starts[0], 2), f'{what}: {len(starts)} lines stacking to {end:.2f}s'))
def synth(f, dur, dec=0.5, bright=1.0, att=0.004, bend=0.0):
    """a bright 80s synth voice: a saw-ish stack (harmonics under 4.5 kHz), a quick attack, optional pitch sag"""
    L = int(dur * SR); t = np.arange(L) / SR; fr = f * (1 - bend * t / dur); ph = 2 * np.pi * np.cumsum(fr) / SR
    y = sum((bright ** (k - 1) / k) * np.sin(k * ph) for k in range(1, 8) if f * k < 4500)
    y = y + 0.5 * np.sin(ph * 1.004)   # a slight chorus
    return y * np.minimum(1, t / att) * np.exp(-t / dec) * np.clip((dur - t) / 0.03, 0, 1)
def bell(f, dur=0.9, dec=0.35):
    L = int(dur * SR); t = np.arange(L) / SR
    return (np.sin(2 * np.pi * f * t) + 0.3 * np.sin(2 * np.pi * 2.76 * f * t) * np.exp(-t / 0.08)) * np.exp(-t / dec) * np.minimum(1, t / 0.002)
NOTE = lambda k: 440 * 2 ** ((k - 69) / 12)
def jingle(t, g=1.0, kind='full', what='jingle'):
    """the RADIO STATION JINGLE: four quick rising notes (E5 G#5 B5 E6) and a held E major chord with a bell sparkle.
    small = the four notes only; full = notes + chord; win = doubled an octave up, longer chord, a sparkle run; bright
    = the full one a step higher; sour = minor and flat, sagging, slower (the luck running out)"""
    if t is None: return
    MOTIF.append((round(t, 2), what))
    up = {'bright': 2, 'sour': -1}.get(kind, 0); step = 0.16 if kind == 'sour' else 0.1
    keys = [76, 79, 83, 88] if kind == 'sour' else [76, 80, 83, 88]
    bend = 0.05 if kind == 'sour' else 0.0
    for i, k in enumerate(keys):
        f = NOTE(k + up); put(mot, synth(f, 0.3, 0.18, 0.75, bend=bend) * 0.32, t + i * step, g)
        if kind == 'win': put(mot, synth(f * 2, 0.3, 0.15, 0.6) * 0.14, t + i * step, g)
    if kind == 'small': return
    tc = t + 4 * step; chord = [64, 67, 71, 76] if kind == 'sour' else [64, 68, 71, 76]; hold = 1.5 if kind == 'win' else 1.0
    for k in chord: put(mot, synth(NOTE(k + up), hold, hold * 0.55, 0.7, att=0.01, bend=bend * 1.5) * 0.18, tc, g)
    put(mot, bell(NOTE(88 + up) * (0.97 if kind == 'sour' else 1.0), 1.2, 0.4) * 0.2, tc, g)
    if kind == 'win':
        for i, k in enumerate([88, 92, 95, 100, 95, 100]): put(mot, bell(NOTE(k), 0.5, 0.15) * 0.12, tc + 0.12 + i * 0.07, g)


# ---------------- the LA 1990 SYNTH CAPER ----------------
CHORDS = [([52, 55, 59, 62], 40), ([48, 52, 55, 59], 36), ([57, 60, 64, 67], 45), ([51, 54, 57, 59], 47)]   # Em7 Cmaj7 Am7 B7
def caper(a, b, g=1.0, bpm=100, hot=False, low=False, sparse=False):
    """the CAPER: a syncopated synth bass, e-piano off-beat chords, a drum-machine kick and clap, a square-lead riff
    every other bar; hot (the prizes) adds four-on-the-floor, synth-brass stabs and a sax lick; low is the cool
    after-dark version (no lead, vibes instead of e-piano); sparse drops the chords to every other bar"""
    s = 60 / bpm / 4; t = a; i = 0
    bassp = {0: 0, 3: 0, 6: 12, 8: 7, 10: 0, 11: 3, 14: 5}
    while t < b - 0.03:
        e = env(t, a, b, 0.15) * g; st = i % 16; bar = i // 16; ch, root = CHORDS[bar % 4]
        if st in bassp:
            bk = root + bassp[st] - 12; bk += 12 if bk < 28 else 0
            n(t, SYNBASS, bk, 105 if st in (0, 10) else 85, s * 1.4, (0.42 if hot else 0.36) * e)
        if not low:
            if st in (2, 10) and not (sparse and bar % 2): [n(t, EPIANO, k, 80, s * 1.3, 0.13 * e) for k in ch]
        elif st == 2 and bar % 2 == 0: [n(t, VIB, k + 12, 70, s * 6, 0.07 * e) for k in ch[:3]]
        if st in (4, 12): drum(t, CLAP, 85, (0.09 if low else 0.13) * e)
        if st in (6, 14): drum(t, RIM, 80, 0.035 * e)
        if hot:
            if st % 4 == 0: drum(t, KICK, 112, 0.42 * e)
            if st in (2, 10): [n(t, SYNBRASS, k, 105, s * 1.2, 0.08 * e) for k in ch[:3]]
            if bar % 2 == 1 and st in (8, 10, 11, 12): n(t, TSAX, [71, 74, 76, 79][[8, 10, 11, 12].index(st)], 95, s * 1.5, 0.12 * e)
        elif st in (0, 10) and not (low and st == 10): drum(t, KICK, 98, 0.28 * e)
        if not low and not hot and bar % 2 == 1 and st in (12, 13, 14):
            n(t, SQLEAD, [71, 74, 76][st - 12] + (0 if bar % 4 == 1 else -2), 90, s * 1.1, 0.07 * e)
        t += s; i += 1


# ---------------- cues ----------------
@guard
def c_hook():   # the caper sparse from the start; a small jingle on "radio contest"; a stab on "He made sure"; busy line
    a = 0.05; b = BS('who') - 0.08; ms = WT('hook', 'made'); nb = WT('hook', 'nobody')
    caper(a, ms - 0.05, 1.0, sparse=True); pad(a, ms, [40, 47, 52], WPAD, 0.55)
    jingle(WT('hook', 'radio') + 0.05, 0.5, 'small', 'hook: small JINGLE on "radio contest"')
    wink(WE('hook', 'lucky') - 0.1, 0.7)
    stab(WT('hook', 'He', 2), DIM, 0.45); pad(ms, b, [40, 46, 52], TREM, 0.8); n(ms, CELLO, 40, 90, max(0.5, b - ms), 0.3)
    busy(nb, WE('hook', 'through') + 0.2, 0.55, 0.0, 1.0, 'hook: one BUSY line under "nobody else could get through"')
    n(WT('hook', 'through'), TIMP, 40, 100, 0.5, 0.3)
@guard
def c_who():    # the caper; doo on "Kevin"; wink on "hacker"; the full jingle on "radio station"; pulse under the dialling
    a = BS('who') - 0.05; b = BS('trick') - 0.06; th = WT('who', 'Thousands')
    caper(a, th - 0.05, 0.95); pad(a, th, [40, 47, 52], WPAD, 0.4)
    doo(WT('who', 'Kevin'), 64, 0.8); wink(WT('who', 'hacker') + 0.1, 0.75); n(WT('who', 'nineteen'), VIB, 83, 85, 0.6, 0.14)
    jingle(WT('who', 'radio') + 0.02, 0.75, 'full', 'who: full JINGLE on "big radio station ran a contest"')
    n(WT('who', 'song'), CLAR, 64, 90, 0.5, 0.16); n(WT('who', 'second'), HORN, 71, 95, 0.5, 0.16)
    po = WT('who', 'Porsche'); [n(po + k * 0.09, BRASS, key, 105, 0.6, 0.12) for k, key in enumerate([64, 68, 71, 76])]
    pulse(th, b, 104, [40, 40, 43, 45], 0.5, STR, accel=0.35, drums=True); ticks(th, b, 0.2, [64, 67, 71], 0.6, accel=0.6)
    pad(th, b, [40, 47, 52], TREM, 0.6)
@guard
def c_trick():  # a stab on "trick"; a creep on "broken into"; the pulse with the jammed lines; ticks to "two"; fanfare
    a = BS('trick') - 0.05; b = BS('haul') - 0.05; tk = WT('trick', 'trick'); so = WT('trick', 'So'); tc = WT('trick', 'took')
    ev = WT('trick', 'Everyone'); co = WT('trick', 'counted'); two = WT('trick', 'two'); pu = WT('trick', 'picked'); he = WT('trick', 'hello')
    po = WT('trick', 'Porsche')
    stab(tk, DIM, 0.5); n(tk, TIMP, 40, 105, 0.4, 0.3); pad(a + 0.4, so, [40, 46, 52], TREM, 0.6)
    n(WT('trick', 'secretly'), CLAR, 52, 92, 0.6, 0.2); n(WT('trick', 'broken'), CLAR, 55, 92, 0.6, 0.2); n(WT('trick', 'computers'), BSN, 40, 100, 0.5, 0.24)
    caper(so - 0.05, tc - 0.05, 0.8, low=True)
    pulse(tc, ev + 1.2, 100, [40, 40, 41, 43], 0.55, STR, accel=0.45, drums=True); pad(tc, co, [40, 46, 52, 58], TREM, 0.7)
    # the JAM: lines click over to busy one by one (closer and closer together) from "took control" to "Everyone else"
    starts = [tc + (ev + 0.3 - tc) * (1 - (1 - x) ** 1.8) for x in np.linspace(0, 1, 12)]
    jam(starts, co + 0.25, 0.75, fade_from=WE('trick', 'signal'), what='trick: BUSY lines jam "took control of every phone line" -> "busy signal"')
    stab(WT('trick', 'busy'), DIM, 0.55); n(WT('trick', 'busy'), TAIKO, 40, 120, 0.5, 0.3)
    ticks(co, two, 0.34, [52, 55, 59, 62, 64], 0.8, accel=1.6); n(two, TIMP, 40, 110, 0.4, 0.34); stab(two, EM, 0.4)
    n(pu, CELESTA, 76, 85, 0.4, 0.14)   # a held breath; the ring is the mixep's
    wink(he + 0.08, 0.9)
    fanfare(po, [64, 68, 71, 76], 0.75); caper(po, b + 0.1, 1.0, hot=True)
    jingle(po + 0.15, 0.9, 'win', 'trick: WIN JINGLE on "The Porsche was his"')
@guard
def c_haul():   # the PRIZE groove; a quick busy callback on "rigged"; a jingle per prize, each brighter; wink "lucky caller"
    a = BS('haul') - 0.05; b = BS('run') - 0.08; ri = WT('haul', 'rigged'); sp = WT('haul', 'second'); ca = WT('haul', 'cash')
    hw = WT('haul', 'Hawaii'); to = WT('haul', 'To', 1); lk = WT('haul', 'lucky')
    caper(a, to - 0.05, 1.05, bpm=112, hot=True)
    busy(ri, ri + 1.05, 0.35, 0.0, 1.0, 'haul: a quick BUSY callback on "rigged more contests"')
    jingle(sp - 0.02, 0.7, 'full', 'haul: JINGLE on "A second Porsche"'); stab(sp, EM, 0.35)
    n(WT('haul', 'Twenty'), TPT, 76, 100, 0.5, 0.16); n(ca, TPT, 79, 105, 0.4, 0.14)   # "cash" gets the mixep's KA-CHING
    jingle(hw - 0.02, 0.9, 'bright', 'haul: brightest JINGLE on "Hawaii"'); [n(hw, HARP, k, 90, 0.8, 0.16) for k in [76, 80, 83, 88]]
    caper(to, b, 0.75, bpm=100, low=True); n(WT('haul', 'very'), CLAR, 64, 88, 0.4, 0.16); wink(lk + 0.05, 0.9)
@guard
def c_run():    # a hit + the SOUR jingle on "ran out"; a creep under the storage unit; the dark pulse from "The FBI"; taunt
    a = BS('run') - 0.05; b = BS('pivot') - 0.05; ro = WT('run', 'ran'); st = WT('run', 'storage'); fb = WT('run', 'FBI')
    rn = WT('run', 'run', -1); ta = WT('run', 'taunt')
    hit(ro, 0.7); stab(ro, DIM, 0.55); jingle(ro + 0.15, 0.6, 'sour', 'run: SOUR JINGLE on "his luck ran out"')
    pad(ro + 0.4, fb, [40, 46, 52], TREM, 0.8); n(ro + 0.4, CELLO, 40, 90, max(0.5, fb - ro), 0.28)
    ticks(st, fb - 0.1, 0.4, [40, 47], 0.7); n(WT('run', 'opened'), CLAR, 55, 90, 0.5, 0.18); stab(WT('run', 'police'), DIM, 0.45)
    pulse(fb, b, 100, [40, 40, 41, 43], 0.6, STR, accel=0.25, drums=True); n(fb, SYNBASS, 28, 100, max(0.5, b - fb), 0.16)
    n(rn, CHOIR, 52, 100, 1.0, 0.14); n(rn, TBN, 40, 100, 0.8, 0.22)
    n(WT('run', 'agents'), CLAR, 64, 90, 0.4, 0.14); doo(ta, 64, 0.8); n(ta + 0.3, MUTE, 71, 100, 0.4, 0.2)
@guard
def c_pivot():  # a low hit on "Then"; the investigative pulse; a TV-theme brass on "television"; everything stops on "dead"
    a = BS('pivot'); th = WT('pivot', 'Then'); tv = WT('pivot', 'television'); bt = WT('pivot', 'But'); my = WT('pivot', 'mysteriously')
    de = WT('pivot', 'dead'); hm = LASTW('pivot')['e']
    hit(th, 0.7); stab(th, DIM, 0.5); n(th, CHOIR, 52, 95, 1.0, 0.12)
    pulse(th + 0.5, de - 0.05, 98, [40, 40, 43, 41], 0.5, STR, drums=True); pad(th + 0.3, de, [40, 47, 52], STR, 0.5)
    [n(tv + k * 0.14, SYNBRASS, key, 100, 0.45, 0.16) for k, key in enumerate([64, 71, 69, 76])]   # the TV show's theme
    n(WT('pivot', 'tips'), VIB, 83, 85, 0.5, 0.14)
    pulse(bt, de - 0.05, 106, [40, 41, 43, 41], 0.35, PIZZ, accel=0.4)
    n(my, CELESTA, 79, 80, 0.5, 0.14); n(my + 0.35, CELESTA, 78, 80, 0.5, 0.14)
    stab(de, DIM, 0.5); n(de, TIMP, 35, 110, 0.6, 0.34)            # the music stops dead with the lines
    pad(de + 0.5, hm, [40, 46], TREM, 0.5); n(de + 0.5, CELLO, 40, 80, max(0.5, hm - de - 0.5), 0.2)
    # one lone DEAD LINE (busy) after "went dead", fading into the hush
    jam([WE('pivot', 'dead') + 0.25], hm - 0.05, 0.4, fade_from=WE('pivot', 'dead') + 0.25, what='pivot: one lone dead BUSY line after "went dead"')
    n(WT('pivot', 'control'), CLAR, 64, 85, 0.5, 0.12); n(WT('pivot', 'catch'), CLAR, 63, 85, 0.6, 0.12)
@guard
def c_caught(): # (near-silence until "You", gated in mixep.py) a HARD hit on "You"; pulse; ironic brass; waited; tackled
    a = WT('caught', 'You'); b = BS('court') - 0.05; sh = WT('caught', 'shopping'); su = WT('caught', 'supermarket')
    tw = WT('caught', 'They'); wh = WT('caught', 'When'); ta = WT('caught', 'tackled')
    hit(a, 1.1); stab(a, DIM, 0.8); n(a, TAIKO, 40, 127, 0.6, 0.4); n(a, TBN, 28, 115, 1.5, 0.35); n(a, CHOIR, 52, 100, 1.4, 0.16)
    pulse(WT('caught', 'In') - 0.05, tw - 0.05, 100, [40, 40, 43, 45], 0.5, STR, drums=True)
    doo(sh, 64, 0.85); n(su, MUTE, 71, 95, 0.4, 0.18); n(su + 0.25, MUTE, 69, 95, 0.4, 0.16)
    pad(tw, ta, [40, 46, 52], TREM, 0.9); ticks(tw, wh, 0.42, [40, 47], 0.7)
    ticks(wh, ta - 0.05, 0.26, [52, 55, 58, 52], 0.8, accel=1.2); pulse(wh, ta - 0.05, 104, [40, 41], 0.5, STR, accel=0.5)
    hit(ta, 1.0); stab(ta, DIM, 0.7); drum(ta, CRASH, 110, 0.16)
    pad(ta + 0.3, b, [40, 47, 52], STR, 0.6); n(WT('caught', 'agents', 2), HORN, 64, 95, 0.6, 0.14)
@guard
def c_court():  # a stab and timpani on "fifty one months"; brass on "longest"; a low creep on "banned"
    a = BS('court') - 0.05; b = BS('payoff') - 0.05; ff = WT('court', 'fifty')
    pad(a, b + 0.3, [40, 47, 52], STR, 0.9); pad(a, b + 0.3, [28, 40], CBASS, 0.9)
    stab(ff, DIM, 0.65); n(ff, TIMP, 35, 118, 0.9, 0.45); n(WT('court', 'prison'), TBN, 40, 100, 0.8, 0.22)
    [n(WT('court', 'longest') + k * 0.12, HORN, key, 100, 0.5, 0.14) for k, key in enumerate([59, 64, 67])]
    n(WT('court', 'banned'), BSN, 40, 100, 0.5, 0.24); n(WT('court', 'internet'), CLAR, 64, 85, 0.5, 0.14)
@guard
def c_payoff(): # the caper faint and slow; a busy callback; tremolo from "But"; stab on "caught"; the final STING after "in?"
    a = BS('payoff') - 0.05; bu = WT('payoff', 'But'); no = WT('payoff', 'no'); ca = WT('payoff', 'caught', 2); wo = WT('payoff', 'Would')
    lw = LASTW('payoff'); cd = max(lw['s'] + 0.1, lw['e'] - 0.03)   # the sting lands as the last word finishes
    caper(a, bu, 0.6, bpm=86, low=True)
    busy(no, WE('payoff', 'through') + 0.15, 0.25, 0.0, 1.0, 'payoff: faint BUSY callback on "no phone call ever got through"')
    pad(bu, cd, [40, 46, 52], TREM, 0.9); n(bu, CELLO, 40, 85, max(0.5, cd - bu), 0.26)
    n(WT('payoff', 'phone', 2), CLAR, 64, 85, 0.4, 0.14); stab(ca, DIM, 0.5); n(ca, TIMP, 40, 110, 0.5, 0.3)
    wink(WT('payoff', 'groceries') + 0.25, 0.8)
    n(wo, CLAR, 64, 85, 0.4, 0.14); n(WT('payoff', 'turned'), CLAR, 67, 85, 0.5, 0.14)
    hit(cd, 0.9); stab(cd, EM, 0.75); n(cd, CHOIR, 64, 105, 2.0, 0.16); drum(cd, CRASH, 110, 0.18)
    [n(cd, p, k, 112, 2.4, gg) for p, k, gg in [(TBN, 28, 0.26), (TUBA, 28, 0.24), (HORN, 52, 0.18), (TPT, 71, 0.13)]]
    jingle(cd + 0.3, 0.5, 'sour', 'payoff: last SOUR JINGLE after "in?"')

mix = reverb(out, SR, 1.6, 0.22)[: int(T_END * SR)]; mix /= np.abs(mix).max() + 1e-9
sf.write(f'{here}/music.wav', mix.astype(np.float32), SR)
mb = reverb(mot, SR, 1.0, 0.12)[: int(T_END * SR)]; mb /= np.abs(mb).max() + 1e-9
sf.write(f'{here}/motif.wav', mb.astype(np.float32), SR); print('music', round(len(mix) / SR, 1), 's + busy/jingle motif stem')
for t_, what in sorted(MOTIF): print(f'  {t_:7.2f}s  {what}')
