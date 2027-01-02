"""021 voice fix: insert 1.2 s of near-silence after "...most powerful spies on earth?" before the turn, in take
cbvoice-021-cia-schoolboy-49499574112. timeline.json in the repo is already shifted to match.
Usage: python3 voicefix.py EP/voice.wav (run by audio.sh after the download)."""
import sys, numpy as np, soundfile as sf
INS = [(81.30, 1.2)]
p = sys.argv[1]; a, sr = sf.read(p, dtype='float32')
for at, gap in sorted(INS, reverse=True):
    i = int(at * sr); a = np.concatenate([a[:i], np.zeros((int(gap * sr),) + a.shape[1:], np.float32), a[i:]])
sf.write(p, a, sr)
