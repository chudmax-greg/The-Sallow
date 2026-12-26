"""Pose + weapon = one picture. fr(weapon, pose, direction, step, walking)."""
import gear as GE
from gear import *
import functools
X_=lambda xs,ys:{d:(x,y) for d,x,y in zip(D8,xs,ys if isinstance(ys,(list,tuple)) else [ys]*8)}
HP={'jb':X_([55,53,76,62,78,74,70,61],[66,66,66,66,66,65,66,66]),'js':X_([56,46,38,46,83,85,92,84],[56,56,56,55,51,51,54,59]),'tb':X_([65,80,72,81,67,54,62,56],67),'tf':X_([62,58,48,46,67,81,83,73],[60,60,60,59,58,55,60,60]),
 'mw':X_([47,47,45,50,83,84,87,83],[69,69,69,68,66,66,66,66]),'me':X_([78,78,58,55,54,74,77,72],[69,69,69,69,68,68,68,68])}
FR={'tb':X_([65,52,45,48,67,82,85,83],67),'pg':X_([0]*8,0)}
BEH={'hq':'down dl dr left','aq':'down dl','hh':'down dl dr left','ah':'','hs':'up','as':'up','hf':'up ul ur','af':'up ul ur','aimr':'up ul','aims':'up ul ur','jb':'up ul','js':'up','tb':'up ul ur','tf':'up ul','mw':'up ul ur','me':'up ul ur'}
ADJ={}
def body(s,d):
    if (s,d)==('jb','left'):s='hq'
    return pose(s,d)[0]
@functools.lru_cache(None)
def spot(s,d):
    """grip x, y, degrees, flip, foreshortening"""
    if (s,d)==('jb','left'):s='hq'
    if s in('mu','mm','mt'):
        x,y,a,flip,fo=spot('mw',d);sg=1 if FW[d][0]>0 else -1
        return (x,y,a+(24 if s=='mu' else -26)*sg,flip,1.) if s!='mm' else (x+(6 if d in('down','dl') else -6),y,270 if d not in('up','ul','ur') else 90,flip,.5)
    i=D8.index(d)
    if s in OLD:
        x,y=(GR.get((s,d)) or (0,0,0))[:2] if ((s,d) in GR or old(s,d)[1] is not None) else (67,50);a=ANG[s][i];fo=FORE.get((s,d),1.)
    else:
        x,y=HP[s][d];fo=1.;L=FW[d][0]<0
        if s in('jb','js','tb','tf'):a=270 if d=='down' else 90 if d=='up' else 180 if L else 0;fo=.42 if d in('up','down') else 1.
        elif s=='mw':a=180 if L else 0
        else:a=0 if L else 180
        if s=='tf' and d=='ul':a=175
        if s=='tf' and d in('ur','right'):a=5
    v=v_=FW[d]
    if s in('hs','as','jb','js','tb','tf','mw','me','aimr','aims'):v=(v[0]*.3,1)
    t=np.radians(a);bd=(np.sin(t),np.cos(t));flip=bd[0]*v[0]+bd[1]*v[1]<0
    if s in('hq','hh','hs','hf','aq','ah','as','af'):flip=v_[0]<0 or d=='down'
    x,y,a=[p+q for p,q in zip((x,y,a),ADJ.get((s,d),(0,0,0)))];return x,y,a,flip,fo
def fist(o,pts,cols):
    for x,y in pts:
        for i in range(-1,3):
            o[int(y),int(x)+i]=T(cols[2 if i%2 else 1])
