"""Takes the remains of an old hip pouch off the survivor's walk: a box behind his far hand, fingers painted across it, and a stump under the near hand.
The change is worked out on the bare-handed frames, then made in every weapon's frame wherever the pixel is still the bare-handed one, so what he holds is never touched.
Also takes off crumbs: a few pixels joined to nothing. Run once, from the repo root, on frames fresh from export.py: python3 tools/art/player/clean_hands.py"""
import re,json,base64,io,sys,numpy as np
from PIL import Image
SRC='src/js/characters/player-art.js';W,H=134,112;KC=(21,15,12)
L=open(SRC,newline='').read().split('\n');A={};DONE='// cleaned by clean_hands.py'
if DONE in L:sys.exit('already cleaned')

for n,l in enumerate(L):
    m=re.match(r'^\s*"(\w+)":(\{"p".*\})(,?)\s*$',l)
    if m:j=json.loads(m.group(2));A[m.group(1)]=[n,j,np.array(Image.open(io.BytesIO(base64.b64decode(j['p']))).convert('RGBA')),m.group(3)]
P=json.loads(re.search(r'const HERO_PARTS=(\{.*?\]\})','\n'.join(L)).group(1));skin=set(P['skin']);shirt=set(P['shirt'])
def cell(a,k):
    m=a[1]['m'][k];c=np.zeros((H,W,4),'uint8');c[m[5]:m[5]+m[3],m[4]:m[4]+m[2]]=a[2][m[1]:m[1]+m[3],m[0]:m[0]+m[2]];return c
def kinds(c):
    v=(c[...,0].astype(int)<<16)|(c[...,1].astype(int)<<8)|c[...,2];o=np.full((H,W),'.');s=c[...,3]>127;o[s]='?';ink=s&(c[...,:3].astype(int).sum(2)<75)
    o[s&np.isin(v,list(skin))]='s';o[s&np.isin(v,list(shirt))]='S';o[ink]='#';return o
def comps(s):
    seen=np.zeros_like(s);R=[]
    for y,x in zip(*np.where(s)):
        if seen[y,x]:continue
        q=[(y,x)];seen[y,x]=1
        for a,b in q:
            for i in(-1,0,1):
                for e in(-1,0,1):
                    Y,X=a+i,b+e
                    if 0<=Y<H and 0<=X<W and s[Y,X] and not seen[Y,X]:seen[Y,X]=1;q.append((Y,X))
        R.append(q)
    return sorted(R,key=len,reverse=True)
def edge(c,gone):
    """whatever is left bare where something was taken away gets its ink line back"""
    k=kinds(c)
    for y,x in gone:
        if any(k[Y,X] in 'sS?' for Y,X in((y+1,x),(y-1,x),(y,x+1),(y,x-1))):c[y,x]=(*KC,255)
def clean(c,side,widest):
    """side -1: the far hand is at the left of the picture. Works on a mirrored copy so 'outside' is always the left."""
    f=(lambda a:a[:,::-1].copy()) if side>0 else (lambda a:a);c=f(c.copy());k=kinds(c);gone=set();hand=[]
    for y in range(66,88):
        xs=np.where(k[y]!='.')[0]
        if not len(xs):continue
        x0=xs[0];arm=[x for x in range(x0,x0+6) if k[y,x] in 'sS']
        if not arm:continue
        xa=arm[0]
        if k[y,xa]=='s':
            if hand and (y!=hand[-1][0]+1 or abs(xa-hand[-1][2])>3):break
            hand.append((y,x0,xa))
        elif not hand:
            for x in range(x0,xa-1):gone.add((y,x))
    first=lambda y:np.where(k[y]!='.')[0][0]
    if len(hand)<6:                   # the arm is nearly behind him: all that shows is a sliver
        leg=min(first(y) for y in (83,84));rows=[y for y in range(68,83) if 0<leg-first(y)<6 and not (k[y,first(y):leg]=='S').any()]
        if not rows:return f(c),0
        gone={(y,x) for y in rows for x in range(first(y),leg)}
        for y,x in gone:c[y,x]=0
        edge(c,gone);return f(c),1
    lo=99;hi=0;tr=0
    for y,x0,xa in hand:
        e=xa
        while k[y,e+1]=='s':e+=1
        if widest<e-xa+1<11:tr=max(tr,e-widest+1)
        xa=max(xa,tr)
        for x in range(x0,xa):gone.add((y,x))
        if y>=hand[-1][0]-3:lo=min(lo,xa-1);hi=max(hi,e+1)
    bot=hand[-1][0]
    leg=min(first(bot+6),first(bot+7))
    for y in range(bot+1,bot+6):       # what hangs lower than the hand, outside the leg below it
        for x in range(first(y),min(leg,hi+1)):gone.add((y,x))
    for y,x in gone:c[y,x]=0
    edge(c,gone);return f(c),1
def stump(c,side):
    """the bit of cloth sticking out under the near hand, wider than the leg below it"""
    f=(lambda a:a[:,::-1].copy()) if side>0 else (lambda a:a);c=f(c.copy());k=kinds(c);last=lambda y:np.where(k[y]!='.')[0][-1];sk=[y for y in range(70,86) if 's' in k[y,60:] and k[y,last(y)-1]=='s']
    if not sk:return f(c)
    b=max(sk);leg=max(last(y) for y in range(b+5,b+8));gone=set()
    for y in range(b+1,b+5):
        for x in range(leg+1,last(y)+1):gone.add((y,x))
    if max(last(y) for y in range(b+2,b+4))-leg<2:return f(c)
    for y,x in gone:c[y,x]=0
    edge(c,gone);return f(c)
