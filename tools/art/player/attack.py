"""Aiming and swinging: the new upper bodies on his own head and his own walking legs."""
import onehand as OH
from onehand import *
import pickle
RAW=pickle.load(open('atk.pkl','rb'));XW,XH,DX,DY=134,112,26,28
def big(o):
    q=np.zeros((XH,XW,4),'uint8');q[DY:DY+o.shape[0],DX:DX+o.shape[1]]=o[:XH-DY];return q
def roll(o,dx,dy):
    q=np.zeros_like(o);H,W=o.shape[:2];ys,xs=np.where(o[...,3]>0);Y,X=ys+dy,xs+dx;k=(Y>=0)&(Y<H)&(X>=0)&(X<W);q[Y[k],X[k]]=o[ys[k],xs[k]];return q
def comps(m,c=8):
    n,l,s,_=cv2.connectedComponentsWithStats(m.astype('uint8'),connectivity=c);return n,l,s
HEADROW=GY+20
def cls(o):
    k=np.zeros(o.shape[:2],int);k[is_(o,WD)|is_(o,HAIR if isinstance(HAIR,list) else list(HAIR))]=1;k[is_(o,SKIN)|is_(o,list(SCAR) if isinstance(SCAR,(list,tuple)) and isinstance(SCAR[0],(list,tuple)) else [SCAR])]=2;return k
YY,XX=np.mgrid[0:XH,0:XW]
def headof(d):
    h=big(wide(base(d)));h[DY+HEADROW+1:]=0;return h
def fit_head(P,H):
    """where the pose holds his head: slide the approved head until hair lies on hair and skin on skin"""
    a,b=cls(P),cls(H);best=(-9e9,0,0);ys,xs=np.where(b>0);v=b[ys,xs]
    for dy in range(-6,14):
        for dx in range(-18,19):
            Y,X=ys+dy,xs+dx
            if Y.min()<0 or X.min()<0 or X.max()>=XW:continue
            q=a[Y,X];s=(q==v).sum()-.9*((q>0)&(q!=v)).sum()-1.4*(P[Y,X,3]==0).sum()-.03*(abs(dx)+abs(dy))
            if s>best[0]:best=(s,dx,dy)
    return best[1:]
# trousers of every pose, to tell an arm or a handle from a trouser leg
LEGREF={}
def legref(d):
    if d not in LEGREF:
        L_=np.stack([RAW[s,d] for s in('aims','aimr','hq','aq','hh','hs')]);LEGREF[d]=L_
    return LEGREF[d]