KN={'pg':{},'pj':{}}
@functools.lru_cache(None)
def armed_top(n,s,d):
    o=body(s,d).copy();fam=M[n][0]
    if fam=='punch' or s in('pg','pj'):
        if n=='fists':return o
        sk=is_(o,SKIN)&~er(roll(headof(d),*AT._T[s,d][1])[...,3]>0,0)&(YY<BELT+2);v=1 if FW[d][0]>0 else -1
        if s=='pj' or d not in('down','up'):sc=np.where(sk,XX*v-(np.abs(YY-52)*.05),-999);y,x=np.unravel_index(sc.argmax(),sc.shape);x-=2*v
        else:sc=np.where(sk&((XX<66) if d=='down' else (XX>70)),-YY*1.,-999);y,x=np.unravel_index(sc.argmax(),sc.shape);y+=2
        if d=='down' and s=='pj':m=np.argwhere(sk&(XX<63));y,x=m.mean(0);x+=0
        x,y=int(round(x)),int(round(y))
        ys=np.where(sk[y-5:y+6,x])[0]+y-5;y=int(round(ys.mean())) if len(ys) else y
        if n=='knuckles':
            for j in(-1,0,1):
                if sk[y+j,x+v]:o[y+j,x+v]=T(RAMP['brass'][3 if j==0 else 2])
                if sk[y+j,x]:o[y+j,x]=T(RAMP['brass'][1+(j==0)])
            return o
        g=draw(n,x,y,0 if v>0 else 180,v<0);t=(XX-x)*v;g[(t<1)&(o[...,3]>0)&(g[...,3]>0)&~is_(o,SKIN)]=0;m=g[...,3]>0;m&=~((t<0)&(o[...,3]==0));o[m]=g[m];return o
    if fam=='bow':return bow(o,s,d)
    x,y,a,flip,fo=spot(s,d)
    if fam=='long':
        if d in('down','up'):return top('aims',d) if s=='aims' else o
        c,q=np.cos(np.radians(a)),-np.sin(np.radians(a));x-=11*c;y-=11*q+(1 if d in('ul','ur') else 0)
    if fam=='pistol' and s=='aimr' and d in('down','up'):return top('aimr',d)
    if s=='tb' and d!='down':x+=(5 if FW[d][0]>0 else -5)*(d!='up')
    if d=='up' and s in('tb','tf','jb'):return o
    if d=='down' and s in('jb','js'):fo=.62
    if s in('as','af','hs','hf','ah','hh'):
        c,q=np.cos(np.radians(a)),-np.sin(np.radians(a));t=(XX-x)*c+(YY-y)*q;D=np.abs(-(XX-x)*q+(YY-y)*c);hz=roll(headof(d),*AT._T[s,d][1])[...,3]>0
        o[(t>3)&(D<9)&~hz&~is_(o,SKIN+SHIRT)]=0
        if s=='as':o[(t>5.5)&(D<10)&~hz]=0
        o[is_(o,WD)&(D<7)&(t>-26)&~hz&(YY>BELT-3 if s in('as','af') else YY<BELT-22)]=0
    g=draw(n,x,y,a,flip,fo);m=g[...,3]>0;c,q=np.cos(np.radians(a)),-np.sin(np.radians(a));t=(XX-x)*c+(YY-y)*q;D=np.abs(-(XX-x)*q+(YY-y)*c)
    hz=roll(headof(d),*AT._T[('hq' if (s,d)==('jb','left') else SB(s)),d][1])[...,3]>0
    sk=is_(o,SKIN)&~er(hz,1);hand_=sk&(D<5.5)&(t<4.5)&(t>-34)
    if SB(s) in('tb','tf','mw'):hand_|=sk&(D<4)&(t<(36 if SB(s)!='mw' else 6))
    if fam=='long':hand_=(sk&(D<8)&(t>-14)&(t<19)&((YY>y+1)|(t<3)))|(hz&(t<2))
    hand_|=is_(o,[K])&dil(hand_)&(dil(o[...,3]==0) if 0 else True)&dil(hand_&sk)&(np.abs(D)<4)&(t<4)
    if d=='down' and s in('jb','js'):hand_&=t<.5
    if s=='aq' and d in('ul','up','ur'):hand_|=(t<-3)&(o[...,3]>0)
    if s=='aq' and d=='left':hand_|=hz
    if s=='ah' and d=='up':m&=t>-5
    if s=='mm':hand_|=sk&(np.hypot(XX-x,YY-y)<9)
    if d in BEH.get(SB(s),'').split():m&=(o[...,3]==0)
    else:m&=~hand_
    o[m]=g[m]
    if s=='ah' and d in NEARARM:raised(o,d,m,hz)
    return o
