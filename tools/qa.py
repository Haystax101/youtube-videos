"""Quality gate: run every automatic check on a finished video before it goes to george.

Usage:
  python3 tools/qa.py EP_DIR [--video FILE] [--page PAGE.html] [--stems a.wav,b.wav] [--fix]
  python3 tools/qa.py VIDEO.mp4            (just the picture and sound checks, no episode files)

EP_DIR is an episode or set-video folder. The video defaults to EP/video.mp4 (or the newest .mp4 there).
Checks (each one PASS / WARN / FAIL):
  black      tools/check_frames.py: one-frame black tiles = FAIL (--fix patches 1-3 frame tiles into
             VIDEO.fixed.mp4 with the original audio, and re-checks it)
  dark       longer dark stretches = WARN (a dark shot on purpose, or the camera inside a wall/prop)
  guard      frames the renderer could not get clean after retries (EP/frame_guard.json, written by
             pipeline/frame_guard.cjs)
  freeze     ffmpeg freezedetect: picture not changing for 2+ s (a hung page or a stalled camera)
  loudness   ffmpeg ebur128: integrated -14 LUFS +/- 1.5 (YouTube's level), true peak <= -1 dBTP
  clipping   tools/audio_check.py on the final audio, plus static in any --stems (music/SFX stems)
  hiss       tools/hiss_scan.py on the final audio: 1 s+ runs of broadband noise (the "static" george heard)
  flicker    tools/check_flicker.py: one-frame pops (z-fighting, flashing facades, swimming shadows); the worst
             isolated ones go to EP/qa/flicker.jpg (before / pop / after) for the Claude review
  vanish     tools/check_vanish.py: labels, captions, cards or props that blink out for a frame and come back
             (also when it alternates every other frame); strip in EP/qa/vanish.jpg
  silence    ffmpeg silencedetect: dead air of 1.2 s+ inside the video
  balance    if EP/voice.wav exists: narration vs everything else under it (want >= 8 LU louder)
  length     portrait videos: warn outside 20-180 s (no target: as long as the story needs, george 28 Dec)
  motion     tools/check_still.py on Shorts: share of the time when no person or prop moves and the camera does not travel (george, 29 Dec:
             count characters and props, "not just camera"); aim under 20 %, WARN above it or on a quiet stretch over 3 s, FAIL above 30 % on
             Shorts from the rulebook on (thresholds are Claude's, from 21 of our videos); the quiet moments are drawn in EP/qa/quiet.jpg
  bright     tools/check_bright.py on Shorts: shots lit so brightly they look faded (lifted blacks, weak colour, or big blown-white
             areas) for 1 s+ (george, 1 Jan 2027, on 074); FAIL from episodes/082 and on Sluth, WARN before; frames in EP/qa/bright.jpg
  rules      tools/check_rules.py: the RULEBOOK.md rules a script, page or mix can break (opening, sources, ending, voices, music,
             banned recordings, moving mouths); FAIL from episodes/065 and episodes/dark/031 on, WARN before
  continuity tools/set_check.cjs on the page (--page, or the one .html in EP_DIR; needs window.SETCHECK)
  look       episodes/026+ and episodes/dark/026+: the page uses the Ricks look (prototypes/ricks-look/README.md) = FAIL if a piece is missing
  steady     tools/check_steady.cjs on pages with rigged 3D people: joints that jump in a frame, whirring legs, hands that
             miss their prop (george, 28 Dec: the first 3D people clip glitched)
  overlap    tools/check_overlap.cjs on the same page (needs window.QA): characters through each other, heads
             or bodies inside props and furniture, from any camera that films them; FAIL if found, and FAIL
             if a set page has neither hook (then nothing checked it)
  contact    tools/check_contact.cjs on the same page: legs and arms through seats, sheets, walls, floors, and things that stick
             out of what they were put into (george, 28 Dec); close-ups of every fault in EP/qa/faults.jpg and of the
             legs in every shot in EP/qa/legs.jpg for the Claude review
  voices     tools/check_voices.py: every character's voice fits the man or woman on screen (script.json "cast"), by a listening model and by pitch
  hold       tools/check_hold.cjs on the page: props floating, or near a hand that does not hold them. A Blender Short (film.py, no page) is measured
             by `film.py hold` instead, which leaves EP/hold.json; missing or older than film.py = FAIL. (Both george, 1 Jan 2027. FAIL on Moss Films
             and from episodes/082 on, WARN before)
Then it writes EP/qa/contact.jpg (frames across every beat in timeline.json, about one per 1.5 s, else one
per second; each labelled with its time) for the Claude review in .claude/skills/qa-video, and EP/qa/qa.json.
Exit code 1 if anything FAILs. WARNs need a look but don't block delivery."""
import hashlib, json, os, re, subprocess, sys
import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
a = sys.argv[1:]
if not a or a[0] in ('-h', '--help'): print(__doc__); sys.exit(0)
opt = lambda k, d=None: a[a.index(k) + 1] if k in a else d
target = os.path.abspath(a[0])
if os.path.isdir(target):
    ep = target; video = opt('--video')
    if not video:
        mp4s = sorted((f for f in os.listdir(ep) if f.endswith('.mp4') and not f.endswith('.fixed.mp4')), key=lambda f: os.path.getmtime(os.path.join(ep, f)))
        video = os.path.join(ep, 'video.mp4') if os.path.exists(os.path.join(ep, 'video.mp4')) else (os.path.join(ep, mp4s[-1]) if mp4s else None)
