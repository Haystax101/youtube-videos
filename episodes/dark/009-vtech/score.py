"""Original suspense score for dark story 009 "The Toy Hack" (VTech). Music arm: suspense.
Writes two stems:
  music.wav   the score (GeneralUser GS orchestra via pipeline/sf2.py) with a tone-built TOY PIANO lead
  motif.wav   the signature MUSIC BOX (tone-built tines) for the children: innocent at first, warped and eerie at the
              photos, a twisted carol on Christmas Eve, and winding down like a spring at the ironic ending.
              mixep.py places it above the score (it is a story sound, not background music).
Cues: hook (cold sting + the warped music box), who (night pizz + toy piano), trick (a ticking pulse), kids (the pulse
builds, toy-piano lead), photos (dark tremolo, accelerating ostinato to a peak, then CUT to near silence before
"He could sell all of it."), turn (one low note, an uneasy rising figure), story (driving pulse, stab on "encryption"),
arrest (taiko march, hits on "raid" and "arrest"), print (a sly pizz walk), backlash (brass lift), fine (hit + trumpets),
end (the lullaby returns and runs down on "print").
Everything is keyed to beat ids and words (WT) with fallbacks, so a new timeline (Chatterbox) never breaks it.
Usage: python3 score.py EP_DIR -> EP_DIR/music.wav, EP_DIR/motif.wav"""
import sys, json, os, re, traceback, numpy as np, soundfile as sf
REPO = os.path.abspath(os.path.join(os.path.dirname(__file__), '../../..')); sys.path.insert(0, f'{REPO}/pipeline')
from sf2 import SoundFont, reverb
SR = 24000
here = sys.argv[1]

# ---------------- timing: beats by id, words by text, never a hard-coded second ----------------
tl = json.load(open(f'{here}/timeline.json')); B = tl['beats']
try: IDS = [b.get('id') for b in json.load(open(f'{here}/script.json'))['beats']]
except Exception: IDS = []
def _norm(s): return re.sub(r"[^a-z0-9]", '', s.lower())
def BI(key):
    if isinstance(key, int): return max(0, min(len(B) - 1, key))
    return max(0, min(len(B) - 1, IDS.index(key) if key in IDS else 0))
def BS(key): return B[BI(key)]['start']
def BE(key):
    b = B[BI(key)]; return b.get('end') or (b['words'][-1]['e'] if b['words'] else b['start'] + 1)
def _script_frac(bi, word, n):
    try:
        toks = [_norm(t) for t in ' '.join(l['text'] for l in json.load(open(f'{here}/script.json'))['beats'][bi]['lines']).split()]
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
out = np.zeros(int((T_END + 4) * SR)); box = np.zeros_like(out)
STR, TREM, PIZZ, CELLO, CBASS, TIMP, CHOIR, HORN, TBN, TPT, TUBA, CLAR, CELESTA, PIANO, TAIKO, HARP = 48, 44, 45, 42, 43, 47, 52, 60, 57, 56, 58, 71, 8, 0, 116, 46
def n(t, prog, key, vel, dur, gain=1.0, bank=0):
    if t is None or t < 0 or t > T_END: return
    a = F.note(prog, key, int(min(127, vel)), dur, bank=bank) * gain
    s = int(t * SR); e = min(len(out), s + len(a)); out[s:e] += a[: e - s]
def drum(t, key, vel, g): n(t, 0, key, vel, 0.3, g, bank=128)
def env(t, a, b, fade=0.3): return float(np.clip(min((t - a) / fade + 1, (b - t) / fade + 1), 0, 1))
def hz(k): return 440.0 * 2 ** ((k - 69) / 12)

