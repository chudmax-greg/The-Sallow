src=open('combat_2.py').read();exec(src[:src.index("for i,c in enumerate('123'):")])
import json,base64
rng=np.random.default_rng(404)
def smooth(n,f): x=np.abs(lp(rng.normal(0,1,n),f));return x/x.max()
def rush(n,at,d,v,lo=350,hi=3000,peak=.75):   # a coat thrown forward: thick, not hissy, swelling toward you
    m=N(d);e=np.interp(np.arange(m)/m,[0,.15,peak,1],[0,.35,1,0])**1.3;g=bp(rng.normal(0,1,m),lo,hi)*(.45+.55*smooth(m,45));x=np.zeros(n);s=N(at);m=min(m,n-s);x[s:s+m]=(g/abs(g).max()*e)[:m]*v;return x
def breath(n,at,d,v,F,peak=.6):   # air only, open mouth. No clicks and no steady note anywhere, those were the bubbles
    m=N(d);a=formants(rng.normal(0,1,m),F);a=a/abs(a).max()*np.interp(np.arange(m)/m,[0,.1,peak,.9,1],[0,.6,1,.45,0])*(.75+.25*smooth(m,30));x=np.zeros(n);x[N(at):N(at)+m]=a*v;return x
def thud(n,at,f0,f1,v,d=22,body=1,snap=.5,lo=160,hi=750):   # weight stopping on a person
    x=np.zeros(n);s=N(at);m=n-s;t=np.arange(m)/SR;ph=2*np.pi*np.cumsum(f1+(f0-f1)*np.exp(-t*38))/SR
    x[s:]+=v*np.sin(ph)*np.exp(-t*d)*np.minimum(1,t/.0015)
    x[s:]+=v*body*bp(rng.normal(0,1,m),lo,hi)*2.0*np.exp(-t*34)
    x[s:]+=v*snap*bp(rng.normal(0,1,m),900,3800)*1.6*np.exp(-t*120)
    return x
def crack(n,at,v):
    x=np.zeros(n)
    for k in range(3):
        s=N(at+k*rng.uniform(.006,.014));m=N(.02);x[s:s+m]+=v*rng.uniform(.5,1)*bp(rng.normal(0,1,m),1100,4200)*np.exp(-np.arange(m)/SR*260)*2
    return x
OPEN=lambda d:[(620*(1+d),900*(1+d),240,1),(1150*(1+d),1500*(1+d),300,.9),(2400,2900,480,.35)]
LOWF=lambda d:[(420*(1+d),600*(1+d),200,1),(900*(1+d),1150*(1+d),260,.8),(2100,2400,450,.2)]
import os
for i,c in enumerate('123'):
    d=rng.uniform(-.07,.07)
    n=N(.66);out('grab_c'+c,breath(n,0,.26,1,OPEN(d),.7)+rush(n,.14,.5,.95),drive=1.8)
    n=N(.66);out('grab_d'+c,hp(boot(n,.0,.5,2.2)+boot(n,.17,.8,2.2),110)+rush(n,.08,.56,1.0,300,2400),drive=1.8)
    n=N(.7);out('grab_e'+c,breath(n,0,.15,.75,LOWF(d),.6)+breath(n,.19,.38,1,LOWF(d),.75)+rush(n,.34,.34,.6),drive=1.8)
    n=N(.34);out('land_c'+c,(lambda q:lp(q,150)*0.34+hp(q,150)*2.4)(thud(n,0,150,62,1,24,1.0,.55)+cloth(n,.01,.1,.25)),drive=2.2)
    n=N(.42);out('land_d'+c,(lambda q:lp(q,150)*0.42+hp(q,150)*3.0)(thud(n,0,120,46,1.1,15,1.2,.3,120,520)+rush(n,.03,.16,.2)),drive=2.4)
    n=N(.42);out('land_e'+c,(lambda q:lp(q,150)*0.34+hp(q,150)*2.2)(thud(n,0,170,58,1,20,1.0,.9,180,900)+crack(n,.004,.55)),drive=2.2)
D=json.load(open('../board/sounds.json'))
D={k:v for k,v in D.items() if k[:5]=='swing' or k[:5]=='heavy' or k[:6]=='rush_a'}
T={'grab':.17,'land':.2}
for g in ['grab','land']:
  for v in 'cde':
    for i in '123':
        r,x=wavfile.read(f'{g}_{v}{i}.wav');x=x/32768;lo,hi=.1,14
        for _ in range(40):
            m=(lo+hi)/2
            if np.sqrt(((np.tanh(x*m)*.92)**2).mean())<T[g]:lo=m
            else:hi=m
        y=np.tanh(x*lo)*.92;wavfile.write('u2.wav',r,(y*32767).astype(np.int16));subprocess.run('ffmpeg -y -loglevel error -i u2.wav -b:a 64k u2.mp3',shell=True)
        D[f'{g}_{v}{i}']=base64.b64encode(open('u2.mp3','rb').read()).decode()
        if i=='1':
            S=np.abs(np.fft.rfft(y))**2;f=np.fft.rfftfreq(len(y),1/r);print(g,v,'gain %.2f'%lo,' '.join('%2.0f%%'%(100*S[(f>=a)&(f<b)].sum()/S.sum()) for a,b in [(0,150),(150,500),(500,1200),(1200,2500),(2500,8000)]),'crest %.1f'%(abs(y).max()/np.sqrt((y**2).mean())))
json.dump(D,open('../board/sounds.json','w'));print(len(D),sum(map(len,D.values())))
