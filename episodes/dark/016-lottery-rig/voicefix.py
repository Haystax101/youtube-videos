"""016 voice fix: insert 1.3 s of silence after "...never paid." (72.53 s in take cbvoice-016-lottery-rig-48511775056)
for the near-silence before the turn. timeline.json in the repo is already shifted to match.
Usage: python3 voicefix.py EP/voice.wav (run by audio.sh after the download)."""
import sys, numpy as np, soundfile as sf
AT, GAP = 72.53, 1.3
p = sys.argv[1]; a, sr = sf.read(p, dtype='float32'); i = int(AT * sr)
z = np.zeros((int(GAP * sr),) + a.shape[1:], np.float32)
sf.write(p, np.concatenate([a[:i], z, a[i:]]), sr)