# ---------------- tone-built instruments ----------------
def toy(key, dur=0.9, warp=0.0, seed=0):
    """toy piano: a struck metal rod (inharmonic partials, a bright fast-decaying top, a tiny hammer 'tok')"""
    L = int((dur + 0.6) * SR); t = np.arange(L) / SR; f = hz(key); rng = np.random.default_rng(seed)
    wob = 1 + warp * (0.012 * np.sin(2 * np.pi * 5.3 * t) + 0.02 * np.sin(2 * np.pi * 0.7 * t + rng.random() * 6))
    ph = 2 * np.pi * f * np.cumsum(wob) / SR; y = np.zeros(L)
    for r, a, d in [(1, 1.0, 1.4), (2.0, 0.22, 0.9), (3.98, 0.32, 0.35), (6.27, 0.14, 0.18), (9.1, 0.06, 0.09)]:
        if f * r < SR / 2.2: y += a * np.sin(ph * r + rng.random()) * np.exp(-t / (d * (0.6 + 0.4 * 440 / max(f, 220))))
    y += 0.25 * np.sin(2 * np.pi * 1800 * t) * np.exp(-t / 0.004)   # hammer tok (a tone, not noise)
    y *= np.minimum(1, t / 0.002) * np.clip((dur + 0.6 - t) / 0.3, 0, 1); return y
def tine(key, warp=0.0, seed=0, dur=2.2):
    """music box: a plucked steel tine (pure fundamental, a 5.4x and a high 'ting'), long ring"""
    L = int(dur * SR); t = np.arange(L) / SR; f = hz(key); rng = np.random.default_rng(seed + key)
    wob = 1 + warp * (0.018 * np.sin(2 * np.pi * 4.1 * t + rng.random() * 6) - 0.03 * t / dur)   # warp: wobble + sag
    ph = 2 * np.pi * f * np.cumsum(wob) / SR
    y = np.sin(ph) * np.exp(-t / 1.1) + 0.35 * np.sin(ph * 2.0 + 0.3) * np.exp(-t / 0.5) + 0.18 * np.sin(ph * 5.4) * np.exp(-t / 0.12)
    y += 0.12 * np.sin(2 * np.pi * min(f * 9.0, 9500) * t) * np.exp(-t / 0.02)
    y *= np.minimum(1, t / 0.0015) * np.clip((dur - t) / 0.4, 0, 1); return y
def put(buf, clip, t, g):
    if t is None or t < 0: return
    s = int(t * SR); e = min(len(buf), s + len(clip))
    if s < len(buf): buf[s:e] += clip[: e - s] * g
# the lullaby (original): D major, innocent. Eerie = the same contour in D minor with the 6th flattened, warped.
LULL = [(69, .5), (74, .5), (73, .5), (71, .5), (69, 1), (66, .5), (67, .5), (69, 1.5), (71, .5), (69, .5), (67, .5), (66, .5), (64, 1), (62, 2)]
EERIE = {73: 73, 71: 70, 66: 65, 64: 64}
def lullaby(a, b, beat=0.42, g=1.0, eerie=False, warp=0.0, stem=None, inst='tine', slow=0.0, oct=0, start=0):
    """play the lullaby from a until b (stops at b); slow > 0 makes each note longer (a spring running down)"""
    stem = box if stem is None else stem; t = a; k = start; i = 0
    while t < b - 0.05:
        key, d = LULL[k % len(LULL)]; key = (EERIE.get(key, key) if eerie else key) + oct
        c = tine(key, warp, seed=k) if inst == 'tine' else toy(key, d * beat * 1.6, warp, seed=k)
        put(stem, c, t, 0.32 * g * env(t, a, b, 0.25))
        if inst == 'tine' and d >= 1: put(stem, tine(key - 12 if not eerie else key - 11, warp, seed=k + 50), t, 0.12 * g)  # a lower tine on long notes
        t += d * beat * (1 + slow * i); k += 1; i += 1
def hit(t, g=1.0):
    n(t, TIMP, 38, 125, 0.9, 0.9 * g); drum(t, 36, 120, 0.5 * g)
    for k in [26, 38, 45]: n(t, TBN, k, 112, 0.8, 0.3 * g)
