"""Original score for dark story 023 "The ATM Heist" (Ercan Findikoglu, "Predator", a hacker in Turkey: he hacked the
companies that ran prepaid debit cards and deleted their limits; on one night in 2013 crews in New York and around the
world made thirty-six thousand withdrawals in about ten hours (card in, pin in, take the cash, again) while he watched a
live dashboard; forty million dollars; then the New York crew showed off (photos with cash, watches, a Mercedes), the
cash-machine cameras had filmed them, one was arrested at a diner with almost a million dollars; he was arrested in
Germany, sent to America and given eight years in 2017; most of the money was never found).
Music arm: suspense / heist. A cool HEIST PULSE in C minor (a sixteenth-note synth bass with octave jumps, a soft
square-lead arpeggio, a muted kick, rims and a pizzicato tick: the sound of a night-time caper), an investigative string
pulse for the fall, a heavy legal pulse for the court. Built from 022's score.py (same contract, timing helpers, guard
and orchestra helpers).
Writes two stems:
  music.wav   the score (GeneralUser GS via pipeline/sf2.py)
  motif.wav   THE KEYPAD THEME (tone-built): the cash machine's keypad beep tuned into a four-note heist phrase
              (G Eb C D...), every partial under 4 kHz. It escalates with the story: hook a first statement on "robbed
              cash machines"; trick the phrase UNLOCKED (rising) on "deleted the limits"; run the full theme, fast and
              bright, on "Then came the big night" and again on "do it again"; the dashboard climbing in pitch under
              "watched it all live"; the theme at the top on "forty million dollars"; a lonely fragment that fades into
              the hush on "vanished?"; turn the phrase broken and detuned on "photos" (the mistake); payoff the phrase
              slow and low under "never found", and the last wound-down phrase after the final word "it?".
Cues: hook (an atmosphere pad and the low pulse, the theme, a hit on "never broke"), who (the pulse low, a vibe on
"Ercan", a stab on "Predator", strings rising "biggest bank robberies", a hit on "history", a wink on "never once set
foot"), trick (a stab on "trick", the pulse with the arp, a hard stop and a hit on "deleted the limits", the full pulse
from "Now", pizz ticks "card numbers and pins", a held tremolo under "waited for his signal", a creeping pulse "tried it
twice"), run (a BIG hit on "big night", the full heist pulse accelerating through the montage, stabs on "Card in, pin
in", horns on "Broadway", the dashboard arpeggio, a hit and choir on "forty million", the score thinning on "no trail"
to a lone tremolo under "vanished?"), NEAR-SILENCE from the end of "vanished?" to "You" (mixep.py gates the music to
zero), turn (a HARD hit on "You", a bar-room swagger groove under the showing off, a stab on "Mercedes", the
investigative pulse from "cameras", a stab on "arrested", a hit on "million dollars", a hit on "Germany"), court (the
legal pulse, a low boom on "dead", choir on "eight years"), payoff (a sparse pad, the slow theme, a wink on "photos",
the final STING right as the last word "it?" ends).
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
SQLEAD, SAWPAD, BSN, OBOE, GLOCK, SYNBRASS, ATMOS, MARIMBA, FBASS = 80, 90, 70, 68, 9, 62, 99, 12, 33
KICK, SNARE, HAT, OHAT, RIDE, CRASH, CLAP, RIM = 36, 38, 42, 46, 51, 49, 39, 37
def n(t, prog, key, vel, dur, gain=1.0, bank=0):
    if t is None or t < 0 or t > T_END: return
    a = F.note(prog, key, int(min(127, vel)), dur, bank=bank) * gain
    if prog == MUTE and bank == 0 or bank == 128 and key in (CRASH, CLAP, RIM, SNARE):   # bright/breathy: soften the 5-12 kHz top
        for _ in range(2): a = np.convolve(a, np.ones(4) / 4, 'same')
    s = int(t * SR); e = min(len(out), s + len(a)); out[s:e] += a[: e - s]
def drum(t, key, vel, g): n(t, 0, key, vel, 0.3, g, bank=128)
def env(t, a, b, fade=0.3): return float(np.clip(min((t - a) / fade + 1, (b - t) / fade + 1), 0, 1))
def put(buf, clip, t, g):
    if t is None or t < 0: return
    s = int(t * SR); e = min(len(buf), s + len(clip))
    if s < len(buf): buf[s:e] += clip[: e - s] * g
rng = np.random.default_rng(23)

# ---------------- orchestra helpers (013-022, here in C minor) ----------------
def hit(t, g=1.0):
    n(t, TIMP, 36, 125, 0.9, 0.9 * g); drum(t, KICK, 120, 0.5 * g)
    for k in [24, 36, 43]: n(t, TBN, k, 112, 0.8, 0.3 * g)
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
        if drums and i % 4 == 2: drum(t, SNARE, 70, 0.1 * e * g)
        t += s; i += 1
def ticks(a, b, step, keys, g=1.0, prog=PIZZ, accel=0.0):
    t = a; k = 0
    while t < b:
        x = (t - a) / max(0.1, b - a); n(t, prog, keys[k % len(keys)], 80, 0.2, 0.24 * g * env(t, a, b, 0.2)); t += step / (1 + accel * x); k += 1
def arp(a, b, keys, step, prog=CELESTA, g=1.0):
    t = a; k = 0
    while t < b - 0.1: n(t, prog, keys[k % len(keys)], 78, step * 2, 0.22 * g * env(t, a, b, 0.3)); t += step; k += 1
CM, AB, FM, GM, DIM, EB = [48, 51, 55], [44, 48, 51], [41, 44, 48], [43, 47, 50], [48, 51, 54], [51, 55, 58]
def wink(t, g=1.0):   # a muted-trumpet "doo-dah" wink
    n(t, MUTE, 67, 95, 0.2, 0.22 * g); n(t + 0.2, MUTE, 72, 100, 0.5, 0.22 * g)
def sparkle(t, g=1.0):   # a celesta sparkle, rising
    for i, k in enumerate([72, 79, 84, 87, 91]): n(t + i * 0.07, CELESTA, k, 80, 0.5, 0.13 * g * (1 - 0.1 * i))

# ---------------- the HEIST PULSE ----------------
CHORDS = [([48, 51, 55], 36), ([44, 48, 51], 32), ([41, 44, 48], 29), ([43, 47, 50], 31)]          # Cm Ab Fm G
CHORDS_LOW = [([48, 51, 55], 36), ([48, 51, 55], 36), ([44, 48, 51], 32), ([43, 47, 50], 31)]      # Cm Cm Ab G
def heist(a, b, g=1.0, bpm=112, low=False, arp_g=1.0, accel=0.0, chords=None, pizz=True):
    """the PULSE: a sixteenth-note synth bass with octave jumps, a soft square-lead arpeggio, a muted kick on 1 and 3, a
    rim on 2 and 4 and a pizzicato tick on the off-beats; low = no kick or arp on odd bars (the quiet caper);
    accel speeds it toward b (the montage)"""
    t = a; i = 0; CH = chords or (CHORDS_LOW if low else CHORDS)
    while t < b - 0.03:
        x = (t - a) / max(0.1, b - a); s = 60 / (bpm * (1 + accel * x)) / 4
        e = env(t, a, b, 0.15) * g; st = i % 16; bar = i // 16; ch, root = CH[bar % 4]
        if st % 2 == 0 or not low: n(t, SYNBASS, root + (12 if st in (3, 6, 11, 14) else 0), 100 if st == 0 else 76, s * 0.9, (0.3 if st % 2 == 0 else 0.18) * e)
        if not (low and bar % 2):
            k = (ch + [ch[0] + 12])[[0, 2, 1, 3, 2, 1, 3, 2][st % 8]] + 12; n(t, SQLEAD, k, 72, s * 0.6, 0.04 * e * arp_g)
        if not low and st in (0, 8, 10): drum(t, KICK, 96 if st != 10 else 70, 0.24 * e)
        if st in (4, 12): drum(t, RIM, 80, 0.05 * e)
        if pizz and st in (2, 6, 10, 14): n(t, PIZZ, ch[st // 4 % 3] + 12, 80, 0.15, 0.12 * e)
        t += s; i += 1
def swagger(a, b, g=1.0, bpm=96):
    """the crew SHOWING OFF: a slow strutting bass and a brass riff on the off-beat (still C minor, but cocky)"""
    s = 60 / bpm / 2; t = a; i = 0; line = [36, 36, 39, 41, 43, 41, 39, 34]
    while t < b - 0.05:
        e = env(t, a, b, 0.2) * g; k = line[i % 8]
        n(t, FBASS, k, 100, s * 0.8, 0.3 * e)
        if i % 2 == 0: drum(t, KICK, 100, 0.22 * e)
        if i % 4 == 2: drum(t, CLAP, 70, 0.06 * e)
        if i % 8 == 3: [n(t, BRASS, kk, 95, s * 0.7, 0.07 * e) for kk in (60, 63, 67)]
        if i % 8 == 7: [n(t, BRASS, kk, 95, s * 1.2, 0.07 * e) for kk in (58, 62, 65)]
        t += s; i += 1

# ---------------- tone-built KEYPAD THEME (motif.wav) ----------------
MOTIF = []   # (time, what) for the report
CUTS = []    # (a, b): the score and motif are silenced here AFTER the reverb, so nothing rings on
NOTE = lambda k: 440 * 2 ** ((k - 69) / 12)
THEME = [(79, 1), (75, 1), (72, 1), (74, 2), (75, 1), (74, 1), (70, 1), (72, 3)]          # G Eb C D, Eb D Bb C
THEME_UP = [(72, 1), (74, 1), (75, 1), (79, 1), (84, 3)]                                  # unlocked: rising to the top
def kbeep(f, dur, broken=0.0):
    """one KEYPAD BEEP as a note: a square-ish tone (odd partials under 4 kHz) with a short soft tail;
    broken = detuned, sagging, a buzzing second tone (the mistake)"""
    L = int(dur * SR); t = np.arange(L) / SR
    wow = 1 - broken * (0.03 * t / max(0.05, dur) + 0.01 * np.sin(2 * np.pi * 6.5 * t)); ph = 2 * np.pi * np.cumsum(f * wow) / SR
    y = sum(np.sin(k * ph) / k for k in (1, 3, 5) if f * k < 4000)
    if broken > 0: y += 0.5 * broken * np.sin(ph * (1 - 0.03 * broken))
    on = min(dur, 0.09); e = np.where(t < on, 1.0, np.exp(-(t - on) / 0.12)) * np.minimum(1, t / 0.003)
    return y * e * 0.5
def theme(t, dur=None, step=0.16, tune=None, g=1.0, broken=0.0, broken_to=None, slow=0.0, start=0, what='keypad theme',
          shift=0, rise=0.0, cut=False):
    """the KEYPAD THEME from t: notes every `step` (x their length), for dur seconds (default one pass of the tune);
    rise = semitones climbed over the run (the dashboard); slow = the phrase winding down; cut = stops dead"""
    if t is None: return
    tune = tune or THEME; dur = dur or sum(l for _, l in tune) * step; MOTIF.append((round(t, 2), what))
    seg = np.zeros(int((dur + 2) * SR)); o = 0.0; i = start
    while o < dur - 0.03:
        k, ln = tune[i % len(tune)]; x = o / max(0.1, dur); br = broken if broken_to is None else broken + (broken_to - broken) * x
        put(seg, kbeep(NOTE(k + shift + rise * x), 0.5, br), o, 0.13); o += ln * step * (1 + slow * x); i += 1
    if cut: s_ = int(dur * SR); k_ = int(0.006 * SR); seg[max(0, s_ - k_):s_] *= np.linspace(1, 0, min(k_, s_)); seg[s_:] = 0
    put(mot, seg, t, g)

# ---------------- cues ----------------
@guard
def c_hook():   # atmosphere + the low pulse; the theme on "robbed cash machines"; a hit on "never broke"; celesta "single"
    a = 0.05; b = BS('who') - 0.08; ro = WT('hook', 'robbed'); ne = WT('hook', 'never'); si = WT('hook', 'single')
    pad(a, b, [36, 43, 48, 55], ATMOS, 0.7); n(a, CELLO, 36, 90, max(0.5, ne - a), 0.22)
    heist(a + 0.1, ne - 0.08, 0.8, low=True)
    theme(ro, what='hook: the KEYPAD THEME first statement on "robbed cash machines"')
    CUTS.append((ne - 0.1, ne - 0.02)); hit(ne, 0.8); stab(WT('hook', 'broke'), DIM, 0.6)
    pad(ne + 0.3, b, [36, 42, 48], TREM, 0.55); n(si, CELESTA, 84, 78, 0.6, 0.12); n(WT('hook', 'one', 2), CELESTA, 79, 75, 0.9, 0.1)
@guard
def c_who():    # the pulse low; vibe "Ercan"; stab "Predator"; strings to "history"; a wink on "never once set foot"
    a = BS('who') - 0.05; b = BS('trick') - 0.06; pr = WT('who', 'Predator'); fr = WT('who', 'From'); bi = WT('who', 'biggest')
    hi = WT('who', 'history'); ne = WT('who', 'never')
    heist(a, pr - 0.05, 0.7, low=True); pad(a, pr, [36, 43, 48], WPAD, 0.4)
    n(WT('who', 'Ercan'), VIB, 79, 85, 0.7, 0.14); n(WT('who', 'hacker'), CLAR, 55, 88, 0.5, 0.13)
    stab(pr, DIM, 0.5); n(pr, TIMP, 36, 105, 0.4, 0.3); n(pr, TBN, 24, 110, 0.9, 0.22)
    heist(fr - 0.05, hi - 0.05, 0.75, low=False, arp_g=0.7)
    for i, k in enumerate([48, 50, 51, 53, 55]): n(bi + i * (hi - bi) / 5, STR, k + 12, 90, (hi - bi) / 5 + 0.2, 0.12)
    hit(hi, 0.65); stab(hi, CM, 0.5); pad(hi + 0.3, b, [36, 43], TREM, 0.45)
    wink(WT('who', 'foot') - 0.05, 0.85); n(WT('who', 'bank', 2), PIZZ, 48, 90, 0.3, 0.2)
@guard
def c_trick():  # stab "trick"; the pulse; a hard stop + hit on "deleted the limits"; full pulse "Now"; ticks; tremolo "waited"; creep
    a = BS('trick') - 0.05; b = BS('run') - 0.05; tk = WT('trick', 'trick'); pr = WT('trick', 'Prepaid'); ha = WT('trick', 'hacked')
    qu = WT('trick', 'quietly'); de = WT('trick', 'deleted'); li = WT('trick', 'limits'); no = WT('trick', 'Now')
    he = WT('trick', 'He', 2); co = WT('trick', 'copied'); wa = WT('trick', 'waited'); sg = WT('trick', 'signal')
    hd = WT('trick', 'He', 3); ca = WT('trick', 'caught')
    stab(tk, DIM, 0.45); n(tk, TIMP, 36, 105, 0.4, 0.28)
    heist(pr - 0.05, ha - 0.05, 0.65, low=True); n(WT('trick', 'limit'), BSN, 36, 100, 0.6, 0.2)   # the limit: a low "no"
    heist(ha - 0.05, qu - 0.05, 0.85, bpm=112)
    pad(qu, de, [36, 42, 48], TREM, 0.5)                                         # quietly...
    for i, k in enumerate([60, 61, 62, 63]): n(de + i * 0.13, STR, k + 12, 88, 0.3, 0.1)
    CUTS.append((li - 0.12, li - 0.02)); hit(li, 0.9); stab(li, CM, 0.7); n(li, CHOIR, 48, 100, 1.2, 0.14)
    theme(li + 0.25, tune=THEME_UP, step=0.13, what='trick: the KEYPAD THEME UNLOCKED (rising) after "deleted the limits"')
    heist(no - 0.05, he - 0.05, 0.9, bpm=114); n(WT('trick', 'forever'), HORN, 67, 100, 0.9, 0.15)
    ticks(he, co - 0.05, 0.22, [60, 63, 67, 63], 0.7, accel=0.3); n(WT('trick', 'gangs'), MUTE, 67, 95, 0.4, 0.15)
    heist(co - 0.05, wa - 0.05, 0.7, low=True)
    pad(wa - 0.05, hd, [36, 43, 48], TREM, 0.6); n(wa, CELLO, 36, 85, max(0.5, hd - wa), 0.22); n(sg, CELESTA, 84, 78, 0.6, 0.12)
    pulse(hd, b, 96, [36, 36, 39, 38], 0.4, PIZZ); pad(hd, b, [36, 43], WPAD, 0.35); n(ca, CLAR, 55, 80, 0.6, 0.12)
@guard
def c_run():    # BIG hit "big night"; the heist pulse accelerating; stabs "Card in, pin in"; dashboard; forty million; thinning to vanished
    a = BS('run') - 0.05; bn = WT('run', 'big'); ni = WT('run', 'night'); th = WT('run', 'thirty'); ca = WT('run', 'Card')
    pi = WT('run', 'pin'); tk = WT('run', 'take'); ag = WT('run', 'again'); ny = WT('run', 'New'); br = WT('run', 'Broadway')
    bk = WT('run', 'Back'); wa = WT('run', 'watched'); by = WT('run', 'By'); fo = WT('run', 'forty'); do = WT('run', 'dollars')
    an = WT('run', 'And'); sol = WT('run', 'So'); va = WT('run', 'vanished'); vae = LASTW('run')['e']
    heist(a, bn - 0.05, 0.6, low=True); pad(a, bn, [36, 43, 48], TREM, 0.4)
    hit(ni, 1.0); stab(ni, CM, 0.8); n(ni, CHOIR, 48, 105, 1.2, 0.14); drum(ni, CRASH, 100, 0.1)
    theme(ni + 0.3, step=0.12, g=1.0, what='run: the full KEYPAD THEME, fast and bright, on "Then came the big night"')
    heist(ni + 0.2, ca - 0.05, 0.9, bpm=116); n(th, HORN, 67, 100, 0.6, 0.14); n(WT('run', 'thousand'), HORN, 70, 100, 0.6, 0.14)
    for t_, ch in [(ca, CM), (pi, AB), (tk, FM)]: stab(t_, ch, 0.45)                    # Card in, pin in, take the cash
    theme(ag - 0.1, step=0.1, shift=12, what='run: the theme an octave up, faster, on "do it again"')
    heist(ag, bk - 0.05, 1.0, bpm=118, accel=0.12)                                     # the montage: the pulse at full tilt
    for w, k in [('Broadway', 67), ('machine', 70), ('backpacks', 72)]: n(WT('run', w), HORN, k, 100, 0.5, 0.14)
    for i, k in enumerate([48, 50, 51, 53]): n(ny + i * (bk - ny) / 4, STR, k + 12, 90, (bk - ny) / 4 + 0.2, 0.1)
    stab(bk, DIM, 0.4); heist(bk + 0.2, by - 0.05, 0.75, bpm=116, arp_g=1.6)            # the live dashboard
    arp(wa, by - 0.1, [72, 75, 79, 84], 0.14, MARIMBA, 0.6)
    theme(wa, dur=by - wa - 0.15, step=0.12, rise=7, what='run: the DASHBOARD: the theme climbing in pitch under "watched it all live"')
    heist(by - 0.05, fo - 0.05, 0.9, bpm=118); for_ = [48, 50, 51, 53, 55, 56]
    for i, k in enumerate(for_): n(by + i * (fo - by) / 6, STR, k + 12, 92, (fo - by) / 6 + 0.15, 0.12)
    hit(fo, 1.0); stab(WT('run', 'million'), EB, 0.75); n(fo, CHOIR, 51, 108, 1.6, 0.16); drum(fo, CRASH, 110, 0.14)
    theme(WT('run', 'million'), step=0.12, shift=12, what='run: the theme AT THE TOP on "forty million dollars"')
    pad(do + 0.3, an, [48, 51, 55], STR, 0.4)
    pad(an, sol, [36, 43, 48], WPAD, 0.35); n(WT('run', 'trail'), CBASS, 24, 90, 1.2, 0.2)   # no trail: the floor drops
    pad(sol, vae, [36, 42, 48], TREM, 0.55); n(sol, CELLO, 36, 80, max(0.5, vae - sol), 0.2)
    for i, k in enumerate([72, 73, 75, 78]): n(sol + i * (vae - sol) / 4, STR, k, 80, (vae - sol) / 4 + 0.1, 0.08)
    theme(va - 0.3, dur=1.0, step=0.22, slow=0.6, g=0.6, what='run: a lonely theme fragment fading into the hush on "vanished?"')
@guard
def c_turn():   # HARD hit "You"; the swagger; shutter wink; stab "Mercedes"; investigative pulse; arrests; Germany
    a = WT('turn', 'You'); b = BS('court') - 0.05; pe = WT('turn', 'people'); sh = WT('turn', 'showing'); po = WT('turn', 'photos')
    me = WT('turn', 'Mercedes'); ca = WT('turn', 'cameras'); pol = WT('turn', 'Police'); di = WT('turn', 'diner')
    mi = WT('turn', 'million'); an = WT('turn', 'And', 3); ph = WT('turn', 'photo'); ar = WT('turn', 'arrested', 2); ge = WT('turn', 'Germany')
    hit(a, 1.1); stab(a, DIM, 0.8); n(a, TAIKO, 36, 127, 0.6, 0.4); n(a, TBN, 24, 115, 1.5, 0.35); n(a, CHOIR, 48, 100, 1.4, 0.16)
    pad(a + 0.5, pe, [36, 43, 48], STR, 0.45)
    wink(WE('turn', 'off') - 0.1, 0.9)
    swagger(WT('turn', 'The') - 0.05, me + 0.4, 0.85)
    theme(po + 0.1, step=0.16, broken=0.5, broken_to=1.0, what='turn: the KEYPAD THEME broken and detuned on "photos" (the mistake)')
    n(WT('turn', 'watches'), VIB, 79, 85, 0.5, 0.12); stab(me, EB, 0.5)
    pulse(WT('turn', 'The', 2) - 0.05, pol - 0.05, 100, [36, 36, 39, 38], 0.5, STR, drums=True); pad(ca, pol, [36, 43, 48], WPAD, 0.35)
    stab(pol, DIM, 0.55); n(pol, TIMP, 36, 110, 0.4, 0.3)
    pulse(pol + 0.3, mi - 0.05, 104, [36, 36, 39, 41], 0.5, STR, accel=0.3, drums=True)
    hit(mi, 0.85); stab(WT('turn', 'dollars'), CM, 0.6)
    pad(an, ar, [36, 42, 48], TREM, 0.55); n(an, CELLO, 36, 85, max(0.5, ar - an), 0.22); n(ph, CELESTA, 84, 78, 0.6, 0.11)
    stab(ar, DIM, 0.55); hit(ge, 0.8); stab(ge, CM, 0.6)
    pulse(ge + 0.4, b, 92, [36, 36, 34, 31], 0.4, STR); n(WT('turn', 'America'), HORN, 67, 95, 0.8, 0.14)
@guard
def c_court():  # the legal pulse; gavel taps (mixep) "one by one"; a low boom "dead"; choir "eight years"
    a = BS('court') - 0.05; b = BS('payoff') - 0.05; ne = WT('court', 'never'); de = WT('court', 'dead'); pr = WT('court', 'Predator')
    ju = WT('court', 'judge'); ei = WT('court', 'eight')
    pulse(a + 0.05, ne - 0.05, 92, [36, 36, 34, 31], 0.5, STR, drums=True); n(WT('court', 'guilty'), HORN, 60, 95, 0.5, 0.14)
    pad(ne, de, [36, 42, 48], TREM, 0.55); n(WT('court', 'court'), CELESTA, 79, 72, 0.7, 0.1)
    n(de, TIMP, 36, 115, 0.6, 0.38); n(de, TBN, 24, 112, 1.0, 0.26); n(de, CHOIR, 43, 95, 1.6, 0.13); stab(WT('court', 'Dominican'), DIM, 0.35)
    pulse(pr, ei - 0.05, 92, [36, 36, 34, 31], 0.5, STR, accel=0.25, drums=True); n(ju, HORN, 63, 95, 0.6, 0.14)
    hit(ei, 1.0); stab(ei, CM, 0.7); n(ei, CHOIR, 48, 105, 1.4, 0.15); n(ei, TBN, 24, 115, 1.2, 0.28)
    pad(ei + 0.4, b, [36, 43, 48], STR, 0.45)
@guard
def c_payoff(): # sparse pad; the slow theme "never found"; the pulse low; a wink on "photos"; the final STING; the wound-down theme
    a = BS('payoff') - 0.05; ne = WT('payoff', 'never'); th = WT('payoff', 'The'); ph = WT('payoff', 'photos'); wo = WT('payoff', 'Would')
    lw = LASTW('payoff'); cd = max(lw['s'] + 0.1, lw['e'] - 0.03)   # the sting lands as the last word finishes
    pad(a, th, [36, 43, 48, 51], WPAD, 0.45); n(a, CELLO, 36, 85, max(0.5, th - a), 0.2)
    theme(ne - 0.1, step=0.24, shift=-12, slow=0.3, g=0.8, what='payoff: the theme slow and low under "never found"')
    heist(th - 0.05, ph - 0.05, 0.75, bpm=112, low=True)
    wink(WE('payoff', 'photos') - 0.1, 0.9)
    pad(wo - 0.1, cd, [36, 42, 48], TREM, 0.6); n(wo, CELLO, 36, 85, max(0.5, cd - wo), 0.22); n(WT('payoff', 'or'), CELESTA, 79, 78, 0.5, 0.11)
    hit(cd, 0.9); stab(cd, CM, 0.75); n(cd, CHOIR, 60, 105, 2.0, 0.16); drum(cd, CRASH, 110, 0.16)
    [n(cd, p, k, 112, 2.4, gg) for p, k, gg in [(TBN, 24, 0.26), (TUBA, 24, 0.24), (HORN, 48, 0.18), (ATMOS, 60, 0.2)]]
    theme(cd + 0.3, dur=1.7, step=0.2, slow=0.9, broken=0.3, broken_to=0.9, g=0.85, what='payoff: the last wound-down keypad phrase after "it?"')

def silence(x):
    for a_, b_ in CUTS:
        s, e = int(a_ * SR), int(b_ * SR); k = int(0.012 * SR)
        if 0 < s < e < len(x): x[s:s + k] *= np.linspace(1, 0, k); x[s + k:e] = 0; x[e:e + k] *= np.linspace(0, 1, k)
    return x
mix = silence(reverb(out, SR, 1.6, 0.22)[: int(T_END * SR)]); mix /= np.abs(mix).max() + 1e-9
sf.write(f'{here}/music.wav', mix.astype(np.float32), SR)
mb = silence(reverb(mot, SR, 1.2, 0.18)[: int(T_END * SR)]); mb /= np.abs(mb).max() + 1e-9
sf.write(f'{here}/motif.wav', mb.astype(np.float32), SR); print('music', round(len(mix) / SR, 1), 's + keypad-theme motif stem')
for t_, what in sorted(MOTIF): print(f'  {t_:7.2f}s  {what}')
