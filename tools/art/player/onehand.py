"""One-handed weapons from the side and from behind: his own approved walk, arms and all, with the weapon hanging in his right hand."""
import armed as A_M
from armed import *
from gun import turned
HANG=('left','ul','up','ur','right','dr')
ALL8=True
def cutout(d,x0,x1,y0,y1,hx,hy):
    """the original hatchet, lifted off its picture, centred on the hand"""
    P=np.asarray(POSE[d,'hatchet']);m=is_(P,ST+WD+[SHIRT[3]]);b=np.zeros(m.shape,bool);b[y0:y1,x0:x1]=1;m&=b
    n,l,s,_=cv2.connectedComponentsWithStats(m.astype('uint8'),connectivity=8)
    for k in range(1,n):
        if s[k,4]<4:m[l==k]=0
    S=41;o=np.zeros((S,S,4),'uint8')
    for y,x in np.argwhere(m):
        Y,X=y-hy+S//2,x-hx+S//2
        if 0<=Y<S and 0<=X<S:o[Y,X]=P[y,x]
    return o
HL=cutout('left',8,30,24,53,26,42);HU=cutout('up',53,70,24,53,56,45)
def fillhandle(o):
    """the bit of handle that was under his old hand"""
    w=np.argwhere(is_(o,WD));top=w[w[:,0]<20];bot=w[w[:,0]>22]
    if len(top) and len(bot):
        a=top[top[:,0]>=top[:,0].max()-1].mean(0);b=bot[bot[:,0]<=bot[:,0].min()+1].mean(0)
        for y in range(int(a[0]),int(b[0])+1):
            x=int(round(a[1]+(b[1]-a[1])*(y-a[0])/max(1,b[0]-a[0])-.5))
            for i,c in((0,WD[3]),(1,WD[2])):
                if not o[y,x+i,3]:o[y,x+i]=T(c)
    return o
def clean(o,sx,sy,k,y0):
    """one straight, clean handle from the hand to the head"""
    w=is_(o,WD)&~dil(is_(o,ST+[SHIRT[3]]));o[w]=0;o[21:]=0
    for y in range(y0,27):
        x=int(round(20+(20-y)*k))
        for i,c in((0,WD[3]),(1,WD[1])):
            if not is_(o,ST+[SHIRT[3]])[y,x+i]:o[y,x+i]=T(c)
    return o
