"""Original score for dark story 024 "The Slot Phone" (Murat Bliev, a Russian who in 2014 beat old slot machines in
Saint Louis casinos by filming them with his phone: a team in Saint Petersburg worked out where the machine's number
pattern was and sent back a timing; his phone buzzed a quarter of a second before the perfect moment and he pressed
SPIN; twenty-one thousand dollars in two days; the casino saw machines paying out more than they took in, security
pulled the tapes, and the tell was his finger FROZEN above the button waiting for the buzz; he came back in December
with three friends, was spotted, two years in prison; copycat crews still out there; "too patient").
Music arm: suspense / heist. A cool CASINO JAZZ GROOVE in D minor (a walking upright bass, a brushed ride with the
pedal hat, Rhodes comps on the off-beats, vibraphone licks, a muted-trumpet wink: a late-night caper on the casino
floor), a cold RETRO-SYNTH pulse for the Saint Petersburg lab (square arpeggio, saw pad, synth bass), an investigative
string pulse for the surveillance room, a tense low groove for the December return, a heavy legal pulse for the verdict.
Built from 023's score.py (same contract, timing helpers, guard and orchestra helpers).
Writes two stems:
  music.wav   the score (GeneralUser GS via pipeline/sf2.py)
  motif.wav   THE WIN JINGLE (tone-built): the slot machine's win bells (struck bell tones, every partial under 4 kHz)
              tuned into a rising D-major jingle (D F# A D, A D F# A) that escalates with the story: hook a first
              short statement on "he won"; trick a teaser cut dead on "pressed spin" (the hard cut to the lab); lab
              the jingle slow and cold, single notes, on "cracked them" (the pattern understood); run the FULL jingle
              climbing on "twenty one thousand dollars"; surveillance the jingle heard back off the tapes, thin and
              detuned, on "paying out more"; turn the jingle BROKEN and sagging on "security spotted him"; payoff the
              jingle slow and patient on "being patient", and the last wound-down phrase after the final "machine?".
Cues: hook (a soft Rhodes + bass vamp, a stab on "buzzed", a hit + vibes on "won"), who (the groove low, a vibe on
"Murat", a wink on "plain smartphone", the full groove from "In June"), trick (a stab on "trick", a hard STOP on
"isn't", ticks for the pattern, the groove back on "So he filmed", the cold synth for the lab, a held tremolo under the
button close-up, a hit on "pressed spin"), lab (the retro synth, a low boom "banned", a rising synth "cracked them"),
run (the groove at full swing, a hit and choir on "twenty one thousand dollars", the investigative pulse from "The
casino's accountants", stabs on "no tools, no wires, no hacking", the score thinning to a lone tremolo under the
question), NEAR-SILENCE from the end of "machine?" to "You see" (mixep gates the music to zero), turn (a HARD hit on
"You", a sly bass walk, the score STOPS on "freeze" to one breathless held note, a hit on "buzz", the investigative
pulse, a sting on "December", the tense groove for the four men, a big stab on "spotted him"), court (the legal pulse,
choir on "two years"), payoff (a sparse groove, the slow jingle, a wink on "too patient", the final STING right as the
last word "machine?" ends).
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
rng = np.random.default_rng(24)

# ---------------- orchestra helpers (013-023, here in D minor) ----------------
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
def wink(t, g=1.0):   # a muted-trumpet "doo-dah" wink
    n(t, MUTE, 69, 95, 0.2, 0.22 * g); n(t + 0.2, MUTE, 74, 100, 0.5, 0.22 * g)
DM, GM, BB, A7, DIM, DMAJ = [50, 53, 57], [43, 46, 50], [46, 50, 53], [45, 49, 52], [50, 53, 56], [50, 54, 57]

# ---------------- the CASINO JAZZ GROOVE ----------------
# bars of four beats: Dm9 Dm9 Gm9 A7b9; walking bass lines per bar; Rhodes voicings
WALK = [[38, 41, 45, 48], [50, 48, 45, 44], [43, 46, 50, 49], [45, 49, 52, 37]]
RH = [[53, 57, 60, 64], [53, 57, 60, 64], [53, 57, 58, 62], [55, 58, 61, 64]]
WALK_LOW = [[38, 38, 45, 38], [38, 38, 45, 44], [43, 43, 50, 43], [45, 45, 52, 37]]
def groove(a, b, g=1.0, bpm=104, sparse=False, ride=True, rhodes=True, bass=True, swing=0.64):
    """the GROOVE: a walking upright bass on every beat, a ride (ding, ding-a ding) and the pedal hat on 2 and 4, Rhodes
    comps on the and-of-2 and 4, a soft kick on 1; sparse = a two-feel bass, no comp on odd bars (the quiet caper)"""
    q = 60 / bpm; t0 = a; i = 0
    while t0 < b - 0.05:
        bar = (i // 4) % 4; bt = i % 4; e = env(t0, a, b, 0.2) * g
        if bass:
            if not sparse or bt in (0, 2): n(t0, ABASS, (WALK_LOW if sparse else WALK)[bar][bt], 100 if bt == 0 else 85, q * (1.8 if sparse else 0.9), 0.34 * e)
        if ride:
            drum(t0, RIDE, 70 if bt % 2 == 0 else 80, 0.05 * e)
            if bt in (1, 3): drum(t0 + q * swing, RIDE, 62, 0.035 * e); drum(t0, 44, 70, 0.05 * e)   # skip note + pedal hat
        if bt == 0 and not sparse: drum(t0, KICK, 70, 0.12 * e)
        if bt == 3 and i % 8 == 7: drum(t0, RIM, 70, 0.04 * e)
        if rhodes and not (sparse and (i // 4) % 2):
            if bt in (1, 3): [n(t0 + q * swing, EPIANO, k, 70, q * 0.5, 0.05 * e) for k in RH[bar]]
        t0 += q; i += 1
def vibes(t, keys, step=0.18, g=1.0):   # a vibraphone lick
    for i, k in enumerate(keys): n(t + i * step, VIB, k, 85, 0.6, 0.13 * g)
def synthlab(a, b, g=1.0, bpm=96, arp_g=1.0):
    """the Saint Petersburg LAB: a cold retro synth: a sixteenth-note square arpeggio, an eighth synth bass, a saw pad"""
    s = 60 / bpm / 4; t = a; i = 0; CH = [([50, 53, 57], 38), ([46, 50, 53], 34), ([43, 46, 50], 31), ([45, 49, 52], 33)]
    pad(a, b, [50, 57, 62], SAWPAD, 0.35 * g)
    while t < b - 0.03:
        e = env(t, a, b, 0.15) * g; st = i % 16; ch, root = CH[(i // 16) % 4]
        if st % 2 == 0: n(t, SYNBASS, root + (12 if st in (6, 14) else 0), 95 if st == 0 else 75, s * 1.6, 0.24 * e)
        k = (ch + [ch[0] + 12])[[0, 1, 2, 3, 2, 1, 2, 3][st % 8]] + 12; n(t, SQLEAD, k, 70, s * 0.6, 0.035 * e * arp_g)
        if st in (4, 12): drum(t, RIM, 70, 0.04 * e)
        t += s; i += 1

# ---------------- tone-built WIN JINGLE (motif.wav) ----------------
MOTIF = []   # (time, what) for the report
CUTS = []    # (a, b): the score and motif are silenced here AFTER the reverb, so nothing rings on
NOTE = lambda k: 440 * 2 ** ((k - 69) / 12)
JINGLE = [(74, 1), (78, 1), (81, 1), (86, 2), (81, 1), (86, 1), (90, 1), (93, 3)]   # D F# A D', A D' F#' A'
JINGLE_SHORT = [(74, 1), (78, 1), (81, 1), (86, 3)]
def wbell(f, dur, broken=0.0):
    """one WIN BELL: a struck bell (partials 1, 2, 3 and an inharmonic 2.76, all under 4 kHz) with a bright onset and a
    ringing tail; broken = detuned, sagging, a sour second tone"""
    L = int(dur * SR); t = np.arange(L) / SR
    wow = 1 - broken * (0.04 * t / max(0.05, dur) + 0.012 * np.sin(2 * np.pi * 5.5 * t)); ph = 2 * np.pi * np.cumsum(f * wow) / SR
    y = np.zeros(L)
    for k, a, d in [(1, 1.0, 0.35), (2, 0.45, 0.18), (2.76, 0.25, 0.08), (3, 0.15, 0.06)]:
        if f * k < 4000: y += a * np.sin(k * ph) * np.exp(-t / d)
    if broken > 0: y += 0.5 * broken * np.sin(ph * (1 - 0.035 * broken)) * np.exp(-t / 0.3)
    return y * np.minimum(1, t / 0.002) * 0.5
def jingle(t, dur=None, step=0.11, tune=None, g=1.0, broken=0.0, broken_to=None, slow=0.0, start=0, what='win jingle',
           shift=0, rise=0.0, cut=False):
    """the WIN JINGLE from t: notes every `step` (x their length) for dur seconds (default one pass of the tune);
    rise = semitones climbed over the run (the rollup); slow = the phrase winding down; cut = stops dead"""
    if t is None: return
    tune = tune or JINGLE; dur = dur or sum(l for _, l in tune) * step; MOTIF.append((round(t, 2), what))
    seg = np.zeros(int((dur + 2) * SR)); o = 0.0; i = start
    while o < dur - 0.03:
        k, ln = tune[i % len(tune)]; x = o / max(0.1, dur); br = broken if broken_to is None else broken + (broken_to - broken) * x
        put(seg, wbell(NOTE(k + shift + rise * x), 0.9, br), o, 0.13); o += ln * step * (1 + slow * x); i += 1
    if cut: s_ = int(dur * SR); k_ = int(0.006 * SR); seg[max(0, s_ - k_):s_] *= np.linspace(1, 0, min(k_, s_)); seg[s_:] = 0
    put(mot, seg, t, g)

# ---------------- cues ----------------
@guard
def c_hook():   # a Rhodes + bass vamp; a stab on "buzzed"; a hit and the jingle on "won"
    a = 0.05; b = BS('who') - 0.08; bz = WT('hook', 'buzzed'); pr = WT('hook', 'pressed'); wo = WT('hook', 'won')
    pad(a, bz, [38, 45, 50], WPAD, 0.5); n(a, CBASS, 26, 90, max(0.5, bz - a), 0.2)
    groove(a + 0.1, bz - 0.05, 0.8, sparse=True, ride=True)
    vibes(WT('hook', 'slot'), [69, 72, 74], 0.17, 0.8)
    CUTS.append((bz - 0.1, bz - 0.02)); stab(bz, DIM, 0.55); n(bz, TIMP, 38, 105, 0.4, 0.25)
    pad(bz + 0.05, wo, [50, 53, 56], TREM, 0.5)
    hit(wo, 0.75); stab(wo, DMAJ, 0.55); drum(wo, CRASH, 90, 0.08)
    jingle(wo + 0.02, tune=JINGLE_SHORT, step=0.1, what='hook: the WIN JINGLE first statement on "he won"')
    pad(wo + 0.3, b, [38, 45, 50], STR, 0.35)
@guard
def c_who():    # the groove low; vibes "Murat"; a wink "plain smartphone"; the full groove "In June"; a hit on "Louis"
    a = BS('who') - 0.05; b = BS('trick') - 0.06; mu = WT('who', 'Murat'); pl = WT('who', 'plain'); ij = WT('who', 'In')
    sa = WT('who', 'Saint'); he = WT('who', 'held')
    groove(a, ij - 0.05, 0.75, sparse=True)
    vibes(mu, [74, 77, 81, 79], 0.15, 0.9); n(WT('who', 'Russian'), CLAR, 50, 85, 0.6, 0.12)
    wink(WE('who', 'smartphone') - 0.1, 0.8)
    groove(ij - 0.05, he - 0.05, 0.9)
    n(WT('who', 'old'), VIB, 81, 80, 0.5, 0.11); n(sa, HORN, 62, 95, 0.8, 0.13); stab(WT('who', 'Louis'), DM, 0.35)
    pad(he, b, [38, 45, 50], TREM, 0.45); n(he, CELLO, 38, 85, max(0.5, b - he), 0.2); n(WT('who', 'screen'), CELESTA, 86, 75, 0.6, 0.1)
@guard
def c_trick():  # stab "trick"; the groove; a hard STOP on "isn't"; pattern ticks; groove "So he filmed"; lab synth; button tremolo; hit "spin"
    a = BS('trick') - 0.05; tk = WT('trick', 'trick'); ra = WT('trick', 'random'); isn = WT('trick', "isn't"); ins = WT('trick', 'Inside')
    an = WT('trick', 'and'); co = WT('trick', 'coming'); so = WT('trick', 'So'); pe = WT('trick', 'Petersburg')
    th = WT('trick', 'They'); hi = WT('trick', 'His'); bz = WT('trick', 'buzz'); pf = WT('trick', 'perfect'); ps = WT('trick', 'pressed')
    sp = WT('trick', 'spin'); b = BS('lab')
    stab(tk, DIM, 0.45); n(tk, TIMP, 38, 105, 0.4, 0.26)
    groove(tk + 0.3, isn - 0.08, 0.8)
    CUTS.append((isn - 0.1, isn - 0.02)); hit(isn, 0.7); stab(isn, DM, 0.55)                       # it isn't: a hard stop
    ticks(ins, an - 0.05, 0.2, [62, 65, 69, 65], 0.75)                                         # the little program, ticking
    pulse(an - 0.05, co, 104, [38, 38, 41, 40], 0.4, PIZZ); n(co, CELESTA, 86, 80, 0.7, 0.12); n(co + 0.12, CELESTA, 90, 78, 0.7, 0.1)
    groove(so - 0.05, pe + 0.1, 0.85); n(WT('trick', 'sent'), MUTE, 69, 95, 0.4, 0.13)
    synthlab(max(pe + 0.15, th - 0.4), hi - 0.1, 0.8)                                          # Saint Petersburg at night
    n(WT('trick', 'timing'), SQLEAD, 86, 80, 0.4, 0.06)
    pad(hi - 0.05, bz, [38, 45, 50], TREM, 0.5); n(hi, CELLO, 38, 85, max(0.5, ps - hi), 0.22)    # the button close-up
    stab(bz, DIM, 0.5); n(bz, TIMP, 38, 100, 0.4, 0.22)
    for i, k in enumerate([62, 63, 64, 65, 66, 67]): n(bz + 0.35 + i * (ps - bz - 0.4) / 6, STR, k + 12, 85, (ps - bz) / 6 + 0.1, 0.1)
    n(pf, CELESTA, 86, 78, 0.5, 0.1)
    hit(ps, 0.85); stab(sp, DM, 0.6)
    jingle(sp + 0.2, dur=max(0.2, b - sp - 0.22), tune=JINGLE_SHORT, step=0.09, cut=True, what='trick: a WIN JINGLE teaser cut dead by the hard cut to the lab after "pressed spin"')
    CUTS.append((b - 0.04, b + 0.03))
@guard
def c_lab():    # the cold synth; a low boom "banned"; "sold off cheap" wink; "cracked them": the synth rising + the jingle in single cold notes
    a = BS('lab') + 0.03; b = BS('run') - 0.05; bu = WT('lab', 'Back'); ba = WT('lab', 'banned'); ol = WT('lab', 'old')
    gr = WT('lab', 'group'); to = WT('lab', 'took'); cr = WT('lab', 'cracked')
    pad(a, bu, [38, 45, 50], TREM, 0.55); n(WT('lab', 'pattern'), CELESTA, 81, 78, 0.6, 0.1)
    synthlab(bu - 0.05, ba - 0.05, 0.7, arp_g=0.6)
    n(ba, TIMP, 38, 112, 0.6, 0.32); n(ba, TBN, 26, 110, 0.9, 0.22); n(ba, CHOIR, 45, 90, 1.2, 0.12)
    synthlab(ol, cr - 0.05, 0.85); wink(WE('lab', 'cheap') - 0.1, 0.7)
    for i, k in enumerate([50, 52, 53, 55, 57]): n(to + i * (cr - to) / 5, STR, k + 12, 88, (cr - to) / 5 + 0.2, 0.1)
    stab(cr, DM, 0.55); n(cr, TIMP, 38, 105, 0.4, 0.25)
    jingle(cr + 0.05, step=0.16, g=0.7, tune=JINGLE_SHORT, what='lab: the jingle slow and cold on "cracked them" (the pattern understood)')
    pad(cr + 0.3, b, [38, 45, 50], SAWPAD, 0.4)
@guard
def c_run():    # the groove at full swing; a hit on "twenty one thousand dollars"; investigative pulse; stabs; thinning to the question
    a = BS('run') - 0.03; tw = WT('run', 'twenty'); do = WT('run', 'dollars'); fl = WT('run', 'flew'); th = WT('run', 'The')
    st = WT('run', 'strange'); ma = WT('run', 'machines'); tn = WT('run', "That's"); so = WT('run', 'So'); ta = WT('run', 'tapes')
    bu = WT('run', 'But'); ju = WT('run', 'Just'); so2 = WT('run', 'So', 2); ce = LASTW('run')['e']
    groove(a, tw - 0.05, 1.0, bpm=108); vibes(WT('run', 'walked'), [74, 77, 79, 81], 0.14, 0.9)
    hit(tw, 0.9); stab(WT('run', 'thousand'), DMAJ, 0.7); n(tw, CHOIR, 50, 105, 1.4, 0.14); drum(tw, CRASH, 105, 0.12)
    jingle(WT('run', 'one'), dur=max(0.8, fl - WT('run', 'one') - 0.1), step=0.1, rise=5, what='run: the FULL WIN JINGLE climbing on "twenty one thousand dollars"')
    groove(do + 0.3, th - 0.05, 0.85, bpm=108); wink(WE('run', 'home') - 0.15, 0.85)
    pad(th - 0.05, st, [38, 45, 50], WPAD, 0.4); pulse(th, tn - 0.05, 100, [38, 38, 41, 40], 0.45, STR, drums=True)
    stab(st, DIM, 0.45); n(st, CELESTA, 87, 75, 0.6, 0.1)
    jingle(ma, dur=1.3, step=0.12, broken=0.25, g=0.55, shift=-12, what='surveillance: the jingle heard back off the tapes, thin and detuned, on "paying out more"')
    n(tn, BSN, 38, 100, 0.8, 0.2); pulse(so - 0.05, bu - 0.05, 104, [38, 38, 41, 43], 0.5, STR, accel=0.2, drums=True)
    hit(ta, 0.6); stab(ta, DM, 0.45)
    for w, n_ in [('no', 1), ('no', 2), ('no', 3)]: stab(WT('run', w, n_), DIM, 0.35)          # no tools, no wires, no hacking
    pad(ju, so2, [38, 45, 50], STR, 0.35); n(WT('run', 'phone'), VIB, 81, 80, 0.8, 0.12)
    pad(so2, ce, [38, 44, 50], TREM, 0.55); n(so2, CELLO, 38, 80, max(0.5, ce - so2), 0.2)
    for i, k in enumerate([74, 75, 77, 80]): n(so2 + i * (ce - so2) / 4, STR, k, 80, (ce - so2) / 4 + 0.1, 0.08)
@guard
def c_turn():   # HARD hit "You"; a sly walk; normal players; STOP on "freeze" to a held note; hit "buzz"; pulse; December; the four men; spotted
    yo = WT('turn', 'You'); ra = WT('turn', 'raise'); fr = WT('turn', 'freeze'); bz = WT('turn', 'buzz'); on = WT('turn', 'Once')
    th = WT('turn', 'The', 3); ind = WT('turn', 'In'); no = WT('turn', 'not'); he = WT('turn', 'He', 3); sp = WT('turn', 'spotted', 2)
    b = BS('court') - 0.05
    hit(yo, 1.1); stab(yo, DIM, 0.8); n(yo, TAIKO, 36, 127, 0.6, 0.4); n(yo, TBN, 26, 115, 1.5, 0.35); n(yo, CHOIR, 50, 100, 1.4, 0.16)
    groove(yo + 0.5, ra - 0.05, 0.75, sparse=True, rhodes=True)
    n(WT('turn', 'Normal', 3), VIB, 79, 80, 0.4, 0.1); n(WT('turn', 'spin'), VIB, 81, 85, 0.4, 0.11)
    pad(ra - 0.05, fr, [38, 45, 50], TREM, 0.5)
    CUTS.append((fr - 0.08, fr - 0.01))                                                  # the score STOPS on "freeze"
    n(fr, STR, 86, 70, max(0.5, bz - fr - 0.05), 0.07); n(fr, STR, 74, 65, max(0.5, bz - fr - 0.05), 0.05)   # one breathless held note
    CUTS.append((bz - 0.06, bz - 0.01)); hit(bz, 0.95); stab(bz, DM, 0.7); n(bz, CHOIR, 50, 105, 1.2, 0.14)
    pulse(on - 0.05, ind - 0.05, 100, [38, 38, 41, 40], 0.5, STR, drums=True); pad(th, ind, [38, 45, 50], WPAD, 0.35)
    n(WT('turn', 'unsee'), CELESTA, 86, 78, 0.6, 0.1); n(WT('turn', 'tapes'), HORN, 62, 95, 0.6, 0.13)
    stab(WT('turn', 'December'), DIM, 0.55); n(WT('turn', 'December'), TIMP, 38, 108, 0.4, 0.28)
    pad(ind + 0.4, he, [38, 44, 50], TREM, 0.45); n(no, CELLO, 38, 85, max(0.5, he - no), 0.22); n(WT('turn', 'spotted'), CELESTA, 87, 75, 0.6, 0.1)
    groove(he - 0.05, sp - 0.05, 0.85, bpm=100, sparse=False)                            # the four men walk in
    pulse(WT('turn', 'this'), sp - 0.05, 112, [38, 38, 41, 43], 0.35, STR, accel=0.3)
    CUTS.append((sp - 0.08, sp - 0.01)); hit(sp, 1.0); stab(sp, DIM, 0.75); n(sp, TBN, 26, 115, 1.2, 0.3)
    jingle(WE('turn', 'him', 3) - 0.1, dur=1.2, step=0.14, broken=0.5, broken_to=1.0, g=0.8, what='turn: the WIN JINGLE broken and sagging on "security spotted him"')
    pad(sp + 0.5, b, [38, 44, 50], STR, 0.35)
@guard
def c_court():  # the legal pulse; a horn on "guilty"; choir on "two years"; a cold fade "sent home to Russia"
    a = BS('court') - 0.05; b = BS('payoff') - 0.05; tw = WT('court', 'two'); se = WT('court', 'sent')
    pulse(a + 0.05, tw - 0.05, 92, [38, 38, 36, 33], 0.5, STR, drums=True); n(WT('court', 'guilty'), HORN, 62, 95, 0.5, 0.14)
    hit(tw, 1.0); stab(tw, DM, 0.7); n(tw, CHOIR, 50, 105, 1.4, 0.15); n(tw, TBN, 26, 115, 1.2, 0.28)
    pad(tw + 0.4, b, [38, 45, 50], STR, 0.45); n(se, CLAR, 57, 80, 0.8, 0.1)
@guard
def c_payoff(): # the sparse groove; the slow jingle on "being patient"; a wink on "too patient"; the final STING; the wound-down jingle
    a = BS('payoff') - 0.05; be = WT('payoff', 'because'); he = WT('payoff', 'He'); pa = WT('payoff', 'patient'); to = WT('payoff', 'too')
    wo = WT('payoff', 'Would'); lw = LASTW('payoff'); cd = max(lw['s'] + 0.1, lw['e'] - 0.03)   # the sting lands as the last word finishes
    groove(a, he - 0.05, 0.7, sparse=True); vibes(WT('payoff', 'copycat'), [74, 77, 79], 0.16, 0.8)
    pad(be, he, [38, 45, 50], WPAD, 0.4)
    groove(he - 0.05, wo - 0.1, 0.8, bpm=100, sparse=False, ride=True)
    jingle(pa - 0.05, step=0.2, slow=0.3, g=0.7, tune=JINGLE_SHORT, what='payoff: the jingle slow and patient on "being patient"')
    wink(WE('payoff', 'patient', 2) - 0.1, 0.9); n(to, VIB, 81, 85, 0.6, 0.12)
    pad(wo - 0.1, cd, [38, 44, 50], TREM, 0.6); n(wo, CELLO, 38, 85, max(0.5, cd - wo), 0.22); n(WT('payoff', 'spotted'), CELESTA, 86, 78, 0.5, 0.11)
    hit(cd, 0.9); stab(cd, DM, 0.75); n(cd, CHOIR, 62, 105, 2.0, 0.16); drum(cd, CRASH, 110, 0.16)
    [n(cd, p, k, 112, 2.4, gg) for p, k, gg in [(TBN, 26, 0.26), (TUBA, 26, 0.24), (HORN, 50, 0.18), (ATMOS, 62, 0.2)]]
    jingle(cd + 0.3, dur=0.9, step=0.15, slow=0.9, broken=0.3, broken_to=0.9, g=0.85, what='payoff: the last wound-down win jingle after "machine?"')

def silence(x):
    for a_, b_ in CUTS:
        s, e = int(a_ * SR), int(b_ * SR); k = int(0.012 * SR)
        if 0 < s < e < len(x): x[s:s + k] *= np.linspace(1, 0, k); x[s + k:e] = 0; x[e:e + k] *= np.linspace(0, 1, k)
    return x
mix = silence(reverb(out, SR, 1.6, 0.22)[: int(T_END * SR)]); mix /= np.abs(mix).max() + 1e-9
sf.write(f'{here}/music.wav', mix.astype(np.float32), SR)
mb = silence(reverb(mot, SR, 1.2, 0.18)[: int(T_END * SR)]); mb /= np.abs(mb).max() + 1e-9
sf.write(f'{here}/motif.wav', mb.astype(np.float32), SR); print('music', round(len(mix) / SR, 1), 's + win-jingle motif stem')
for t_, what in sorted(MOTIF): print(f'  {t_:7.2f}s  {what}')
