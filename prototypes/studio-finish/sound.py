# sound for the test clip: the original Short's own mix up to the close-up, then the same kitchen bed with a few small effects
import numpy as np, soundfile as sf, sys, subprocess, glob
SR=48000; R='../../assets/sfx/'; src='/mnt/project-files/gary-tries-it/055-paid-chocolate-pudding.mp4'
subprocess.run(['ffmpeg','-y','-loglevel','error','-ss','26.8667','-i',src,'-t','12.0','-ac','2','-ar',str(SR),'/tmp/o.wav'],check=True)
o,_=sf.read('/tmp/o.wav'); N=int(15*SR); y=np.zeros((N,2)); n=int(12.0*SR); f=int(.06*SR); o=o[:n]; o[-f:]*=np.linspace(1,0,f)[:,None]; y[:len(o)]=o
def rec(g,lo,hi,start,d):
    p=glob.glob(R+g)[0]; x,s=sf.read(p,always_2d=True); x=x.mean(1)[int(start*s):int((start+d)*s)]; x=np.interp(np.arange(int(d*SR))*s/SR,np.arange(len(x)),x)
    X=np.fft.rfft(x); q=np.fft.rfftfreq(len(x),1/SR); X[(q<lo)|(q>hi)]=0; x=np.fft.irfft(X,len(x)); return x/(np.sqrt((x**2).mean())+1e-9)
def put(x,at,g,fi=.01,fo=.05):
    x=x.copy()*g; a=int(fi*SR); b=int(fo*SR); x[:a]*=np.linspace(0,1,a); x[-b:]*=np.linspace(1,0,b); i=int(at*SR); x=x[:N-i]; y[i:i+len(x)]+=x[:,None]
put(rec('hum/536529*',70,1300,40,3.2),11.8,.012,.2,.3); put(rec('birds/188371*',900,4500,60,3.2),11.8,.012,.2,.3)
t=lambda d:np.arange(int(d*SR))/SR
def pop(f,d): q=t(d); return np.sin(2*np.pi*np.cumsum(f*(1+1.8*(q/d)**.6))/SR)*np.sin(np.pi*q/d)
def modal(fs,ds,d): q=t(d); return sum(np.sin(2*np.pi*f*q)*np.exp(-q/k) for f,k in zip(fs,ds))/len(fs)
C=12.0833   # the close-up starts here
put(pop(330,.12),C+.62,.16); put(pop(520,.08),C+1.05,.11)
put(modal([190,330,1250],[.05,.04,.02],.2),C+1.36,.30); put(rec('hum/536529*',200,900,10,.25),C+1.35,.02)
put(modal([2350,4710,7030],[.35,.2,.1],.8),C+2.43,.10); put(modal([2960,5900],[.3,.15],.7),C+2.5,.07)
sf.write('/tmp/m.wav',np.clip(y,-1,1),SR)