# weapon held high in two hands: the arm on our side of him passes in front of his head. shoulder, elbow, hand, and which side its old drawing was on
NEARARM={'right':((66,57.5),(67,43.5),(65,31.5),-1),'left':((67,57.5),(66,43.5),(68.5,32),1),'dr':((61,58),(61.5,44),(64,31.5),-1),'dl':((74,58),(73.5,44),(68.5,32),1),'ur':((72,58),(71.5,44),(74,33),1),'ul':((61.5,58),(62,44),(64,34),0)}
def raised(o,d,wp,hz):
    import hold5
    S_,E_,H_,side=NEARARM[d];hold5.YY,hold5.XX=YY,XX;old=o.copy();hand=is_(old,SKIN)&(np.hypot(XX-H_[0],YY-H_[1]+1)<5.5)&(YY<37)
    if side:                                   # take the old arm away from behind his head
        z=(YY<56)&~hz&~wp&~hand&((XX-67)*side>-2)&(YY>31);z&=(YY<51)|((XX-S_[0])*side>5);o[z]=0
        k=(o[...,3]>0)&is_(o,[K])&~hz&~dil((o[...,3]>0)&~is_(o,[K]));o[k]=0
    A=np.zeros_like(o);v=np.array(H_)-np.array(E_);n=np.linalg.norm(v)
    hold5.cap(A,tuple(np.array(E_)+v/n*1.),H_,2.7,2.3,(SKIN[1],SKIN[2],SKIN[3]),SKIN[0])
    hold5.cap(A,S_,E_,3.6,3.3,(SHIRT[1],SHIRT[2],SHIRT[3]),SHIRT[0],(SHIRT[0],SHIRT[2]),.3)
    e=(A[...,3]>0)&(A[...,:3].astype(int).sum(-1)<20)
    for y,x in np.argwhere(e):A[y,x]=T(SHIRT[0]) if y>51 and is_(o,SHIRT+LEA)[y,x] else T(K)
    q=A[...,3]>0;q&=~(e&(o[...,3]>0)&(YY<34));o[q]=A[q]
    if hand.sum()>6 and side:
        o[hand]=old[hand];r=dil(hand)&~hand&is_(old,[K])&(YY<H_[1]);o[r]=old[r]
    else:                                      # this hand was hidden before: close it round the handle
        rows=['.KKKKK.','KHHSSSK','KffSffK','KHSSSSK','KffSffK','KSSSSsK','.KKKKK.'];CM_={'K':K,'H':SKIN[3],'S':SKIN[2],'s':SKIN[1],'f':SKIN[0]}
        for j,rw in enumerate(rows):
            for i,ch in enumerate(rw):
                if ch!='.':o[int(H_[1])-4+j,int(H_[0])-3+i]=T(CM_[ch])
def bow(o,s,d):
    """tb pose: left hand holds the bow upright, right hand on the string. 'tb' = drawn, 'tbr' = string at rest"""
    return o
STRING=RAMP['cloth'][3]
def ln(o,x0,y0,x1,y1,c,m=None):
    n=int(max(abs(x1-x0),abs(y1-y0)))+1
    for i in range(n+1):
        x,y=int(round(x0+(x1-x0)*i/n)),int(round(y0+(y1-y0)*i/n))
        if m is None or m[y,x]:o[y,x]=T(c)