hy=lambda o:int(np.argwhere(is_(o,ST)).mean(0)[0]);hx_=lambda o:np.argwhere(is_(o,ST)).mean(0)[1]
HL=clean(HL,0,0,(hx_(HL)+1.5-20)/(20-hy(HL)),hy(HL));_h=HU.copy();_h[is_(HU,WD)]=0;HU=np.roll(_h,3,1);HU=clean(HU,0,0,(hx_(HU)-2.5-20)/(20-hy(HU)),hy(HU))
HAT={'left':np.rot90(HL,1),'right':np.rot90(HL,1)[:,::-1],'ur':np.rot90(HL,1)[:,::-1],'up':HU[::-1],'ul':HU[::-1],'dr':np.rot90(HL,1)[:,::-1],'dl':np.rot90(HL,1),'down':None}
RVA={'left':(52,1),'right':(52,0),'ur':(52,0),'up':(74,0),'ul':(74,0),'dr':(52,0),'dl':(52,1),'down':(74,1)}
CM=dict(CM,l=WD[3],W=SHIRT[3],x=WD[0])
# the revolver as he carries it, muzzle down. Side: sights forward (right), trigger guard behind. End-on: seen from the front or back
GSIDE=["....0121",
"...0.121",
"...00121",
"...12232",
"...01232",
"...12232",
"...01221",
".....12.",
"....012.",
"....012.",
".....12.",
".....12.",
".....122"]
GRIPB=["gG.","lgG","gGx",".x."]                                   # wooden butt showing behind the fist
GEND=[".12.",".12.","1231","0121","1231","0121",".12.",".12.",".12.",".12.",".12."]
HATF=[".......lG.",".......lG.",".......lG.",".......gG.",".......lG.",".......lG.","W......gG.","WW2...221.","WW2222211.","WW2222211.","WW2222110.","WW2...110.","W......gG."]
def spr(rows,lean=0,mirror=False,cx=0,y0=21,grip=False):
    """rows of letters -> pixels round the hand at (20,20); lean slides whole rows forward one pixel at a time"""
    o=np.zeros((41,41,4),'uint8')
    for j,r in enumerate(rows):
        for i,c in enumerate(r):
            if c!='.':o[y0+j,20-cx+i+(j//lean if lean else 0)]=T(CM[c])
    if grip:
        for j,r in enumerate(GRIPB):
            for i,c in enumerate(r):
                if c!='.':o[17+j,14+i]=T(CM[c])
    return o[:,::-1].copy() if mirror else o
_g=lambda lean,mir,grip=True:spr(GSIDE,lean,mir,5,22,grip)
def shift(o,dx,dy):return np.roll(np.roll(o,dx,1),dy,0)
_side=shift(spr(GSIDE,0,False,5,22,False),4,-4)
for j_,r_ in enumerate(GRIPB):
    for i_,c_ in enumerate(r_):
        if c_!='.':_side[18+j_,14+i_]=T(CM[c_])
_end=shift(spr(GEND,0,False,1,22),0,-3);_end[:20]=0                          # seen from the front: the gun covers the middle of the fist
_back=np.zeros_like(_end);_back[23:]=_end[23:]                    # seen from behind: only the barrel shows below the fist
_nub=np.zeros_like(_end)
for j_,r_ in enumerate(["lg","gG","Gx"]):
    for i_,c_ in enumerate(r_):
        if c_!='.':_nub[19+j_,19+i_]=T(CM[c_])
_m=lambda o:o[:,::-1].copy()
GUNS={'right':_side,'dr':_side,'ur':_side,'left':_m(_side),'dl':_m(_side),'up':_back,'ul':_back,'down':np.zeros_like(_end)}
_fin=np.zeros_like(_end)
for y_,r_ in ((19,'HHHS'),(20,'ssss')):
    for i_,c_ in enumerate(r_):_fin[y_,21+i_]=T(CM[c_])
OVER={'right':_fin,'dr':_fin,'ur':_fin,'left':_m(_fin),'dl':_m(_fin),'down':_m(_end),'up':_nub,'ul':_nub}
def item(d,w,hx,hy):
    o=np.zeros((CH_,W2,4),'uint8')
    if True:
        q=HAT[d] if w=='hatchet' else GUNS[d]
        for y,x in np.argwhere(q[...,3]):
            Y,X=y-20+hy-(0 if w=='hatchet' and d in('left','right','dl','dr','ur') else 0),x-20+hx
            if 0<=Y<CH_ and 0<=X<W2:o[Y,X]=q[y,x]
    else:
        deg,l=RVA[d];g=turned(deg,l,CH_,W2,hx+.5,hy+.5)
        for y,x in np.argwhere(g):o[y,x]=T(CM[chr(g[y,x])])
    s=o[...,3]>0;o[dil(s)&~s]=T(K);return o
_f=spr(HATF[6:],0,False,11,26);_t=np.zeros_like(_f)
for y in range(15,30):
    x=int(round(20.5-(y-20)*.32))
    for i_,c_ in((0,WD[3]),(1,WD[1])):_t[y,x+i_]=T(c_)
_q=_f[...,3]>0;_t[_q]=_f[_q];HAT['down']=_t
# the hatchet: handle straight through the middle of the fist, butt behind it, original head hanging off the front
_o=HAT['right'];_hd=is_(_o,ST+[SHIRT[3]]);_ys,_xs=np.where(_hd);_x0,_y0=_xs.min(),_ys.min();HEAD=np.zeros((16,14,4),'uint8')
for y,x in zip(_ys,_xs):HEAD[y-_y0,x-_x0]=_o[y,x]
def hatchet(front,butt=16,left=False):
    """front = where the head starts; the handle drops one pixel on the way, so it has some weight"""
    o=np.zeros((41,41,4),'uint8')
    for x in range(butt,front+4):
        y=int(np.floor(19.5+(x-20)/3.))
        o[y,x]=T(WD[3]);o[y+1,x]=T(WD[1])
    if butt<18:pass                 # flared end
    for y,x in np.argwhere(HEAD[...,3]):o[int(np.floor(19.5+(front-20)/3.))-1+y,front+x]=HEAD[y,x]
    w=int(HEAD[1][:,3].nonzero()[0].max()) if HEAD[1,:,3].any() else 4
    _h=int(np.floor(19.5+(front-20)/3.));o[_h+1,front+w+1]=T(WD[3]);o[_h+2,front+w+1]=T(WD[1])                    # handle just showing through the eye
    return _m(o) if left else o
_s=hatchet(30,14)
HAT.update({'right':_s,'left':_m(_s),'dr':hatchet(28,14),'dl':_m(hatchet(28,14)),'ur':hatchet(29,14),'up':hatchet(26,17),'ul':hatchet(26,17),'down':_m(hatchet(26,17))})
# straight on: the hatchet points the way he faces, so you look at the end of the handle and the front of the head
FRONTH=[".1221.","12lG21","12Gx21",".1221.",".1222.",".1222.","112223","WWWWWW"]
def _rows(rows,x0,y0):
    o=np.zeros((41,41,4),'uint8')
    for j,r in enumerate(rows):
        for i,c in enumerate(r):
            if c!='.':o[y0+j,x0+i]=T(CM[c])
    return o
DOWNH=["....lG.","....lG.","....gG.","....lG.","....lG.","W...gG.","WW2.221","WW22221","WW22211","WW2.211","W...lG."]
_fh=_rows(DOWNH,15,20);_bh=_fh.copy();_bh[:23]=0
HAT.update({'down':np.zeros_like(_fh),'up':_m(_bh),'ul':_m(_bh)});HOVER={'down':_fh,'up':_nub,'ul':_nub}
def place(q,hx,hy,line=True):
    o=np.zeros((CH_,W2,4),'uint8')
    for y,x in np.argwhere(q[...,3]):
        Y,X=y-20+hy,x-20+hx
        if 0<=Y<CH_ and 0<=X<W2:o[Y,X]=q[y,x]
    s=o[...,3]>0
    if line:o[dil(s)&~s]=T(K)
    return o
def grip(h,sk_,hx,hy,y1,upright,k):
    """close the fingers: same hand outline, but the fingers wrap across whatever he is holding"""
    c=lambda z:T([int(v*k) for v in z]);xs=np.where(sk_[hy:y1+1].any(0))[0];x0,x1=xs[0],xs[-1]
    for y in range(hy-2,y1+1):
        for x in range(x0,x1+1):
            if not sk_[y,x]:continue
            r=y-(hy-2);i=x-x0
            if upright:z=SKIN[2] if r==0 or i==x1-x0 else (SKIN[3] if i<2 else SKIN[2]) if r%2 else SKIN[0]
            else:z=SKIN[2] if r==0 else SKIN[3] if r==1 and i%2==0 else SKIN[0] if i%2 and r>1 else SKIN[2] if r<5 else SKIN[1]
            h[y,x]=c(z)
def one(d,w,t,walking=True):
    v,fl=VIEW[d];top,arms,legs=PARTS[v];b=BOB[t%8] if walking else IB[t%4];near=NEAR.get(v);fx,fy=FWD[v];lat=abs(fx);blank=lambda:np.zeros((CH_,CW_,4),'uint8')
    n0=near if near is not None else 0;ph={n0:0,1-n0:4};rid={'back':1,'side':1,'back3':1,'front':0,'front3':0}[v];rid=1-rid if fl else rid
    def leg(k):
        if not walking:return legs[k]
        i=(t+ph[k])%8;a=A_[i];far=near is not None and k!=near;q=blank();limb(q,legs[k],41,60,71,fx*a*7,fy*a*7-LF[i]*(1 if lat>.3 else .9),b,bulge=fx*KN[i],tilt=TL[i]*lat,dark=.74 if far and v=='side' else .86 if far else 1.);return q
    def arm(k):
        i=(t+ph[k]+4)%8;a=A_[i] if walking else 0;q=blank();far=near is not None and k!=near;off=0
        if k==rid and far:                                # a loaded arm on his far side: smaller swing, held where you can see it
            off=({'side':-10,'back3':2.5,'front3':-3} if walking else {'side':-7.5,'back3':2,'front3':-1})[v];a*=.3
        limb(q,arms.get(k if v!='side' else 0),27,37,49,fx*a*(4 if k==rid else 5)+(0 if lat else (1 if k==0 else -1)*max(0,a*(1 if fy>0 else -1))*1.2)+off,fy*a*5.5-abs(a)*lat*1.2+b,b,dark=(.84 if k==rid else .7) if far and v=='side' else .86 if far else 1.,ease=1.3);return q
    wd=lambda l:wide(flip(l) if fl else l)
    o=np.zeros((CH_,W2,4),'uint8')
    def put(l):m=l[...,3]>0;o[m]=l[m]
    ar={k:wd(arm(k)) for k in(0,1)}
    h=ar[rid];sk_=(h[...,3]>0)&~is_(h,[K]);ys=np.where(sk_.any(1))[0];y1=ys.max();cx_=int(np.median(np.where(sk_[y1-5])[0]));kr=[y for y in range(y1-6,y1+1) if is_(h,[K])[y,cx_] or h[y,cx_,3]==0];y1=(kr[0]-1) if kr else y1;sk_[y1+1:]=0;xs=np.where(sk_[y1-3:y1+1].any(0))[0];hx,hy=int(round((xs[0]+xs[-1])/2)),int(y1-2)
    it=item(d,w,hx,hy);fr_=near is not None and rid!=near;kk=(.84 if v=='side' else .86) if fr_ else 1.
    grip(h,sk_,hx,hy,int(y1),False,kk)
    ov=place(OVER[d],hx,hy,d=='down') if w=='revolver' and d in OVER else None
    if w=='hatchet' and d in HOVER:ov=place(HOVER[d],hx,hy,d=='down')
    if ov is not None and fr_:ov[...,:3]=np.where(is_(ov,SKIN)[...,None],(ov[...,:3]*kk).astype('uint8'),ov[...,:3])
    ro=near is not None and rid!=near                       # his right arm is on the far side
    if near is None:order=['L']+[('A',1-rid),'T','W',('A',rid)]
    elif ro:order=['W',('A',rid),'L','T',('A',1-rid)]
    else:order=[('A',1-rid),'L','T','W',('A',rid)]
    tp=blank();tp[b:]=top[:CH_-b] if b else top
    L_=[leg(k) for k in ((sorted((0,1),key=lambda k:A_[(t+ph[k])%8]*fy) if walking else (0,1)) if near is None else (1-near,near))]
    for q in order:
        if q=='L':[put(wd(l)) for l in L_]
        elif q=='T':put(wd(tp))
        elif q=='W':put(it)
        else:
            put(ar[q[1]])
            if q[1]==rid and ov is not None:put(ov)
    return Image.fromarray(outline(o))
_old=A_M.armed
def armed(d,w,t,walking=True):
    return one(d,w,t,walking) if w in('revolver','hatchet') and (ALL8 or d in HANG) else _old(d,w,t,walking)
