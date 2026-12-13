"""019 voice fix: insert near-silence (a) 1.2 s after "...how do you catch him?" (76.05 s) before the turn, and
(b) 0.5 s after "...for three years." (97.42 s) before the payoff, in take cbvoice-019-radio-porsche-49088397732.
timeline.json in the repo is already shifted to match.
Usage: python3 voicefix.py EP/voice.wav (run by audio.sh after the download)."""
import sys, numpy as np, soundfile as sf
INS = [(76.05, 1.2), (97.42, 0.5)]
p = sys.argv[1]; a, sr = sf.read(p, dtype='float32')
for at, gap in sorted(INS, reverse=True):
    i = int(at * sr); a = np.concatenate([a[:i], np.zeros((int(gap * sr),) + a.shape[1:], np.float32), a[i:]])
sf.write(p, a, sr)
