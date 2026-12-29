"""voice.wav + recorded CC0 effects (release sfx-v1) + small robot tones -> audio.wav at -14 LUFS. No music.
python3 mix.py SFX_ROOT OUT_DIR"""
import sys,glob,subprocess,numpy as np,soundfile as sf
R,O=sys.argv[1:3];SR=48000;D=15.2;N=int(D*SR)
def load(p):
    r=subprocess.run(['ffmpeg','-v','error','-i',p,'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout;return np.frombuffer(r,np.float32).copy()
v=load('voice.wav')[:N];v=np.pad(v,(0,N-len(v)));act=np.abs(v)>.02;v*=.13/np.sqrt((v[act]**2).mean())
fx=np.zeros(N+SR*20)
def rec(id,t,db,dur=1.2,bed=False,skip=0):
    x=load(glob.glob(f'{R}/*/{id}_*')[0]);
    if not bed:
        a=np.abs(x);on=int(np.argmax(a>a.max()*.15));x=x[max(0,on-240):]          # start at the sound itself
    x=x[int(skip*SR):][:int(dur*SR)];n=len(x);x=x/max(np.abs(x).max(),1e-6)
    f=min(int((.3 if bed else .12)*SR),n//2);x[-f:]*=np.linspace(1,0,f)
    if bed:x[:f]*=np.linspace(0,1,f);x*=.1/np.sqrt((x**2).mean())
    i=int(t*SR);fx[i:i+n]+=x*10**(db/20)
def tone(t,f0,f1,d,db):
    n=int(d*SR);u=np.arange(n)/SR;f=np.linspace(f0,f1,n);x=np.sin(2*np.pi*np.cumsum(f)/SR)*np.minimum(1,u/.006)*np.exp(-u/d*4);i=int(t*SR);fx[i:i+n]+=x*10**(db/20)
rec(776267,0,-27,D,True)                                   # room and machine hum under everything
rec(450282,0,-15,3.0,True)                                 # typing
rec(590171,0,-17,.6);tone(.05,300,720,.18,-17)             # hatch, pop up
tone(1.5,340,900,.2,-18);rec(148802,1.93,-15,.3)           # hop and landing
tone(1.98,1250,1250,.08,-24);tone(2.3,1500,1500,.08,-24)   # ticks on the clipboard
for t in(2.86,4.4,5.1,7.16,8.7):rec(342984,t,-19,.6)
rec(172411,3.44,-19,.5)
for t in(3.95,5.05,5.75):tone(t,1250,1250,.07,-24);tone(t+.08,1700,1700,.09,-24)
for i in range(4):tone(4.55+i*.17,900+i*120,900+i*120,.06,-27)
for t in(5.72,5.94,6.16,6.38,6.6,6.82,7.04):rec(546974,t,-13,.15);tone(t,500,420,.05,-22)
rec(213066,7.93,-9,.9);rec(172411,7.93,-14,.6);rec(332112,8.0,-14,1.0);tone(8.0,260,880,.3,-15)
tone(9.0,420,640,.12,-22);tone(9.87,380,760,.14,-20);rec(332112,10.5,-20,.4)
for i in range(3):tone(10.72+i*.12,1300+i*200,1300+i*200,.1,-24)
for t in(11.95,12.1):tone(t,620,980,.12,-21)
rec(687108,13.92,-8,.3);tone(14.0,700,90,.75,-13);rec(148802,14.45,-18,.3)
fx=fx[:N];m=v+fx;e=np.sqrt((v[act]**2).mean());b=np.sqrt((fx[act]**2).mean());print('voice over effects dB',round(20*np.log10(e/b),1))
sf.write(f'{O}/mix.wav',m/max(1,np.abs(m).max()/.95),SR)
subprocess.run(['ffmpeg','-y','-v','error','-i',f'{O}/mix.wav','-af','alimiter=limit=0.5:level=false,loudnorm=I=-14:TP=-1.5:LRA=11','-ar','48000',f'{O}/audio.wav'],check=True)