else:
    ep, video = None, target
if not video or not os.path.exists(video): print('no video found; pass --video FILE'); sys.exit(2)
out_dir = os.path.join(ep, 'qa') if ep else os.path.splitext(video)[0] + '_qa'
os.makedirs(out_dir, exist_ok=True)
results = []

def add(name, status, detail): results.append({'check': name, 'status': status, 'detail': detail}); print(f'[{status:4}] {name:10} {detail}')
def run(cmd, **kw): return subprocess.run(cmd, capture_output=True, text=True, **kw)
def ff(*args): return run(['ffmpeg', '-hide_banner', '-nostats', *args]).stderr
def probe(path):
    j = json.loads(run(['ffprobe', '-v', 'error', '-show_streams', '-show_format', '-of', 'json', path]).stdout)
    v = next((s for s in j['streams'] if s['codec_type'] == 'video'), None); au = next((s for s in j['streams'] if s['codec_type'] == 'audio'), None)
    return float(j['format']['duration']), v, au
def tail(s, n=6): return ' | '.join(l.strip() for l in s.strip().splitlines()[-n:])

dur, vs, aus = probe(video)
W, H = int(vs['width']), int(vs['height'])
fps = eval(vs.get('avg_frame_rate', '30/1').replace('/0', '/1')) or 30
print(f'{video}: {W}x{H} {fps:.0f} fps, {dur:.2f} s, audio {"yes" if aus else "NO"}')

# ---- pictures
def black_check(path):
    r = run([sys.executable, os.path.join(ROOT, 'tools', 'check_frames.py'), path, '--fps', str(round(fps))])
    return r.returncode, r.stdout
def luma_at(path, t):
    r = subprocess.run(['ffmpeg', '-loglevel', 'error', '-ss', f'{max(0, t):.3f}', '-i', path, '-frames:v', '1', '-vf', 'scale=54:96', '-pix_fmt', 'gray', '-f', 'rawvideo', '-'], capture_output=True)
    return float(np.frombuffer(r.stdout, np.uint8).mean()) if r.stdout else 0.0
def classify(txt, path=video):
    """check_frames ranges of 1-3 frames between two bright frames are glitches (FAIL). A short range next to
    dark frames is a fade/dip to black, and longer dark stretches are usually a dark shot on purpose (night,
    x-ray, inside a mouth) or the camera inside geometry: WARN, look at them."""
    short, long_ = [], []
    for s_, e_, d_ in re.findall(r'([\d.]+)-\s*([\d.]+)s\s+dark (\d+)%', txt):
        s_, e_ = float(s_), float(e_); lab = f'{s_:.2f}-{e_:.2f}s ({d_}% dark)'
        if e_ - s_ < 3.5 / fps and min(luma_at(path, s_ - 1 / fps), luma_at(path, e_ + 1 / fps)) > 35: short.append(lab)
        else: long_.append(lab)
    return short, long_
def report_black(txt, prefix='', path=video):
    short, long_ = classify(txt, path)
    if short: add('black', 'FAIL', prefix + 'one-frame black glitch at ' + ', '.join(short) + ' -> rerun with --fix, or re-render those chunks')
    elif not long_: add('black', 'PASS', prefix + 'no dark patches or black tiles')
    if long_: add('dark', 'WARN', 'dark stretch at ' + ', '.join(long_) + ': fine if the shot is meant to be dark, a bug if the camera is inside a wall or prop')
    return bool(short)