def bow(o,s,d,drawn=None):
    drawn=s=='tb';o=o.copy();fx,fy=FR['tb'][d];rx,ry=HP['tb'][d];fy=66;L=FW[d][0]<0;clear=o[...,3]==0;sk=is_(o,SKIN)&(np.hypot(XX-fx,YY-fy)<5)
    if d in('down','up'):
        g=np.zeros_like(o)
        for y in range(fy-14,fy+15):
            g[y,fx]=T(WD[2 if abs(y-fy)<10 else 1])
            if abs(y-fy)<11:g[y,fx+1]=T(WD[1])
        m=g[...,3]>0;g[dil(m)&~m]=T(K);m=(g[...,3]>0)&~sk
        if d=='up':m&=clear
        o[m]=g[m]
        if drawn and d=='down':ln(o,fx-1,fy+1,fx-1,fy+4,ST[3])
        return o
    v=-1 if L else 1;g=draw('bow',fx,fy,90,not L);m=(g[...,3]>0)&~sk
    if d in('ul','ur'):m&=clear|((XX-fx)*v>-3)
    o[m]=g[m];tx=fx-v*6;ok=np.ones(clear.shape,bool) if d not in('ul','ur') else clear
    if drawn:
        ln(o,tx,fy-13,rx+v*2,fy,STRING,ok);ln(o,tx,fy+13,rx+v*2,fy,STRING,ok);a=draw('arrow',fx+v*9-v*17,fy-0,0 if v>0 else 180,False,1.9,line=False);am=(a[...,3]>0)&~sk&ok;o[am]=a[am]
        for y,x in np.argwhere(is_(body('tb',d),SKIN)&(np.hypot(XX-rx,YY-ry)<5)):o[y,x]=body('tb',d)[y,x]
    else:ln(o,tx,fy-13,tx,fy+13,STRING,ok)
    return o
_ct=AT.top;_cw=AT.waist;_wc={}
def wst(s,d):
    if (s,d) in _wc:return _wc[s,d]
    o=body(s,d);v,fl=VIEW[d];B=big(wide(flip(PARTS[v][0]) if fl else PARTS[v][0]))
    def ed(q):
        r=[]
        for y in range(BELT-7,BELT-3):
            x=np.where((is_(q,SHIRT)&(np.abs(XX-(DX+41))<15))[y])[0]
            if len(x):r.append(x.max() if FW[d][0]<0 else x.min())
        return np.median(r) if r else None
    a,b=ed(o),ed(B);_wc[s,d]=int(np.clip(round(b-a),-4,4)) if a is not None and b is not None and d in('left','right','dl','dr') else 0;return _wc[s,d]
SB=lambda s:{'tbr':'tb','mu':'mw','mm':'mw','mt':'mw'}.get(s,s)
AT.top=lambda s,d:armed_top(s[0],s[1],d) if isinstance(s,tuple) else _ct(SB(s),d)
AT.waist=lambda s,d:(_cw(s[1],d) if s[1] in OLD else 0 if (s[1],d)==('jb','left') else wst(SB(s[1]),d)) if isinstance(s,tuple) else _cw(s,d)
_b0=body
def body(s,d):return _b0(SB(s),d)
@functools.lru_cache(None)
def fr(n,s,d,t=0,walking=False,dx=0,dy=0,back=False):return AT.compose((n,s),d,t,walking,dx,dy,back)
# ---------- carrying: his approved walks with any weapon in place of the hatchet, axe, revolver or shotgun
_item=OH.item;_hov=dict(OH.HOVER);CUR=[None];SW0=dict(AM.SW);UP0=dict(AM.UP)
def put82(n,x,y,a,fl,fo,clip=None):return draw(n,x,y,a,fl,fo,H=CH_,W=W2,clip=clip)
def item1(d,w,hx,hy):
    n=CUR[0]
    if n is None:return _item(d,w,hx,hy)
    if n in('fists','knuckles'):return np.zeros((CH_,W2,4),'uint8')
    pi=M[n][0]=='pistol';L=FW[d][0]<0
    if d=='down':return np.zeros((CH_,W2,4),'uint8')
    if d in('up','ul'):return put82(n,hx-(3 if pi else 0),hy-(3 if pi else 0),270,d=='ul' and not pi,.8 if pi else .72,lambda X,Y,x,y,c,s:Y>hy+2)
    a=-84 if pi else -18;return put82(n,hx,hy-(3 if pi else 0),180-a if L else a,L,1.)
