"""080: captions, television strap, name tags, sound and the final file.
  python finish.py FRAMES_DIR OUT.mp4 [step]     NARR=other_voice.wav CAPS=its_timeline.json swap the narrator without a new render (characters' lines must keep their times)"""
import sys, os, json, glob, subprocess
from concurrent.futures import ThreadPoolExecutor
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
HERE = os.path.dirname(os.path.abspath(__file__)); FONT = HERE + '/../../prototypes/real-person-test/font.ttf'; FR, OUT = sys.argv[1:3]; STEP = int(sys.argv[3]) if len(sys.argv) > 3 else 1; SFX = os.environ.get('SFX_ROOT', '/tmp/sfxrun/assets/sfx'); W, H = 1080, 1920
IDS = [b['id'] for b in json.load(open(HERE + '/script.json'))['beats']]; T = json.load(open(HERE + '/timeline.json')); BE = dict(zip(IDS, T['beats'])); C = json.load(open(os.environ.get('CAPS', HERE + '/timeline.json'))); VOICE = os.environ.get('NARR', HERE + '/voice.wav')
WD = [w for b in C['beats'] for w in b['words']]
wt = lambda b, w, n=0: [x for x in BE[b]['words'] if x['w'].lower().strip('.,?!') == w][n]['s']; first = lambda b: BE[b]['words'][0]['s']; last = lambda b: BE[b]['words'][-1]['e']
OLD = json.load(open(HERE + '/../../prototypes/real-person-test/timeline.json'))['beats'][0]['words']; EXP = OLD[15]['s']; AND = OLD[8]['s']   # the opening's picture was cut to its first recording
F = {}; font = lambda s: F.setdefault(s, ImageFont.truetype(FONT, s)); ez = lambda x: 1 - (1 - max(0, min(1, x))) ** 3
N = int(T['duration'] * 30)
def strap(im, a, big, small, y=1218, red=(196, 16, 32)):
    ov = Image.new('RGBA', (W, H)); d = ImageDraw.Draw(ov); x1 = int(60 + 960 * a); d.rectangle([60, y, 1020, y + 112], fill=(250, 250, 252, 246)); d.rectangle([60, y + 112, 1020, y + 122], fill=(*red, 255)); d.rectangle([60, y, 290, y + 112], fill=(*red, 255)); d.text((175, y + 56), small, font=font(66), fill='white', anchor='mm'); d.text((655, y + 57), big, font=font(74), fill=(16, 24, 48), anchor='mm')
    m = Image.new('L', (W, H)); ImageDraw.Draw(m).rectangle([0, 0, x1, H], fill=255); im.paste(ov, (0, 0), Image.composite(ov.getchannel('A'), Image.new('L', (W, H)), m))
GUY1, GUY2, PRO = first('yousee') - .06, wt('yousee', 'were') - .02, wt('yousee', 'and') - .08
def tag(im, a, text, col):   # a hello-my-name-is sticker on the bottom third
    w, h = 620, 250; s = Image.new('RGBA', (w + 40, h + 40)); d = ImageDraw.Draw(s); d.rounded_rectangle([20, 20, w + 20, h + 20], 26, fill=(*col, 255)); d.rectangle([20, 92, w + 20, h - 6], fill=(252, 252, 250, 255)); d.text((w / 2 + 20, 56), 'HELLO, MY NAME IS', font=font(46), fill='white', anchor='mm'); d.text((w / 2 + 20, 164), text, font=font(122), fill=(20, 22, 34), anchor='mm')
    k = .7 + .3 * a; s = s.resize((int((w + 40) * k), int((h + 40) * k)), Image.LANCZOS).rotate(-3 if text == 'GUY' else 3, expand=True, resample=Image.BICUBIC); im.paste(s, (int(W / 2 - s.width / 2), int(1130 - s.height / 2)), s)
def grade(im):   # the producer's close-up came out washed out (tools/check_bright.py): real blacks, deeper middle, more colour
    x = np.asarray(im, np.float32) / 255; L = np.array([.2126, .7152, .0722], np.float32); l = (x @ L)[..., None]; o = x * np.clip((l - .10) / .90, 0, 1) ** 1.3 / np.maximum(l, 1e-3); m = (o @ L)[..., None]
    return Image.fromarray((np.clip(m + (o - m) * 1.35, 0, 1) * 255).astype(np.uint8))
