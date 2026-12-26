"""Any weapon in his hands: every pose, every direction."""
import grips as GP
from grips import *
from guns import G as GUNS_
import onehand as OH,armed as AM
WPN=pickle.load(open('weap.pkl','rb'))
hx3=lambda s:tuple(int(s[i:i+2],16) for i in(0,2,4))
RAMP={'steel':[*ST,SHIRT[3]],'wood':WD,'brass':[hx3(c) for c in('4e3616','8a6428','b8904a','d8b870')],'rust':[hx3(c) for c in('3a2218','5c3424','7c4a30','96603e')],'leather':[hx3(c) for c in('23170f','3a261a','553826','6e4c34')],'black':[hx3(c) for c in('17161a','232126','34313a','4c4850')],'cloth':[hx3(c) for c in('5c5342','857a62','a89c80','c4b898')],'green':[hx3(c) for c in('1e3018','2f4a24','486a34','7a9a56')],'brick':[hx3(c) for c in('4a2018','6c3024','8a4232','a85c48')]}
# name: family, length in game pixels, where the lead hand sits (0 = butt, 1 = tip), colours (low saturation / high saturation)
M=dict(hatchet=('one',21,.2,'steel','wood'),hammer=('one',19,.2,'steel','wood'),machete=('one',27,.13,'steel','wood'),brick=('one',10,.3,'brick','brick'),cornknife=('one',25,.13,'steel','wood'),cleaver=('one',18,.16,'steel','wood'),sickle=('one',21,.12,'steel','wood'),tireiron=('one',22,.18,'steel','steel'),blackjack=('one',15,.16,'steel','leather'),nightstick=('one',24,.16,'black','black'),billhook=('one',23,.14,'steel','wood'),spoke=('one',22,.2,'wood','wood'),saber=('one',38,.1,'steel','brass'),canesword=('one',36,.13,'steel','leather'),
 knife=('stab',17,.18,'steel','wood'),bone=('stab',16,.2,'cloth','cloth'),bottle=('stab',14,.18,'green','green'),razor=('stab',16,.25,'steel','wood'),hoofknife=('stab',14,.24,'steel','wood'),icepick=('stab',16,.2,'steel','wood'),shears=('stab',17,.2,'steel','steel'),trenchknife=('stab',18,.22,'steel','brass'),hayhook=('stab',18,.2,'steel','wood'),
 fists=('punch',0,0,'',''),knuckles=('punch',6,.5,'brass','brass'),huskhook=('punch',14,.3,'steel','leather'),
 bat=('two',34,.42,'wood','wood'),rebar=('two',33,.42,'cloth','rust'),pipe=('two',32,.42,'steel','steel'),board=('two',32,.42,'steel','wood'),golf=('two',36,.38,'steel','leather'),singletree=('two',32,.42,'steel','wood'),axehandle=('two',33,.42,'wood','wood'),shovel=('two',38,.44,'steel','wood'),hoe=('two',44,.44,'steel','wood'),rake=('two',44,.44,'steel','wood'),scoop=('two',40,.42,'steel','wood'),crowbar=('two',32,.42,'steel','steel'),hayknife=('two',34,.3,'steel','wood'),posthole=('two',42,.42,'steel','wood'),brand=('two',38,.4,'rust','rust'),woodaxe=('two',39,.45,'steel','wood'),pickaxe=('two',38,.45,'steel','wood'),sledge=('two',39,.45,'steel','wood'),maul=('two',39,.45,'steel','wood'),mattock=('two',37,.45,'steel','wood'),broadaxe=('two',40,.42,'steel','wood'),pulaski=('two',39,.45,'steel','wood'),
 pitchfork=('thrust',50,.2,'steel','wood'),snare=('thrust',52,.2,'steel','wood'),poker=('thrust',40,.16,'steel','leather'),scythe=('sweep',48,.3,'steel','wood'),flail=('sweep',46,.3,'steel','wood'),chain=('sweep',38,.24,'steel','steel'),bow=('bow',30,.5,'cloth','wood'))
