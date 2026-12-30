"""Move the pauses: room for his face to fall before the question, shorter gaps in his answer. python retime.py IN.wav IN.json (writes voice.wav, timeline.json)"""
import sys, json, wave, numpy as np
CUTS = [(3.70, +0.80), (7.20, -0.22), (8.48, -0.26)]   # (a silent moment in the original, seconds to add or take out around it)
w = wave.open(sys.argv[1]); sr = w.getframerate(); ch = w.getnchannels(); a = np.frombuffer(w.readframes(w.getnframes()), np.int16).reshape(-1, ch).astype(float); f = int(.012 * sr); ramp = np.linspace(0, 1, f)[:, None]
out, pos = [], 0.0
for t, d in CUTS:
    e = t + min(d, 0) / 2; seg = a[int(pos * sr):int(e * sr)].copy(); seg[-f:] *= ramp[::-1]
    if pos: seg[:f] *= ramp
    out.append(seg)
    if d > 0: out.append(np.zeros((int(d * sr), ch)))
    pos = t - min(d, 0) / 2
seg = a[int(pos * sr):].copy(); seg[:f] *= ramp; out.append(seg); o = np.concatenate(out)
q = wave.open('voice.wav', 'wb'); q.setparams(w.getparams()); q.writeframes(o.astype(np.int16).tobytes()); q.close()
T = json.load(open(sys.argv[2])); m = lambda x: round(x + sum(d for t, d in CUTS if x > t), 3)
for b in T['beats']:
    for k in ('start', 'end'): b[k] = m(b[k])
    for x in b['words']: x['s'], x['e'] = m(x['s']), m(x['e'])
T['duration'] = len(o) / sr; json.dump(T, open('timeline.json', 'w'), indent=1); print(T['duration'])
