"""NO MUSIC (george 28 Dec: sound effects and ambience only). 047 has no score: this writes a silent EP/music.wav of the
video's length only so mixep.py's stem layout stays the same as the earlier builds (its music gain is 0 anyway).
Usage: python3 score.py EP_DIR -> EP_DIR/music.wav (silence)"""
import sys, json, numpy as np, soundfile as sf
SR = 24000
here = sys.argv[1]
B = json.load(open(f'{here}/timeline.json'))['beats']
D_ = B[-1]['words'][-1]['e'] + 0.3
sf.write(f'{here}/music.wav', np.zeros(int((D_ + 0.2) * SR), np.float32), SR); print('music: none (silent stem)', round(D_, 1), 's')
