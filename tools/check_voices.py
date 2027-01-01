#!/usr/bin/env python3
"""Does every character sound like the person on screen? (george, 1 Jan 2027: "men with female voices and vice versa")

    python3 tools/check_voices.py EP [--wav FILE]     EP/voice.wav + EP/timeline.json + script.json
    exit 0 fine, 1 a voice does not fit, 2 could not be checked (the listening model is missing)

script.json says who each speaker is ON SCREEN:   "cast": {"presenter": "woman", "producer": "man", "pupil": "boy"}
Two measurements, and both have to fit, because each one alone is fooled:
  - a listening model trained on men and women reading (wav2vec2, Apache 2.0). It called the producer of 080 a man, at a pitch of 364 Hz.
  - the middle pitch of the line. Men talk at about 85-180 Hz, women at about 165-255. A man above MAN_MAX sounds like a woman or a child,
    a woman below WOMAN_MIN like a man. A line that is truly shouted may go higher: "shout": true on that line in script.json.
The narrator is left out: nobody sees them, and george picks that voice himself. Runs in the voice tools' own Python (tools/short_voice.py)."""
import json, os, subprocess, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
MODEL = 'alefiury/wav2vec2-large-xlsr-53-gender-recognition-librispeech'
MAN_MAX, WOMAN_MIN, SURE, SIDES = 190, 155, 0.9, ('man', 'woman', 'boy', 'girl')


def pitch(x, sr=16000):
    """middle pitch in Hz of the voiced parts, None if there is too little voice. Goes by the shortest strong repeat, so a deep voice is not read an octave up or down"""
    import numpy as np
    out, n = [], sr // 10; top = float((x ** 2).max()) if len(x) else 0
    for i in range(0, len(x) - n, sr // 100):
        w = x[i:i + n] - x[i:i + n].mean(); e = float((w ** 2).mean())
        if e < top * 2e-3 or e < 1e-6: continue
        f = np.fft.rfft(w * np.hanning(n), 4 * n); r = np.fft.irfft(f * np.conj(f))[:n]; h = np.fft.rfft(np.hanning(n), 4 * n); r = r / r[0] / np.maximum(np.fft.irfft(h * np.conj(h))[:n] / (np.hanning(n) ** 2).sum(), 1e-3)
        a, b = sr // 450, sr // 65; q = r[a:b]; m = float(q.max())
        if m < 0.6: continue
        k = next(k for k in range(1, len(q) - 1) if q[k] >= 0.88 * m and q[k] >= q[k - 1] and q[k] >= q[k + 1]) if any(q[k] >= 0.88 * m and q[k] >= q[k - 1] and q[k] >= q[k + 1] for k in range(1, len(q) - 1)) else int(q.argmax())
        out.append(sr / (a + k))
    return float(np.median(out)) if len(out) >= 8 else None


_M = None
def manly(x):
    """0..1: how sure the listening model is that this is a man (16 kHz)"""
    global _M
    import torch
    from transformers import AutoFeatureExtractor, AutoModelForAudioClassification
    if not _M: _M = (AutoFeatureExtractor.from_pretrained(MODEL), AutoModelForAudioClassification.from_pretrained(MODEL).eval())
    with torch.inference_mode(): p = torch.softmax(_M[1](**_M[0](x, sampling_rate=16000, return_tensors='pt')).logits[0], -1)
    return float(p[{v.lower(): k for k, v in _M[1].config.id2label.items()}['male']])


def verdict(side, hz, man, shout=False):
    """(fits, why) for one line: side is who they are on screen, man the model's 0..1 (None: not asked)"""
    if side in ('boy', 'girl'): return True, 'a child: listen yourself'
    sure = None if man is None else (man if side == 'man' else 1 - man)
    if sure is not None and sure < SURE: return False, f'sounds like a {"woman" if side == "man" else "man"} ({100 * sure:.0f}% sure it is a {side})'
    if hz and side == 'man' and hz > MAN_MAX and not shout: return False, f'too high for a man: {hz:.0f} Hz, at most {MAN_MAX}'
    if hz and side == 'woman' and hz < WOMAN_MIN: return False, f'too low for a woman: {hz:.0f} Hz, at least {WOMAN_MIN}'
    return True, f'{hz:.0f} Hz' if hz else 'too short for a pitch'


def spoken(script, timeline):
    """[(speaker, start, end, text, line)] for every line that is not the narrator's"""
    out = []
    for b, t in zip(script['beats'], timeline['beats']):
        k = 0
        for ln in b['lines']:
            n = len(ln['text'].split()); w = t['words'][k:k + n]; k += n
            if ln.get('speaker') not in (None, 'narrator') and w: out.append((ln['speaker'], w[0]['s'], w[-1]['e'], ln['text'], ln))
    return out


def load(f, a=0, d=None):
    import numpy as np
    c = ['ffmpeg', '-v', 'error', '-ss', str(a)] + (['-t', str(d)] if d else []) + ['-i', str(f), '-ac', '1', '-ar', '16000', '-f', 'f32le', '-']
    return np.frombuffer(subprocess.run(c, capture_output=True, check=True).stdout, np.float32)


def check(ep, wav):
    s = json.loads((ep / 'script.json').read_text()); cast = s.get('cast') or {}; bad = 0
    for who, a, b, text, ln in spoken(s, json.loads((ep / 'timeline.json').read_text())):
        side = cast.get(who)
        if side not in SIDES: print(f'FAIL {a:5.1f}s {who}: say who is on screen, "cast": {{"{who}": "man" or "woman"}} in script.json'); bad += 1; continue
        x = load(wav, max(0, a - .02), b - a + .04); ok, why = verdict(side, pitch(x), manly(x) if side in ('man', 'woman') else None, ln.get('shout'))
        print(f'{"ok  " if ok else "FAIL"} {a:5.1f}s {who} ({side}): {why}: "{text}"'); bad += not ok
    print(f'{bad} voice(s) that do not fit the person on screen'); return 1 if bad else 0


if __name__ == '__main__':
    a = sys.argv[1:]
    if not a or a[0] in ('-h', '--help'): sys.exit(__doc__)
    ep = Path(a[0]); wav = a[a.index('--wav') + 1] if '--wav' in a else ep / 'voice.wav'
    if not spoken(json.loads((ep / 'script.json').read_text()), json.loads((ep / 'timeline.json').read_text())): print('nobody but the narrator speaks'); sys.exit(0)
    py = Path(os.environ.get('SHORT_VOICE_HOME', Path.home() / '.cache/short-voice')) / 'actors/bin/python'
    if '--here' not in a:
        if not py.exists(): print(f'not checked: the voice tools are not on this machine ({py}); run it where the voice was made'); sys.exit(2)
        have = (Path.home() / '.cache/huggingface/hub' / ('models--' + MODEL.replace('/', '--')) / 'snapshots').exists()
        sys.exit(subprocess.run([str(py), __file__, *a, '--here'], env={**os.environ, 'TRANSFORMERS_VERBOSITY': 'error', 'HF_HUB_DISABLE_PROGRESS_BARS': '1', **({'HF_HUB_OFFLINE': '1'} if have else {})}, stderr=None if os.environ.get('DEBUG') else subprocess.DEVNULL).returncode)
    sys.exit(check(ep, wav))
