src=open('combat_3.py').read();exec(src[:src.index("for i,c in enumerate('123'):",src.index('import os'))])
rng=np.random.default_rng(1931)
def at(n,s0,sig):
    x=np.zeros(n);s=N(s0);m=min(len(sig),n-s);x[s:s+m]=sig[:m];return x
def edge(d,lo,hi,k): # steel through shirt and skin: all front, gone at once
    m=N(d);g=bp(rng.normal(0,1,m),lo,hi);return g/abs(g).max()*np.exp(-np.arange(m)/m*k)*np.minimum(1,np.arange(m)/N(.0008))
def tear(d,lo,hi,dens,k=1.6): # meat parting: hundreds of tiny uneven rips, never a note
    m=N(d);x=np.zeros(m)
    for _ in range(int(dens*d)):
        p=int(m*rng.random()**1.25);q=N(rng.uniform(.0015,.006));e=min(m,p+q);x[p:e]+=(rng.normal(0,1,q)*np.hanning(q))[:e-p]*rng.uniform(.15,1)
    y=bp(x,lo,hi);return y/abs(y).max()*np.exp(-np.arange(m)/m*k)
def suck(d,lo,hi): # pulling it back out: thick and grainy, swelling, then loose
    m=N(d);g=bp(rng.normal(0,1,m),lo,hi)*(.25+.75*smooth(m,70)**1.4);g=g/abs(g).max()*np.interp(np.arange(m)/m,[0,.25,.72,.8,1],[0,.55,1,.3,0]);return g
def bone(k,lo,hi,v=1,sp=.012):
    m=N(.09);x=np.zeros(m);t=0
    for i in range(k):
        s=N(t);q=min(m-s,N(.022))
        if q>8:
            g=bp(rng.normal(0,1,max(q,80)),lo,hi)[:q]*np.exp(-np.arange(q)/SR*rng.uniform(190,300));x[s:s+q]+=g/abs(g).max()*rng.uniform(.5,1)*(1-.12*i)
        t+=rng.uniform(.5,1.6)*sp
    return x*v
def steel(d,base,v): # the blade stopped dead inside something: a dull clank, choked off
    m=N(d);t=np.arange(m)/SR;x=sum(a*np.sin(2*np.pi*base*r*t+rng.random()*6)*np.exp(-t*q) for r,a,q in ((1,1,75),(1.59,.8,95),(2.71,.6,120),(3.93,.4,150)));return x/abs(x).max()*v
def body(n,f0,f1,v,d): return thud(n,0,f0,f1,v,d,1.0,.25)
def mix(q,lo,hi): return lp(q,150)*lo+hp(q,150)*hi
def spat(n,s0,k,v):
    x=np.zeros(n)
    for _ in range(k):
        m=N(rng.uniform(.004,.011));p=N(s0+rng.random()*.16)
        if p+m<n:x[p:p+m]+=v*rng.uniform(.2,1)*(bp(rng.normal(0,1,max(m,90)),500,2600)[:m])*np.hanning(m)
    return x