def one(f):
    t = f / 30; g = f // STEP * STEP; p = f'{FR}/f_{g:04d}.png'
    if not os.path.exists(p): return None
    im = Image.open(p).convert('RGB'); im = im.resize((W, H), Image.LANCZOS) if im.size != (W, H) else im; im = im.filter(ImageFilter.UnsharpMask(1.6, 45, 2)) if STEP == 1 else im
    if 1059 <= g < 1132: im = grade(im)   # exactly that shot, cut to cut
    a = ez((t - EXP - .06) / .28)
    if a > 0 and t < first('ask') - .10: strap(im, a, 'TECH EXPERT', 'LIVE')
    a = ez((t - last('ask') - .3) / .28)
    if GUY1 <= t < GUY2: tag(im, ez((t - GUY1 - .30) / .16), 'GUY', (30, 84, 190)) if t > GUY1 + .30 else None
    if GUY2 <= t < PRO: tag(im, ez((t - GUY2 - .12) / .16), 'GUY', (196, 40, 44)) if t > GUY2 + .12 else None
    i = max([k for k, w in enumerate(WD) if w['s'] - .03 <= t], default=None); d = ImageDraw.Draw(im)
    if i is not None and t < (min(WD[i + 1]['s'] - .03, WD[i]['e'] + .35) if i + 1 < len(WD) else WD[i]['e'] + .3):
        k = .86 + .14 * ez((t - WD[i]['s'] + .03) / .12); d.text((W / 2, 1412), WD[i]['w'].strip('.,?!'), font=font(int(104 * k)), fill='white', stroke_width=int(11 * k), stroke_fill=(14, 12, 20), anchor='mm')
    return im.tobytes()
def sfx(n): return glob.glob(f'{SFX}/*/{n}_*.wav')[0]
A = OUT + '.wav'; S = []
def snd(n, ss, at, d, v, fx='anull', fade=.12): S.append((sfx(n), ss, at, d, v, fx, fade))
# ---- a bed for every place, crossfading on the cuts
CUT = {'studio1': (0, first('meanwhile') - .06), 'wait': (first('meanwhile') - .06, first('mystery') - .06), 'studio2': (first('mystery') - .06, GUY1), 'rec1': (GUY1, GUY2), 'wait2': (GUY2, PRO), 'rec2': (PRO, first('strange') - .06), 'studio3': (first('strange') - .06, first('analogy') - .06), 'class': (first('analogy') - .06, first('payoff') - .06), 'rec3': (first('payoff') - .06, first('question') - .06), 'studio4': (first('question') - .06, N / 30)}
for k, (a, b) in CUT.items():
    L = b - a + .15; a = max(0, a - .05)
    if k[:6] == 'studio': snd(432712, 5, a, L, .10, 'highpass=f=60,lowpass=f=900'); snd(450282, 10 + a % 20, a, L, .05, 'lowpass=f=2600')
    elif k[:4] == 'wait': snd(348250, 0, a, min(L, 5.5), .10, 'lowpass=f=700'); snd(480755 if glob.glob(f'{SFX}/*/480755_*') else 432712, 3, a, L, .03, 'lowpass=f=900')
    elif k[:3] == 'rec': snd(651364, 8 + a % 9, a, L, .13, 'atempo=0.85,lowpass=f=1300'); snd(450282, 3, a, L, .07, 'lowpass=f=3200')
    else: snd(651364, 2, a, L, .22, 'asetrate=48000*1.28,aresample=48000,lowpass=f=3000'); 
w = lambda b, x, n=0: wt(b, x, n)
# the opening, as in the approved clip
snd(257702, 0, .25, 1.2, .16, 'lowpass=f=6000'); snd(614170, 0, AND - .08, 1.2, .5, 'lowpass=f=5000'); snd(546974, 0, EXP - .28, .3, .5); snd(585257, 0, EXP + .04, .45, .5); snd(162370, 0, EXP + .26, 1.2, .3, 'lowpass=f=1400'); snd(784658, 0, EXP + .55, .3, 1.4, 'lowpass=f=300'); snd(784658, 0, EXP + .92, .3, 1.6, 'lowpass=f=300')
snd(506665, 0, first('ask') + .05, 1.0, .08, 'lowpass=f=2600'); snd(795472, 0, last('ask') + .12, .4, .9); snd(506665, 0, w('answer', 'very') - .12, 1.1, .12, 'lowpass=f=3000')
snd(506665, 0, w('noidea', 'idea'), 1.0, .10, 'lowpass=f=2600'); snd(257702, 0, w('noidea', 'office') - .55, 1.0, .30, 'lowpass=f=6000'); snd(162370, 0, w('noidea', 'office') + .1, 1.0, .16, 'lowpass=f=900')
snd(614170, 0, first('polite') - .15, 1.1, .35, 'lowpass=f=4000'); snd(546974, 0, w('polite', 'cameras'), .3, .5); snd(784658, 0, w('polite', 'far'), .3, 1.1, 'lowpass=f=300'); snd(784658, 0, w('polite', 'polite') + .05, .3, 1.1, 'lowpass=f=300')
snd(257702, .3, first('ask2') + .3, .9, .14, 'lowpass=f=5000'); snd(506665, 0, first('answer2') - .1, 1.1, .14, 'lowpass=f=3000'); snd(585257, 0, w('answer2', 'everywhere') - .2, .45, .35)
snd(585257, 0, first('meanwhile') - .12, .45, .45); snd(506665, 0, w('meanwhile', 'expert'), 1.1, .14, 'lowpass=f=2400'); snd(162370, 0, w('meanwhile', 'stranger'), 1.2, .28, 'lowpass=f=1200'); snd(506665, .1, w('notme', "that's") - .2, 1.0, .22, 'lowpass=f=3500'); snd(585257, 0, w('notme', "that's") - .22, .4, .35)
snd(614170, 0, first('mystery') - .12, 1.2, .45, 'lowpass=f=4500')
snd(546974, 0, GUY1 + .28, .3, .7); snd(332112, 0, GUY1 + .26, .4, .4); snd(546974, 0, GUY2 + .10, .3, .7); snd(332112, 0, GUY2 + .08, .4, .4)
for k in range(9):   # running shoes on a hard floor, slowing as he brakes
    at = PRO + .05 + sum([.21] * min(k, 5) + [.27, .34, .45][:max(0, k - 5)])
    if k < 8: snd(148802, .0, at, .20, .5 if k < 6 else .35, 'highpass=f=120')
