# every combat cue, worked out from nothing: noise, clicks and filters. No recordings go in
import numpy as np, subprocess, os
from scipy.signal import butter, sosfilt, lfilter
from scipy.io import wavfile
SR=32000
rng=np.random.default_rng(1932)
def N(s): return int(SR*s)
def bp(x,lo,hi,o=2): return sosfilt(butter(o,[lo/(SR/2),min(hi,SR/2*.98)/(SR/2)],'band',output='sos'),x)
def lp(x,f,o=2): return sosfilt(butter(o,f/(SR/2),output='sos'),x)
def hp(x,f,o=2): return sosfilt(butter(o,f/(SR/2),'high',output='sos'),x)
def env(n,pts):
    t,v=zip(*pts); return np.interp(np.arange(n)/SR,t,v)
def formants(x,tracks):
    # moving throat: each one a resonance whose pitch slides over time, worked out in small blocks with its memory kept
    out=np.zeros(len(x)); B=64
    for (f0,f1,bw,g) in tracks:
        zi=np.zeros(2)
        for i in range(0,len(x),B):
            u=i/len(x); f=f0+(f1-f0)*u; r=np.exp(-np.pi*bw/SR); a=[1,-2*r*np.cos(2*np.pi*f/SR),r*r]
            y,zi=lfilter([1-r],a,x[i:i+B],zi=zi); out[i:i+B]+=y*g
    return out
def fry(n,f0,f1,jit,breath=.12):
    # a throat that opens in separate clacks, not a hum: uneven in time and strength
    x=np.zeros(n); t=0
    while t<n:
        u=t/n; f=(f0+(f1-f0)*u)*(1+rng.normal(0,jit)); k=N(.0016+.0012*rng.random()); a=.55+.45*rng.random()
        e=min(n,int(t)+k); x[int(t):e]+=a*np.hanning(2*k)[k:k+e-int(t)]*(1 if rng.random()<.85 else -.6)
        if rng.random()<.3:   # double clack
            s=int(t+N(.004+.004*rng.random())); e=min(n,s+k)
            if s<n: x[s:e]+=.5*a*np.hanning(2*k)[k:k+e-s]
        t+=SR/max(12,f)
    return x+breath*rng.normal(0,1,n)*(.3+.7*np.convolve(np.abs(x),np.ones(200)/60,'same').clip(0,1))
def boot(n,at,w=1,grit=1):
    x=np.zeros(n); s=N(at); m=min(n-s,N(.2)); t=np.arange(m)/SR; f=rng.uniform(62,82)
    th=np.sin(2*np.pi*(f*t+26*(1-np.exp(-t*50))/50*2))*np.exp(-t*30)
    kn=bp(rng.normal(0,1,m),180,620)*np.exp(-t*46)*1.6
    g=np.zeros(m)
    for _ in range(int(26*grit)):
        p=int(abs(rng.normal(.012,.03))*SR); q=N(rng.uniform(.002,.007))
        if p+q<m: g[p:p+q]+=rng.normal(0,1,q)*np.hanning(q)*rng.uniform(.2,1)
    g=bp(g,900,5200)*np.exp(-t*16)
    x[s:s+m]+=w*(th*.95+kn*.55+g*.55*grit); return x
def cloth(n,at,d,v):
    x=np.zeros(n); s=N(at); m=min(n-s,N(d)); x[s:s+m]=bp(rng.normal(0,1,m),700,3600)*np.hanning(m)*v; return x
def wet(n,at,k,v):
    x=np.zeros(n)
    for _ in range(k):
        s=N(at+rng.random()*(n/SR-at-.05)); m=N(rng.uniform(.006,.016)); t=np.arange(m)/SR; f=rng.uniform(500,1500); f2=f*rng.uniform(1.4,2.4)
        if s+m<n: x[s:s+m]+=v*rng.uniform(.3,1)*np.sin(2*np.pi*(f*t+(f2-f)*t*t/(2*m/SR)))*np.hanning(m)
    return x
def out(name,x,peak=.9,drive=1.6):
    x=x/np.max(np.abs(x)); x=np.tanh(x*drive)/np.tanh(drive); x=hp(x,45); f=N(.02); x[-f:]*=np.linspace(1,0,f); x=x/np.max(np.abs(x))*peak
    wavfile.write(name+'.wav',SR,(x*32767).astype(np.int16)); subprocess.run(['ffmpeg','-y','-loglevel','error','-i',name+'.wav','-ac','1','-b:a','64k','-map_metadata','-1',name+'.mp3'],check=True)
for i,c in enumerate('abc'):
    d=rng.uniform(-.06,.06)
    # SWING: a boot planted hard, and air dragged in through the teeth
    n=N(.44); air=formants(rng.normal(0,1,n),[(640*(1+d),820*(1+d),210,.7),(1500*(1+d),1950*(1+d),260,1),(2900,3300,420,.75)])
    air*=env(n,[(0,0),(.03,.75),(.2,1),(.31,.7),(.36,0),(.44,0)])*(1+.25*lp(rng.normal(0,1,n),38)*6)
    rat=formants(fry(n,46,64,.2,.05),[(560,700,130,1),(1450,1800,200,.5)])*env(n,[(0,0),(.05,.8),(.3,.5),(.36,0),(.44,0)])
    out('cue_swing_'+c,hp(boot(n,.0,1.0,1.4),110)+1.0*air/np.max(np.abs(air))+.4*rat/np.max(np.abs(rat))+cloth(n,.05,.22,.12))
    # GRAB: no boot. A throat rattling open, climbing, wet, and cut off
    n=N(.66); v=formants(fry(n,19+3*i,66+5*i,.24,.1),[(430*(1+d),760*(1+d),95,1),(980*(1+d),1420*(1+d),130,.85),(2350,2750,240,.4)])
    v*=env(n,[(0,0),(.02,.85),(.3,.8),(.55,1),(.6,.7),(.64,0),(.66,0)]); v/=np.max(np.abs(v))
    out('cue_grab_'+c,v+wet(n,.04,16,.2)+cloth(n,.3,.3,.1),drive=2.2)
    # the blow itself: short effort from the chest
    n=N(.24); v=formants(fry(n,118+8*i,74,.07,.3),[(620*(1+d),470,110,1),(1120*(1+d),900,150,.6),(2450,2300,260,.25)])*env(n,[(0,0),(.012,1),(.09,.7),(.2,0),(.24,0)])
    out('cue_blow_'+c,v/np.max(np.abs(v))+cloth(n,0,.12,.2),peak=.75,drive=2)
    # RUSH: heavy boot, running
    b=boot(N(.2),0,1,1.5); out('cue_rush_'+c,lp(b,200)*.35+hp(b,200)*1.5+cloth(N(.2),.03,.12,.25),drive=2.4)
for c in 'ab':
    # HEAVY: a slow, deep drag of air over a loose throat, off a stamped foot
    n=N(.78); air=formants(rng.normal(0,1,n),[(360,520,150,1),(900,1250,210,.8),(2300,2600,380,.4)])*env(n,[(0,0),(.08,.6),(.45,1),(.6,.6),(.68,0),(.78,0)])
    v=formants(fry(n,24,40,.18,.06),[(340,470,95,1),(860,1150,150,.6)])*env(n,[(0,0),(.05,.9),(.55,.9),(.68,0),(.78,0)])
    out('cue_heavy_'+c,hp(boot(n,0,1.2,1.4),100)+.75*air/np.max(np.abs(air))+.85*v/np.max(np.abs(v)),drive=2)
