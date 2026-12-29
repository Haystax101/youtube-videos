"""voice.wav -> words.json: real word times (Whisper) and a 30 fps loudness track for the mouths."""
import json,sys,numpy as np,soundfile as sf
from faster_whisper import WhisperModel
x,sr=sf.read('voice.wav');s,_=WhisperModel('base.en',compute_type='int8').transcribe('voice.wav',word_timestamps=True)
w=[{'w':k.word.strip(),'s':round(k.start,2),'e':round(k.end,2)} for g in s for k in g.words]
h=sr//30;e=[float(np.sqrt((x[i:i+h]**2).mean())) for i in range(0,len(x),h)];m=max(e)
json.dump({'dur':len(x)/sr,'words':w,'amp':[round(a/m,2) for a in e]},open('words.json','w'))
print(len(x)/sr,' '.join(f"{a['w']}[{a['s']}]" for a in w))
