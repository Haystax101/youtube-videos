"""Calm a Chatterbox long-form narration: slow it by TEMPO (ffmpeg atempo, pitch kept) and add breathing
room between beats (george 2 Dec: our videos felt too fast). Gaps: GAP between beats, more around chapter
beats (ids starting "ch") and after short punchline beats (under PUNCH words). Word times are remapped.
Usage: python3 tools/pace_voice.py EP IN.wav IN.json [--tempo 0.94] [--gap 0.4] -> EP/voice.wav + EP/timeline.json"""
import json, subprocess, sys, tempfile, numpy as np, soundfile as sf
a = sys.argv[1:]; ep, wav_in, js_in = a[:3]; opt = lambda k, d: float(a[a.index(k) + 1]) if k in a else d
TEMPO, GAP, PUNCH = opt('--tempo', 0.94), opt('--gap', 0.4), 6
s = json.load(open(f'{ep}/script.json')); tl = json.load(open(js_in))
with tempfile.NamedTemporaryFile(suffix='.wav') as f:
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', wav_in, '-filter:a', f'atempo={TEMPO}', f.name], check=True)
    w, sr = sf.read(f.name, dtype='float32')
w = w if w.ndim == 1 else w.mean(1); k = 1 / TEMPO
ids = [b['id'] for b in s['beats']]; nw = [sum(len(l['text'].split()) for l in b['lines']) for b in s['beats']]
def gap_before(i):
    if i == 0: return 0
    g = GAP
    if ids[i].startswith('ch'): g = 0.9
    elif ids[i - 1].startswith('ch'): g = 0.6
    if nw[i - 1] < PUNCH and not ids[i - 1].startswith('ch'): g = max(g, 0.7)
    return g
out, shift, pos = [], 0.0, 0
for i, b in enumerate(tl['beats']):
    st = b['start'] * k; g = gap_before(i); cut = int(round(st * sr))
    out.append(w[pos:cut]); out.append(np.zeros(int(g * sr), np.float32)); pos = cut; shift += g
    b['start'] = round(st + shift, 3); b['end'] = round(b['end'] * k + shift, 3)
    for x in b['words']: x['s'] = round(x['s'] * k + shift, 3); x['e'] = round(x['e'] * k + shift, 3)
out.append(w[pos:]); v = np.concatenate(out)
tl['duration'] = round(len(v) / sr, 3); tl['paced'] = {'tempo': TEMPO, 'gap': GAP}
sf.write(f'{ep}/voice.wav', v, sr); json.dump(tl, open(f'{ep}/timeline.json', 'w'))
print('duration', tl['duration'], 'wpm', round(sum(nw) / tl['duration'] * 60))
