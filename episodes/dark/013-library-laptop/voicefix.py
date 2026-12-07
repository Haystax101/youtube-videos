"""Two small repairs to the downloaded Chatterbox take (013): the third "Silk Road" came out slurred ("soak road"),
so it is replaced by the clean second take of the same words, and a short pause is opened after "His." so it does not
run on into "Agents". Applied once, straight after the voice is downloaded (audio.sh). timeline.json in git already
carries the shifted times. Usage: python3 voicefix.py EP/voice.wav"""
import sys, numpy as np, soundfile as sf
x, sr = sf.read(sys.argv[1]); mono = x.ndim == 1
S = lambda t: int(round(t * sr)); F = S(0.008)
def xjoin(a, b):  # join with a short crossfade
    r = np.linspace(0, 1, F)[:, None] if not mono else np.linspace(0, 1, F)
    return np.concatenate([a[:-F], a[-F:] * (1 - r) + b[:F] * r, b[F:]])
src = x[S(40.003) - F:S(40.458) + F]
out = xjoin(xjoin(x[:S(74.541)], src), x[S(74.971):])            # Silk Road (third) <- Silk Road (second)
gap = np.zeros((S(0.25),) + x.shape[1:])
out = np.concatenate([out[:S(53.03)], gap, out[S(53.03):]])       # pause after "His."
sf.write(sys.argv[1], out, sr)
print('voicefix: ok', round(len(x) / sr, 3), '->', round(len(out) / sr, 3))