def spurs(c):
    """single dots of ink sticking out of the outline, touching no colour: nothing is outlined by them"""
    c=c.copy();n=0
    for _ in range(2):
        s=c[...,3]>127;ink=s&(c[...,:3].astype(int).sum(2)<75);col=s&~ink;p=np.pad(s,1).astype(int);q=np.pad(col,1)
        four=p[:-2,1:-1]+p[2:,1:-1]+p[1:-1,:-2]+p[1:-1,2:];near=q[:-2,1:-1]|q[2:,1:-1]|q[1:-1,:-2]|q[1:-1,2:]
        bad=ink&~near&(four<=1);n+=bad.sum()
        if not bad.any():break
        c[bad]=0
    return c,n
def nubs(c):
    """a fold or cuff that sticks out one pixel for one row: from any distance it is only a stray dot"""
    c=c.copy();n=0
    for f in((lambda a:a),(lambda a:a[:,::-1])):
        k=f(kinds(c));v=f(c)
        for y in range(1,H-1):
            for x in range(2,W-1):
                if k[y,x]=='#' and k[y,x+1]=='.' and k[y-1,x]=='.' and k[y+1,x]=='.' and k[y,x-1] not in '#.' and k[y-1,x-1]=='#' and k[y+1,x-1]=='#':v[y,x]=0;v[y,x-1]=(*KC,255);n+=1
    return c,n
E={};SP=0
FAR={'1':-1,'5':-1,'2':-1,'7':1};base=A['fists']
for key in base[1]['m']:
    d=key[0]
    if d in FAR and re.match(r'^\d[wi]\d$',key):
        a=cell(base,key);b,did=clean(a,FAR[d],7)
        if d in '157':b=stump(b,FAR[d])
        if not did:print('left alone',key)
        E[key]=(a,b)
for key in base[1]['m']:
    if re.match(r'^\d[wi]\d$',key):
        a,b=E.get(key,(cell(base,key),)*2);b,n_=spurs(b);SP+=n_;b,n_=nubs(b);SP+=n_;E[key]=(a,b)
print('spurs',SP)
n=0;crumbs=0;moved=0
for id,a in A.items():
    for key,m in a[1]['m'].items():
        c=cell(a,key);q=c.copy()
        if id=='legs':q,_=spurs(q);q,_=nubs(q)
        if key in E and id!='legs':
            o,b=E[key];ch=(o!=b).any(2)&(c==o).all(2);q[ch]=b[ch]
            if key in('1w0','1w7') and [r for r in comps(q[...,3]>127)[1:] if len(r)>5]:      # the hand is narrower now: bring what it holds along with it
                held=(c!=o).any(2);q=b.copy()
                for y,x in zip(*np.where(held)):
                    if c[y,x,3]>127:q[y,x+2]=c[y,x]
                moved+=1
        R=comps(q[...,3]>127)
        if key[1:]=='ah':
            for r in R[1:]:
                if len(r)<=3:
                    crumbs+=1
                    for y,x in r:q[y,x]=0
        if (id,key) in(('blackjack','6hf'),('canesword','6hs')):   # drawn a hair away from his fist: bring it back to it
            while True:
                R=comps(q[...,3]>127)
                if len(R)<2:break
                r=R[1];A0=np.array(R[0]);B0=np.array(r);D=[(abs(A0-t).max(1).min(),tuple(t)) for t in B0];_,t=min(D);g=A0[abs(A0-np.array(t)).max(1).argmin()]
                v=np.sign(g-np.array(t));px=[(y,x,q[y,x].copy()) for y,x in r]
                for y,x,_ in px:q[y,x]=0
                for y,x,col in px:q[y+v[0],x+v[1]]=col
        if (q!=c).any():
            n+=1;a[2][m[1]:m[1]+m[3],m[0]:m[0]+m[2]]=q[m[5]:m[5]+m[3],m[4]:m[4]+m[2]]
print('frames changed',n,'crumbs',crumbs,'weapons moved',moved)
if '--dry' not in sys.argv:
    for id,(ln,j,im,tail) in A.items():
        # frames can share a picture: the last one written wins, and they were all given the same change
        b=io.BytesIO();cols=np.unique(im.reshape(-1,4),axis=0);I=Image.fromarray(im)
        if len(cols)<=256:
            order=sorted(map(tuple,cols),key=lambda t:(t[3],t));idx={t:i for i,t in enumerate(order)};pal=Image.new('P',I.size);u,inv=np.unique(im.reshape(-1,4),axis=0,return_inverse=True);lut=np.array([idx[tuple(t)] for t in u],'uint8');pal.putdata(lut[inv.reshape(-1)].tolist())
            pal.putpalette([v for t in order for v in t[:3]]);pal.save(b,'PNG',optimize=True,transparency=bytes([t[3] for t in order]))
        else:I.save(b,'PNG',optimize=True)
        j['p']=base64.b64encode(b.getvalue()).decode();L[ln]=json.dumps(id)+':'+json.dumps(j,separators=(',',':'))+tail
    L.insert(1,DONE);open(SRC,'w',newline='').write('\n'.join(L))
