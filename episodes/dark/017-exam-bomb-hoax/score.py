"""Original score for dark story 017 "The Exam Bomb Hoax" (16 Dec 2013: a Harvard student, Eldo Kim, used Tor and a
throwaway email to send a bomb threat about four buildings to get out of his nine o'clock final in Emerson Hall; the
fire alarm, the evacuation into the snowy cold, bomb squads and sniffer dogs, nothing found. The turn: Tor hid who he
was but not that he was using Tor, and the first hop was Harvard's own wifi; the network log listed who used Tor that
morning; one name had an exam in an evacuated building. The FBI at his door, a confession, a deal: four months at home,
seven hundred and fifty hours of community service, a public apology).
Music arm: suspense, a sly light caper while he gets away with it, a darker investigative pulse from the turn. Built
from 016's score.py (same contract, timing helpers and guard), in E minor.
Writes two stems:
  music.wav   the score (GeneralUser GS via pipeline/sf2.py)
  motif.wav   the tone-built LOG PING motif (mixep.py adds the LAPTOP KEYS + SEND whoosh and the FIRE ALARM bell):
                LOG PING  a clean digital list blip (a sine with a fifth, a little sub under the big ones). hook: one
                          tiny ping on "caught" (the foreshadow); send: three inbox pings as the threat lands on
                          "police", "officials", "newspaper"; evac: a map-pin ping per building on the map insert;
                          pivot: the first-hop ping on "wifi"; logs: one ping per row as the list scrolls in, falling
                          blips as the non-Tor rows collapse, a chord on "list" and the BIG ping on "name", then
                          the hit row on "evacuated"; caught: a low one on "confessed"; payoff: the pings return on
                          "pointed straight at him".
Cues: hook (the sly CAPER from the start, a stab on "hiding", a wink on "exam", a dark low hit on "caught"), who (the
caper; muted-brass pomp on "famous", a glock clock tick on "nine o'clock", a doo on "Emerson Hall", a wink on "bad
idea"), trick (a cool pad, a harp up-and-down "bounce" on "bounces ... around the world", the caper sneaks back on
"throwaway", a stab on "Bombs", low clarinet on "four buildings", a wink on "Guess which"), send (a brass doo on
"sent", ticking pizz in the security office, the caper strolling to the exam, a wink on "exam"), evac (tremolo, a stab
on "alarm", a driving pulse from "Police", a stab per building, a low brass "cold", a sly wink on "start"), search
(a slow tense pulse, a stab on "nothing", a deflating bassoon and sly wink on "fake"), NEAR-SILENCE from the end of
"fake." to "But" (mixep.py gates the music to zero), pivot (a HARD low hit on "But", a dark investigative pulse, a stab
on "wifi" and "can't hide", a music-box glock "tiny town" figure under the mask analogy, a stab on "mask"), logs (the
pulse accelerating to "list", a stop and the BIG hit on "name", tremolo to a stab on "evacuated"), caught (a hit on
"FBI", a stab on "confessed", a wry bassoon on "final exam"), court (low pad, a stab on "five years", the caper faint
and slow on "Instead", a wink on "stuck at home", a doo on "seven hundred and fifty", a stab on "public apology"),
payoff (the caper faint, stopping on "governments", a stab on "pointed", a tremolo under the question, the final STING
right after the last word "exam?").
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
rng = np.random.default_rng(17)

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


# ---------------- tone-built LOG PING motif (motif.wav) ----------------
def _glide(f0, f1, dur, dec, harm=(1.0, 0.15), att=0.002, curve=0.03):
    L = int(dur * SR); t = np.arange(L) / SR; f = f1 + (f0 - f1) * np.exp(-t / curve); ph = 2 * np.pi * np.cumsum(f) / SR
    y = sum(a * np.sin((k + 1) * ph) for k, a in enumerate(harm)) * np.exp(-t / dec)
    return y * np.minimum(1, t / att) * np.clip((dur - t) / 0.01, 0, 1)
def blip(f, dur=0.18, dec=0.06):
    """one clean digital blip: a sine and a soft fifth above, a 2 ms attack, short exponential tail"""
    L = int(dur * SR); t = np.arange(L) / SR
    y = np.sin(2 * np.pi * f * t) + 0.3 * np.sin(2 * np.pi * 1.5 * f * t) * np.exp(-t / (dec * 0.5))
    return y * np.exp(-t / dec) * np.minimum(1, t / 0.002) * np.clip((dur - t) / 0.01, 0, 1)
PINGS = []   # (time, kind) for the report
def ping(t, p=1.0, g=1.0, what='ping'):
    """a LOG PING: a list row arriving (two quick blips a fourth apart, like a terminal line printing)"""
    if t is None: return
    PINGS.append((round(t, 2), what))
    put(mot, blip(1567.98 * p) * 0.5, t, g); put(mot, blip(2093.0 * p, 0.22, 0.08) * 0.42, t + 0.045, g)
def drop(t, p=1.0, g=1.0):
    """a row collapsing out of the list: a short falling blip"""
    PINGS.append((round(t, 2), 'drop'))
    put(mot, _glide(1400 * p, 900 * p, 0.14, 0.06, (1.0, 0.2), curve=0.05) * 0.4, t, g)
def bigping(t, g=1.0, low=False):
    """the BIG hit: a three-note ping chord (G-C-E, high) with a sub thump and a long tail; low = a darker version"""
    PINGS.append((round(t, 2), 'BIG ping' + (' low' if low else '')))
    fs = [783.99, 1046.5, 1318.5] if low else [1567.98, 2093.0, 2637.0]
    for k, f in enumerate(fs): put(mot, blip(f, 1.2, 0.35) * 0.4, t + k * 0.03, g)
    put(mot, _glide(110, 55, 0.9, 0.3, (1.0, 0.3), att=0.003, curve=0.06) * 0.6, t, g)

# ---------------- the caper and friends (from 016) ----------------
def caper(a, b, g=1.0, q=0.2, shift=0, wood=True, fest=False):
    """the CAPER: bouncing pizz in E minor with bassoon and clarinet blurts and a woodblock (sly, playful);
    fest adds a light glock/celesta jingle on the off-beats (the Christmas store)"""
    t = a; i = 0
    fig = [52, 59, 55, 59, 52, 58, 57, 55]
    while t < b - 0.05:
        e = env(t, a, b, 0.12) * g
        n(t, PIZZ, fig[i % 8] + shift, 100 if i % 2 == 0 else 78, 0.2, 0.5 * e)
        if i % 4 == 0: n(t, PIZZ, 40 + shift, 95, 0.3, 0.42 * e)
        if i % 8 == 3: n(t, BSN, int(rng.choice([47, 48, 50])) + shift, 100, 0.18, 0.28 * e)
        if i % 16 == 6: n(t, CLAR, int(rng.choice([71, 72, 74, 76])) + shift, 100, 0.16, 0.24 * e)
        if wood and i % 4 == 2: n(t, WOOD, 76, 90, 0.1, 0.08 * e)
        if fest and i % 2 == 1: n(t, GLOCK if i % 4 == 1 else CELESTA, [83, 88, 86, 83][(i // 2) % 4] + shift, 80, 0.2, 0.12 * e)
        t += q; i += 1
def doo(t, key=64, g=1.0):   # a muted-brass "doo"
    n(t, MUTE, key, 100, 0.35, 0.24 * g); n(t, BSN, key - 24, 95, 0.35, 0.2 * g)
def run(a, b, keys, prog=HARP, g=1.0):
    if b <= a: return
    for k, key in enumerate(keys): n(a + (b - a) * k / len(keys), prog, key, 92, 0.5, 0.24 * g)


# ---------------- cues ----------------
@guard
def c_hook():   # the sly caper from the start; a stab on "hiding"; a wink on "exam"; a dark low hit + first ping on "caught"
    a = 0.05; b = BS('who') - 0.1; it = WT('hook', "It's"); cg = WT('hook', 'caught')
    caper(a, it - 0.05, 1.1); pad(a, it, [40, 47, 52], WPAD, 0.7)
    stab(WT('hook', 'hiding'), DIM, 0.35); n(WT('hook', 'hiding'), CLAR, 64, 92, 0.5, 0.18)
    wink(WT('hook', 'exam'), 0.8)
    n(it, PIZZ, 40, 100, 0.3, 0.5); pad(it, b, [40, 46, 52], TREM, 0.7)
    hit(cg, 0.6); stab(cg, DIM, 0.5); ping(cg + 0.05, 1.0, 0.35, 'hook: tiny ping on "caught"')
@guard
def c_who():    # the caper; muted-brass pomp on "famous"; glock clock on "nine o'clock"; a doo on "Emerson"; a wink on "bad idea"
    a = BS('who') - 0.05; b = BS('trick') - 0.05
    caper(a, b, 1.05); pad(a, b, [40, 47, 52], WPAD, 0.55)
    fm = WT('who', 'famous'); [n(fm + k * 0.14, MUTE, key, 100, 0.3, 0.2) for k, key in enumerate([64, 68, 71, 76])]
    n(WT('who', 'Harvard'), CELESTA, 83, 85, 0.6, 0.2)
    nn = WT('who', 'nine'); [n(nn + k * 0.32, GLOCK, key, 88, 0.3, 0.16) for k, key in enumerate([83, 78, 83, 78])]
    doo(WT('who', 'Emerson'), 64, 0.8)
    n(WT('who', 'really'), BSN, 40, 100, 0.3, 0.26); wink(WT('who', 'bad'), 0.9)
@guard
def c_trick():  # a cool pad; a harp bounce on "bounces around the world"; the caper on "throwaway"; a stab on "Bombs"; a wink on "Guess which"
    a = BS('trick') - 0.05; b = BS('send') - 0.05; tw = WT('trick', 'throwaway'); bo = WT('trick', 'Bombs'); gu = WT('trick', 'Guess')
    pad(a, tw, [40, 47, 52, 59], WPAD, 0.9); n(WT('trick', 'Tor'), VIB, 83, 90, 1.0, 0.22)
    bc = WT('trick', 'bounces'); wd = WE('trick', 'world')
    run(bc, wd, [64, 71, 76, 83, 79, 71, 67, 76, 83, 88], HARP, 0.9)
    arp(WT('trick', 'nobody'), tw - 0.1, [64, 67, 71, 74], 0.22, CELESTA, 0.3)
    caper(tw, bo - 0.05, 0.9, 0.2)
    stab(bo, DIM, 0.5); n(bo, TIMP, 40, 110, 0.5, 0.38); pad(bo, gu, [40, 46, 52], TREM, 0.8)
    n(WT('trick', 'four'), CLAR, 52, 95, 0.9, 0.22); n(WT('trick', 'Two'), CLAR, 55, 95, 0.5, 0.2); n(WT('trick', 'real'), CLAR, 58, 95, 0.6, 0.2)
    caper(gu, b, 0.85, 0.2, wood=False); wink(WT('trick', 'which'), 0.9)
@guard
def c_send():   # a brass doo on "sent"; ticking pizz in the security office; the caper strolls to the exam; a wink on "exam"
    a = BS('send') - 0.05; b = BS('evac') - 0.05; se = WT('send', 'sent'); ca = WT('send', 'campus'); th = WT('send', 'Then')
    caper(a, se - 0.05, 0.8, 0.22, wood=False); pad(a, se, [40, 47, 52], WPAD, 0.5)
    doo(se, 64, 1.0); n(se + 0.3, MUTE, 71, 100, 0.4, 0.2)
    pad(ca, th, [40, 46, 52], TREM, 0.6); ticks(ca, th - 0.05, 0.3, [64, 63], 0.8)
    n(WT('send', 'newspaper'), CLAR, 76, 90, 0.5, 0.18)
    for k, w in enumerate(['police', 'officials', 'newspaper']): ping(WT('send', w) + 0.05, 1.0 + 0.06 * k, 0.3 + 0.04 * k, f'send: inbox ping on "{w}"')
    caper(th, b, 1.0, 0.2); pad(th, b, [40, 47, 52], WPAD, 0.5); wink(WT('send', 'exam'), 0.9)
@guard
def c_evac():   # tremolo; a stab on "alarm"; a pulse from "Police"; a stab per building; low brass on "cold"; a sly wink on "start"
    a = BS('evac') - 0.05; b = BS('search') - 0.05; al = WT('evac', 'alarm'); po = WT('evac', 'Police')
    caper(a, al - 0.1, 0.6, 0.22, wood=False); pad(a, al, [40, 47, 52], STR, 0.5)
    stab(al, DIM, 0.55); n(al, TIMP, 40, 112, 0.6, 0.4); pad(al, b, [40, 46, 52], TREM, 0.9)
    pulse(po, WT('evac', 'Four'), 116, [40, 41, 43, 41], 0.6, STR, drums=True)
    for k, (w, nn_) in enumerate([('Science', 1), ('Sever', 1), ('Emerson', 2), ('Thayer', 1)]):
        t = WT('evac', w, nn_); stab(t, [52, 55, 58], 0.22 + 0.05 * k); ping(t + 0.04, 0.9 + 0.06 * k, 0.28, f'evac: map-pin ping on "{w}"')
    co = WT('evac', 'cold'); [n(co, p, k, 105, 1.2, gg) for p, k, gg in [(TBN, 40, 0.26), (HORN, 52, 0.18)]]
    pulse(WT('evac', 'Four'), WT('evac', 'including'), 96, [40, 40, 41], 0.45, STR)
    n(WT('evac', 'exam'), CELESTA, 76, 85, 0.6, 0.18); wink(WT('evac', 'start'), 0.85)
@guard
def c_search(): # a slow tense pulse; timpani; a stab on "nothing"; a deflating bassoon and a sly wink on "fake"; then the hush
    a = BS('search') - 0.05; th = WT('search', 'They'); no = WT('search', 'nothing'); fk = WT('search', 'fake'); fe = WE('search', 'fake')
    pad(a, fe, [40, 46, 52], TREM, 0.8); pulse(a + 0.1, th - 0.05, 84, [40, 41, 40, 43], 0.5, STR)
    ticks(WT('search', 'sniffer'), th, 0.42, [40, 47], 0.9)
    stab(no, EM, 0.45); n(no, TIMP, 40, 100, 0.5, 0.3)
    n(WT('search', 'It'), BSN, 47, 100, 0.3, 0.26); n(WT('search', 'all'), BSN, 43, 100, 0.3, 0.26); wink(fk, 0.75); n(fk, PIZZ, 40, 100, 0.3, 0.4)
@guard
def c_pivot():  # (near-silence until "But", gated in mixep.py) a HARD low hit on "But"; dark pulse; stabs; the "tiny town" music box; a stab on "mask"
    bt = WT('pivot', 'But'); b = BS('logs') - 0.05; t1 = WT('pivot', 'Tor'); wi = WT('pivot', 'wifi'); its = WT('pivot', "It's")
    hit(bt, 1.1); stab(bt, DIM, 0.8); n(bt, TAIKO, 40, 127, 0.6, 0.4); n(bt, TBN, 28, 115, 1.5, 0.35); n(bt, CHOIR, 52, 100, 1.4, 0.16)
    pad(bt + 0.2, its, [40, 46, 52], TREM, 1.0); n(bt + 0.2, CELLO, 40, 90, max(0.5, its - bt), 0.3)
    pulse(t1, its - 0.1, 100, [40, 40, 41, 43], 0.6, STR, accel=0.2)
    stab(wi, EM, 0.55); n(wi, CHOIR, 64, 95, 1.0, 0.12); ping(wi + 0.04, 1.0, 0.55, 'pivot: first-hop ping on "wifi"')
    ca = WT('pivot', 'cant'); stab(ca, DIM, 0.45); n(WT('pivot', 'Tor', 3), BSN, 40, 100, 0.5, 0.28)
    pad(its, b, [40, 47, 52], WPAD, 0.7)
    arp(WT('pivot', 'tiny'), WT('pivot', 'everyone'), [76, 79, 83, 79, 74, 76], 0.24, GLOCK, 0.32)   # a small-town music box
    pad(WT('pivot', 'everyone'), b, [40, 46, 52], TREM, 0.8); stab(WT('pivot', 'mask', 2), DIM, 0.5)
@guard
def c_logs():   # the pulse accelerating to "list"; one ping per row; a stop and the BIG hit on "name"; a stab on "evacuated"
    a = BS('logs') - 0.05; b = BS('caught') - 0.05; it = WT('logs', 'It'); ls = WT('logs', 'list'); nm = WT('logs', 'name'); ev = WT('logs', 'evacuated')
    pad(a, nm, [40, 46, 52], STR, 0.8); pulse(a + 0.2, ls - 0.05, 100, [40, 41, 43, 41], 0.7, STR, accel=0.45, drums=True)
    n(WT('logs', 'question'), CLAR, 64, 92, 0.6, 0.18)
    # rows scrolling in (the wall's query runs from the beat start to about "who"; ~6 rows)
    r0 = WT('logs', 'record'); r1 = WT('logs', 'who') - 0.1
    for k in range(6): ping(r0 + (r1 - r0) * k / 6, 1.0, 0.35 + 0.04 * k, 'logs: row ping')
    # the non-Tor rows collapse (from "who" to "list")
    c0 = WT('logs', 'who'); c1 = WT('logs', 'list') - 0.25
    for k in range(7): drop(c0 + (c1 - c0) * k / 7, 1.0 - 0.03 * k, 0.32)
    stab(WT('logs', 'genius'), EM, 0.35)
    stab(ls, DIM, 0.6); [ping(ls + k * 0.07, [1.0, 1.26, 1.5][k], 0.5, 'logs: MATCHES chord on "list"') for k in range(3)]
    hit(nm, 1.1); stab(nm, DIM, 0.85); n(nm, TAIKO, 40, 127, 0.6, 0.35); drum(nm, CRASH, 110, 0.2); bigping(nm, 1.0)
    pad(nm + 0.2, b, [40, 46, 52, 55], TREM, 1.0); n(nm + 0.2, CELLO, 40, 90, max(0.5, b - nm), 0.3)
    stab(ev, DIM, 0.6); ping(ev + 0.05, 0.75, 0.55, 'logs: the hit row on "evacuated"')
@guard
def c_caught(): # a hit on "FBI"; a dark pulse; a stab on "confessed"; a wry bassoon on "final exam"
    a = BS('caught') - 0.05; b = BS('court') - 0.05; fb = WT('caught', 'FBI'); cf = WT('caught', 'confessed'); th = WT('caught', 'The')
    pad(a, fb, [40, 46, 52], TREM, 0.8); hit(fb, 0.9); stab(fb, DIM, 0.7); drum(fb, CRASH, 110, 0.2)
    pulse(fb + 0.2, cf - 0.05, 104, [40, 41, 43, 41], 0.65, STR, drums=True)
    stab(cf, EM, 0.6); n(cf, TIMP, 40, 110, 0.6, 0.4); bigping(cf + 0.05, 0.4, low=True)
    pad(cf + 0.2, b, [40, 47, 52], STR, 0.7)
    n(WT('caught', 'reason'), CLAR, 64, 92, 0.6, 0.18)
    n(WT('caught', 'final'), BSN, 47, 100, 0.3, 0.3); n(WT('caught', 'exam'), BSN, 40, 100, 0.6, 0.3)
@guard
def c_court():  # low pad; a stab on "five years"; the caper faint on "Instead"; a wink on "stuck at home"; a doo on "seven hundred"; a stab on "public"
    a = BS('court') - 0.05; b = BS('payoff') - 0.05; fv = WT('court', 'five'); ins = WT('court', 'Instead'); pu = WT('court', 'public')
    pad(a, ins, [40, 47, 52], STR, 1.2); pad(a, ins, [28, 40], CBASS, 1.0); n(a, CHOIR, 52, 80, max(0.5, ins - a), 0.12)
    stab(fv, DIM, 0.6); n(fv, TIMP, 35, 115, 0.8, 0.45)
    caper(ins, pu - 0.05, 0.7, 0.24, wood=False); pad(ins, pu, [40, 47, 52], WPAD, 0.5)
    wink(WT('court', 'stuck'), 0.8); doo(WT('court', 'seven'), 64, 0.8); n(WT('court', 'community'), BSN, 40, 100, 0.5, 0.26)
    stab(pu, EM, 0.55); pad(pu, b + 0.2, [40, 46, 52], TREM, 0.8)
@guard
def c_payoff(): # the caper faint, stops on "governments"; pings and a stab on "pointed"; a tremolo under the question; the final STING after "exam?"
    a = BS('payoff') - 0.05; gv = WT('payoff', 'governments'); an = WT('payoff', 'And'); po = WT('payoff', 'pointed'); wo = WT('payoff', 'Would'); lw = LASTW('payoff')
    cd = max(lw['s'] + 0.12, lw['e'] - 0.05)   # the sting lands as the last word finishes, so it never masks it
    caper(a, gv - 0.03, 0.7, 0.2); n(WT('payoff', 'hide'), CELESTA, 83, 85, 0.6, 0.18)
    stab(gv, DIM, 0.4); pad(an, cd, [40, 46, 52], TREM, 0.9); n(an, CELLO, 40, 85, max(0.5, cd - an), 0.26)
    stab(po, DIM, 0.55); n(po, TIMP, 40, 110, 0.5, 0.35)
    for k, w in enumerate(['pointed', 'straight', 'him']): ping(WT('payoff', w) + 0.03, 1.0 + 0.12 * k, 0.4 + 0.06 * k, f'payoff: ping on "{w}"')
    n(wo, CLAR, 64, 85, 0.4, 0.16); n(WT('payoff', 'taken'), CLAR, 67, 85, 0.5, 0.16)
    hit(cd, 0.9); stab(cd, EM, 0.75); n(cd, CHOIR, 64, 105, 2.0, 0.16); drum(cd, CRASH, 110, 0.22)
    [n(cd, p, k, 112, 2.6, gg) for p, k, gg in [(TBN, 28, 0.26), (TUBA, 28, 0.24), (HORN, 52, 0.18), (TPT, 71, 0.13)]]
    bigping(cd + 0.02, 0.6, low=True)

mix = reverb(out, SR, 1.6, 0.22)[: int(T_END * SR)]; mix /= np.abs(mix).max() + 1e-9
sf.write(f'{here}/music.wav', mix.astype(np.float32), SR)
mb = reverb(mot, SR, 1.4, 0.2)[: int(T_END * SR)]; mb /= np.abs(mb).max() + 1e-9
sf.write(f'{here}/motif.wav', mb.astype(np.float32), SR); print('music', round(len(mix) / SR, 1), 's + log-ping motif stem')
print('log pings:', PINGS)