BELT=DY+GY+38
def torso(s,d):
    P=RAW[s,d].copy();H=headof(d);hdx,hdy=fit_head(P,H);v,fl=VIEW[d]
    B=big(wide(flip(PARTS[v][0]) if fl else PARTS[v][0]));bs=B[...,3]>0
    # weapon steel
    st=is_(P,ST);n,l,z=comps(st);bigst=np.zeros_like(st)
    for k in range(1,n):
        m=l==k;cyk=YY[m].mean()
        if z[k,4]>=8 and not (z[k,4]<16 and BELT-12<cyk<BELT+4 and (m&dil(bs,2)).mean()>0 and (m&dil(bs,1)).sum()>=.7*z[k,4]):bigst|=m
    # the line of the handle: from the steel back through the hands
    line=np.zeros(P.shape[:2],bool)
    if s in('hf','af','as','hs') and bigst.any() and not(s in('as','hs') and d in('down','up')):
        n,l,z=comps(bigst);k=max(range(1,n),key=lambda k:z[k,4]);cy,cx=np.argwhere(l==k).mean(0)
        sw=(is_(P,WD+SKIN)&(np.hypot(XX-cx,YY-cy)<44)&(YY>BELT-16));bst=None
        for th in np.linspace(0,np.pi,120,endpoint=False):
            for off in np.arange(-5,5.1,1):
                D_=np.abs((XX-cx)*np.sin(th)-(YY-cy)*np.cos(th)-off);wv=is_(P,WD)&~(np.stack([(r_[...,3]>0) for r_ in legref(d)]).mean(0)>.3)
                sc=(D_[wv&sw]<1.3).sum()*2+(D_[is_(P,SKIN)&sw]<1.3).sum()
                if bst is None or sc>bst[0]:bst=(sc,th,off)
        D_=np.abs((XX-cx)*np.sin(bst[1])-(YY-cy)*np.cos(bst[1])-bst[2]);tt=(XX-cx)*np.cos(bst[1])+(YY-cy)*np.sin(bst[1])
        hs_=is_(P,SKIN)&(D_<2.5)&(YY>BELT-14)&(np.abs(tt)<40)
        if hs_.any():
            t1=tt[hs_];far_=t1[np.argmax(np.abs(t1))];sg=np.sign(far_);line=(D_<1.7)&(tt*sg>=-3)&(tt*sg<=abs(far_)+2)
    if s in('hq','hh','aq','ah') and bigst.any():
        n,l,z=comps(bigst);k=max(range(1,n),key=lambda k:z[k,4]);cy,cx=np.argwhere(l==k).mean(0);hs_=np.argwhere(is_(P,SKIN)&~er(roll(H,hdx,hdy)[...,3]>0,2));q=np.hypot(hs_[:,0]-cy,hs_[:,1]-cx);hy,hx=hs_[q<q.min()+5].mean(0)
        th=np.arctan2(hy-cy,hx-cx);tt=(XX-cx)*np.cos(th)+(YY-cy)*np.sin(th);D_=np.abs((XX-cx)*np.sin(th)-(YY-cy)*np.cos(th));line=(D_<1.9)&(tt>0)&(tt<np.hypot(hy-cy,hx-cx)+14)&(YY<BELT-5)
    low=YY>=BELT-4;refs=legref(d);patch=dil(np.stack([is_(q,SKIN)&(YY>BELT+12) for q in refs]).mean(0)>.25,2)
    sk=is_(P,SKIN)&(YY<BELT+27)&(~patch|line)
    g=((is_(P,SKIN+SHIRT))&(YY>=BELT-12)&~low)|bigst;can=(sk|(is_(P,SHIRT)&(YY<BELT+3))|bigst|(is_(P,[SHIRT[3]])&dil(bigst,2))|(is_(P,WD)&line))&(low|g)
    n,l,z=comps(sk&low)
    for k in range(1,n):
        if z[k,4]>=6 and (s in('hf','af') or YY[l==k].mean()<BELT+8):g|=l==k
    for _ in range(80):
        q=g|(dil(g)&can)
        if (q==g).all():break
        g=q
    n,l,z=comps(g&low,4)
    for k in range(1,n):
        if z[k,4]<3:g[l==k]=0
    keep=(P[...,3]>0)&(~low|g);kk=is_(P,[K])&low&dil(g&low)&~dil(np.stack([is_(q,WD) for q in refs]).mean(0)>.6)
    o=P.copy();o[~(keep|kk)]=0;sg=g&low&~is_(P,SHIRT);ring=dil(sg)&~g&(YY>=BELT)&~is_(P,SHIRT+SKIN+ST);o[ring]=T(K)
    # braces take their own leather colours; stray grey flecks in the shirt go
    wd=is_(o,WD)&~line;n,l,z=comps(wd)
    for k in range(1,n):
        m=l==k
        if (m&bs).sum()>=.6*z[k,4] and not ((dil(m,2)&bigst).any() and s!='x' and (dil(m,2)&bigst).sum()>5):
            for i in range(4):o[m&is_(o,[WD[i]])]=T(LEA[0 if i<1 else 1])
    o[is_(o,ST)&~bigst&(YY>=BELT-9)&(YY<BELT-1)&dil(bs)]=T(METAL)
    sm=is_(o,ST)&~dil(bigst,1)&(YY<BELT-4);o[sm&dil(is_(o,SHIRT))]=T(SHIRT[1])
    # single odd pixels in the shirt
    S_=is_(o,SHIRT)
    for y in range(DY+GY+18,BELT):
        for x in range(1,XW-1):
            if o[y,x,3] and not S_[y,x] and not bigst[y,x]:
                nb=[tuple(o[y+j,x+i,:3]) for j,i in((0,1),(0,-1),(1,0),(-1,0)) if S_[y+j,x+i]]
                if len(nb)>=3:o[y,x,:3]=max(set(nb),key=nb.count)
    # his own head
    Hs=roll(H,hdx,hdy);hm=Hs[...,3]>0;chin=DY+GY+20+hdy
    weap=dil(bigst,1)&~is_(o,SHIRT);sl=is_(o,SHIRT)&(YY>chin-3)
    # hair / face left over from the pose
    oldhead=(is_(o,WD+HAIRL)|is_(o,[K])|is_(o,SKIN)|is_(o,ST)&~bigst)&(dil(hm,2)|(dil(hm,6)&is_(o,WD+HAIRL+[K])&(~dil(is_(o,SKIN+SHIRT)&~dil(hm,1),1)|(YY<chin-10)&~dil(bigst,3)&(s not in('ah','hh')))))&(YY<=chin-1)&~weap
    # arms that pass beside or over the head: skin joined to a big patch of skin outside the head
    out=is_(o,SKIN)&~dil(hm,1);n,l,z=comps(is_(o,SKIN)&~er(hm,3));arms=np.zeros_like(hm)
    for k in range(1,n):
        m=l==k
        if (m&out).sum()>=7:arms|=m
    hold=dil(arms,1)&(is_(o,SKIN+[K]))&~er(hm,4)
    oldhead&=~hold;oldhead&=~(line&is_(o,WD)&~er(hm,1))
    woodm=is_(o,WD)&~dil(hm,1);woodk=np.zeros_like(hm);n,l,z=comps(is_(o,WD)&~er(hm,4))
    for k in range(1,n):
        m=l==k
        if (dil(m,2)&bigst).any() and (m&woodm).sum()>=2 and z[k,4]<45:woodk|=m
    oldhead&=~woodk;o[oldhead]=0
    if s in('aims','aimr','as','aq'):front=weap&(P[...,3]>0)&hm|(hold&hm)|(woodk&hm)|(sl&hm)
    elif s=='hq' and d in('right','dr'):front=dil(bigst,1)&hm&(P[...,3]>0)|(sl&hm)|(woodk&hm)
    else:front=sl&hm&(YY>chin-2)
    put=hm&~front;o[put]=Hs[put]
    q=o[DY:DY+CH_+2] ;return o,(hdx,hdy)
