"""Original score for dark story 021 "The CIA Schoolboy" (Kane Gamble, 15, in his bedroom in Coalville, England, 2015-16:
he phones American companies pretending to be their staff and the CIA director himself; friendly customer service reads
out everything; he walks into John Brennan's inbox, takes over Homeland Security secretary Jeh Johnson's home internet
and puts "I own you" on the family TV, talks an FBI help desk into a police portal, brags "the biggest hack ever"; the
hush; the turn: he never really hacked anything, they were impersonators; police at his door; two years in youth jail;
"a polite boy who asked nicely").
Music arm: suspense. A cheeky COALVILLE 2015 BEDROOM GROOVE (synth bass, drum-machine kick and a softened clap, e-piano
off-beats, vibes; no hats or shakers, which read as static), a colder pulse in the FBI office, a heavier legal pulse for
the court. Built from 020's score.py (same contract, timing helpers, guard and orchestra helpers), in D minor.
Writes two stems:
  music.wav   the score (GeneralUser GS via pipeline/sf2.py)
  motif.wav   tone-built signature motifs (mixep.py carries the PHONE: dialling, rings, connects, and the keys):
              THE HOLD MUSIC (a cheerful call-centre "please hold" tune in F major on a tinny phone-line voice, every
              partial under 3.4 kHz): trick bright on "Friendly customer service"; haul starting bright on "took over"
              and SOURING (sagging pitch, minor thirds, a detuned second voice) to "television", cut dead before "I own
              you"; run a quick cocky snatch on "phoned the help desk again"; caught slow and fully sour (F minor) under
              "a friendly person on the phone who just wanted to help"; payoff a sweet music-box ghost on "asked nicely"
              and the last sour, sagging phrase right after "phone?".
              THE ACCESS CHIME (a soft two-note glass chime, D6 then A6): hook on "broke into"; trick one rising note
              per item read out ("address", "phone numbers", "router") and a BIG rising chime on "walked straight
              into"; run on "portal" and a bigger run on "biggest hack ever"; a dull falling DENIED pair on "locked him
              out", then granted again on "again"; payoff a ghost on "open".
Cues: hook (an atmosphere pad, a hit on "broke", a pulse to a stab on "CIA", a cheeky wink on "telephone"), who (the
bedroom groove, a vibe on "England", a dark stab on "wars", the full groove from "online gang", a doo on "Crackas", a
rising pulse from "picked" to a hit on "CIA"), trick (a stab on "trick", a low pulse under each call, winks on
"pretended" and "himself", the groove brightening for the hold music, a pulse accelerating from "With that" to a held
breath on "password", brass rising into the BIG chime, a stab on "inbox"), haul (the investigative pulse, a horn per
"contacts", "Afghanistan", "Iran", a stab on "WikiLeaks", the cold groove for "Homeland Security", a creep from "took
over" with the souring hold music, CUT DEAD just before "I", then a hit + choir on "I own you"), run (a hit on "bigger",
the cold FBI pulse, the chime on "portal", ticks accelerating on "grabbed the names", a cheeky muted brass on "messaged",
a brass fanfare + hit on "biggest hack ever", a dull stab on "locked him out", a cocky lift on "again", a thin tremolo to
"earth?"), NEAR-SILENCE from the end of "earth?" to "You" (mixep.py gates the music to zero), caught (a HARD hit on
"You", a stab on "anything", a sombre low choir on "impersonators", a low brass "lock", the sour hold music, a low pulse
from "February", a rest for the knock on the door, a low creep under "took his computers"), court (the heavy legal pulse,
timpani on "guilty", "ten", "charges", rising strings to "terrorism", a BIG hit + choir on "two years"), payoff (the
groove faint and slow, tremolo from "All it took", a harp on "open", the final STING right after the last word "phone?").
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
rng = np.random.default_rng(21)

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

# ---------------- tone-built HOLD MUSIC + ACCESS CHIME motifs (motif.wav) ----------------
MOTIF = []   # (time, what) for the report
CUTS = []    # (a, b): the score and motif are silenced here AFTER the reverb, so nothing rings on
NOTE = lambda k: 440 * 2 ** ((k - 69) / 12)
# the "please hold" tune, F major, in eighths: (midi, eighths)
HOLD = [(84, 1), (81, 1), (77, 1), (81, 1), (84, 1), (86, 1), (84, 2), (82, 1), (79, 1), (76, 1), (79, 1), (82, 1), (84, 1), (81, 2),
        (77, 1), (79, 1), (81, 1), (82, 1), (84, 1), (82, 1), (81, 1), (79, 1), (77, 4)]
SOUR = {81: 80, 76: 75, 86: 85}   # A -> Ab, E -> Eb, D -> Db: F major turns F minor
def linevoice(f, dur, sour=0.0, box=False):
    """one note on a tinny PHONE-LINE voice (tones only): a soft square-ish stack of odd partials kept under 3.4 kHz;
    sour = a sagging pitch (tape wow) and a detuned second voice; box = a sweet music-box pluck instead"""
    L = int(dur * SR); t = np.arange(L) / SR
    if box:
        y = (np.sin(2 * np.pi * f * t) + 0.3 * np.sin(2 * np.pi * 2 * f * t) * np.exp(-t / 0.08)) * np.exp(-t / 0.35)
        return y * np.minimum(1, t / 0.002)
    wow = 1 - sour * (0.012 * t / max(0.05, dur) + 0.006 * np.sin(2 * np.pi * 3.1 * t))
    ph = 2 * np.pi * np.cumsum(f * wow) / SR; y = np.zeros(L)
    for h, a in [(1, 1.0), (2, 0.25), (3, 0.33), (5, 0.18), (7, 0.08)]:
        if f * h < 3400: y += a * np.sin(h * ph)
    if sour > 0: y += 0.5 * sour * np.sin(ph * (1 - 0.018 * sour))
    return y * np.minimum(1, t / 0.006) * np.clip((dur - t) / 0.03, 0, 1) * (0.7 + 0.3 * np.exp(-t / 0.12))
def hold(t, dur, sour=0.0, bpm=132, g=1.0, start=0, box=False, sour_to=None, what='hold music', cut=False):
    """the HOLD MUSIC from t for dur seconds (from note `start`, looping); sour ramps to sour_to across it; cut = stops dead"""
    if t is None or dur <= 0.1: return
    MOTIF.append((round(t, 2), what)); s8 = 60 / bpm / 2; o = 0.0; i = start; seg = np.zeros(int((dur + 1) * SR))
    while o < dur - 0.05:
        k, ln = HOLD[i % len(HOLD)]; x = o / max(0.1, dur); sr_ = sour if sour_to is None else sour + (sour_to - sour) * x
        kk = SOUR.get(k, k) if sr_ > 0.5 else k; d = min(ln * s8 * 0.92, dur - o)
        c = linevoice(NOTE(kk) * (1 - 0.03 * sr_ * x), d + (0.25 if box else 0), sr_, box)
        put(seg, c * (0.13 if not box else 0.12), o, 1.0); o += ln * s8 * (1 + 0.25 * sr_ * x); i += 1
    if cut: seg[int(dur * SR):] = 0; k_ = int(0.005 * SR); s_ = int(dur * SR); seg[max(0, s_ - k_):s_] *= np.linspace(1, 0, min(k_, s_))
    else: e_ = int(dur * SR); k_ = int(0.15 * SR); seg[max(0, e_ - k_):e_] *= np.linspace(1, 0, min(k_, e_)); seg[e_:] = 0
    put(mot, seg, t, g)
def chime(f, dur=1.2, dec=0.4):
    """one soft glass chime: a sine with a quick inharmonic shimmer (partials under 5 kHz)"""
    L = int(dur * SR); t = np.arange(L) / SR
    y = np.sin(2 * np.pi * f * t) + 0.25 * np.sin(2 * np.pi * 2.0 * f * t) * np.exp(-t / 0.2)
    if f * 2.76 < 5000: y += 0.12 * np.sin(2 * np.pi * 2.76 * f * t) * np.exp(-t / 0.06)
    return y * np.exp(-t / dec) * np.minimum(1, t / 0.003)
def access(t, g=1.0, kind='granted', up=0, what='access chime'):
    """the ACCESS CHIME. granted = D6 then A6; big = a rising four-note run with a held top; huge = five notes to D7 with
    a held top; denied = a dull falling pair; item = one quick note, up semitones higher"""
    if t is None: return
    MOTIF.append((round(t, 2), what))
    seqs = {'granted': [(86, 0.0), (93, 0.12)], 'big': [(86, 0.0), (90, 0.09), (93, 0.18), (98, 0.27)],
            'huge': [(81, 0.0), (86, 0.08), (90, 0.16), (93, 0.24), (98, 0.34)], 'denied': [(81, 0.0), (77, 0.16)], 'item': [(86 + up, 0.0)]}[kind]
    for i, (k, o) in enumerate(seqs):
        last = i == len(seqs) - 1; d = 1.6 if (kind in ('big', 'huge') and last) else 0.9
        put(mot, chime(NOTE(k), d, 0.5 if last else 0.25) * (0.22 if kind != 'denied' else 0.16), t + o, g)

# ---------------- the COALVILLE 2015 BEDROOM GROOVE ----------------
CHORDS = [([50, 53, 57, 60], 38), ([46, 50, 53, 57], 34), ([43, 46, 50, 53], 31), ([49, 52, 55, 57], 33)]   # Dm7 Bbmaj7 Gm7 A7
def groove(a, b, g=1.0, bpm=96, low=False, sparse=False, cold=False):
    """the GROOVE: a syncopated synth bass, e-piano off-beat chords, a drum-machine kick and a softened clap; low is the
    after-dark version (vibes instead of e-piano, no kick on the and); sparse drops the chords to every other bar; cold
    (the FBI office) swaps the e-piano for a square lead pulse and drops the clap to a rim"""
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
def c_hook():   # an atmosphere pad; a hit on "broke"; the ACCESS chime on "into"; a pulse to a stab on "CIA"; a wink on "telephone"
    a = 0.05; b = BS('who') - 0.08; br = WT('hook', 'broke'); ci = WT('hook', 'CIA'); an = WT('hook', 'And'); te = WT('hook', 'telephone')
    pad(a, b, [38, 45, 50, 57], ATMOS, 0.7); n(a, CELLO, 38, 90, max(0.5, b - a), 0.26)
    hit(br, 0.6); access(WT('hook', 'into') + 0.05, 0.8, 'granted', what='hook: ACCESS chime on "broke into"')
    pulse(WT('hook', 'email') - 0.05, ci - 0.05, 92, [38, 38], 0.45, STR)
    stab(ci, DIM, 0.5); n(ci, TIMP, 38, 105, 0.4, 0.3)
    pad(an, b, [38, 44, 50], TREM, 0.6); n(WT('hook', 'needed'), CELESTA, 81, 78, 0.4, 0.12)
    wink(te + 0.1, 0.9)
    hold(te + 0.55, b - te - 0.4, 0.0, g=0.6, what='hook: the HOLD MUSIC seeded (two notes) after "telephone"')
@guard
def c_who():    # the bedroom groove; vibe on "England"; stab on "wars"; full groove from "gang"; doo on "Crackas"; rising to "CIA"
    a = BS('who') - 0.05; b = BS('trick') - 0.06; gg = WT('who', 'online'); pk = WT('who', 'picked'); ci = WT('who', 'CIA')
    groove(a, gg - 0.05, 0.8, low=True); pad(a, gg, [38, 45, 50], WPAD, 0.4)
    doo(WT('who', 'Kane'), 62, 0.8); n(WT('who', 'England'), VIB, 81, 85, 0.6, 0.14)
    n(WT('who', 'two'), CLAR, 57, 90, 0.5, 0.16); stab(WT('who', 'wars'), DIM, 0.35); n(WT('who', 'angry'), BSN, 38, 100, 0.5, 0.2)
    groove(gg - 0.05, pk - 0.05, 0.9, sparse=True); doo(WT('who', 'Crackas'), 65, 0.8); n(WT('who', 'Attitude'), MUTE, 69, 100, 0.4, 0.18)
    pulse(pk, ci - 0.05, 96, [38, 38, 41, 43], 0.55, STR, accel=0.4, drums=True)
    for i, k in enumerate([50, 53, 57]): n(pk + i * (ci - pk) / 3, STR, k + 12, 88, (ci - pk) / 3 + 0.2, 0.12)
    stab(WT('who', 'John'), DM, 0.4); hit(ci, 0.7); stab(ci, DIM, 0.5)
@guard
def c_trick():  # stab "trick"; a low pulse per call; winks; the groove brightening for the hold music; accelerate to "walked"; BIG chime
    a = BS('trick') - 0.05; b = BS('haul') - 0.05; tk = WT('trick', 'trick'); co = WE('trick', 'code'); fr = WT('trick', 'Friendly')
    wi = WT('trick', 'With'); pw = WT('trick', 'password'); wa = WT('trick', 'walked'); st = WT('trick', 'straight'); ib = WT('trick', 'inbox')
    stab(tk, DIM, 0.45); n(tk, TIMP, 38, 105, 0.4, 0.3); n(co, CELESTA, 81, 80, 0.5, 0.12)
    pulse(WT('trick', 'rang') - 0.05, fr - 0.1, 94, [38, 38, 41, 40], 0.4, PIZZ)
    pad(co, fr, [38, 45], TREM, 0.45)
    wink(WT('trick', 'pretended') + 0.1, 0.8); wink(WE('trick', 'himself') - 0.05, 0.9)
    n(WT('trick', 'again'), CLAR, 62, 88, 0.4, 0.15)
    groove(fr - 0.05, wi - 0.05, 0.75, bpm=96)   # cheerful while customer service talks
    hold(fr, WT('trick', 'everything') + 0.3 - fr, 0.0, g=1.0, what='trick: bright HOLD MUSIC on "Friendly customer service"')
    for i, (w, nn_) in enumerate([('address', 1), ('phone', 1), ('router', 1)]):
        access(WT('trick', w, nn_) + 0.05, 0.65, 'item', up=[0, 3, 7][i], what=f'trick: item chime on "{w}"')
    pulse(wi, pw, 98, [38, 38, 41, 43], 0.55, STR, accel=0.5, drums=True); ticks(WT('trick', 'called', 2), pw, 0.25, [62, 65, 69], 0.6, accel=0.8)
    pad(pw, wa, [38, 44, 50], TREM, 0.6); n(pw, CELESTA, 80, 80, 0.6, 0.12)   # a held breath on "password"
    [n(wa + k * 0.1, BRASS, key, 100, 0.5, 0.12) for k, key in enumerate([62, 65, 69, 74])]
    access(st, 1.0, 'big', what='trick: BIG rising ACCESS chime on "walked straight into"')
    groove(st, b + 0.1, 0.9); stab(ib, DM, 0.45)
@guard
def c_haul():   # investigative pulse; horns; stab "WikiLeaks"; cold groove; creep + souring hold music; CUT DEAD; hit "I own you"
    a = BS('haul') - 0.05; th = WT('haul', 'Then'); tk = WT('haul', 'took'); tv = WE('haul', 'television'); io = WT('haul', 'I')
    pulse(a + 0.1, th - 0.1, 100, [38, 38, 41, 40], 0.5, STR, drums=True); pad(a, th, [38, 45, 50], WPAD, 0.4)
    for i, w in enumerate(['contacts', 'Afghanistan', 'Iran']): n(WT('haul', w), HORN, [62, 64, 65][i], 100, 0.4, 0.14)
    n(WT('haul', 'posted'), CLAR, 57, 88, 0.5, 0.14); stab(WT('haul', 'WikiLeaks'), DIM, 0.45)
    groove(th - 0.05, tk - 0.05, 0.8, bpm=100, cold=True); doo(WT('haul', 'Jeh'), 62, 0.8)
    # the creep: tremolo strings rising under the souring hold music, then everything CUT DEAD just before "I"
    for k in [38, 45, 50]: n(tk, TREM, k, 80, max(0.3, io - tk), 0.14)
    for i, k in enumerate([62, 63, 65, 66]): n(tk + i * (io - tk) / 4, STR, k, 88, (io - tk) / 4 + 0.2, 0.12)
    ticks(tk, io - 0.1, 0.4, [50, 57], 0.6, accel=1.0)
    hold(tk, io - 0.12 - tk, 0.0, sour_to=1.0, g=1.0, cut=True,
         what='haul: the HOLD MUSIC on "took over", SOURING to "television", cut dead before "I own you"')
    MOTIF.append((round(io - 0.12, 2), 'haul: SCORE CUT DEAD just before "I own you"')); CUTS.append((io - 0.14, io - 0.02))
    hit(io, 1.0); stab(io, DIM, 0.75); n(io, CHOIR, 50, 105, 1.4, 0.16); n(io, TBN, 26, 115, 1.2, 0.3)
@guard
def c_run():    # hit "bigger"; cold FBI pulse; chime "portal"; ticks "grabbed"; brass "messaged"; fanfare "biggest hack ever"; denied; "again"
    a = BS('run'); bg = WT('run', 'bigger'); po = WT('run', 'portal'); gr = WT('run', 'grabbed'); ms = WT('run', 'messaged')
    bi = WT('run', 'biggest'); ev = WE('run', 'ever'); lk = WT('run', 'locked'); ph = WT('run', 'phoned'); ag = WT('run', 'again')
    so = WT('run', 'So'); b = LASTW('run')['e']
    hit(bg, 0.55); groove(WT('run', 'Pretending') - 0.05, gr - 0.05, 0.8, bpm=100, cold=True)
    n(WT('run', 'FBI'), BSN, 38, 100, 0.5, 0.2); access(po + 0.1, 0.8, 'granted', what='run: ACCESS chime on "portal"')
    pulse(gr, ms - 0.1, 100, [38, 38, 41, 43], 0.55, STR, accel=0.6, drums=True); ticks(gr, WE('run', 'staff'), 0.25, [62, 65, 69, 74], 0.7, accel=1.2)
    doo(ms, 62, 0.8); n(ms + 0.3, MUTE, 69, 100, 0.4, 0.2)
    pad(ms, bi, [38, 45, 50], STR, 0.5); n(WT('run', 'friend'), CLAR, 65, 88, 0.4, 0.14)
    hit(bi, 0.9); [n(bi + k * 0.12, BRASS, key, 105, 0.5, 0.15) for k, key in enumerate([62, 65, 69, 74])]; stab(WT('run', 'ever'), DM, 0.6)
    access(WT('run', 'hack') + 0.05, 0.9, 'huge', what='run: HUGE ACCESS chime run on "biggest hack ever"')
    groove(ev + 0.1, lk - 0.05, 0.8, bpm=104)
    stab(lk, DIM, 0.5); n(lk, TIMP, 38, 105, 0.4, 0.3); access(WE('run', 'out') - 0.1, 0.9, 'denied', what='run: dull DENIED chime on "locked him out"')
    pulse(ph - 0.05, ag, 104, [38, 41], 0.4, PIZZ); wink(ag + 0.05, 0.9)
    hold(ph, ag - ph, 0.0, bpm=150, g=0.8, start=4, what='run: a quick cocky HOLD MUSIC snatch on "phoned the help desk again"')
    access(ag + 0.1, 0.8, 'granted', what='run: ACCESS granted again on "again"')
    pad(so, b, [38, 44], TREM, 0.6); n(so, CELLO, 38, 80, max(0.5, b - so), 0.22)
    n(WT('run', 'phone'), CELESTA, 81, 75, 0.6, 0.12); n(WT('run', 'earth'), CELESTA, 80, 75, 0.9, 0.12)
@guard
def c_caught(): # (near-silence until "You") HARD hit; stab "anything"; choir "impersonators"; sour hold music; pulse; rest for knock
    a = WT('caught', 'You'); b = BS('court') - 0.05; an = WT('caught', 'anything'); im = WT('caught', 'impersonators')
    ev = WT('caught', 'Every'); fr = WT('caught', 'friendly'); hp = WE('caught', 'help'); fe = WT('caught', 'February')
    po = WT('caught', 'police'); tk = WT('caught', 'took')
    hit(a, 1.1); stab(a, DIM, 0.8); n(a, TAIKO, 38, 127, 0.6, 0.4); n(a, TBN, 26, 115, 1.5, 0.35); n(a, CHOIR, 50, 100, 1.4, 0.16)
    pulse(WT('caught', 'he') - 0.05, an - 0.05, 96, [38, 38, 41, 43], 0.45, STR); stab(an, DM, 0.5)
    pad(an + 0.3, im, [38, 45, 50], STR, 0.5); n(WT('caught', 'judge'), TIMP, 38, 100, 0.4, 0.28)
    n(im, CHOIR, 50, 95, max(0.8, ev - im), 0.14); n(im, CBASS, 26, 90, max(0.8, ev - im), 0.2); stab(im, DIM, 0.4)
    n(WT('caught', 'lock'), TBN, 38, 105, 0.6, 0.22); n(WT('caught', 'lock'), TIMP, 38, 100, 0.4, 0.26)
    pad(fr, hp, [38, 41, 45], STR, 0.35)
    hold(fr, hp + 0.15 - fr, 1.0, bpm=104, g=1.0, what='caught: the HOLD MUSIC slow and fully SOUR under "a friendly person on the phone who just wanted to help"')
    pulse(fe - 0.05, po - 0.1, 92, [38, 38, 36, 34], 0.5, STR, drums=True); n(fe, CLAR, 62, 88, 0.5, 0.14)
    hit(WT('caught', 'came') + 0.1, 0.6)   # after the knocks (mixep) land
    pad(WT('caught', 'home'), b, [38, 45, 50], STR, 0.55); ticks(tk, b, 0.45, [38, 45], 0.6); n(tk, BSN, 38, 100, 0.6, 0.2)
@guard
def c_court():  # the heavy legal pulse; timpani "guilty", "ten", "charges"; rising strings to "terrorism"; BIG hit on "two years"
    a = BS('court') - 0.05; b = BS('payoff') - 0.05; pl = WT('court', 'pleaded'); na = WT('court', 'nasty'); te = WE('court', 'terrorism')
    tw = WT('court', 'two'); ei = WT('court', 'eighteen')
    pad(a, pl, [38, 45, 50], STR, 0.6); n(ei, HORN, 62, 95, 0.6, 0.14)
    pulse(pl, te, 92, [38, 38, 36, 34], 0.55, STR, accel=0.35, drums=True); pad(pl, tw, [26, 38], CBASS, 0.8)
    [n(WT('court', w), TIMP, 38 + i * 2, 112, 0.5, 0.36 + 0.03 * i) for i, w in enumerate(['guilty', 'ten', 'charges'])]
    for i, k in enumerate([50, 52, 53, 55, 57]): n(na + i * (te - na) / 5, STR, k, 90, (te - na) / 5 + 0.2, 0.14)
    stab(WT('court', 'terrorism'), DIM, 0.55)
    pad(te, tw, [38, 44, 50], TREM, 0.6); n(WT('court', 'sent'), CHOIR, 50, 95, max(0.5, tw - WT('court', 'sent')), 0.12)
    hit(tw, 1.0); stab(WT('court', 'years'), DM, 0.7); n(tw, CHOIR, 50, 105, 1.2, 0.15); n(tw, TBN, 26, 115, 1.0, 0.28)
@guard
def c_payoff(): # the groove faint and slow; tremolo from "All"; harp on "open"; music-box ghost "asked nicely"; the final STING after "phone?"
    a = BS('payoff') - 0.05; al = WT('payoff', 'All'); op = WT('payoff', 'open'); po = WT('payoff', 'polite'); wo = WT('payoff', 'Would')
    lw = LASTW('payoff'); cd = max(lw['s'] + 0.1, lw['e'] - 0.03)   # the sting lands as the last word finishes
    groove(a + 0.3, al, 0.6, bpm=86, low=True); pad(a, cd, [38, 45, 50, 57], ATMOS, 0.4)
    stab(WT('payoff', 'passwords'), DIM, 0.35)
    pad(al, cd, [38, 44, 50], TREM, 0.8); n(al, CELLO, 38, 85, max(0.5, cd - al), 0.26)
    n(op, HARP, 74, 90, 0.8, 0.16); access(op + 0.1, 0.45, 'granted', what='payoff: a ghost ACCESS chime on "open"')
    hold(po, wo - 0.1 - po, 0.0, bpm=110, g=0.8, box=True, what='payoff: a sweet music-box HOLD MUSIC ghost on "a polite boy who asked nicely"')
    n(wo, CELESTA, 81, 80, 0.4, 0.12)
    hit(cd, 0.9); stab(cd, DM, 0.75); n(cd, CHOIR, 62, 105, 2.0, 0.16); drum(cd, CRASH, 110, 0.18)
    [n(cd, p, k, 112, 2.4, gg) for p, k, gg in [(TBN, 26, 0.26), (TUBA, 26, 0.24), (HORN, 50, 0.18), (ATMOS, 62, 0.2)]]
    hold(cd + 0.3, 1.5, 1.0, bpm=96, g=0.9, start=7, what='payoff: the last SOUR, sagging HOLD MUSIC phrase after "phone?"')

def silence(x):
    for a_, b_ in CUTS:
        s, e = int(a_ * SR), int(b_ * SR); k = int(0.012 * SR)
        if 0 < s < e < len(x): x[s:s + k] *= np.linspace(1, 0, k); x[s + k:e] = 0; x[e:e + k] *= np.linspace(0, 1, k)
    return x
mix = silence(reverb(out, SR, 1.6, 0.22)[: int(T_END * SR)]); mix /= np.abs(mix).max() + 1e-9
sf.write(f'{here}/music.wav', mix.astype(np.float32), SR)
mb = silence(reverb(mot, SR, 1.2, 0.18)[: int(T_END * SR)]); mb /= np.abs(mb).max() + 1e-9
sf.write(f'{here}/motif.wav', mb.astype(np.float32), SR); print('music', round(len(mix) / SR, 1), 's + hold-music/access-chime motif stem')
for t_, what in sorted(MOTIF): print(f'  {t_:7.2f}s  {what}')
