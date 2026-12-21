"""022 voice fix: insert 1.2 s of near-silence after "...disappear inside the phone network?" before the turn, in
the local Chatterbox take of 21 Dec (voiced in the session; GitHub push was refused, so no cbvoice release). timeline.json
in the repo is already shifted to match. Usage: python3 voicefix.py EP/voice.wav (audio.sh runs it after a download)."""
import sys, numpy as np, soundfile as sf
INS = [(68.50, 1.2)]
p = sys.argv[1]; a, sr = sf.read(p, dtype='float32')
for at, gap in sorted(INS, reverse=True):
    i = int(at * sr); a = np.concatenate([a[:i], np.zeros((int(gap * sr),) + a.shape[1:], np.float32), a[i:]])
sf.write(p, a, sr)