PIST=['rev','eoka','derringer','pocketrev','saa','sw38','m1911','luger','c96','flare'];LONG=['pipeshot','piperifle','stevens','singleshot','coach','win94','spring03','win97','rem8','thompson','bar']
for n in PIST:M[n]=('pistol',0,0,'','')
for n in LONG:M[n]=('long',0,0,'','')
GC={'0':ST[0],'1':ST[1],'2':ST[2],'3':ST[3],'g':WD[0],'G':WD[1],'l':WD[2],'x':hx3('2a180e'),'b':RAMP['brass'][2],'B':RAMP['brass'][1],'k':RAMP['black'][1],'c':RAMP['cloth'][2]}
def _src(n):
    if n in GUNS_:
        rows,ax,ay=GUNS_[n];w=max(map(len,rows));a=np.zeros((len(rows),w,4),'uint8')
        for y,r in enumerate(rows):
            for x,c in enumerate(r):
                if c!='.':a[y,x]=(*GC[c],255)
        return a,1.,ax+.5,ay+.5
    im,m=WPN[n];L_,f=M[n][1:3];k=L_/im.shape[1];ys=np.where(m[:, max(0,int((f-.06)*m.shape[1])):int((f+.06)*m.shape[1])+1].any(1))[0];cy=(ys[0]+ys[-1])/2 if n not in('bow','shears','posthole') else (ys[0]+ys[-1])/2
    if n in('shovel','scoop','poker','saber','huskhook','razor'):
        c=np.where(m[:,int(.4*m.shape[1])])[0];cy=(c[0]+c[-1])/2 if n in('shovel','scoop','poker') else cy
    if n=='saber':cy=im.shape[0]*.4
    return np.dstack([im,m.astype('uint8')*255]),k,f*im.shape[1],cy
SRC={};W1={'shovel','hoe','rake','scoop','hayknife','posthole','golf','singletree','board','crowbar'}
def draw(n,x,y,deg,flip=False,fore=1.,H=XH,W=XW,line=True,clip=None):
    """weapon n with its grip at pixel (x,y), pointing deg (counter-clockwise from right). flip = blade on the other side."""
    if n not in SRC:SRC[n]=_src(n)
    a,k,ax,ay=SRC[n];S=6;gun=n in GUNS_;th=np.radians(deg);c,s=np.cos(th),np.sin(th);f=-1 if flip else 1
    # along-axis u -> (c,-s); across v (down in the sheet) -> (s,c)*f
    A=np.array([[c*k*fore,s*f*k],[-s*k*fore,c*f*k]])*S;o_=np.array([(x+.5)*S,(y+.5)*S])-A@np.array([ax,ay]);Mx=np.column_stack([A,o_-.0])
    if gun:Mx[:,2]+=A@np.array([.5,.5])-.5
    q=cv2.warpAffine(a,Mx,(W*S,H*S),flags=cv2.INTER_NEAREST if gun else cv2.INTER_LINEAR);al=(q[...,3]>127).reshape(H,S,W,S).transpose(0,2,1,3).reshape(H,W,-1);cov=al.mean(2);thin={'snare':.2,'canesword':.26,'poker':.36,'golf':.36,'chain':.36,'pitchfork':.34,'rake':.36,'brand':.36,'shears':.38}.get(n,.45)
    ys,xs=np.where(cov>=thin);out=np.zeros((H,W,4),'uint8');px=q[...,:3].reshape(H,S,W,S,3).transpose(0,2,1,3,4).reshape(H,W,S*S,3)
    for Y,X in zip(ys,xs):
        p=px[Y,X][al[Y,X]]
        if gun:u,ct=np.unique(p,axis=0,return_counts=True);out[Y,X]=(*u[ct.argmax()],255);continue
        r,g,b=np.median(p,0)+.01;l=.3*r+.59*g+.11*b;lo,hi=M[n][3:];hs=b/r<(.57 if n in W1 else .68);rm=hi if hs else lo
        if hs and hi in('wood','leather') and n in('knife','razor','icepick','hoofknife','canesword') and g/r>.74 and l>115:rm='brass'
        if n=='saber' and hs and l<78:rm='leather'
        if n=='rebar' and l>118:rm='cloth'
        R_=RAMP[rm];lv={'steel':(62,92,122,150),'wood':(58,84,108),'rust':(55,80,104),'brass':(70,110,150),'leather':(42,64,90),'black':(34,52,74),'cloth':(80,120,155),'green':(55,80,112),'brick':(60,82,104)}[rm];out[Y,X]=T(R_[min(len(R_)-1,sum(l>t for t in lv))])
    if clip is not None:out[~clip(XX[:H,:W],YY[:H,:W],x,y,c,s)]=0
    if line:m=out[...,3]>0;out[dil(m)&~m]=T(K)
    return out