OH.item=item1
def hover(n,d):
    q=np.zeros((41,41,4),'uint8')
    if n in('fists',):return None
    if n=='knuckles':
        for i in range(-2,3):q[22,20+i]=T(RAMP['brass'][2+(i%2)])
        return q
    pi=M[n][0]=='pistol'
    if d=='down':g=draw(n,20+(3 if pi else 0),20-(3 if pi else 0),270,True,.8 if pi else .72,H=41+20,W=41,line=False,clip=lambda X,Y,x,y,c,s:Y>(20 if pi else 21));return g[:41]
    return None
# two-handed holds: his clean torso with fresh sleeves. behind = drawn before the torso. shoulder, elbow, and where a bare forearm is needed, its far end
SLV={'axe':{'down':[(0,(31.5,28.5),(27,37.5),None),(0,(51,28.5),(53,37.5),None)],'dl':[(1,(34,29),(28.8,37),None),(0,(49.5,29),(52,37),None)],'ul':[(1,(51,29),(54.5,37),None),(0,(34.5,29),(33,36.5),None)],
 'up':[(1,(30.5,29),(29.5,36.5),(33,42.5)),(1,(52.5,29),(54,36.5),(50.5,42.5)),(0,(30.8,28.5),(29.5,36),None),(0,(52.2,28.5),(53.6,36),None)],'ur':[(1,None,(48.5,33.5),(51.5,30.5)),(0,(48.3,29),(45.5,36),None)],
 'right':[(1,None,(46,37),(54.5,33.5)),(0,(37,29),(35,37),None)],'dr':[(1,None,(47,37),(52,33.5)),(0,(33.8,29),(32,36.8),None)]},
 'shotgun':{'down':[(0,(31.5,28.5),(26,36.3),None),(0,(51,28.5),(53.3,37.5),None)],'dl':[(1,(34,29),(27.5,36),None),(0,(49.5,29),(51,38),None)],'ul':[(1,(51,29),(54.5,36.5),(50.5,44)),(0,(34.5,29),(32.8,37.5),None)],
 'up':[(0,(30.8,28.5),(29.5,36.5),(31,41.5)),(0,(52.2,28.5),(54,36.5),(52,44))],'ur':[(0,(48.3,29),(45.5,36),None)],'right':[(1,None,(45,41),(55,46.5)),(0,(37,29),(35,36.5),None)],'dr':[(1,(48,30),(50,37),(54,45.5)),(0,(33.8,29),(31.3,35.8),None)]}}
def sleeves(d,b):
    import hold5
    v,fl=VIEW[d];tw=wide(flip(PARTS[v][0]) if fl else PARTS[v][0]);hold5.YY,hold5.XX=np.mgrid[0:CH_,0:W2];o=np.zeros_like(tw);sh=SHIRT+LEA+TR
    def one(l,S_,E_,F):
        if F:hold5.cap(l,E_,F,2.4,2.2,(SKIN[1],SKIN[2],SKIN[3]),SKIN[0])
        if S_:
            A=np.zeros_like(l);hold5.cap(A,S_,E_,3.6,3.4,(SHIRT[1],SHIRT[2],SHIRT[3]),SHIRT[0],(SHIRT[0],SHIRT[2]),.35);q=A[...,3]>0;l[q]=A[q]
    for bh,S_,E_,F in SLV[b][d]:
        if bh:one(o,S_,E_,F)
    m=tw[...,3]>0;o[m]=tw[m]
    for bh,S_,E_,F in SLV[b][d]:
        if not bh:
            l=np.zeros_like(o);one(l,S_,E_,F);e=(l[...,3]>0)&(l[...,0]<4);on=is_(o,sh)
            for y,x in np.argwhere(e):l[y,x]=T(SHIRT[0]) if on[y,x] else T(K)
            q=l[...,3]>0;o[q]=l[q]
    e=(o[...,3]>0)&(o[...,0]<4)&(o[...,1]<5);o[e]=T(K)
    if (b,d)==('axe','ur'):
        for j,rw in enumerate(['.KKKKK','KHSSSK','KffSfK','KSSSSK','KffSfK','.KKKK.']):
            for i,ch in enumerate(rw):
                if ch!='.':FAR[27+j,49+i]=T({'K':K,'H':SKIN[3],'S':SKIN[2],'f':SKIN[0]}[ch])
    return o