code, txt = black_check(video); video_for_rest = video
short, _ = classify(txt)
if short and '--fix' in a:
    fixed = os.path.splitext(video)[0] + '.fixed.mp4'
    run([sys.executable, os.path.join(ROOT, 'tools', 'check_frames.py'), video, '--fps', str(round(fps)), '--fix', fixed])
    if os.path.exists(fixed):
        # the patched file has no audio: put the original audio back
        muxed = fixed + '.mux.mp4'
        run(['ffmpeg', '-y', '-loglevel', 'error', '-i', fixed, '-i', video, '-map', '0:v', '-map', '1:a?', '-c', 'copy', '-shortest', muxed]); os.replace(muxed, fixed)
        _, txt = black_check(fixed); video_for_rest = fixed
        report_black(txt, f'patched -> {os.path.basename(fixed)} (deliver that file). ', fixed)
    else: report_black(txt)
else: report_black(txt)

guard = os.path.join(ep, 'frame_guard.json') if ep else None
if guard and os.path.exists(guard):
    g = json.load(open(guard)); bad = [x for x in g.get('unresolved', [])]
    add('guard', 'WARN' if bad else 'PASS', (f'{len(bad)} frame(s) still flagged after retries at ' + ', '.join(f"{x['t']:.2f}s" for x in bad[:10]) + ' (genuine dark shot, or a glitch: check them)') if bad else f"{g.get('retried', 0)} glitch frame(s) re-rendered clean")

fz = ff('-i', video_for_rest, '-vf', 'freezedetect=n=0.001:d=2', '-map', '0:v', '-f', 'null', '-')
starts = [float(x) for x in re.findall(r'freeze_start: ([\d.]+)', fz)]; durs = [float(x) for x in re.findall(r'freeze_duration: ([\d.]+)', fz)]
ends_open = len(starts) > len(durs)
spans = [f'{s:.1f}s for {d:.1f}s' for s, d in zip(starts, durs)] + ([f'{starts[-1]:.1f}s to the end'] if ends_open else [])
add('freeze', 'WARN' if spans else 'PASS', ('picture frozen at ' + ', '.join(spans) + ' (fine for a held end card, not mid-story)') if spans else 'picture keeps moving')

# ---- sound
if not aus: add('audio', 'FAIL', 'video has no audio track')
else:
    wav = os.path.join(out_dir, 'final.wav')
    run(['ffmpeg', '-y', '-loglevel', 'error', '-i', video_for_rest, '-vn', '-ac', '2', '-ar', '48000', wav])
    eb = ff('-i', wav, '-af', 'ebur128=peak=true', '-f', 'null', '-')
    summ = eb[eb.rfind('Summary:'):]
    I = float(re.search(r'I:\s+(-?[\d.]+) LUFS', summ).group(1)); TP = float(re.search(r'Peak:\s+(-?[\d.inf]+) dBFS', summ).group(1))
    st = 'PASS' if abs(I + 14) <= 1.5 and TP <= -0.9 else ('WARN' if abs(I + 14) <= 3 and TP <= 0 else 'FAIL')
    add('loudness', st, f'{I:.1f} LUFS, true peak {TP:.1f} dBTP (want -14 +/- 1.5, <= -1)' + ('' if st == 'PASS' else ' -> fix: ffmpeg loudnorm=I=-14:TP=-1.5 two-pass on the mix'))
    stems = [s for s in (opt('--stems', '') or '').split(',') if s]
    r = run([sys.executable, os.path.join(ROOT, 'tools', 'audio_check.py'), wav, *stems])
    add('clipping', 'FAIL' if r.returncode else 'PASS', tail(r.stdout, 1 + len(stems)).replace('final.wav: ', ''))
    r = run([sys.executable, os.path.join(ROOT, 'tools', 'hiss_scan.py'), wav])
    n = re.search(r': (\d+) noisy', r.stdout)
    add('hiss', 'FAIL' if r.returncode else 'PASS', (f'{n.group(1)} noisy window(s) in 1 s+ runs: ' + ', '.join(re.findall(r'^\s+([\d.]+s)', r.stdout, re.M)[:12]) + ' -> find the SFX/clip there') if r.returncode else 'no broadband static')
    sd = ff('-i', wav, '-af', 'silencedetect=n=-45dB:d=1.2', '-f', 'null', '-')
    ss = [float(x) for x in re.findall(r'silence_start: (-?[\d.]+)', sd)]; se = [float(x) for x in re.findall(r'silence_end: ([\d.]+)', sd)]
    gaps = [(s, e) for s, e in zip(ss, se) if s > 0.3 and e < dur - 0.3]
    add('silence', 'WARN' if gaps else 'PASS', ('dead air at ' + ', '.join(f'{s:.1f}-{e:.1f}s' for s, e in gaps)) if gaps else 'no dead air')
    voice = os.path.join(ep, 'voice.wav') if ep else None
    if voice and os.path.exists(voice):
        # fit voice into the mix by least squares; whatever is left is music + SFX
        import soundfile as sf
        v, sr = sf.read(voice, always_2d=True); v = v.mean(1)
        m, _ = sf.read(wav, always_2d=True); m = m.mean(1)
        if sr != 48000: v = np.interp(np.arange(int(len(v) * 48000 / sr)) * sr / 48000, np.arange(len(v)), v)
        n_ = min(len(v), len(m)); v, m = v[:n_], m[:n_]
        g = float(np.dot(v, m) / (np.dot(v, v) + 1e-12)); bed = m - g * v
        def lufs(x):
            p = os.path.join(out_dir, '_tmp.wav'); sf.write(p, x.astype(np.float32), 48000)
            s = ff('-i', p, '-af', 'ebur128', '-f', 'null', '-'); os.remove(p)
            return float(re.findall(r'I:\s+(-?[\d.]+) LUFS', s)[-1])
        corr = float(np.corrcoef(g * v, m)[0, 1]) if n_ > 1 else 0
        if corr < 0.3: add('balance', 'WARN', f'voice.wav does not line up with the final mix (corr {corr:.2f}); skipped')
        else:
            lv, lb = lufs(g * v), lufs(bed); d = lv - lb
            add('balance', 'PASS' if d >= 8 else ('WARN' if d >= 5 else 'FAIL'), f'narration {lv:.1f} LUFS, music+SFX {lb:.1f} LUFS: voice {d:.1f} LU on top (want >= 8)')

