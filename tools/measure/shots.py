"""Fast study pass: cuts, motion, colour, every shot on contact sheets, sound. usage: shots.py VIDEO OUT"""
import sys,subprocess,json,os,numpy as np,cv2
v,out=sys.argv[1:3];os.makedirs(out,exist_ok=True);W,H,F=270,480,30
raw=subprocess.run(['ffmpeg','-v','error','-threads','2','-i',v,'-vf',f'fps={F},scale={W}:{H}:flags=area','-f','rawvideo','-pix_fmt','bgr24','-'],capture_output=True).stdout
f=np.frombuffer(raw,np.uint8).reshape(-1,H,W,3);n=len(f)
sm=[cv2.resize(x,(45,80),interpolation=cv2.INTER_AREA).astype(np.float32) for x in f]
hs=[cv2.normalize(cv2.calcHist([cv2.cvtColor(x.astype(np.uint8),cv2.COLOR_BGR2HSV)],[0,1,2],None,[8,4,8],[0,180,0,256,0,256]),None,1,0,cv2.NORM_L1) for x in sm]
d=np.array([0]+[np.abs(sm[i]-sm[i-1]).mean() for i in range(1,n)]);hd=np.array([0]+[cv2.compareHist(hs[i],hs[i-1],cv2.HISTCMP_BHATTACHARYYA) for i in range(1,n)])
cuts=[]
for i in range(2,n-2):
  loc=np.median(np.r_[d[max(1,i-8):i],d[i+1:i+9]])
  if d[i]>14 and d[i]>3*loc+4 and hd[i]>.2 and (not cuts or i-cuts[-1]>=5):cuts.append(i)
# camera vs subject motion on every 3rd frame
g=[cv2.cvtColor(cv2.resize(x,(180,320)),cv2.COLOR_BGR2GRAY) for x in f[::3]];cs=set(c//3 for c in cuts)|set(c//3+1 for c in cuts)
cam=[];res=[]
for i in range(1,len(g)):
  if i in cs:continue
  p=cv2.goodFeaturesToTrack(g[i-1],150,.01,7)
  if p is None:cam.append(0);res.append(0);continue
  q,s,_=cv2.calcOpticalFlowPyrLK(g[i-1],g[i],p,None);ok=s.ravel()==1
  M=cv2.estimateAffinePartial2D(p[ok],q[ok])[0] if ok.sum()>6 else None
  if M is None:cam.append(0);res.append(0);continue
  c=np.array([90,160,1.]);cam.append(float(np.hypot(*(M@c-c[:2]))+90*abs(np.hypot(M[0,0],M[1,0])-1)))
  w=cv2.warpAffine(g[i-1],M,(180,320));a=np.abs(cv2.GaussianBlur(w,(5,5),0).astype(int)-cv2.GaussianBlur(g[i],(5,5),0).astype(int));res.append(float((a[10:-10,8:-8]>18).mean()*100))
b=[0]+cuts+[n];L=np.diff(b)/F
hsv=np.array([cv2.cvtColor(x.astype(np.uint8),cv2.COLOR_BGR2HSV).reshape(-1,3).mean(0) for x in sm[::6]])
wav=out+'/a.wav';subprocess.run(['ffmpeg','-v','error','-y','-i',v,'-ac','1','-ar','16000',wav])
ln=subprocess.run(['ffmpeg','-hide_banner','-nostats','-i',v,'-vn','-af','ebur128=peak=true','-f','null','-'],capture_output=True,text=True).stderr.split('Summary:')[-1]
g_=lambda k:ln.split(k)[1].split()[0]
s=dict(video=os.path.basename(v),sec=round(n/F,1),cuts=len(cuts),shot_med=round(float(np.median(L)),2),shot_mean=round(float(L.mean()),2),shots_first10s=sum(c<300 for c in cuts)+1,longest=round(float(L.max()),1),
 cam_med_pxs=round(float(np.median(cam))*10,1),cam_still_pct=round(float((np.array(cam)<.15).mean()*100)),subj_med_pct=round(float(np.median(res)),1),subj_quiet_pct=round(float((np.array(res)<1).mean()*100)),
 sat=round(float(hsv[:,1].mean())),val=round(float(hsv[:,2].mean())),lufs=g_('I:'),lra=g_('LRA:'))
json.dump(dict(s,cuts_f=cuts),open(out+'/s.json','w'));print(json.dumps(s))
tiles=[]
for k in range(len(b)-1):
  a,e=b[k],b[k+1]
  m=[a+1,(a+e)//2,e-2] if e-a>=20 else [a+1,(a+e)//2]
  if e-a>120:m=list(np.linspace(a+1,e-2,2+(e-a)//40).astype(int))
  for t in m:
    x=f[min(max(t,0),n-1)].copy();cv2.rectangle(x,(0,0),(118,22),(0,0,0),-1);cv2.putText(x,f'{k+1}  {t/F:.1f}s',(3,16),0,.5,(255,255,255),1,cv2.LINE_AA);tiles.append(x)
C=9;R=3
for i in range(0,len(tiles),C*R):
  t=tiles[i:i+C*R]+[np.zeros((H,W,3),np.uint8)]*(C*R-len(tiles[i:i+C*R]))
  cv2.imwrite(f'{out}/s{i//(C*R):02d}.jpg',np.vstack([np.hstack(t[r*C:r*C+C]) for r in range(R)]),[1,82])
