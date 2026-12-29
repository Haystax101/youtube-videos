"""voice.wav (hook lines reused from the approved trial + the rest) -> words.json: real word times by beat, loudness for the mouth.
python words.py REST_DIR"""
import json,sys,difflib,re,numpy as np,soundfile as sf
R=sys.argv[1];S=json.load(open('script.json'))
a,sr=sf.read('../../../prototypes/flat-bots/voice.wav');b,s2=sf.read(R+'/voice.wav');assert sr==s2
r=lambda v:np.sqrt((v[np.abs(v)>.02]**2).mean());b=b*r(a[:int(7.2*sr)])/r(b);x=np.concatenate([a[:int(7.2*sr)],b]);x*=.95/max(.95,np.abs(x).max());sf.write('voice.wav',x,sr)
from faster_whisper import WhisperModel
seg,_=WhisperModel('small.en',compute_type='int8').transcribe('voice.wav',word_timestamps=True);W=[k for g in seg for k in g.words];print(' '.join(k.word.strip() for k in W))
n=lambda s:re.sub(r"[^a-z]",'',s.lower());flat=[(bt['id'],t) for bt in S['beats'] for l in bt['lines'] for t in l['text'].split()]
m=difflib.SequenceMatcher(None,[n(t) for _,t in flat],[n(k.word) for k in W],autojunk=False);T=[None]*len(flat)
for i,j,c in m.get_matching_blocks():
    for q in range(c):T[i+q]=(W[j+q].start,W[j+q].end)
print('unmatched',[flat[i] for i,v in enumerate(T) if v is None])
for i,v in enumerate(T):
    if v is None:p=T[i-1][1];nx=next((T[k][0] for k in range(i+1,len(T)) if T[k]),p+.3);T[i]=(p,max(p+.1,nx))
beats=[]
for bt in S['beats']:
    ii=[i for i,f in enumerate(flat) if f[0]==bt['id']];beats.append({'id':bt['id'],'s':round(T[ii[0]][0],2),'e':round(T[ii[-1]][1],2),'words':[{'w':flat[i][1],'s':round(T[i][0],2),'e':round(T[i][1],2)} for i in ii]})
h=sr//30;e=[float(np.sqrt((x[i:i+h]**2).mean())) for i in range(0,len(x),h)];mx=max(e)
json.dump({'dur':round(max(beats[-1]['e']+.9,len(x)/sr),2),'beats':beats,'amp':[round(v/mx,2) for v in e]},open('words.json','w'))
print([(b['id'],b['s'],b['e']) for b in beats])