# ---- flicker: one-frame pops (z-fighting, shadow swim, flashing facades, strobing wheels)
r = run([sys.executable, os.path.join(ROOT, 'tools', 'check_flicker.py'), video_for_rest, '600'])
ev = [(float(t), int(n)) for t, n in re.findall(r'^([\d.]+) n=(\d+)', r.stdout, re.M)]
ts = {round(t * 30) for t, _ in ev}
iso = sorted([(t, n) for t, n in ev if round(t * 30) - 1 not in ts and round(t * 30) + 1 not in ts], key=lambda x: -x[1])
if iso:
    from PIL import Image, ImageDraw
    rows = []
    for t, n in iso[:6]:   # previous / popping / next frame, pops in magenta on the middle one
        k = round(t * 30)
        raw = subprocess.run(['ffmpeg', '-loglevel', 'error', '-ss', f'{(k - 1) / fps - 0.001:.3f}', '-i', video_for_rest, '-frames:v', '3', '-vf', 'scale=270:480', '-pix_fmt', 'rgb24', '-f', 'rawvideo', '-'], capture_output=True).stdout
        if len(raw) < 3 * 270 * 480 * 3: continue
        F3 = np.frombuffer(raw, np.uint8).reshape(3, 480, 270, 3); G = F3.astype(np.float32).mean(3)
        m = (np.abs(G[1] - G[0]) > 25) & (np.abs(G[1] - G[2]) > 25) & (np.abs(G[0] - G[2]) < 10)
        mid = F3[1].copy(); mid[m] = [255, 0, 255]
        row = Image.fromarray(np.concatenate([F3[0], mid, F3[2]], 1)); ImageDraw.Draw(row).text((280, 6), f'{t:.2f}s pops {n}', fill=(255, 0, 255)); rows.append(row)
    if rows:
        strip = Image.new('RGB', (810, 480 * len(rows))); [strip.paste(rw, (0, 480 * i)) for i, rw in enumerate(rows)]
        strip.save(os.path.join(out_dir, 'flicker.jpg'), quality=85)
    big = [(t, n) for t, n in iso if n > 5000]   # > ~4% of the picture popping for one frame: a field or wall vanished
    add('flicker', 'FAIL' if big else 'WARN', (f'{len(big)} big one-frame pop(s) at ' + ', '.join(f'{t:.2f}s' for t, _ in big[:6]) + ' (z-fighting / a surface vanishing: see the No glitching in motion rules in make-set-video). ' if big else '') + f'{len(iso)} one-frame pop(s), worst at ' + ', '.join(f'{t:.2f}s' for t, _ in iso[:8]) + ' -> look at qa/flicker.jpg (before / pop / after): a flashing facade, vanishing ground or swimming shadow is a FAIL; snow, sparks or a cut are fine')
