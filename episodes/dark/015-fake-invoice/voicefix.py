"""One repair to the downloaded Chatterbox take (015): "Quanta. Real supplier." came out as "Qwana. Wheel supplier.",
so those two words are replaced (and a stray "See." removed) by the clean "Quanta." and "real" from "a real Taiwanese giant called Quanta."
Applied once, straight after the voice is downloaded (audio.sh). timeline.json in git already carries the shifted
times. Usage: python3 voicefix.py EP/voice.wav"""
import sys, numpy as np, soundfile as sf
x, sr = sf.read(sys.argv[1]); S = lambda t: int(round(t * sr)); F = S(0.008)
def xjoin(a, b):
    r = np.linspace(0, 1, F) if x.ndim == 1 else np.linspace(0, 1, F)[:, None]
    return np.concatenate([a[:-F], a[-F:] * (1 - r) + b[:F] * r, b[F:]])
quanta = x[S(19.688) - F:S(20.16) + F]
gap = np.zeros((S(0.12),) + x.shape[1:])
real = x[S(18.04) - F:S(18.27) + F]
# and a stray "See." Chatterbox added between "supplier." and "Pay it." (original 39.50-40.08) is cut
out = xjoin(xjoin(xjoin(xjoin(xjoin(x[:S(38.1)], quanta), gap), real), x[S(38.92):S(39.50)]), x[S(40.08):])
sf.write(sys.argv[1], out, sr); print('voicefix: ok', round(len(x) / sr, 3), '->', round(len(out) / sr, 3))