def er(m,n=1):return ~dil(~m,n)
HAIRL=list(HAIR) if isinstance(HAIR,(list,tuple)) and isinstance(HAIR[0],(list,tuple,np.ndarray)) else []
_T={}
def edge_forward(P,s):
    """the wound-up hatchet / axe was drawn blade-backwards: mirror the head across its own handle"""
    st=is_(P,ST);n,l,z=comps(st);k=max(range(1,n),key=lambda k:z[k,4] if YY[l==k].mean()<BELT-14 else 0);m=l==k;e=is_(P,[SHIRT[3]])
    for _ in range(4):m|=dil(m)&(e|st)
    cy,cx=np.argwhere(m).mean(0);h=np.argwhere(is_(P,SKIN)&(YY>cy));q=np.hypot(h[:,0]-cy,h[:,1]-cx);hy,hx=h[q<q.min()+4].mean(0);pts=np.argwhere(m);col=P[m].copy()
    d2=(pts[:,0]-hy)**2+(pts[:,1]-hx)**2;w=np.argwhere(is_(P,WD)&dil(m,2)&(YY>cy-6));eye=(w.mean(0) if len(w) else pts[np.argsort(d2)[:4]].mean(0));dy,dx=pts[:,0]-eye[0],pts[:,1]-eye[1]
    ang=np.degrees(np.arctan2(-(eye[0]-hy),eye[1]-hx))
    if 65<ang<115:ny,nx=dy,-dx
    elif ang>=115:ny,nx=dx,dy
    else:ny,nx=-dx,-dy
    P[m]=0;P[is_(P,[K])&dil(m)&~dil((P[...,3]>0)&~is_(P,[K]))]=0
    Y=np.round(eye[0]+ny).astype(int);X=np.round(eye[1]+nx).astype(int);nw=np.zeros(m.shape,bool);nw[Y,X]=1;P[dil(nw)&~nw]=T(K);P[Y,X]=col;return P
for d_ in('left','ul','right','dr'):RAW['aq',d_]=edge_forward(RAW['aq',d_].copy(),'aq')
def tool(P):
    """hatchet pixels (steel, edge, handle outside the fist) and the middle of the fist that holds it"""
    st=is_(P,ST);n,l,z=comps(st);k=max(range(1,n),key=lambda k:z[k,4] if YY[l==k].mean()<BELT-14 else 0);m=l==k
    for _ in range(4):m|=dil(m)&(is_(P,[SHIRT[3]])|st)
    cy,cx=np.argwhere(m).mean(0);h=np.argwhere(is_(P,SKIN));q=np.hypot(h[:,0]-cy,h[:,1]-cx);hy,hx=h[q<q.min()+5].mean(0)
    w=is_(P,WD)&(np.hypot(XX-(cx+hx)/2,YY-(cy+hy)/2)<np.hypot(cy-hy,cx-hx)/2+2.5);return m,w,(hy,hx)
for d_ in('left','ul','right','dr'):
    P=RAW['hq',d_].copy();Q=RAW['hh',d_];m,w,h=tool(P);m2,w2,h2=tool(Q);P[m|(w&dil(m,2))]=0;P[is_(P,[K])&dil(m,1)&~dil((P[...,3]>0)&~is_(P,[K]))]=0
    dy,dx=int(round(h[0]-h2[0])),int(round(h[1]-h2[1]));g=np.zeros_like(P);t_=m2|(w2&dil(m2,5));g[t_]=Q[t_];g=roll(g,dx,dy);gm=g[...,3]>0;fist=is_(P,SKIN)
    P[dil(gm)&~gm&~fist]=T(K);P[gm&~fist]=g[gm&~fist];RAW['hq',d_]=P