else: add('flicker', 'PASS', f'no isolated one-frame pops ({len(ev)} frames with sustained motion like particles)')

# ---- labels / cards / props vanishing for a frame (check_flicker masks the label bands; this doesn't)
r = run([sys.executable, os.path.join(ROOT, 'tools', 'check_vanish.py'), video_for_rest, '--strip', os.path.join(out_dir, 'vanish.jpg')])
rng_ = re.findall(r'^\s*([\d.]+)-\s*([\d.]+)s\s+worst ([\d.]+)s\s+(\d+) px', r.stdout, re.M)
big = [x for x in rng_ if int(x[3]) > 1500]
if big: add('vanish', 'FAIL', 'labels/cards blink out at ' + ', '.join(f'{float(a_):.1f}-{float(b_):.1f}s' for a_, b_, _, _ in big[:8]) + ' -> qa/vanish.jpg (vanished edges in green); usually two overlays fighting (z-order / depthTest on label planes) or a label toggled every other frame')
elif rng_: add('vanish', 'WARN', f'{len(rng_)} small blink(s) at ' + ', '.join(f'{float(w):.1f}s' for _, _, w, _ in rng_[:8]) + ' -> qa/vanish.jpg: an eye blink or a light is fine, a label or prop is not')
else: add('vanish', 'PASS', 'nothing blinks out for a frame')

# ---- length (Shorts)
if H > W and dur < 180: add('length', 'PASS' if 20 <= dur <= 180 else 'WARN', f'{dur:.1f} s (no target length: as long as the story needs)')

# ---- faded pictures (george, 29 Dec 2026: "lighting is too bright / faded"): how many seconds have a middle grey brighter than 0.62.
# The Shorts he liked score 0-15%; 062, 063 and 064 score 45-58%.
if H > W:
    import numpy as np
    raw_ = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', video_for_rest, '-vf', 'fps=1,scale=108:192:flags=area', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], capture_output=True).stdout
    y_ = np.frombuffer(raw_, np.uint8).reshape(-1, 108 * 192, 3) @ np.array([.2126, .7152, .0722]) / 255; med_ = np.median(y_, 1); pale_ = [i_ for i_, m_ in enumerate(med_) if m_ > 0.62]
    share_ = 100 * len(pale_) / max(1, len(med_))
    add('faded', 'WARN' if share_ > 30 else 'PASS', f'{share_:.0f}% of the seconds are pale (at most 30)' + (': lower the exposure and the soft light at ' + ', '.join(f'{i_}s' for i_ in pale_[:12]) if share_ > 30 else ''))

# ---- motion and rulebook (Shorts)
sys.path.insert(0, os.path.join(ROOT, 'tools'))
import check_rules  # noqa: E402
new_short = bool(ep) and check_rules.enforced(ep)
if ep and H > W and check_rules.where(ep):
    try:
        import check_still
        r_, F_, mv_ = check_still.check(video_for_rest); v_ = check_still.verdict(r_)
        if v_ != 'PASS': check_still.sheet(video_for_rest, r_, F_, mv_, os.path.join(out_dir, 'quiet.jpg'))
        add('motion', 'WARN' if v_ == 'FAIL' and not new_short else v_, f"nothing happens for {r_['quiet_pct']}% of the time (aim under {check_still.AIM}, at most {check_still.LIMIT}), longest quiet stretch {r_['longest']} s: record as experiment.vars.quiet_pct"
            + ('' if v_ == 'PASS' else '; make someone or something move at ' + ', '.join(f'{a_}-{b_}s' for a_, b_ in r_['runs'][:6]) + ' (quiet.jpg)'))
    except ImportError: add('motion', 'FAIL' if new_short else 'WARN', 'not measured: pip install opencv-python-headless (setup.sh does it)')
    try:
        import check_bright
        w_ = check_rules.where(ep); bright_fail = bool(w_) and (w_[0] == 'dark' or w_[1] >= 82)
        runs_b, F_b = check_bright.check(video_for_rest)
        if runs_b: check_bright.sheet(video_for_rest, runs_b, F_b, os.path.join(out_dir, 'bright.jpg'))
        add('bright', ('FAIL' if bright_fail else 'WARN') if runs_b else 'PASS',
            ('lit so brightly it looks faded at ' + ', '.join(f"{r['start']}-{r['end']}s ({r['why']})" for r in runs_b[:6]) + ' -> bright.jpg; lower that shot\'s exposure or env light, darken a white wall or sky') if runs_b else 'no washed-out shots')
    except Exception as e_: add('bright', 'WARN', f'not measured: {e_}')
    broken = check_rules.check(ep)
    add('rules', 'FAIL' if any(l_ == 'FAIL' for l_, _ in broken or []) else ('WARN' if broken else 'PASS'), ' | '.join(t_ for _, t_ in broken) if broken else 'follows every RULEBOOK.md rule the script, page and mix can be checked for')

