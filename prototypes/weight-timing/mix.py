# sound for the weight and timing clip: the same few recordings in both halves, placed on the contacts. python3 mix.py OUT.wav . Then: ffmpeg -i OUT.wav -af "acompressor=threshold=-26dB:ratio=2.5:attack=2:release=150:makeup=3,volume=5dB,alimiter=limit=0.8:level=0" FINAL.wav
import numpy as np, soundfile as sf, sys, glob
SR=48000; R='../../assets/sfx/'; N=int(12.4*SR); y=np.zeros(N); L=6.2; HIT=3.72; HO=HIT+.5
def rec(g,a,d,rate=1.0):
    x,s=sf.read(glob.glob(R+g)[0],always_2d=True); x=x.mean(1)[int(a*s):int((a+d*rate)*s)]; n=int(len(x)/s/rate*SR); return np.interp(np.arange(n)*rate*s/SR,np.arange(len(x)),x)
def hitat(g,rate=1.0,d=.5,pre=.02):   # cut a recording so its loudest moment starts the clip
    x,s=sf.read(glob.glob(R+g)[0],always_2d=True); x=x.mean(1); e=np.convolve(x**2,np.ones(240)/240,'same'); p=e.argmax(); q=p
    while q>0 and e[q]>.05*e[p] and p-q<.08*s: q-=1
    z=rec(g,max(0,q/s-pre),d,rate); return z/np.abs(z).max()
def put(x,at,g,fi=.003,fo=.08):
    x=x.copy()*g; a,b=int(fi*SR),min(len(x),int(fo*SR)); x[:a]*=np.linspace(0,1,a); x[-b:]*=np.linspace(1,0,b); i=int(at*SR); x=x[:N-i]; y[i:i+len(x)]+=x
nrm=lambda x:x/(np.sqrt((x**2).mean())+1e-9)
put(nrm(rec('hum/536529*',40,12.4)),0,.004,.2,.3); put(nrm(rec('birds/188371*',60,12.4)),0,.004,.2,.3)
step=lambda r:hitat('footsteps_hard/813622*',r,.28); thud=hitat('impact/162370*',.8,.9); body=hitat('fall/417994*',.85,.9); t=np.arange(int(.35*SR))/SR; low=np.sin(2*np.pi*(42*t+6*(1-np.exp(-t/.05))))*np.exp(-t/.09)
creak=lambda a,d,r=1:(lambda z:z/np.abs(z).max())(rec('creak/455851*',a,d,r))
for o in (0,L):
    put(thud,o+HIT,.55); put(body,o+HIT,.35); put(low,o+HIT,.5,.002)
for k in range(3): put(step(1),1.95+.2+.38*k,.16)
put(creak(20.7,.45),1.3,.07,.05,.1)
for a,g,r in ((.3,.14,1),(.46,.14,1),(2.2,.26,.85),(2.46,.24,.9),(2.68,.32,.8),(2.88,.28,.85),(3.16,.34,.78)): put(step(r),L+a,g)
put(creak(20.7,.55,.9),L+.74,.16,.06,.12); put(creak(20.4,.4,.85),L+1.52,.14,.05,.1); put(creak(21,.5,.95),L+2.95,.1,.08,.1)
put(hitat('impact/162370*',1.1,.4),L+HO+.19,.16)   # the chest drops flat off the foot
for n in range(5): put(step(1.1),L+HO+.06+.34*(n+1),.2*.9**n)
m=y/max(1,np.abs(y).max()/.85); sf.write(sys.argv[1],np.stack([m,m],1),SR); print('peak',np.abs(m).max())
