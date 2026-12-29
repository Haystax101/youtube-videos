"""voice + recorded CC0 effects (release sfx-v1) + low tones -> audio.wav at -14 LUFS, 10 s. No music.
python3 mix.py laptop|robot SFX_ROOT OUT.wav"""
import sys,glob,subprocess,os,numpy as np,soundfile as sf
W,R,O=sys.argv[1:4];SR=48000;D=10.0;N=int(D*SR);H=os.path.dirname(os.path.abspath(__file__))
def load(p):return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',p,'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout,np.float32).copy()
v=load(H+'/../flat-bots/voice.wav')[:int(8.86*SR)];v[-2400:]*=np.linspace(1,0,2400);v=np.pad(v,(0,N-len(v)));act=np.abs(v)>.02;v*=.13/np.sqrt((v[act]**2).mean())
fx=np.zeros(N+SR*20)
def rec(id,t,db,dur=1.2,bed=False,rate=1):
    x=load(glob.glob(f'{R}/*/{id}_*')[0])
    if rate!=1:x=np.interp(np.arange(0,len(x),rate),np.arange(len(x)),x)
    if not bed:a=np.abs(x);on=int(np.argmax(a>a.max()*.15));x=x[max(0,on-240):]
    x=x[:int(dur*SR)];n=len(x);x=x/max(np.abs(x).max(),1e-6);f=min(int((.3 if bed else .15)*SR),n//2);x[-f:]*=np.linspace(1,0,f)
    if bed:x[:f]*=np.linspace(0,1,f);x*=.1/np.sqrt((x**2).mean())
    i=max(0,int(t*SR));fx[i:i+n]+=x*10**(db/20)
def tone(t,f0,f1,d,db,k=4):
    n=int(d*SR);u=np.arange(n)/SR;f=np.linspace(f0,f1,n);x=np.sin(2*np.pi*np.cumsum(f)/SR)*np.minimum(1,u/.008)*np.exp(-u/d*k);i=int(t*SR);fx[i:i+n]+=x*10**(db/20)
rec(776267,0,-25,D,True);PT=[5.78+.145*i for i in range(10)]
def motor(t,d,db):tone(t,170,240,d,db,1.5);tone(t,342,476,d,db-5,1.5)       # small servo
if W=='laptop':
    rec(213066,0,-13,1.3);tone(0,90,42,.8,-13);tone(.1,300,760,.25,-24)
    for t in(.95,1.5,2.35,3.6,4.72):motor(t,.28,-23)
    for t in(3.75,4.7):rec(342984,t,-20,.5)
    tone(4.1,880,1320,.12,-24)
    for i in range(3):tone(5.05+i*.12,900+i*150,900+i*150,.08,-26)
    for t in PT:rec(546974,t,-13,.15);tone(t,120,80,.06,-22)
    rec(213066,7.88,-10,1.0,rate=.8);rec(332112,7.28,-15,1.0);tone(7.3,60,120,1.3,-15,1);tone(9.05,620,70,.7,-16);rec(687108,9.05,-14,.3)
else:
    rec(590171,0,-14,.8);rec(342984,.05,-18,.6);tone(.0,240,700,.25,-22)
    for t in(.95,1.75,2.5,3.4,4.5,7.78,8.78):motor(t,.3,-23)
    rec(687108,1.42,-12,.3);rec(687108,3.12,-20,.3);tone(4.0,880,1320,.12,-23)
    for t in(4.62,4.78,4.94):rec(148802,t,-20,.25)
    for i in range(3):tone(5.0+i*.12,900+i*150,900+i*150,.08,-26)
    for t in PT:rec(546974,t,-13,.15,rate=.7);tone(t,150,85,.07,-19)
    rec(213066,7.62,-8,1.3,rate=.8);tone(7.62,85,40,1.1,-12);rec(332112,7.66,-15,1.0);rec(148802,7.92,-14,.3);rec(687108,8.9,-14,.3);tone(8.92,500,90,.5,-18)
fx=fx[:N];m=v+fx;print('voice over effects dB',round(20*np.log10(np.sqrt((v[act]**2).mean())/np.sqrt((fx[act]**2).mean())),1))
t=O+'.raw.wav';sf.write(t,m/max(1,np.abs(m).max()/.95),SR);subprocess.run(['ffmpeg','-y','-v','error','-i',t,'-af','alimiter=limit=0.5:level=false,loudnorm=I=-13:TP=-1.5:LRA=11','-ar','48000',O],check=True);os.remove(t)