J=lambda a,b:rng.uniform(a,b)
# six different cuts, not one cut six times: meat only / rib / deep in bone / stuck / skids along bone / through and out
KIND=[dict(b=0,bv=0,out=.0,t=.16),dict(b=2,bv=.7,out=.14,t=.14),dict(b=4,bv=1,out=.18,t=.1),dict(b=3,bv=.8,out=.3,t=.08),dict(b=0,bv=0,out=.0,t=.1,skid=1),dict(b=2,bv=.6,out=.0,t=.24,sp=1)]
def rb(p,ref):return p
for i,K in enumerate(KIND,1):
    n=N(.66);x=mix(body(n,J(150,185),J(62,78),.75,34),.4,1.6)
    x+=at(n,0,edge(.055,1700,7600,5)*1.15)+at(n,.006,tear(K['t'],700,4200,900)*.75)
    if K['b']:x+=at(n,J(.008,.016),bone(K['b'],1200,5200,K['bv']))
    x+=at(n,.004,steel(.09,J(1250,1600),.2+.12*K['b']/4))
    if K.get('skid'):
        m=N(.13);g=bp(rng.normal(0,1,m),1900,5200)*(.3+.7*smooth(m,160));x+=at(n,.02,g/abs(g).max()*np.interp(np.arange(m)/m,[0,.1,1],[0,.7,0]))
    if K['out']:x+=at(n,J(.17,.21),suck(K['out'],420,2600)*.62)
    if K.get('sp'):x+=spat(n,.13,16,.55)
    out(f'mach_{i}',x,drive=1.9)
    n=N(.8);x=mix(body(n,J(120,145),J(46,58),1.2,20),.42,1.9)
    x+=at(n,0,edge(.04,900,4200,4)*.85)+at(n,.008,tear(K['t']*1.3,350,2400,700)*.8)
    k=K['b']+(2 if K['b'] else 0)
    if k:x+=at(n,J(.01,.02),bone(k,600,3300,K['bv']*1.15,.017))
    x+=at(n,.005,steel(.07,J(760,980),.18))
    if K.get('skid'):
        m=N(.16);g=bp(rng.normal(0,1,m),800,3000)*(.3+.7*smooth(m,120));x+=at(n,.02,g/abs(g).max()*np.interp(np.arange(m)/m,[0,.1,1],[0,.8,0]))
    if K['out']:x+=at(n,J(.22,.27),suck(K['out']*1.35,260,1700)*.7)
    if K.get('sp'):x+=spat(n,.15,20,.6)
    out(f'axe_{i}',x,drive=2)
# bare hands and blunt things: six each way of the three he liked
for i in range(1,7):
    n=N(.42)
    if i<=2:x=mix(thud(n,0,J(135,165),J(56,68),1,J(21,28),J(.8,1.2),J(.4,.7)),.34,2.4)+cloth(n,.01,.1,J(.15,.35))
    elif i<=4:x=mix(thud(n,0,J(108,130),J(42,52),1.1,J(13,18),J(1,1.4),J(.2,.4),120,J(450,620)),.42,3)+rush(n,.03,.16,J(.1,.3))
    else:x=mix(thud(n,0,J(155,185),J(54,64),1,20,1,.9,180,900),.34,2.2)+at(n,.004,bone(2,1100,4200,.9))
    out(f'hit_{i}',x,drive=2.2)
for i in range(7,13):
    n=N(.44);x=mix(thud(n,0,J(145,190),J(52,66),1,J(17,24),J(.8,1.2),J(.5,1),J(150,200),J(700,1000)),.34,2.2)+at(n,J(.003,.012),bone(int(J(1,5)),J(800,1300),J(3400,5000),J(.7,1.2),J(.008,.018)));out(f'hit_{i}',x,drive=2.2)
D=json.load(open('../board/sounds.json'));D={k:v for k,v in D.items() if not k.startswith(('land_','mach_','axe_','hit_'))}
feats={}
for p,c,tg in (('mach',6,.17),('axe',6,.18),('hit',12,.19)):
    for i in range(1,c+1):
        r,x=wavfile.read(f'{p}_{i}.wav');x=x/32768;L=N(.3);lo,hi=.1,14
        for _ in range(40):
            m=(lo+hi)/2
            if np.sqrt(((np.tanh(x*m)*.92)[:L]**2).mean())<tg:lo=m
            else:hi=m
        y=np.tanh(x*lo)*.92;wavfile.write('u2.wav',r,(y*32767).astype(np.int16));subprocess.run('ffmpeg -y -loglevel error -i u2.wav -b:a 64k u2.mp3',shell=True);D[f'{p}_{i}']=base64.b64encode(open('u2.mp3','rb').read()).decode()
        S=np.abs(np.fft.rfft(y))**2;f=np.fft.rfftfreq(len(y),1/r);b=[100*S[(f>=a)&(f<q)].sum()/S.sum() for a,q in [(0,150),(150,500),(500,1200),(1200,2500),(2500,8000)]];e=np.array([np.sqrt((y[j:j+320]**2).mean()) for j in range(0,len(y)-320,320)]);feats[p+str(i)]=np.r_[np.array(b)/100,e/ e.max()*.3 if 0 else 0]
        print(p,i,'gain %.1f'%lo,' '.join('%2.0f%%'%q for q in b))
json.dump(D,open('../board/sounds.json','w'));print(len(D),sum(map(len,D.values())))