FW={'down':(-.9,.4),'dl':(-1,.3),'left':(-1,.2),'ul':(-1,.2),'up':(.9,.4),'ur':(1,.2),'right':(1,.2),'dr':(1,.3)}
ANG={'aimr':[270,183,180,178,90,3,2,0],'hq':[82,80,55,92,82,78,122,98],'hs':[215,188,180,178,40,22,-2,-12],'hh':[70,62,58,118,112,115,125,112],'hf':[-100,-118,-138,-132,-62,-45,-38,-49],
 'aq':[82,84,42,46,55,56,138,124],'as':[270,193,187,188,60,4,-4,-14],'ah':[9,8,8,8,90,172,172,171],'af':[-140,-142,-141,-132,-58,-39,-41,-41],'aims':[270,187,180,177,90,3,0,-5]}
WIND={'hq','hh','aq','ah'};FORE={('hs','down'):.75,('hs','up'):.8,('as','down'):.6,('as','up'):.7,('ah','up'):.6,('af','up'):.9}
def cl(o):
    """only the body itself: loose specks go"""
    n,l,z=comps((o[...,3]>0)&~is_(o,[K]));k=max(range(1,n),key=lambda k:z[k,4]);c=l==k
    for j in range(1,n):
        if z[j,4]>=40:c|=l==j
    m=dil(c)&(o[...,3]>0);o=o.copy();o[~m]=0;return o
def rodhands(s,d,o):
    xs,ys,a=GR[s,d];fwd=-1 if FW[d][0]<0 else 1
    if s=='mw':fwd=-1 if d in('down','dl','left','ul') else 1
    if s=='me':fwd=1 if d in('down','dl','left','ul') else -1
    if np.ptp(xs)<=6:return [(xs.mean(),ys.mean())],None
    b=np.median(ys-a*xs);sk=is_(o,SKIN);X=np.arange(XW);Yl=a*X+b;hit=[bool(sk[max(0,int(round(Yl[x]))-1):int(round(Yl[x]))+2,x].sum()>=2) and xs.min()-9<=x<=xs.max()+9 and not GP.VIS[s,d][:,x].any() for x in X];runs=[];st=None
    for x in range(XW+1):
        h=x<XW and hit[x]
        if h and st is None:st=x
        if not h and st is not None:
            if x-st>=3:runs.append((st,x-1))
            st=None
    H=[((p+q)/2,a*(p+q)/2+b) for p,q in runs];H.sort(key=lambda h:h[0]*fwd);return H,(0 if fwd>0 else 180)-np.degrees(np.arctan(a))*(1 if fwd>0 else 1)
B_={};P_G={}
def trail(o,x1,y0=46):
    """facing up-left his left arm is the near one; take away the extra arm drawn behind him"""
    o=o.copy();m=(XX>x1)&(YY>=y0);o[m]=0
    for y in range(y0,BELT):
        if o[y,x1,3]:o[y,x1]=T(K)
    t0=np.where(o[:,x1,3]>0)[0]
    t0=t0[t0>=y0]
    if len(t0):o[t0[0]:t0[0]+2,x1]=0;o[t0[0]:t0[0]+2,x1-1]=T(K)
    return o
def hang(o,dx,dy):
    """his left arm hanging on the near side, lifted from the strike pose"""
    R_=AT.RAW['hs','ul'];o=o.copy();n=np.zeros_like(o);b=(XX>=60)&(XX<=67)&(YY>=54)&(YY<=79)&is_(R_,SKIN+SHIRT);n[b]=R_[b];n=roll(n,dx,dy);m=n[...,3]>0;sk=is_(n,SKIN)
    e=dil(sk)&~m;o[e]=T(K);y0=np.argwhere(sk)[:,0].min()
    for y,x in np.argwhere(dil(m)&~m):
        if y>=y0-7 and (x<XX[m].min() or x>XX[m].max()):o[y,x]=T(SHIRT[0]) if is_(o[y:y+1,x:x+1],SHIRT)[0,0] else T(K)
    o[m]=n[m];return o
