"""Original score for dark story 020 "The UFO Hacker" (Gary McKinnon, London 2001-2002: a quiet computer technician hacks
the American military looking for proof of aliens from his girlfriend's aunt's house; his trick is a little program
that knocks on thousands of military computers asking "is your password blank?", and often the answer is yes; nearly a
hundred computers across the army, navy, air force and NASA; the cigar-shaped craft in a photo that loads slowly until
someone grabs the mouse and cuts him off; two thousand army computers knocked out in Washington; the hush; the turn:
he never hid, his remote control program traced to his own email; British police knock on his door; ten years of
appeals; the British government blocks it; never tried; "nobody had locked the door").
Music arm: suspense. A cool LONDON 2001 NIGHT-SYNTH groove (synth bass, drum-machine kick and a softened clap, e-piano
off-beats, vibes; no hats or shakers, which read as static) with a touch of sci-fi (an atmosphere pad, celesta
sparkles), a colder investigative pulse in the army network room, and a heavier legal pulse for the ten-year fight.
Built from 019's score.py (same contract, timing helpers, guard and orchestra helpers), in D minor.
Writes two stems:
  music.wav   the score (GeneralUser GS via pipeline/sf2.py)
  motif.wav   tone-built signature motifs (mixep.py carries the KNOCKS, the MODEM, the mouse and the machines):
              THE UFO THEREMIN (a sine voice gliding between notes with a slow, widening vibrato and a soft second
              harmonic): hook a glide on "aliens"; who a swooping phrase on "flying saucers"; haul a short phrase on
              "aliens", then the PHOTO build: a long rising glide from "photo" through "slowly loaded", vibrato
              widening, CUT DEAD (5 ms) on "cut him off"; payoff a ghost on "aliens" and the last QUESTION-MARK wobble
              (a glide up, a falling bend and a wobble) right after "saw a UFO?".
              THE "OPEN" CHIME (the knock's answer: a soft two-note glass chime, D6 then A6): hook on "wide open"; trick
              on "yes" (brighter, three notes), a falling dull pair on "No password" and "No lock" (nothing locked),
              a big rising chime on "walked straight in"; haul one per branch ("army", "navy", "air force", "NASA"),
              each a step higher.
Cues: hook (an atmosphere pad from the start, a hit on "hacked", a low pulse, a stab on "wide open"), who (the night
groove; a doo on "Gary", a celesta sparkle on "free energy", the groove dropping to vibes and bass for "night after
night"), trick (a stab + wink on "embarrassing", the pulse accelerating with the knocks from "knocked" to "once", a held
breath on "Is your password blank?", a lift on "yes", the groove back for "walked straight in", a sly wink on "nobody
noticed"), haul (the investigative pulse, a horn per branch, a creep from "photo", strings rising with the theremin,
everything CUT DEAD on "cut", then a low hit on "kept going"), run (the cold pulse in the army room, a hit + falling
brass on "knocked out", a sombre low choir on "September the eleventh", a cheeky muted brass on "mocking", a thin
tremolo to "there?"), NEAR-SILENCE from the end of "there?" to "You" (mixep.py gates the music to zero), caught (a HARD
hit on "You", a pulse, accelerating ticks on "traced it straight back" to a stab on "email address", a rest for the
knock on the door, a low creep under "carried his computer out"), court (the heavy legal pulse, timpani per "appeal",
rising strings on "kept getting closer", a hit on "blocked it", a resolving chord on "never put on trial"), payoff
(the groove faint and slow, tremolo from "What he really proved", the final STING right after the last word "UFO?").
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
rng = np.random.default_rng(20)

# ---------------- orchestra helpers (013-019, here in D minor) ----------------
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
def sparkle(t, g=1.0):   # a sci-fi celesta sparkle, rising
    for i, k in enumerate([74, 81, 86, 89, 93]): n(t + i * 0.07, CELESTA, k, 80, 0.5, 0.13 * g * (1 - 0.1 * i))

# ---------------- tone-built UFO THEREMIN + OPEN CHIME motifs (motif.wav) ----------------
MOTIF = []   # (time, what) for the report
CUTS = []    # (a, b): the score and motif are silenced here AFTER the reverb, so nothing rings on
NOTE = lambda k: 440 * 2 ** ((k - 69) / 12)
def theremin(path, vib=(5.5, 0.006, 0.02), amp=0.32, att=0.12, rel=0.25, cut=False):
    """a THEREMIN voice (tones only): path = [(time, midi)] breakpoints, glided between with a smooth (cosine) portamento;
    a vibrato at vib[0] Hz whose depth widens from vib[1] to vib[2]; a soft 2nd and 3rd harmonic; cut = stops dead"""
    dur = path[-1][0]; L = int(dur * SR); t = np.arange(L) / SR
    ts = np.array([p[0] for p in path]); ks = np.array([p[1] for p in path], dtype=float)
    k = np.interp(t, ts, ks)
    # smooth the steps into glides (a 0.18 s moving average of the pitch contour)
    w = int(0.18 * SR); k = np.convolve(np.pad(k, (w, w), mode='edge'), np.ones(w) / w, 'same')[w:-w]
    depth = vib[1] + (vib[2] - vib[1]) * t / max(0.1, dur)
    f = 440 * 2 ** ((k - 69) / 12) * (1 + depth * np.sin(2 * np.pi * vib[0] * t))
    ph = 2 * np.pi * np.cumsum(f) / SR
    y = np.sin(ph) + 0.18 * np.sin(2 * ph) + 0.06 * np.sin(3 * ph)
    e = np.minimum(1, t / att) * (np.clip((dur - t) / 0.005, 0, 1) if cut else np.clip((dur - t) / rel, 0, 1))
    return y * e * amp
def ufo(t, path, g=1.0, what='theremin', **kw):
    if t is None: return
    MOTIF.append((round(t, 2), what)); put(mot, theremin(path, **kw), t, g)
def chime(f, dur=1.2, dec=0.4):
    """one soft glass chime: a sine with a quick inharmonic shimmer (partials under 5 kHz)"""
    L = int(dur * SR); t = np.arange(L) / SR
    y = np.sin(2 * np.pi * f * t) + 0.25 * np.sin(2 * np.pi * 2.0 * f * t) * np.exp(-t / 0.2)
    if f * 2.76 < 5000: y += 0.12 * np.sin(2 * np.pi * 2.76 * f * t) * np.exp(-t / 0.06)
    return y * np.exp(-t / dec) * np.minimum(1, t / 0.003)
def opened(t, g=1.0, kind='open', up=0, what='open chime'):
    """the knock's answer. open = D6 then A6; yes = D6 A6 D7 (brighter); none = a dull falling pair (no lock at all);
    big = a rising four-note run with a held top (walked straight in); branch = one quick note, up semitones higher"""
    if t is None: return
    MOTIF.append((round(t, 2), what))
    seqs = {'open': [(86, 0.0), (93, 0.12)], 'yes': [(86, 0.0), (93, 0.1), (98, 0.2)], 'none': [(81, 0.0), (77, 0.16)],
            'big': [(86, 0.0), (90, 0.09), (93, 0.18), (98, 0.27)], 'branch': [(86 + up, 0.0)]}[kind]
    for i, (k, o) in enumerate(seqs):
        last = i == len(seqs) - 1; d = 1.6 if (kind == 'big' and last) else 0.9
        put(mot, chime(NOTE(k), d, 0.5 if last else 0.25) * (0.22 if kind != 'none' else 0.16), t + o, g)

# ---------------- the LONDON 2001 NIGHT GROOVE ----------------
CHORDS = [([50, 53, 57, 60], 38), ([46, 50, 53, 57], 34), ([43, 46, 50, 53], 31), ([49, 52, 55, 57], 33)]   # Dm7 Bbmaj7 Gm7 A7
def groove(a, b, g=1.0, bpm=96, low=False, sparse=False, cold=False):
    """the GROOVE: a syncopated synth bass, e-piano off-beat chords, a drum-machine kick and a softened clap; low is the
    after-dark version (vibes instead of e-piano, no kick on the and); sparse drops the chords to every other bar; cold
    (the army room) swaps the e-piano for a square lead pulse and drops the clap to a rim"""
    s = 60 / bpm / 4; t = a; i = 0
    bassp = {0: 0, 3: 0, 6: 12, 8: 7, 10: 0, 11: 3, 14: 5}
    while t < b - 0.03:
        e = env(t, a, b, 0.15) * g; st = i % 16; bar = i // 16; ch, root = CHORDS[bar % 4]
        if st in bassp:
            bk = root + bassp[st] - 12; bk += 12 if bk < 28 else 0
            n(t, SYNBASS, bk, 105 if st in (0, 10) else 85, s * 1.4, 0.36 * e)
        if cold:
            if st % 4 == 2: n(t, SQLEAD, ch[1] + 12, 80, s * 0.8, 0.05 * e)
        elif not low:
            if st in (2, 10) and not (sparse and bar % 2): [n(t, EPIANO, k, 80, s * 1.3, 0.13 * e) for k in ch]
        elif st == 2 and bar % 2 == 0: [n(t, VIB, k + 12, 70, s * 6, 0.07 * e) for k in ch[:3]]
        if st in (4, 12): drum(t, RIM if cold else CLAP, 85, (0.06 if cold else 0.09 if low else 0.12) * e)
        if st in (0, 10) and not (low and st == 10): drum(t, KICK, 98, 0.28 * e)
        t += s; i += 1

# ---------------- cues ----------------
@guard
def c_hook():   # an atmosphere pad; a hit on "hacked"; the theremin on "aliens"; a stab + the OPEN chime on "wide open"
    a = 0.05; b = BS('who') - 0.08; al = WT('hook', 'aliens'); an = WT('hook', 'And'); op = WT('hook', 'open')
    pad(a, b, [38, 45, 50, 57], ATMOS, 0.7); hit(WT('hook', 'hacked'), 0.6); n(a, CELLO, 38, 90, max(0.5, b - a), 0.26)
    pulse(WT('hook', 'military') - 0.05, an - 0.05, 92, [38, 38], 0.45, STR)
    ufo(al - 0.05, [(0, 74), (0.35, 81), (0.7, 79), (1.2, 86), (1.8, 86)], 0.7, 'hook: THEREMIN glide on "aliens"')
    sparkle(al + 0.1, 0.6)
    pad(an, b, [38, 44, 50], TREM, 0.7); n(WT('hook', 'doors'), TIMP, 38, 100, 0.4, 0.3)
    stab(WT('hook', 'wide'), DIM, 0.45)
    opened(op + 0.05, 0.9, 'open', what='hook: OPEN chime on "wide open"')
@guard
def c_who():    # the night groove; doo on "Gary"; theremin on "flying saucers"; sparkle on "free energy"; low for "night after night"
    a = BS('who') - 0.05; b = BS('trick') - 0.06; sw = WT('who', 'So'); fs = WT('who', 'flying')
    groove(a, sw - 0.05, 0.9, sparse=True); pad(a, sw, [38, 45, 50], WPAD, 0.4)
    doo(WT('who', 'Gary'), 62, 0.8); n(WT('who', 'London'), VIB, 81, 85, 0.6, 0.14)
    n(WT('who', 'money'), CLAR, 57, 90, 0.5, 0.16); stab(WT('who', 'convinced'), BB, 0.3)
    ufo(fs - 0.1, [(0, 79), (0.3, 86), (0.6, 83), (0.9, 88), (1.5, 84), (2.0, 84)], 0.65, 'who: THEREMIN swoop on "flying saucers"')
    pad(fs, sw, [38, 45, 50, 57], ATMOS, 0.5)
    sparkle(WT('who', 'free'), 0.8); n(WT('who', 'world'), HARP, 74, 85, 0.8, 0.14)
    groove(sw, b + 0.1, 0.75, bpm=90, low=True); n(sw, CELLO, 38, 85, max(0.5, b - sw), 0.22)
    n(WT('who', 'looking'), CLAR, 62, 88, 0.5, 0.14)
@guard
def c_trick():  # stab + wink on "embarrassing"; pulse accelerating with the knocks; a held breath; lift on "yes"; groove "walked in"
    a = BS('trick') - 0.05; b = BS('haul') - 0.05; tk = WT('trick', 'trick'); em = WT('trick', 'embarrassing')
    kn = WT('trick', 'knocked'); on = WE('trick', 'once'); qi = WT('trick', 'Is'); bl = WE('trick', 'blank')
    ye = WT('trick', 'yes'); np1 = WT('trick', 'No'); nl = WT('trick', 'No', 2); wa = WT('trick', 'walked'); nn = WT('trick', 'nobody')
    stab(tk, DIM, 0.45); n(tk, TIMP, 38, 105, 0.4, 0.3); wink(em + 0.15, 0.9)
    pad(a + 0.3, kn, [38, 45], TREM, 0.5); n(WT('trick', 'program'), CLAR, 62, 88, 0.4, 0.16)
    pulse(kn, on + 0.1, 98, [38, 38, 41, 43], 0.55, STR, accel=0.5, drums=True)
    ticks(WT('trick', 'thousands'), on, 0.2, [62, 65, 69], 0.6, accel=0.9)
    pad(on, qi, [38, 44, 50], TREM, 0.6)
    n(qi, CELESTA, 81, 80, 0.4, 0.12); n(WT('trick', 'blank'), CELESTA, 80, 80, 0.6, 0.12)   # a held breath on the question
    pad(qi, ye, [38, 45], STR, 0.4)
    n(ye, HARP, 74, 95, 0.8, 0.16); stab(ye, DM, 0.3)
    opened(ye + 0.05, 1.0, 'yes', what='trick: bright OPEN chime on "yes"')
    opened(np1 + 0.15, 0.7, 'none', what='trick: a dull falling chime on "No password at all"')
    opened(nl + 0.15, 0.7, 'none', what='trick: ... and on "No lock on the door"')
    groove(wa - 0.05, b + 0.1, 0.9); fan = WT('trick', 'straight')
    [n(wa + k * 0.1, BRASS, key, 100, 0.5, 0.12) for k, key in enumerate([62, 65, 69, 74])]
    opened(fan, 1.0, 'big', what='trick: BIG rising OPEN chime on "walked straight in"')
    wink(WE('trick', 'noticed') - 0.05, 0.9)
@guard
def c_haul():   # the investigative pulse; a horn + chime per branch; creep from "photo"; strings rise with the theremin; CUT dead
    a = BS('haul') - 0.05; ov = WT('haul', 'Over'); ar = WT('haul', 'army'); fi = WT('haul', 'read'); ph = WT('haul', 'photo')
    cu = WT('haul', 'cut'); kg = WT('run', 'kept')
    pulse(ov, fi - 0.05, 100, [38, 38, 41, 40], 0.5, STR, drums=True); pad(ov, fi, [38, 45, 50], WPAD, 0.4)
    for i, (w, nn_) in enumerate([('army', 1), ('navy', 1), ('air', 1), ('NASA', 1)]):
        t = WT('haul', w, nn_); n(t, HORN, [62, 64, 65, 69][i], 100, 0.4, 0.14)
        opened(t + 0.03, 0.55, 'branch', up=[0, 2, 3, 7][i], what=f'haul: branch chime on "{w}"')
    groove(fi - 0.05, ph - 0.1, 0.75, low=True); n(fi, CLAR, 57, 88, 0.5, 0.14)
    al = WT('haul', 'aliens')
    ufo(al - 0.05, [(0, 81), (0.4, 86), (0.8, 83), (1.3, 83)], 0.5, 'haul: THEREMIN phrase on "aliens"')
    # the PHOTO: a long rising theremin glide, strings swelling under it, everything CUT DEAD on "cut"
    L = cu - ph
    ufo(ph - 0.1, [(0, 74), (L * 0.2, 77), (L * 0.35, 76), (L * 0.55, 81), (L * 0.7, 80), (L * 0.85, 84), (L + 0.1, 86)], 0.7,
        'haul: the PHOTO build: THEREMIN rising from "photo" through "slowly loaded", CUT DEAD on "cut him off"', vib=(5.5, 0.005, 0.03), cut=True)
    ticks(ph, cu - 0.05, 0.5, [50, 57], 0.6, accel=0.8)
    for k in [38, 45, 50]: n(ph, TREM, k, 80, max(0.3, cu - ph), 0.14)
    n(WT('haul', 'slowly'), STR, 62, 85, max(0.3, cu - WT('haul', 'slowly')), 0.12); n(WT('haul', 'someone'), STR, 63, 90, max(0.3, cu - WT('haul', 'someone')), 0.12)
    # everything stops on "cut" (the sf2 notes above are cut by the gap in out[] below)
    MOTIF.append((round(cu, 2), 'haul: SCORE CUT DEAD on "cut" (silence to "He kept going")'))
    CUTS.append((cu - 0.01, kg - 0.05)); hit(kg, 0.5)
@guard
def c_run():    # the cold pulse; hit + falling brass on "knocked out"; sombre choir; muted brass on "mocking"; tremolo to "there?"
    a = WT('run', 'kept'); b = LASTW('run')['e']; ko = WT('run', 'knocked'); dy = WE('run', 'day'); se = WT('run', 'September')
    me = WT('run', 'message'); mk = WT('run', 'mocking'); sh = WT('run', 'So')
    groove(a + 0.3, ko - 0.05, 0.8, bpm=100, cold=True); n(WT('run', 'officials'), CLAR, 62, 88, 0.4, 0.14)
    n(WT('run', 'deleted'), BSN, 38, 100, 0.5, 0.22)
    hit(ko, 0.8); stab(ko, DIM, 0.55)
    [n(ko + 0.3 + k * 0.28, TBN, key, 100, 0.6, 0.2) for k, key in enumerate([50, 48, 45, 41, 38])]   # the network falling
    pad(ko + 0.3, se, [38, 44, 50], TREM, 0.6); n(ko + 0.3, CELLO, 38, 90, max(0.5, se - ko), 0.26)
    n(se, CHOIR, 50, 90, max(0.8, me - se - 0.4), 0.13); n(se, CBASS, 26, 90, max(0.8, me - se - 0.4), 0.2)
    pulse(WT('run', 'even'), sh - 0.1, 96, [38, 38, 41, 40], 0.4, PIZZ)
    doo(mk, 62, 0.8); n(mk + 0.3, MUTE, 69, 100, 0.4, 0.2)
    pad(sh, b, [38, 44], TREM, 0.6); n(sh, CELLO, 38, 80, max(0.5, b - sh), 0.22)
    n(WT('run', 'never'), CELESTA, 81, 75, 0.6, 0.12); n(WT('run', 'there'), CELESTA, 80, 75, 0.9, 0.12)
@guard
def c_caught(): # (near-silence until "You") HARD hit; pulse; ticks to "email address"; rest for the knock; creep "carried"
    a = WT('caught', 'You'); b = BS('court') - 0.05; tr = WT('caught', 'traced'); em = WT('caught', 'email'); ma = WT('caught', 'March')
    kn = WT('caught', 'knocked'); of = WT('caught', 'Officers'); ca = WT('caught', 'carried')
    hit(a, 1.1); stab(a, DIM, 0.8); n(a, TAIKO, 38, 127, 0.6, 0.4); n(a, TBN, 26, 115, 1.5, 0.35); n(a, CHOIR, 50, 100, 1.4, 0.16)
    pulse(WT('caught', 'To') - 0.05, tr - 0.05, 98, [38, 38, 41, 43], 0.5, STR, drums=True)
    ticks(tr, em, 0.3, [62, 65, 69, 74], 0.8, accel=1.4); pulse(tr, em, 104, [38, 41], 0.45, STR, accel=0.5)
    stab(em, DIM, 0.6); n(em, TIMP, 38, 110, 0.5, 0.34); pad(em + 0.3, kn - 0.1, [38, 44, 50], TREM, 0.6)
    n(ma, CLAR, 62, 88, 0.5, 0.14)
    hit(WT('caught', 'door') + 0.05, 0.7)   # after the knocks (mixep) land
    pad(of, b, [38, 45, 50], STR, 0.55); ticks(ca, b, 0.45, [38, 45], 0.6); n(ca, BSN, 38, 100, 0.6, 0.2)
@guard
def c_court():  # the heavy legal pulse; timpani per "appeal"; rising strings "closer"; hit on "blocked it"; resolve "never"
    a = BS('court') - 0.05; b = BS('payoff') - 0.05; bi = WT('court', 'biggest'); fo = WT('court', 'fought'); ap = WT('court', 'Appeal')
    ap2 = WT('court', 'appeal', 2); lo = WT('court', 'lost'); fl = WT('court', 'flight'); cl = WE('court', 'closer')
    th = WT('court', 'Then'); bl = WT('court', 'blocked'); nv = WT('court', 'never')
    pad(a, fo, [38, 45, 50], STR, 0.6); stab(bi, DM, 0.4); n(WT('court', 'trial'), TBN, 38, 100, 0.6, 0.2)
    pulse(fo, cl, 92, [38, 38, 36, 34], 0.55, STR, accel=0.35, drums=True); pad(fo, th, [26, 38], CBASS, 0.8)
    [n(WT('court', w), TIMP, 38, 110, 0.5, 0.36) for w in ['ten', 'long', 'years']]
    n(ap, TIMP, 38, 115, 0.5, 0.4); n(ap2, TIMP, 41, 118, 0.5, 0.42); stab(lo, DIM, 0.55)
    for i, k in enumerate([50, 52, 53, 55, 57]): n(fl + i * (cl - fl) / 5, STR, k, 90, (cl - fl) / 5 + 0.2, 0.14)
    pad(cl, th, [38, 44, 50], TREM, 0.6)
    n(th, CHOIR, 50, 95, max(0.5, bl - th), 0.12)
    hit(bl, 1.0); stab(bl, DM, 0.7)
    pad(nv, b + 0.3, [38, 45, 50, 53], STR, 0.6); n(nv, HARP, 74, 90, 0.8, 0.14); n(WT('court', 'trial', 2), HORN, 62, 95, 0.9, 0.14)
@guard
def c_payoff(): # the groove faint and slow; theremin ghost on "aliens"; tremolo from "What"; the final STING after "UFO?"
    a = BS('payoff') - 0.05; wh = WT('payoff', 'What'); al = WT('payoff', 'aliens'); lk = WT('payoff', 'locked')
    lw = LASTW('payoff'); cd = max(lw['s'] + 0.1, lw['e'] - 0.03)   # the sting lands as the last word finishes
    groove(a, wh, 0.6, bpm=86, low=True); pad(a, cd, [38, 45, 50, 57], ATMOS, 0.4)
    ufo(al, [(0, 81), (0.5, 86), (1.0, 86)], 0.35, 'payoff: a THEREMIN ghost on "aliens"')
    pad(wh, cd, [38, 44, 50], TREM, 0.8); n(wh, CELLO, 38, 85, max(0.5, cd - wh), 0.26)
    n(WT('payoff', 'proved'), CLAR, 62, 85, 0.4, 0.14); stab(lk, DIM, 0.4)
    n(WT('payoff', 'Do'), CELESTA, 81, 80, 0.4, 0.12)
    hit(cd, 0.9); stab(cd, DM, 0.75); n(cd, CHOIR, 62, 105, 2.0, 0.16); drum(cd, CRASH, 110, 0.18)
    [n(cd, p, k, 112, 2.4, gg) for p, k, gg in [(TBN, 26, 0.26), (TUBA, 26, 0.24), (HORN, 50, 0.18), (ATMOS, 62, 0.2)]]
    ufo(cd + 0.25, [(0, 81), (0.3, 88), (0.6, 84), (0.95, 86), (1.3, 82), (1.9, 79)], 0.8,
        'payoff: the last THEREMIN QUESTION-MARK wobble after "UFO?"', vib=(6.5, 0.01, 0.04), rel=0.8)

def silence(x):
    for a_, b_ in CUTS:
        s, e = int(a_ * SR), int(b_ * SR); k = int(0.012 * SR)
        if 0 < s < e < len(x): x[s:s + k] *= np.linspace(1, 0, k); x[s + k:e] = 0; x[e:e + k] *= np.linspace(0, 1, k)
    return x
mix = silence(reverb(out, SR, 1.6, 0.22)[: int(T_END * SR)]); mix /= np.abs(mix).max() + 1e-9
sf.write(f'{here}/music.wav', mix.astype(np.float32), SR)
mb = silence(reverb(mot, SR, 1.2, 0.18)[: int(T_END * SR)]); mb /= np.abs(mb).max() + 1e-9
sf.write(f'{here}/motif.wav', mb.astype(np.float32), SR); print('music', round(len(mix) / SR, 1), 's + theremin/open-chime motif stem')
for t_, what in sorted(MOTIF): print(f'  {t_:7.2f}s  {what}')
