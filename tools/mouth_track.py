"""python3 tools/mouth_track.py EP: voice.wav + timeline.json -> EP/mouth.json, the voice level per frame (30 fps, 0..1) of every
character that speaks (script lines with "speaker"), read by mouthTrack() in prototypes/ricks-look/sticky.js."""
import sys, json, numpy as np, soundfile as sf
ep = sys.argv[1]; v, sr = sf.read(f'{ep}/voice.wav'); v = v if v.ndim == 1 else v.mean(1); FPS = 30
ws = [w for b in json.load(open(f'{ep}/timeline.json'))['beats'] for w in b['words']]; n = int(len(v) / sr * FPS) + 1
lv = np.array([np.sqrt(np.mean(v[int(max(0, i / FPS - .02) * sr):int((i / FPS + .03) * sr) + 1] ** 2)) for i in range(n)]); out = {}
for sp in sorted({w['speaker'] for w in ws} - {'narrator'}):
    a = np.zeros(n)
    for w in ws:
        if w['speaker'] == sp: a[int(w['s'] * FPS):int(w['e'] * FPS) + 1] = lv[int(w['s'] * FPS):int(w['e'] * FPS) + 1]
    a /= np.percentile(a[a > 0], 90); a[a < .12] = 0; out[sp] = [round(float(min(1, x)), 3) for x in a]
json.dump({'fps': FPS, 'speakers': out}, open(f'{ep}/mouth.json', 'w')); print('mouth.json', list(out))