def tuck(o,s,d,hz):
    """bent forward, seen from behind: his back is nearer to you than his head"""
    R_=AT.RAW[s,d];o=o.copy();sh=is_(R_,SHIRT)&(np.abs(XX-(DX+41))<13)
    for x in range(DX+28,DX+55):
        ys=np.where(sh[:,x])[0]
        if not len(ys):continue
        for y in range(ys[0],BELT-3):
            c=tuple(R_[y,x,:3])
            if not R_[y,x,3]:continue
            if y>=61 and c not in map(tuple,SHIRT):o[y,x]=T(SHIRT[1 if (x*5+y)%4 else 0]);continue
            o[y,x]=T(LEA[1] if c in map(tuple,WD) else METAL if c in map(tuple,ST) else c)
        if hz[ys[0]-1,x]:o[ys[0]-1,x]=T(K)
    return o
def pose(s,d):
    """body without a weapon, hands (rear first), angle"""
    if (s,d) in B_:return B_[s,d]
    if s in OLD:
        o,_=old(s,d);hz=roll(headof(d),*AT._T[s,d][1])[...,3]>0
        if s in('hf','af') and d=='up':o=tuck(o,s,d,hz)
        if (s,d)==('hs','ul'):o=trail(o,77)
        if (s,d)==('hf','ul'):o=hang(trail(o,76),2,4)
        if s in('ah','aq','hh','hq'):
            low=np.argwhere(hz)[:,0].max();o[is_(o,WD+[SHIRT[3]] if s in('aq','ah') and 0 else WD)&~hz&(YY<low-(4 if s in('hq','aq') else 0))]=0
            ek=is_(o,[K])&~dil((o[...,3]>0)&~is_(o,[K]));o[ek]=0
        if s=='aims':o[is_(o,WD)&~dil(hz)&(np.abs(XX-(DX+41))>13)&(YY<BELT-6)]=0
        if (s,d)==('aims','left'):o[(XX<41)&(YY<56)]=0
        if s in('aq','hq'):o[~hz&~is_(o,SKIN)&(YY<np.argwhere(hz)[:,0].min()+6)]=0
        if s in('hh','hq') and d!='left':          # the raised arm is on the near side of his head
            R_=AT.RAW[s,d];ch=np.argwhere(hz)[:,0].max()+1;a_=is_(R_,SKIN+SHIRT)&(YY<=ch);n_,l_,z_=comps(a_,4);gx,gy=GR[s,d][:2]
            k_=min((k for k in range(1,n_) if z_[k,4]>=8),key=lambda k:np.hypot(*(np.argwhere(l_==k)-[gy,gx]).T).min());arm=l_==k_
            if s=='hq' or d in('down','dl'):arm&=(XX<gx+5) if d in('down','dl','right','dr') else (XX>gx-6)
            if d in('ul','up'):arm&=XX>gx-13
            ol=dil(arm)&~arm&hz;o[ol&~is_(o,SHIRT)]=T(K);o[arm]=R_[arm]
        o[is_(o,ST)&(YY<BELT-9)]=0;ek=is_(o,[K])&~dil((o[...,3]>0)&~is_(o,[K]));o[ek]=0;o=cl(o);H=[GR[s,d][:2]] if (s,d) in GR else [];a=ANG[s][D8.index(d)]
    else:
        o=top(s,d).copy();o[is_(o,[(255,0,255)])]=T(SKIN[1])
        if (s,d)==('js','ul'):o=trail(o,77);k_=is_(o,SKIN)&(YY>=BELT-3);o[dil(k_)&(o[...,3]==0)]=T(K)
        o=cl(o);H,a=rodhands(s,d,o) if (s,d) in GR else ([],None)
        if a is None:a={'down':270,'up':90}.get(d,0 if FW[d][0]>0 else 180)
    B_[s,d]=(o,H,a);return B_[s,d]
if __name__=='__main__':
    for s in NEW:print(s,{d:([tuple(round(float(v)) for v in h) for h in pose(s,d)[1]],round(float(pose(s,d)[2]))) for d in D8})
    ns=[n for n in M if n!='fists'];S=5;o=Image.new('RGB',(10*58*S//2*1,1),0);cw,ch=56,34;S=4;o=Image.new('RGB',(9*cw*S,-(-len(ns)//9)*ch*S),(100,91,77));from PIL import ImageDraw as ID;g=ID.Draw(o)
    for i,n in enumerate(ns):
        f=M[n];L_=f[1] or 0;x=8+int(L_*f[2]) if L_ else 14;q=Image.fromarray(draw(n,x,17,0,H=ch,W=cw)).resize((cw*S,ch*S),0);X,Y=i%9*cw*S,i//9*ch*S;o.paste(q,(X,Y),q);g.text((X+4,Y+2),n,fill='white')
    o.save('n4.png')