def stab(t, ch, g=1.0):
    for k in ch: n(t, TBN, k - 12, 110, 0.5, 0.26 * g); n(t, HORN, k, 105, 0.5, 0.22 * g); n(t, STR, k + 12, 105, 0.35, 0.18 * g)
def pad(a, b, ch, prog=STR, g=1.0, oct=0):
    if b - a > 0.2:
        for k in ch: n(a, prog, k + oct, 80, max(0.3, b - a), 0.16 * g)
def pulse(a, b, bpm, keys, g=1.0, prog=STR, accel=0.0, drums=False):
    """eighth-note string ostinato with a bass on each bar and timpani on the downbeat; accel speeds it up toward b"""
    t = a; i = 0
    while t < b:
        x = (t - a) / max(0.1, b - a); s = 60 / (bpm * (1 + accel * x)) / 2
        e = env(t, a, b, 0.1); k = keys[(i // 8) % len(keys)]
        n(t, prog, k, 95 if i % 2 == 0 else 70, s * 0.8, 0.26 * e * g)
        if i % 4 == 0: n(t, CBASS, k - 12, 100, s * 3, 0.3 * e * g)
        if i % 8 == 0: n(t, TIMP, k - 12 if k - 12 > 35 else k, 90, 0.3, 0.25 * e * g)
        if drums and i % 4 == 2: drum(t, 38, 70, 0.12 * e * g)
        t += s; i += 1
def ticks(a, b, step, keys, g=1.0, prog=PIZZ):
    for k, t in enumerate(np.arange(a, b, step)): n(t, prog, keys[k % len(keys)], 80, 0.2, 0.24 * g * env(t, a, b, 0.2))
def toyline(a, b, notes, step, g=1.0, warp=0.0):
    """the toy-piano lead in the score: sparse notes on a grid"""
    t = a; k = 0
    while t < b - 0.1:
        key = notes[k % len(notes)]
        if key: put(out, toy(key, step * 1.5, warp, seed=k), t, 0.5 * g * env(t, a, b, 0.3))
        t += step; k += 1

# ---------------- cues ----------------
@guard
def c_hook():   # cold open: a low hit, tremolo D minor, the warped music box under "children's photos", a stab on "fault"
    a, b = 0.05, BS('who') - 0.15
    hit(a, 0.7); pad(a, b, [38, 45, 50], TREM, 1.1); n(a, CHOIR, 50, 90, b - a, 0.14)
    lullaby(WT('hook', 'children'), WT('hook', 'Then'), 0.36, 0.9, eerie=True, warp=1.0)
    stab(WT('hook', 'fault'), [50, 53, 56], 0.8); n(WT('hook', 'fault'), TIMP, 38, 110, 1.0, 0.5)
@guard
def c_who():    # night: a slow pizz walk, celesta and toy piano dotting the dark; the music box's innocent tune on "little kids"
    a, b = BS('who') - 0.05, BS('trick') - 0.05
    pad(a, b, [38, 45, 50], STR, 0.9); ticks(a, b, 0.6, [38, 45, 41, 45], 1.0)
    toyline(a + 0.6, WT('who', 'giant'), [74, 0, 77, 0, 76, 0, 69, 0], 0.6, 0.8)
    lullaby(WT('who', 'toys'), b + 0.4, 0.40, 0.8)
@guard
def c_trick():  # a ticking pulse starts on the line of code; a muted stab when the site "runs it"
    a, b = BS('trick') - 0.05, BS('kids') - 0.05; c = WT('trick', 'code')
    pad(a, c, [38, 45, 50], STR, 0.8); ticks(a, c, 0.3, [62, 65, 69, 65], 0.8)
    pulse(c, b, 100, [50, 50, 49, 50], 0.7, TREM)
    stab(WT('trick', 'runs'), [50, 53, 57], 0.45); put(out, toy(81, 1.0), WT('trick', 'answering'), 0.4)
@guard
def c_kids():   # the database pours out: the pulse builds, the toy piano plays the lullaby over it
    a, b = BS('kids') - 0.05, BS('photos') - 0.05; c = WT('kids', 'children')
    pulse(a, c, 112, [50, 50, 48, 46], 0.9, STR, accel=0.15)
    pulse(c, b, 126, [50, 46, 48, 45], 1.0, STR, drums=True)
    lullaby(c, b, 0.30, 0.9, stem=out, inst='toy', oct=0)
    stab(WT('kids', 'five'), [50, 53, 57], 0.5); stab(WT('kids', 'six'), [46, 50, 53], 0.6)
@guard
def c_photos(): # darker: tremolo and a flattened 6th; the downloads accelerate to a peak; then the music stops dead
    a = BS('photos') - 0.05; d = WT('photos', 'downloads'); stop = LASTW('photos')['e'] - 0.05
    pad(a, d, [38, 46, 50], TREM, 1.2); n(WT('photos', 'worse'), CHOIR, 46, 100, 2.5, 0.22); stab(WT('photos', 'worse'), [50, 53, 58], 0.6)
    toyline(WT('photos', 'Photos'), d, [74, 0, 70, 0, 69, 0, 65, 0], 0.45, 0.9, warp=1.0)
    pulse(d, stop, 120, [50, 51, 50, 51], 1.15, STR, accel=0.6, drums=True); pad(d, stop, [38, 50], TREM, 1.3)
    for k in range(4): n(stop - 1.2 + k * 0.3, TIMP, 38, 80 + k * 12, 0.3, 0.3 + 0.1 * k)
@guard
def c_turn():   # near-silence; then one low note on "Instead", an uneasy rising figure as he emails the reporter
    i = WT('turn', 'Instead'); b = BS('story') - 0.05
    n(i - 0.05, PIANO, 26, 90, 2.0, 0.6); n(i - 0.05, CELLO, 38, 85, 2.0, 0.35)
    pad(i + 0.3, b, [41, 48, 53, 57], STR, 0.9)
    for k, key in enumerate([65, 69, 72, 74, 76]): put(out, toy(key, 0.8), WT('turn', 'emails') + k * 0.22, 0.35)
    ticks(WT('turn', 'sends'), b, 0.45, [53, 60, 57, 60], 0.8)
    pad(WT('turn', 'world'), b, [50, 53, 56], TREM, 0.8)
@guard
def c_story():  # the story breaks: a driving pulse, a stab on "encryption", a falling line as the app store shuts
    a, b = BS('story') - 0.05, BS('arrest') - 0.05; v = WT('story', 'VTech')
    pulse(a, v, 120, [50, 48, 46, 48], 1.0, STR, drums=True)
    hit(WT('story', 'encryption'), 0.6); stab(WT('story', 'encryption'), [50, 53, 56], 0.8)
    for k, key in enumerate([62, 60, 58, 57, 55, 53, 50]): n(v + k * 0.22, PIZZ, key, 95, 0.3, 0.35)
    pad(v, b, [38, 45], STR, 0.8)
@guard
def c_arrest(): # the raid: a taiko march, hits on "raid" and "arrest", a hanging chord for "never publicly named"
    a, b = BS('arrest') - 0.05, BS('print') - 0.05; h = WT('arrest', 'let')
    hit(WT('arrest', 'raid'), 0.9); stab(WT('arrest', 'raid'), [50, 53, 57], 0.7)
    t = a; i = 0
    while t < h:
        drum(t, 41 if i % 4 else 36, 100, 0.3)
        if i % 2 == 0: n(t, TAIKO, 36, 100, 0.3, 0.25)
        t += 60 / 112 / 2; i += 1
    pulse(a, h, 112, [38, 38, 37, 38], 0.8, TBN)
    hit(WT('arrest', 'arrest'), 1.1); stab(WT('arrest', 'arrest'), [50, 53, 56, 59], 1.0)
    pad(h, b, [38, 44, 50], TREM, 1.0); put(out, toy(74, 1.4, 1.0), WT('arrest', 'named'), 0.4)
@guard
def c_print():  # Christmas Eve in the boardroom: a sly pizz walk, sleigh-bell-ish celesta, sour stab on "blame"
    a, b = BS('print') - 0.05, BS('backlash') - 0.05; q = 60 / 104
    walk = [38, 41, 43, 44, 45, 44, 43, 41]; t = a; i = 0
    while t < b - 0.3:
        e = env(t, a, b, 0.2); n(t, PIZZ, walk[i % 8], 100, q * 0.8, 0.42 * e); n(t, CBASS, walk[i % 8] - 12, 90, q * 0.7, 0.16 * e)
        n(t + q / 2, CELESTA, [86, 89][i % 2], 70, 0.2, 0.12 * e); t += q; i += 1
    n(WT('print', 'quietly'), CLAR, 62, 90, 1.2, 0.3); n(WT('print', 'strangers'), CLAR, 63, 90, 1.0, 0.3)
    stab(WT('print', 'blame'), [50, 53, 56], 0.9)
@guard
def c_backlash():   # the watchdog hits back: a brass lift, firm chords, a major resolve on "not the parents"
    a, b = BS('backlash') - 0.05, BS('fine') - 0.05; h = WT('backlash', 'hits')
    pulse(a, h, 120, [50, 52], 0.8)
    hit(h, 0.8); stab(h, [50, 54, 57], 1.0)
    for k, key in enumerate([62, 66, 69, 74]): n(h + k * 0.16, TPT, key, 105, 0.7, 0.24)
    pad(h + 0.6, WT('backlash', 'not'), [50, 54, 57], STR, 1.0); pad(WT('backlash', 'not'), b, [43, 50, 55, 59], STR, 1.1)
@guard
def c_fine():   # the fine: a low brass hit on "fine", trumpets, a rising pulse on "first ever case"
    a, b = BS('fine') - 0.05, BS('end') - 0.05; f = WT('fine', 'fine')
    pad(a, f, [38, 45, 50], STR, 0.8); hit(f, 1.0); stab(f, [50, 53, 57], 1.0)
    for k, key in enumerate([62, 65, 69, 74]): n(f + 0.4 + k * 0.18, TPT, key, 108, 0.8, 0.26)
    pulse(WT('fine', 'first'), b, 120, [50, 52, 53, 55], 0.9)
@guard
def c_end():    # the lesson: a calm pad; the lullaby returns innocent on "built toys", then runs down like a spring on "small print"
    a, end = BS('end') - 0.05, T_END - 0.9; v = WT('end', 'VTech'); s = WT('end', 'small')
    pad(a, v, [38, 45, 50], STR, 0.8); ticks(a, v, 0.6, [38, 45, 41, 45], 0.8)
    pad(v, end, [38, 45, 50, 54], STR, 0.9)
    lullaby(v, s, 0.42, 1.0)
    lullaby(s - 0.2, end + 1.5, 0.42, 1.0, eerie=True, warp=1.0, slow=0.35, start=8)
    n(end - 0.2, TIMP, 38, 100, 1.0, 0.4); n(end - 0.2, CELLO, 38, 90, 1.8, 0.3)

mix = reverb(out, SR, 1.6, 0.22)[: int(T_END * SR)]; mix /= np.abs(mix).max() + 1e-9
sf.write(f'{here}/music.wav', mix.astype(np.float32), SR)
mb = reverb(box, SR, 1.8, 0.3)[: int(T_END * SR)]; mb /= np.abs(mb).max() + 1e-9
sf.write(f'{here}/motif.wav', mb.astype(np.float32), SR); print('music', round(len(mix) / SR, 1), 's + music-box motif stem')
