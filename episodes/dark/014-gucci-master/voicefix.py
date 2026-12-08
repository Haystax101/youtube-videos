"""One repair to the downloaded Chatterbox take (014): "A real bank" came out as "a wheel bank", so that "real" is
replaced by the clean "real" from "None of it is real". Applied once, straight after the voice is downloaded (audio.sh).
timeline.json in git already carries the shifted times. Usage: python3 voicefix.py EP/voice.wav"""
import sys, numpy as np, soundfile as sf
x, sr = sf.read(sys.argv[1]); S = lambda t: int(round(t * sr)); F = S(0.008)
def xjoin(a, b):
    r = np.linspace(0, 1, F) if x.ndim == 1 else np.linspace(0, 1, F)[:, None]
    return np.concatenate([a[:-F], a[-F:] * (1 - r) + b[:F] * r, b[F:]])
src = x[S(34.49) - F:S(34.703) + F]
out = xjoin(xjoin(x[:S(49.256)], src), x[S(49.458):])
sf.write(sys.argv[1], out, sr); print('voicefix: ok', round(len(x) / sr, 3), '->', round(len(out) / sr, 3))