FAR=np.zeros((CH_,W2,4),'uint8')
def carry2(n,base_):
    """two-handed holds: take the axe / shotgun off, slide the new weapon under the same hands"""
    for d in ORDER:
        B,M_,pv,g=SW0[d,base_];U=UP0[d,base_][0];sk=is_(M_,SKIN);w=is_(M_,ST+WD)|(is_(M_,[SHIRT[3]])&dil(is_(M_,ST),2));yy,xx=np.mgrid[0:CH_,0:W2]
        nn,ll,ss=comps(sk);kp=sorted([k for k in range(1,nn) if ss[k,4]>=9],key=lambda k:-ss[k,4])[:3]
        if base_=='shotgun':
            ot=dil(is_(M_,ST+WD+SHIRT),1);kp=[k for k in kp if ss[k,4]>=14 and ((ll==k)&ot).sum()<.85*ss[k,4]] or kp[:1]
        sk=np.isin(ll,kp);N=M_.copy();cf=is_(M_,SHIRT)&(yy<GY+(38 if base_=='axe' else 36))&~dil(is_(M_,ST),2);n5,l5,s5=comps(cf);cf=np.isin(l5,[k for k in range(1,n5) if s5[k,4]>=10]);kq=sk|cf;N[~kq&~is_(M_,[K])]=0;N[is_(N,[K])&~dil(kq)]=0;B=B.copy();lo=(B[...,3]>0)&~is_(B,[K]);n3,l3,s3=comps(lo)
        for k in range(1,n3):
            if s3[k,4]<30:B[l3==k]=0
        if base_=='shotgun':
            sil=wide(base(d))[...,3]>0;low=(yy>GY+36)&~is_(B,SKIN);B[low&~dil(sil,0)]=0;B[low&is_(B,SHIRT)&(yy>GY+39)]=0;B[is_(B,WD)&(yy>GY+40)]=0
        ek=is_(B,[K])&~dil((B[...,3]>0)&~is_(B,[K]));B[ek]=0
        x0,y0,a,fl,fo=C2[base_][d];k_=9.5 if base_=='shotgun' else M[n][1]*M[n][2]-max(0,M[n][1]-40)*.6;x=x0+k_*np.cos(np.radians(a))-.5;y=y0-k_*np.sin(np.radians(a))-.5+(2.6 if base_=='shotgun' else 0);
        if base_=='shotgun' and d in PH:
            hx_,hy_2,a=PH[d];F=max(map(len,GUNS_[n][0]))-GUNS_[n][1];q=min(21,F-1);c_,s_=np.cos(np.radians(a)),-np.sin(np.radians(a));x=hx_-q*c_-s_*2.5;y=hy_2-q*s_+c_*2.5
        W_=put82(n,x,y,a,fl,fo);m=W_[...,3]>0;c,s=np.cos(np.radians(a)),-np.sin(np.radians(a));t=(xx-x)*c+(yy-y)*s;D=np.abs(-(xx-x)*s+(yy-y)*c)
        if d!='left':B=sleeves(d,base_);N[is_(N,SHIRT)&~dil(is_(M_,ST),2)]=0;N[is_(N,[K])&~dil((N[...,3]>0)&~is_(N,[K]))]=0
        cover=sk&(D<(6 if base_=='axe' else 7))
        if d in C2B[base_]:m&=(B[...,3]==0)
        m&=~cover;N[m]=W_[m];
        if (base_,d)==('axe','ur'):f_=FAR[...,3]>0;N[f_]=FAR[f_]
        AM.SW[d,base_]=(B,N,pv,g);U2=B.copy();q=N[...,3]>0;U2[q]=N[q];AM.UP[d,base_]=(U2,)+tuple(UP0[d,base_][1:])
