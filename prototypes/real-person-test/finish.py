"""Captions, the television strap, sound and the final file.  python finish.py FRAMES_DIR OUT.mp4   (needs ffmpeg, pillow and the sfx pack in $SFX_ROOT)"""
import sys, os, json, glob, subprocess, math
from concurrent.futures import ThreadPoolExecutor
from PIL import Image, ImageDraw, ImageFont, ImageFilter
HERE = os.path.dirname(os.path.abspath(__file__)); FR, OUT = sys.argv[1:3]; SFX = os.environ.get('SFX_ROOT', '/tmp/sfxrun/assets/sfx'); W, H = 1080, 1920
C = json.load(open(HERE + '/captions.json')); T = json.load(open(HERE + '/timeline.json'))   # captions.json: the narrator's line was recorded again after the render, so its words moved a little
WD = [dict(w, b=i) for i, b in enumerate(C['beats']) for w in b['words']]
wt = lambda b, w: next(x for x in T['beats'][b]['words'] if x['w'].lower().strip('.,?') == w)
EXP, ASK, AND, END = wt(0, 'as')['s'], T['beats'][1]['words'][0]['s'], wt(0, 'and')['s'], WD[-1]['e']
font = lambda s: ImageFont.truetype(HERE + '/font.ttf', s); ez = lambda x: 1 - (1 - max(0, min(1, x))) ** 3
files = sorted(glob.glob(FR + '/f_*.png')); N = len(files); assert int(files[-1][-8:-4]) == N - 1, 'frames missing'
def one(f):
    t = f / 30; im = Image.open(files[f]).convert('RGB'); im = im.resize((W, H), Image.LANCZOS) if im.size != (W, H) else im
    if os.environ.get('SHARP', '1') == '1': im = im.filter(ImageFilter.UnsharpMask(1.6, 45, 2))
    ov = Image.new('RGBA', (W, H)); d = ImageDraw.Draw(ov)
    a = ez((t - EXP - .06) / .28) * (t < ASK - .10)   # the strap: exactly the length of his close-up
    if a > 0:
        y = 1218; x1 = int(60 + 960 * a); d.rectangle([60, y, x1, y + 112], fill=(250, 250, 252, 246)); d.rectangle([60, y + 112, x1, y + 122], fill=(196, 16, 32, 255)); s = Image.new('RGBA', (W, H)); q = ImageDraw.Draw(s)
        q.rectangle([60, y, 290, y + 112], fill=(196, 16, 32, 255)); q.text((175, y + 56), 'LIVE', font=font(66), fill='white', anchor='mm'); q.text((655, y + 57), 'TECH EXPERT', font=font(74), fill=(16, 24, 48), anchor='mm'); m = Image.new('L', (W, H)); ImageDraw.Draw(m).rectangle([0, 0, x1, H], fill=255); ov.paste(s, (0, 0), Image.composite(s.getchannel('A'), Image.new('L', (W, H)), m))
    i = max([k for k, w in enumerate(WD) if w['s'] - .03 <= t], default=None)
    if i is not None and t < (min(WD[i + 1]['s'] - .03, WD[i]['e'] + .35) if i + 1 < len(WD) else WD[i]['e'] + .3):
        k = .86 + .14 * ez((t - WD[i]['s'] + .03) / .12); d.text((W / 2, 1412), WD[i]['w'].strip('.,?!'), font=font(int(104 * k)), fill='white', stroke_width=int(11 * k), stroke_fill=(14, 12, 20), anchor='mm')
    im.paste(ov, (0, 0), ov); return im.tobytes()
A = OUT + '.wav'
# sound: (file, from second, at, length, volume, extra filters)
S = [('hum/432712_1143123_hq.wav', 5, 0, 12, .10, 'highpass=f=60,lowpass=f=900'), ('keyboard/450282_9373288_hq.wav', 10, 0, 12, .05, 'lowpass=f=2600'), ('paper/257702_4028838_hq.wav', 0, .25, 1.2, .16, 'lowpass=f=6000'),
     ('whoosh/614170_1130120_hq.wav', 0, AND - .08, 1.2, .50, 'lowpass=f=5000'), ('hum/348250_4067257_hq.wav', 0, AND + .1, 1.3, .25, 'lowpass=f=1500'), ('click/546974_12153167_hq.wav', 0, EXP - .28, .3, .5, 'anull'),
     ('whoosh/585257_4530936_hq.wav', 0, EXP + .04, .45, .5, 'anull'), ('impact/162370_2572735_hq.wav', 0, EXP + .26, 1.2, .30, 'lowpass=f=1400'), ('heart/784658_16749461_hq.wav', 0, EXP + .55, .3, 1.5, 'lowpass=f=300'), ('heart/784658_16749461_hq.wav', 0, EXP + .92, .3, 1.7, 'lowpass=f=300'),
     ('gulp/795472_17033386_hq.wav', 0, T['beats'][1]['words'][-1]['e'] + .12, .4, .9, 'anull'), ('creak/506665_4921277_hq.wav', 0, wt(2, 'very')['s'] - .12, 1.1, .12, 'lowpass=f=3000'), ('creak/506665_4921277_hq.wav', 0, END + .1, 1.1, .10, 'lowpass=f=2600')]
DUR = N / 30; cmd = ['ffmpeg', '-v', 'error', '-y', '-i', HERE + '/voice.wav']
for s in S: cmd += ['-ss', str(s[1]), '-t', str(s[3]), '-i', f'{SFX}/{s[0]}']
fc = '[0:a]aresample=48000,aformat=channel_layouts=stereo,loudnorm=I=-14.6:TP=-1.5:LRA=11,aresample=48000,apad[v];' + ''.join(f'[{i + 1}:a]aresample=48000,aformat=channel_layouts=stereo,{s[5]},afade=t=in:d=0.01,afade=t=out:st={max(0, s[3] - .12)}:d=0.12,volume={s[4]},adelay={int(max(0, s[2]) * 1000)}:all=1[s{i}];' for i, s in enumerate(S))
fc += '[v]' + ''.join(f'[s{i}]' for i in range(len(S))) + f'amix=inputs={len(S) + 1}:normalize=0:duration=longest,atrim=0:{DUR},alimiter=limit=0.84:level=0,afade=t=out:st={DUR - .15}:d=0.15[o]'
subprocess.run(cmd + ['-filter_complex', fc, '-map', '[o]', '-ar', '48000', A], check=True)
p = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', '30', '-i', '-', '-i', A, '-c:v', 'libx264', '-crf', '16', '-preset', 'medium', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '256k', '-shortest', '-movflags', '+faststart', OUT], stdin=subprocess.PIPE)
with ThreadPoolExecutor(4) as ex:
    for i in range(0, N, 16):
        for b in ex.map(one, range(i, min(N, i + 16))): p.stdin.write(b)
p.stdin.close(); p.wait(); os.remove(A); print(OUT, N, 'frames')