def close_ups(items, name):
    """Zoomed squares from the video, 5 a row: (time, x, y in -1..1 screen units, size as a share of the width, label, ring the spot?)."""
    from PIL import Image, ImageDraw
    path = os.path.join(out_dir, name); tiles = []
    if os.path.exists(path): os.remove(path)
    for t, x, y, size, lab, ring in items:
        side = int(min(W, H) * min(1, size)) // 2 * 2; cx, cy = (x + 1) / 2 * W, (1 - y) / 2 * H
        x0, y0 = int(max(0, min(W - side, cx - side / 2))), int(max(0, min(H - side, cy - side / 2)))
        raw = subprocess.run(['ffmpeg', '-loglevel', 'error', '-ss', f'{min(t, dur - 0.1):.3f}', '-i', video_for_rest, '-frames:v', '1', '-vf', f'crop={side}:{side}:{x0}:{y0},scale=380:380', '-pix_fmt', 'rgb24', '-f', 'rawvideo', '-'], capture_output=True).stdout
        if len(raw) < 380 * 380 * 3: continue
        im = Image.frombytes('RGB', (380, 380), raw[:380 * 380 * 3]); d = ImageDraw.Draw(im); q = 380 / side
        if ring: d.ellipse([(cx - x0) * q - 34, (cy - y0) * q - 34, (cx - x0) * q + 34, (cy - y0) * q + 34], outline=(255, 0, 255), width=4)
        d.rectangle([0, 0, 380, 16], fill=(0, 0, 0)); d.text((5, 2), lab, fill=(255, 255, 255)); tiles.append(im)
    if not tiles: return
    out = Image.new('RGB', (5 * 384, (len(tiles) + 4) // 5 * 384), (24, 24, 24))
    for i, im in enumerate(tiles): out.paste(im, (i % 5 * 384, i // 5 * 384))
    out.save(path, quality=88)

# ---- continuity
page = opt('--page')
if not page and ep:   # a set-video folder holds exactly one page: check it without being asked
    htmls = [f for f in os.listdir(ep) if f.endswith('.html')]
    if len(htmls) == 1: page = os.path.join(ep, htmls[0])
if page:
    nenv = {**os.environ, 'NODE_PATH': run(['npm', 'root', '-g']).stdout.strip()}
    r = run(['node', os.path.join(ROOT, 'tools', 'set_check.cjs'), os.path.abspath(page), '0.1'], env=nenv)
    if r.returncode != 2: add('continuity', 'PASS' if r.returncode == 0 else 'FAIL', tail(r.stdout, 8))
    o = run(['node', os.path.join(ROOT, 'tools', 'check_overlap.cjs'), os.path.abspath(page), '0.1'], env=nenv)
    if o.returncode == 2 and r.returncode == 2:
        add('overlap', 'FAIL', 'the page has neither window.QA nor window.SETCHECK, so nothing checked that characters and props stay out of each other; add the one-line window.QA hook (tools/check_overlap.cjs header)')
    elif o.returncode != 2:
        if ep: os.makedirs(os.path.join(ep, 'qa'), exist_ok=True); open(os.path.join(ep, 'qa', 'overlap.txt'), 'w').write(o.stdout)
        add('overlap', 'PASS' if o.returncode == 0 else 'FAIL', tail(o.stdout, 10) + (' -> full list in qa/overlap.txt' if o.returncode else ''))

    if o.returncode != 2:
        cj = os.path.join(out_dir, 'touching.json')
        if os.path.exists(cj): os.remove(cj)
        k = run(['node', os.path.join(ROOT, 'tools', 'check_contact.cjs'), os.path.abspath(page), '--json', cj], env=nenv)
        if not os.path.exists(cj): add('contact', 'FAIL', 'the contact check did not finish: ' + tail(k.stdout + k.stderr, 3))
        else:
            res = json.load(open(cj)); bad = [f for f in res['faults'] if f['level'] == 'FAIL']; look = [f for f in res['faults'] if f['level'] != 'FAIL']
            line = lambda f: f"{f['t0']:.1f}-{f['t1']:.1f}s {f['text']}"
            close_ups([(f['t'], f['x'], f['y'], 0.36, f"{f['level']} {f['t']:.1f}s", True) for f in res['faults'][:40]], 'faults.jpg')
            close_ups([(v['t'], (v['x0'] + v['x1']) / 2, (v['y0'] + v['y1']) / 2, min(1.0, max(0.3, 1.0 * max((v['x1'] - v['x0']) / 2, (v['y1'] - v['y0']) / 2 * H / W))), f"{v['t']:.1f}s {v['who']}", False) for v in res['views'][:60]], 'legs.jpg')
            add('contact', 'FAIL' if bad else ('WARN' if look else 'PASS'), (' | '.join(line(f) for f in (bad or look)[:8]) + f' ({len(bad)} fault(s), {len(look)} to look at) -> close-ups in qa/faults.jpg, full list in qa/touching.json') if res['faults'] else 'legs and arms stay out of things, and things stay inside their containers')

    if 'people3d.js' in open(page).read():
        g = run(['node', os.path.join(ROOT, 'tools', 'check_steady.cjs'), os.path.abspath(page)], env=nenv)
        add('steady', 'PASS' if g.returncode == 0 else 'FAIL', tail(g.stdout or g.stderr, 12))

# ---- holding, floating, and voices that fit the person (george, 1 Jan 2027)
if ep and os.path.exists(os.path.join(ep, 'script.json')):
    sj = json.load(open(os.path.join(ep, 'script.json'))); level = 'FAIL' if check_rules.strict(ep, sj) else 'WARN'; film = os.path.join(ep, 'film.py')
    if page:
        hj = os.path.join(out_dir, 'hold.json')
        if os.path.exists(hj): os.remove(hj)
        k = run(['node', os.path.join(ROOT, 'tools', 'check_hold.cjs'), os.path.abspath(page), '--json', hj], env=nenv)
        if k.returncode == 2: add('hold', level, 'the page has no window.QA, so nothing checked what holds the props (tools/check_overlap.cjs header)')
        elif not os.path.exists(hj): add('hold', level, 'the holding check did not finish: ' + tail(k.stdout + k.stderr, 3))
        else:
            H_ = sorted(json.load(open(hj))['faults'], key=lambda f: f['level'] != 'FAIL'); n_ = sum(f['level'] == 'FAIL' for f in H_); close_ups([(f['t'], f['x'], f['y'], 0.45, f"{f['level']} {f['t']:.1f}s", True) for f in H_[:40]], 'hold.jpg')
            add('hold', level if n_ else 'WARN' if H_ else 'PASS', (' | '.join(f"{f['t0']:.1f}-{f['t1']:.1f}s {f['text']}" for f in H_[:8]) + f' ({n_} fault(s), {len(H_) - n_} to look at) -> qa/hold.jpg') if H_ else 'everything is held, resting or flying')
    elif os.path.exists(film):
        hj = os.path.join(ep, 'hold.json'); rec = json.load(open(hj)) if os.path.exists(hj) else None
        if not rec or rec.get('film') != hashlib.sha256(open(film, 'rb').read()).hexdigest(): add('hold', level, 'no holding check of this film.py: run `python film.py hold` in Blender\'s Python (prototypes/real-person-test/README.md)')
        else: add('hold', level if rec['faults'] else 'PASS', ' | '.join(rec['faults'][:8]) or f"everything is held or resting, feet on the floor ({rec['frames']} frames measured)")
    elif level == 'FAIL': add('hold', 'FAIL', 'no page and no film.py here, so nothing checked what holds the props')
    if os.path.exists(os.path.join(ep, 'voice.wav')) and os.path.exists(os.path.join(ep, 'timeline.json')):
        k = run([sys.executable, os.path.join(ROOT, 'tools', 'check_voices.py'), ep])
        add('voices', 'PASS' if k.returncode == 0 else 'WARN' if k.returncode == 2 and os.environ.get('GITHUB_ACTIONS') else level, tail(k.stdout or k.stderr, 10))

# ---- look: every new Short is built on the measured Ricks look (george 2 Dec: the daily Shorts must carry the research
# upgrades). Applies to vertical Shorts from 026 on, on every channel; see prototypes/ricks-look/README.md.
if page and ep and H > W:
    w_ep = check_rules.where(ep)
    if w_ep and w_ep[1] >= 26:   # Sluth took the same look on 28 Dec 2026, from episodes/dark/026 on
        src = open(page).read(); miss = []
        need = {'ricks-look/look.js': 'prototypes/ricks-look/look.js', 'ricks-look/sticky.js': 'Ricks characters (prototypes/ricks-look/sticky.js)',
                'ricks-look/tone.js': 'two-tone light (tone.js)', 'ricks-look/cam.js': 'camera grammar (cam.js)', 'ricks-look/fx.js': 'effect sprites (fx.js)',
                'wrapScene': 'TN.wrapScene(scene, ...)', 'crossfader': 'CAM.crossfader', 'dofCall': 'CAM.dofCall focus', 'limitWhips(S, 0)': 'CAM.limitWhips(S, 0) (no whips)'}
        if 'ST.wrap(' in src and 'ricks-look/studio.js' in src: need.pop('wrapScene')   # the studio finish wraps each set itself, with textures
        miss += [v for k, v in need.items() if k not in src]
        mk = re.search(r'makeLook\(THREE,\s*\{(.*?)\}\);', src, re.S)
        if not mk: miss.append('makeLook(...)')
        else: miss += [f'makeLook {o}' for o in ('srgb: true', 'ink: true', 'lens: true') if o not in mk.group(1)]
        old = [x for x in ('sticky-look/sticky.js', 'web/lowpoly.js', 'smol-look/look.js', 'smol-look/smol.js') if x in src]
        if old: miss.append('drop the old look: ' + ', '.join(old))
        add('look', 'FAIL' if miss else 'PASS', ('missing Ricks-look pieces: ' + '; '.join(miss) + ' -> copy the template named in RULEBOOK.md (prototypes/ricks-look/README.md)') if miss else 'Ricks look chain, characters, light, camera, focus and FX all present')

# ---- contact sheet for the Claude review
times = []
tl = os.path.join(ep, 'timeline.json') if ep else None
if tl and os.path.exists(tl):
    beats = json.load(open(tl)).get('beats', [])
    for b in beats:   # every beat, about one frame per 1.5 s of it
        n = max(1, round((b['end'] - b['start']) / 1.5)); times += [b['start'] + (b['end'] - b['start']) * (k + 0.5) / n for k in range(n)]
if not times: times = list(np.arange(0.5, dur, 1.0 if dur <= 40 else dur / 40))
times = [t for t in times if t < dur - 0.05][:60]
cols = 6 if H > W else 5; tw = 270 if H > W else 384; th = round(tw * H / W)
frames = []
from PIL import Image, ImageDraw
for k, t in enumerate(times):
    p = os.path.join(out_dir, f'_f{k:03d}.jpg')
    run(['ffmpeg', '-y', '-loglevel', 'error', '-ss', f'{t:.3f}', '-i', video_for_rest, '-frames:v', '1', '-vf', f'scale={tw}:{th}', p])
    if os.path.exists(p): frames.append((t, p))
rows = (len(frames) + cols - 1) // cols
sheet = Image.new('RGB', (cols * tw, rows * (th + 22)), (24, 24, 24)); d = ImageDraw.Draw(sheet)
for k, (t, p) in enumerate(frames):
    x, y = (k % cols) * tw, (k // cols) * (th + 22)
    sheet.paste(Image.open(p), (x, y + 22)); d.text((x + 6, y + 5), f'{t:5.2f}s', fill=(255, 255, 255)); os.remove(p)
contact = os.path.join(out_dir, 'contact.jpg'); sheet.save(contact, quality=85)
print(f'contact sheet: {contact} ({len(frames)} frames) -> review it with the qa-video skill')

fails = [r for r in results if r['status'] == 'FAIL']; warns = [r for r in results if r['status'] == 'WARN']
summary = {'video': os.path.relpath(video_for_rest, ROOT) if video_for_rest.startswith(ROOT) else video_for_rest, 'duration': round(dur, 2),
           'result': 'FAIL' if fails else 'PASS', 'checks': results, 'contact_sheet': os.path.relpath(contact, ROOT) if contact.startswith(ROOT) else contact, 'review': None}
qa_json = os.path.join(out_dir, 'qa.json')
if os.path.exists(qa_json):  # keep an earlier Claude review only if it was of this same file
    old = json.load(open(qa_json))
    if old.get('video') == summary['video'] and old.get('review_mtime') == os.path.getmtime(video_for_rest): summary['review'] = old.get('review')
summary['review_mtime'] = os.path.getmtime(video_for_rest)
json.dump(summary, open(qa_json, 'w'), indent=1)
if aus: os.remove(wav)
print(f"\nQA {'FAIL' if fails else 'PASS'}: {len(fails)} fail, {len(warns)} warn -> {qa_json}")
sys.exit(1 if fails else 0)