def top(s,d):
    if (s,d) not in _T:
        o,h=torso(s,d);v,fl=VIEW[d];B=big(wide(flip(PARTS[v][0]) if fl else PARTS[v][0]));o=o.copy()
        box={('hf','left'):(YY>=61)&(YY<=78)&(XX>=65)&(XX<=np.where(YY<70,74,77))}.get((s,d))
        if box is not None:                       # the picture gave him a third hand there
            m=box&is_(o,SKIN+ST);up_=m&(YY<BELT-1)
            for y,x in np.argwhere(up_):o[y,x]=T(SHIRT[1] if (x*7+y*3)%5 else SHIRT[2])
            o[(m&~up_)|(box&is_(o,[K])&(YY>=BELT-1))]=0
        if s=='hq' and d in('down','ul','up','ur','dr'):o[(YY>BELT)&(np.abs(XX-(DX+41))<13)]=0
        if (s,d)==('hq','down'):o[is_(o,ST)&(YY>=43)&(YY<BELT-8)]=0
        _T[s,d]=o,h
    return _T[s,d][0]
def waist(s,d,_c={}):
    """leaning poses: slide the upper body so its waist sits on his hips"""
    if (s,d) not in _c:
        o=top(s,d);v,fl=VIEW[d];B=big(wide(flip(PARTS[v][0]) if fl else PARTS[v][0]))
        def mid(q):
            r=[]
            for y in range(BELT-8,BELT-4):
                x=np.where((is_(q,SHIRT+LEA+WD+[METAL])&(np.abs(XX-(DX+41))<15))[y])[0]
                if len(x):r.append((x.min()+x.max())/2)
            return np.median(r) if r else None
        a,b_=mid(o),mid(B);_c[s,d]=int(np.clip(round(b_-a),-5,5)) if s in('hh','ah','as','hs') and a is not None and b_ is not None else 0
    return _c[s,d]
def compose(s,d,t,walking,dx=0,dy=0,back=False):
    """pose s, facing d, on legs at walk frame t (back = walking backwards while still facing d)"""
    v,fl=VIEW[d];tp,arms,legs=PARTS[v];t=(-t)%8 if back else t;b=BOB[t%8] if walking else 0;near=NEAR.get(v);fx,fy=FWD[v];lat=abs(fx);n0=near if near is not None else 0;ph={n0:0,1-n0:4}
    def leg(k):
        if not walking:return legs[k]
        i=(t+ph[k])%8;a=A_[i];far=near is not None and k!=near;q=np.zeros((CH_,CW_,4),'uint8')
        limb(q,legs[k],41,60,71,fx*a*7,fy*a*7-LF[i]*(1 if lat>.3 else .9),b,bulge=fx*KN[i],tilt=TL[i]*lat,dark=.74 if far and v=='side' else .86 if far else 1.);return q
    o=np.zeros((XH,XW,4),'uint8')
    def put(l):m=l[...,3]>0;o[m]=l[m]
    for k in ((sorted((0,1),key=lambda k:A_[(t+ph[k])%8]*fy) if walking else (0,1)) if near is None else (1-near,near)):put(big(wide(flip(leg(k)) if fl else leg(k))))
    hip=tp.copy();hip[:GY+34]=0;kh=is_(hip,[K]);kh[:, 1:-1]&=~(((hip[:, :-2,3]>0)&~is_(hip,[K])[:, :-2])&((hip[:,2:,3]>0)&~is_(hip,[K])[:,2:]));hip[kh&(np.arange(hip.shape[0])[:,None]<GY+38)]=0;hip=big(wide(flip(hip) if fl else hip));put(roll(hip,0,b))
    put(roll(top(s,d),dx+waist(s,d),b+dy))
    n,l,z=comps(o[...,3]>0)
    for k in range(1,n):
        if z[k,4]<8:o[l==k]=0
    return Image.fromarray(outline(o))
if __name__=='__main__':
    import sys
    s=3;N=['aimr','aims','hq','hs','hh','hf','aq','as','ah','af']
    for part in range(5):
        o=Image.new('RGB',(8*104*s//1,2*104*s),(100,91,77))
        for r,w in enumerate(N[part*2:part*2+2]):
            for c_,d in enumerate(O8 if 'O8' in globals() else ORDER):
                q=compose(w,d,0,False).crop((15,0,119,104)).resize((104*s,104*s),0);o.paste(q,(c_*104*s,r*104*s),q)
        o.save(f'cmp{part}.png')
    print({k:v[1] for k,v in _T.items()})