PH={'down':(55,46,4),'dl':(51,46,6),'right':(55,46,3),'dr':(54,45.5,0)}
C2={'axe':{},'shotgun':{}};C2B={'axe':('up','ul','ur','left'),'shotgun':('up','ul','ur')}
def fit2():
    for b in C2:
        for d in ORDER:
            M_=SW0[d,b][1];yy,xx=np.mgrid[0:CH_,0:W2];st=np.argwhere(is_(M_,ST)).mean(0)
            if b=='shotgun':
                sh=is_(M_,SHIRT+WD);n_,l_,s_=comps(sh|is_(M_,ST));p=np.argwhere(sh).astype(float);v=1 if st[1]>p[:,1].mean() else -1;q=p[np.argsort(p[:,1]*v)[:8]].mean(0);a_=np.arctan2(st[0]-q[0],st[1]-q[1])
            else:
                p=np.argwhere(is_(M_,WD)).astype(float);best=None
                for th in np.radians(np.arange(0,180,2)):
                    for off in np.arange(-6,6.1,1.):
                        D=np.abs(-(p[:,1]-st[1])*np.sin(th)+(p[:,0]-st[0])*np.cos(th)-off);sc=(D<1.6).sum()-.15*abs(off)
                        if best is None or sc>best[0]:best=(sc,th,off)
                _,a_,off=best;D=np.abs(-(p[:,1]-st[1])*np.sin(a_)+(p[:,0]-st[0])*np.cos(a_)-off);p=p[D<2]
                if ((st[1]-p[:,1].mean())*np.cos(a_)+(st[0]-p[:,0].mean())*np.sin(a_))<0:a_+=np.pi
                st=st+np.array([np.cos(a_),-np.sin(a_)])*off
            c,s=np.cos(a_),np.sin(a_);tt=(p[:,1]-st[1])*c+(p[:,0]-st[0])*s;t0=max(np.percentile(tt,2),-37 if b=='axe' else -30);a=-np.degrees(a_);v=FW[d];r=np.radians(a);bd=(np.sin(r),np.cos(r));fl=(bd[0]*v[0]*.6+bd[1]<0) if b=='axe' else bd[1]<0
            if (b,d)==('axe','up'):C2[b][d]=(54,50,138,True,1.);continue
            C2[b][d]=(st[1]+t0*c,st[0]+t0*s,a,fl,1.)
fit2()
C2['axe']['left']=(34.2,49.,113,C2['axe']['left'][3],1.)       # through the middle of both fists, the butt just below the lower one
@functools.lru_cache(None)
def carry(n,d,t=0,walking=False):
    f=M[n][0]
    if f=='bow':return fr(n,'tbr',d,t,walking)
    if f in('two','thrust','sweep','long'):
        b='shotgun' if f=='long' else 'axe'
        if CUR[0]!=n:CUR[0]=n;carry2(n,b)
        return Image.fromarray(big(np.asarray(AM.armed(d,b,t,walking))))
    if CUR[0]!=n:CUR[0]=n
    for k in('down','up','ul'):OH.HOVER[k]=hover(n,k)
    if n in('knuckles',):
        for k in D8:OH.HOVER[k]=hover(n,k)
    else:
        for k in list(OH.HOVER):
            if k not in('down','up','ul'):del OH.HOVER[k]
    OH.HOVER.update({k:v for k,v in OH.HOVER.items()});H_={k:v for k,v in OH.HOVER.items() if v is not None};OH.HOVER.clear();OH.HOVER.update(H_)
    return Image.fromarray(big(np.asarray(OH.one(d,'hatchet',t,walking))))
def sheet(jobs,fn,S=3):
    from PIL import ImageDraw as ID;o=Image.new('RGB',(8*110*S,len(jobs)*92*S),(100,91,77));g=ID.Draw(o)
    for r,(n,s) in enumerate(jobs):
        for c,d in enumerate(D8):
            q=(carry(n,d,1 if s=='walk' else 0,s=='walk') if s in('walk','idle') else fr(n,s,d)).crop((12,16,122,108)).resize((110*S,92*S),0);o.paste(q,(c*110*S,r*92*S),q)
        g.text((4,r*92*S+4),f'{n} {s}',fill='white')
    o.save(fn)
