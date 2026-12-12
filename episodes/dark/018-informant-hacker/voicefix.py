"""018 voice fix: insert 1.2 s of silence after "...trying to protect." (63.27 s in take cbvoice-018-informant-hacker-48953652452)
for the near-silence before the turn. timeline.json in the repo is already shifted to match.
Usage: python3 voicefix.py EP/voice.wav (run by audio.sh after the download)."""
import sys, numpy as np, soundfile as sf
AT, GAP = 63.27, 1.2
p = sys.argv[1]; a, sr = sf.read(p, dtype='float32'); i = int(AT * sr)
z = np.zeros((int(GAP * sr),) + a.shape[1:], np.float32)
sf.write(p, np.concatenate([a[:i], z, a[i:]]), sr)
