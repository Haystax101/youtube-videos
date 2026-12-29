"""065 voice fix: Chatterbox put a stray 'Ma'am' before the clerk's line (49.15-49.75 s). Silence it (with 10 ms fades) and
move the clerk's word times to where the words really are. Safe to run twice."""
import json, sys, numpy as np, soundfile as sf
ep = sys.argv[1] if len(sys.argv) > 1 else 'episodes/065-won-lottery-14-times'
v, sr = sf.read(f'{ep}/voice.wav'); a, b = int(49.15 * sr), int(49.75 * sr); f = int(0.01 * sr)
v[a - f:a] *= np.linspace(1, 0, f)[:, None] if v.ndim > 1 else np.linspace(1, 0, f); v[a:b] = 0
v[b:b + f] *= np.linspace(0, 1, f)[:, None] if v.ndim > 1 else np.linspace(0, 1, f); sf.write(f'{ep}/voice.wav', v, sr)
t = json.load(open(f'{ep}/timeline.json')); real = {'You': (49.85, 49.99), 'want': (49.99, 50.21), 'how': (50.21, 50.43), 'many?': (50.43, 50.75)}
for bt in t['beats']:
    for w in bt['words']:
        if w.get('speaker') == 'clerk' and w['w'] in real: w['s'], w['e'] = real[w['w']]
json.dump(t, open(f'{ep}/timeline.json', 'w'), indent=1); print('voicefix: stray word silenced, clerk words re-timed')