snd(506665, 0, PRO + 1.3, .9, .2, 'highpass=f=500'); snd(257702, 0, w('areyou', 'yes') - .1, .9, .2, 'lowpass=f=6000'); snd(585257, 0, first('areyou') - .15, .4, .3)
snd(332112, 0, w('strange', 'was') - .1, 1.0, .5, 'lowpass=f=6500'); snd(257702, 0, w('strange', 'was') + .05, 1.0, .35); snd(506665, 0, w('strange', 'very'), 1.0, .14, 'lowpass=f=2600')
snd(585257, 0, first('analogy') - .12, .45, .45); snd(506665, 0, w('analogy', 'sitting'), 1.1, .25, 'lowpass=f=3200'); snd(162370, 0, w('analogy', "you're") + .1, 1.2, .30, 'lowpass=f=1400'); snd(795472, 0, last('analogy') + .02, .4, .7)
for k in range(9): snd(687108, 0, first('payoff') + .15 + .23 * k + .05 * (k % 3), .12, .22, 'highpass=f=900', .04)
snd(162370, 0, w('payoff', 'job') + .05, 1.3, .34, 'lowpass=f=900'); snd(257702, 0, w('payoff', "didn't"), .9, .16, 'lowpass=f=5000')
snd(614170, 0, first('question') - .12, 1.1, .35, 'lowpass=f=4000'); snd(784658, 0, w('question', 'owned'), .3, 1.1, 'lowpass=f=300'); snd(784658, 0, w('question', 'kept') - .05, .3, 1.1, 'lowpass=f=300')
DUR = N / 30; cmd = ['ffmpeg', '-v', 'error', '-y', '-i', VOICE]
for s in S: cmd += ['-ss', str(s[1]), '-t', str(s[3]), '-i', s[0]]
fc = '[0:a]aresample=48000,aformat=channel_layouts=stereo,loudnorm=I=-14.6:TP=-1.5:LRA=11,aresample=48000,apad[v];' + ''.join(f'[{i + 1}:a]aresample=48000,aformat=channel_layouts=stereo,{s[5]},afade=t=in:d=0.02,afade=t=out:st={max(0, s[3] - s[6]):.3f}:d={s[6]},volume={s[4]},adelay={int(max(0, s[2]) * 1000)}:all=1[s{i}];' for i, s in enumerate(S))
a, b = first('answer2'), last('answer2'); at = first('meanwhile') + .1   # his own voice, small, out of the waiting room's television
fc += f'[0:a]atrim={a}:{b},asetpts=PTS-STARTPTS,aresample=48000,aformat=channel_layouts=stereo,highpass=f=500,lowpass=f=2600,volume=0.07,adelay={int(at * 1000)}:all=1[tv];'
fc += '[v][tv]' + ''.join(f'[s{i}]' for i in range(len(S))) + f'amix=inputs={len(S) + 2}:normalize=0:duration=longest,atrim=0:{DUR},alimiter=limit=0.84:level=0,afade=t=out:st={DUR - .15}:d=0.15[o]'
subprocess.run(cmd + ['-filter_complex', fc, '-map', '[o]', '-ar', '48000', A], check=True)
if os.environ.get('STEMS'): subprocess.run(['cp', VOICE, OUT + '.voice.wav'])
p = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', '30', '-i', '-', '-i', A, '-c:v', 'libx264', '-crf', '17', '-preset', 'medium', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '256k', '-shortest', '-movflags', '+faststart', OUT], stdin=subprocess.PIPE); missing = []
with ThreadPoolExecutor(4) as ex:
    for i in range(0, N, 16):
        for k, b in enumerate(ex.map(one, range(i, min(N, i + 16)))):
            if b is None: missing.append(i + k); b = bytes(W * H * 3)
            p.stdin.write(b)
p.stdin.close(); p.wait(); os.path.exists(A) and (os.environ.get('KEEPWAV') or os.remove(A)); print(OUT, N, 'frames', 'MISSING' if missing else 'none missing', missing[:12])
