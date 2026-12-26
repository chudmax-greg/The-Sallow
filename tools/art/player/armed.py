from cutpose import *
from gun import turned,PALM,BACK
OX=12;W2=CW_+24;ORDER=['down','dl','left','ul','up','ur','right','dr']
wide=lambda o:np.pad(o,((0,0),(OX,OX),(0,0)))
is_=lambda o,cs:(o[...,3]>0)&np.any([np.all(o[...,:3]==np.array(c),-1) for c in cs],0)
def dil(m,n=1):
    for _ in range(n):
        q=m.copy();q[1:]|=m[:-1];q[:-1]|=m[1:];q[:,1:]|=m[:,:-1];q[:,:-1]|=m[:,1:];m=q
    return m
POSE=dict(P_)
def mir(o):return o[:,::-1].copy()
SWAP={}   # no mirrored holds: he is right-handed from every side
def upper(d,w):
    """everything above the belt from the pose sheet, plus the arm / weapon pixels that hang below it"""
    P=POSE[d,w];leg=[POSE[d,k] for k in WEP];R0=GY+40
    solid=np.stack([q[...,3]>0 for q in leg]);cost=[]
    for q in leg:
        c=q[...,:3].astype(int);ref=np.stack([np.abs(c-np.array(t)).sum(-1) for t in WD[:3]+[K]]).min(0);cost.append(np.where(q[...,3]>0,ref,60))
    pick=np.argmin(np.stack(cost),0);legs_=np.take_along_axis(np.stack(leg),pick[None,...,None],0)[0];legs_[solid.sum(0)<=2]=0
    diff=(P[...,3]>0)&((legs_[...,3]==0)|(np.abs(P[...,:3].astype(int)-legs_[...,:3]).sum(-1)>70))
    strong=is_(P,SKIN+ST+SHIRT);strong[:R0]=0;patch=np.zeros_like(strong);patch[GY+50:]=1;strong&=diff&~(patch&is_(P,[SKIN[1],SKIN[2]])&(legs_[...,3]>0)&~dil(is_(P,ST),2))
    wd=(P[...,3]>0)&((legs_[...,3]==0)|(np.abs(P[...,:3].astype(int)-legs_[...,:3]).sum(-1)>30));wood=(is_(P,WD)|is_(P,ST))&wd;wood[:R0]=0;wood[GY+57:]=0
    near=(P[...,3]>0).copy();near[R0:]=0;near&=False;seed=strong.copy()
    up=(P[...,3]>0)&(is_(P,SKIN+ST+WD));up[R0:]=0;up[:R0-3]=0
    m=strong|wood;grow=(strong|up)
    for _ in range(40):
        g=dil(grow)&(m|up);
        if (g==grow).all():break
        grow=g
    m=m&grow;m=dil(m)&(P[...,3]>0)&(diff|m|is_(P,[K]));m[:R0]=0;m[GY+58:]=0
    n,lab,s_,_=cv2.connectedComponentsWithStats(m.astype('uint8'),connectivity=8)
    for k in range(1,n):
        if s_[k,4]<9:m[lab==k]=0
    o=np.zeros_like(P);o[:R0+1]=P[:R0+1];o[m]=P[m];return o
def calm(o):                         # shirt folds: drop single stray pixels
    S_=is_(o,SHIRT);q=o.copy();H,Wd=S_.shape
    for y in range(1,H-1):
        for x in range(1,Wd-1):
            if o[y,x,3] and (S_[y,x] or (GY+21<y<GY+37 and tuple(o[y,x,:3]) in map(tuple,(SKIN[1],SKIN[2],SKIN[0])))):
                n=[tuple(o[y+j,x+i,:3]) for j,i in((0,1),(0,-1),(1,0),(-1,0)) if S_[y+j,x+i]]
                if len(n)>=3 and tuple(o[y,x,:3]) not in n:q[y,x,:3]=max(set(n),key=n.count)
    sk=is_(q,SKIN+[WD[3],WD[2]]);sk[:GY+22]=0;sk[GY+38:]=0;n,lab,s_,_=cv2.connectedComponentsWithStats(sk.astype('uint8'),connectivity=4);sh=is_(q,SHIRT)
    for k in range(1,n):
        m=lab==k
        if s_[k,4]<=7 and (dil(m)&~m&sh).sum()>=max(2,(dil(m)&~m).sum()*.5) and not (dil(m,2)&is_(q,ST)).any():q[m]=T(SHIRT[1])
    return q
CM={'K':K,'0':ST[0],'1':ST[1],'2':ST[2],'3':ST[3],'g':WD[2],'G':WD[1],'f':SKIN[0],'d':SKIN[1],'s':SKIN[1],'S':SKIN[2],'H':SKIN[3]}
def stamp_(U,rows,x0,y0):
    for j,rw in enumerate(rows):
        for i,ch in enumerate(rw):
            if ch!='.':U[y0+j,x0+i]=T(CM[ch])
def armpts(v,k):
    for pts,i in SP[v]['arms']:
        if i==k:return pts
    return []
MP=[r[::-1] for r in PALM]
# hand: drawing, x, y | elbow | gun: degrees muzzle-down, points left
HOLD={'down':(PALM,18,40,(29.5,37.5),24,1),'dl':(PALM,21,39,(32.5,37.5),18,1),'left':(PALM,22,38,(35,38.5),8,1),'ul':(MP,53,41,(51.5,37.5),22,0),
'up':(BACK,51,41,(50.5,36.5),36,0),'ur':(BACK,48,38,(44.5,37.5),14,0),'right':(BACK,42,39,(37.5,39),8,0),'dr':(BACK,37,38,(32.5,38),14,0)}
def build(d,w):
    if (d,w) in SWAP:
        sd,sw=SWAP[d,w];U,own,free=build(sd,sw);return mir(U),own,free
    v,fl=VIEW[d];U=calm(upper(d,w));B=wide(base(d));H=B[:GY+21].copy()
    metal=is_(U,ST);metal[GY+26:]=0;hs=np.zeros(U.shape[:2],bool);hs[:GY+21]=H[...,3]>0
    keep=metal|(dil(metal,3)&(U[...,3]>0)&~dil(hs,1)&~is_(U,SKIN))if w in('axe','hatchet') else np.zeros_like(metal)
    if metal.sum()<14:keep[:]=0
    U2=U.copy();U2[:GY+20]=0
    for y in range(GY+17,GY+21):       # collar rows come from his own head piece
        pass
    U2[:GY+21][H[...,3]>0]=H[H[...,3]>0];U2[keep]=U[keep]
    rightId={'front':0,'back':1,'side':1,'front3':0,'back3':1}[v];rightId=1-rightId if fl else rightId;leftId=1-rightId
    tw=wide(flip(PARTS[v][0]) if fl else PARTS[v][0]);gear=map(tuple,LEA+TR+[hx('6e503a'),THREAD,METAL,hx('5f5e58')]);br=is_(U2,WD)&is_(tw,list(gear))&~dil(is_(U2,ST),3 if w!='shotgun' else 1)
    if w!='axe':br[:GY+20]=0;U2[br]=tw[br]
    else:
        br[GY+38:]=0;hd=dil(is_(U2,SKIN),2);br&=~hd;U2[br]=tw[br]
    if d in('up','ul','ur') or w in('revolver','hatchet'):
        full=wide(base(d));bad=is_(U2,WD)&(full[...,3]>0)&~dil(is_(U2,SKIN),5 if d in('ur','dr','right') else 2)&~dil(is_(U2,ST),3);bad[:GY+37]=0;bad[GY+50:]=0
        keepb=bad.copy();keepb[GY+41:]=0;U2[bad]=0;U2[keepb]=tw[keepb]
    free=None
    if w in('revolver','hatchet'):       # the empty hand: take it off the pose, the walk swings its own
        free=leftId;_,ox=arr(VW[v]);pts=armpts(v,leftId) if v!='side' else (armpts(v,0) if not fl else [])
        for x,y in pts:
            X=x+ox;X=CW_-1-X if fl else X;X+=OX
            for i in((-1,0,1) if v in('front','back') else (0,)):
                if 0<=X+i<W2 and y>=27:
                    c=tuple(U2[y+GY,X+i,:3])
                    if c not in map(tuple,ST+WD):U2[y+GY,X+i]=0
        side={'down':1,'dl':1,'ul':-1,'up':-1,'ur':-1,'dr':1}.get(d)
        if side:
            gun=dil(is_(U2,ST),2);sil=tw[...,3]>0
            for y in range(GY+27,GY+52):
                xs=np.where(sil[min(y,GY+38)])[0];rng=range(xs[-1]+1,W2) if side>0 else range(0,xs[0])
                for x in rng:
                    if U2[y,x,3] and not gun[y,x]:U2[y,x]=0
    if w=='revolver':
        import hold5
        rows,x0,y0,E_,deg,left=HOLD[d];sd=-1 if left else 1;old=(U2[...,3]>0);old[:GY+33]=0
        for y,x in np.argwhere(old):                      # clear the old gun, hand and forearm
            c=tuple(U2[y,x,:3]);inside=tw[y,x,3]>0 and y<GY+41
            past=(x-E_[0])*sd>-5
            if past and (c in map(tuple,ST+SKIN+WD) or not inside):
                U2[y,x]=tw[y,x] if inside else 0
        palm=rows is PALM or rows is MP
        deg_=deg;gx,gy=(x0+6.5,y0+3.2) if rows is PALM else (x0+3.5,y0+3.2) if rows is MP else ((x0+7.5,y0+4.6) if deg>30 else (x0+9.3,y0+4.6))
        g=turned(deg,left,CH_,W2,gx,gy);lay=np.zeros_like(U2)
        for y,x in np.argwhere(g):lay[y,x]=T(CM[chr(g[y,x])])
        s_=lay[...,3]>0;U2[dil(s_)&~s_]=T(K);U2[s_]=lay[s_]
        W_=(x0+8.,y0+4.) if rows is PALM else (x0+2.,y0+4.) if rows is MP else (x0+1.5,y0+3.6)
        A=np.zeros_like(U2);hold5.YY,hold5.XX=np.mgrid[0:CH_,0:W2];hold5.cap(A,E_,W_,2.6,2.5,(SKIN[1],SKIN[2],SKIN[3]),SKIN[0],None,.25);sl={tuple(c) for c in SHIRT}
        for y,x in np.argwhere(A[...,3]):
            c=A[y,x]
            if tuple(c[:3])==(1,2,3):
                if not(U2[y,x,3] and tuple(U2[y,x,:3]) in sl):U2[y,x]=T(K)
            elif not(y<E_[1]+1 and U2[y,x,3] and tuple(U2[y,x,:3]) in sl):U2[y,x]=c
        w_=len(rows[0])
        for j,rw in enumerate(rows):
            for i,ch in enumerate(rw):
                if ch=='.':continue
                Y,X=y0+j,x0+i;edge=j==0 or i in(0,w_-1) or rows[j-1][i]=='.' or (i+1<w_ and rw[i+1]=='.') or rw[i-1]=='.'
                if ch=='K' and edge and (s_[Y,X] or tuple(U2[Y,X,:3]) in map(tuple,SKIN)):continue
                U2[Y,X]=T(CM[ch])
    if w=='hatchet':
        P0=POSE[d,w]
        box={'down':(40,58,14,30),'dl':(40,58,16,31),'left':(38,56,22,34)}.get(d)
        if box:
            y0,y1,x0,x1=box;sub=P0[y0:y1,x0:x1];m=sub[...,3]>0;U2[y0:y1,x0:x1][m]=sub[m]
        if d in('up','ul','ur','right','dr'):
            y0,y1,x0,x1={'up':(44,56,50,64),'ul':(44,56,50,64),'ur':(44,56,50,64),'right':(44,56,45,58),'dr':(44,56,38,50)}[d]
            sub=P0[y0:y1,x0:x1];hd=np.argwhere(is_(U2,ST)&(np.arange(CH_)[:,None]<44));cy,cx=hd.mean(0) if len(hd) else (35,55)
            if d in('up','ul','ur'):
                m=is_(sub,WD);U2[y0:y1,x0:x1][m]=sub[m]
        if d in('right','dr'):
            hs_=is_(U2,SKIN);st=~dil(hs_)&(np.arange(CH_)[:,None]>=GY+42);st|=is_(U2,WD+ST)&(np.arange(CH_)[:,None]>=GY+44);U2[st]=0;bx=46 if d=='right' else 40
        if d=='dr':
            hold=is_(U2,SKIN)&(np.arange(CH_)[:,None]>GY+31)&(np.arange(W2)[None]<49);keep_=U2.copy();clean=wide(flip(PARTS[v][0]))
            z=np.zeros(hold.shape,bool);z[GY+20:GY+41,38:]=1;z&=~hold;U2[z]=clean[z]
            R_=build('right','hatchet')[0];q=is_(R_,ST);q[:GY+24]=0;q[:,:49]=0;c=q|(dil(q,2)&is_(R_,[SHIRT[3]]))|(is_(R_,WD)&(np.arange(W2)[None]>46)&(np.arange(CH_)[:,None]<GY+39)&(np.arange(CH_)[:,None]>GY+22))
            ys,xs=np.where(c);ys=ys+1;L_=np.zeros_like(U2);L_[ys,xs-3]=R_[ys-1,xs];lm=L_[...,3]>0;U2[dil(lm)&~lm]=T(K);U2[lm]=L_[lm];U2[hold]=keep_[hold]
            e=dil(hold)&~hold&lm;U2[e]=T(K)
        if d in('right','dr'):
            y0=int(np.argwhere(is_(U2,SKIN)[:,bx:bx+2].any(1)).max())+1
            for j_ in range(3):
                for i_,c_ in((-1,K),(0,WD[3]),(1,WD[1]),(2,K)):U2[y0+j_,bx+i_]=T(c_)
            U2[y0+3,bx:bx+2]=T(K)
        sk_=is_(U2,SKIN)
        for y in range(GY+34,GY+54):
            for x in range(1,W2-1):
                if tuple(U2[y,x,:3])==tuple(K) and U2[y,x,3] and sk_[y,x-1:x+2:2].sum()+sk_[y-1:y+2:2,x].sum()>=3:U2[y,x]=T(SKIN[1])
    return U2,None,free
import hold5
def left2(w):
    """facing left with a two-handed weapon: left (near) hand forward / high, right (far) hand back / low, weapon passing behind his belly"""
    tw=wide(PARTS['side'][0]);U=np.zeros_like(tw);P=POSE['left',w];CM={'K':K,'0':ST[0],'1':ST[1],'2':ST[2],'3':ST[3],'g':WD[2],'G':WD[1],'f':SKIN[0],'d':SKIN[1],'s':SKIN[1],'S':SKIN[2],'H':SKIN[3]}
    def st(rows,x0,y0):
        for j,rw in enumerate(rows):
            for i,ch in enumerate(rw):
                if ch!='.':U[y0+j,x0+i]=T(CM[ch])
    if w=='axe':
        q=P.copy();q[:, 36:]=0;q[44:]=0;c=is_(q,ST+WD+[SHIRT[3],K]);c[:, 33:]&=False;U[c]=q[c]
        for y in range(28,47):
            x=int(round(25.4+(y-27)*.55))
            for i,cc in((-1,K),(0,WD[3]),(1,WD[2]),(2,WD[1]),(3,K)):
                if i in(0,1,2) or not is_(U,WD)[y,x+i]:U[y,x+i]=T(cc)
        U[32:46,:24]=0
        for y in range(32,46):
            for x in range(24,34):
                xc=25.4+(y-27)*.55
                if not xc-1.6<=x<=xc+3.6:U[y,x]=0
    else:
        q=P.copy();q[:40]=0;q[:,34:47]=0;q[53:]=0;c=(q[...,3]>0)&~is_(q,SKIN);U[c]=q[c];U[45:52,18:30]=0
        stamp_(U,["GgGgGgGgGgGK","gGgGgGgGgGKK","KKKKKKKKKKK."],18,45)
    m=tw[...,3]>0;U[m]=tw[m];U[GY+41:,34:47]=0
    stamp_(U,['.KKKK.','KHSSSK','KffSSK','KSSSsK','KffsK.','.KKK..'],*((30,42) if w=='axe' else (30,43)))
    hold5.YY,hold5.XX=np.mgrid[0:CH_,0:W2];A=np.zeros_like(U);pal=(SHIRT[1],SHIRT[2],SHIRT[3])
    H=(30.5,33.) if w=='axe' else (28.5,47.5);E_=(41.5,39.5) if w=='axe' else (42.,40.);S_=(44.8,31.)
    hold5.cap(A,E_,H,2.7,2.4,(SKIN[1],SKIN[2],SKIN[3]),SKIN[0]);hold5.cap(A,S_,E_,3.7,3.5,pal,SHIRT[0],(SHIRT[0],SHIRT[2]),.35)
    sh={tuple(c) for c in SHIRT+LEA+[hx('6e503a')]};e=(A[...,3]>0)&(A[...,0]==1)&(A[...,1]==2)
    for y,x in zip(*np.where(e)):A[y,x]=T(SHIRT[0]) if U[y,x,3] and tuple(U[y,x,:3]) in sh else T(K)
    m=A[...,3]>0;U[m]=A[m]
    stamp_(U,[".KKKKKK.","KHHSSSSS","KKffSSSS","KHSSSSSS","KfffSSSs","KHSSSSsK","KfffssK.",".KKKKK.."],*((24,29) if w=='axe' else (22,44)))
    return U,None,None
UP={(d,w):(left2(w) if d=='left' and w in('axe','shotgun') else build(d,w)) for d in ORDER for w in WEP}
def carried(U,w):
    """weapon + hands + bare forearms, as one connected piece"""
    st=is_(U,ST);st[:GY+14]=0;near=dil(st,3);c=st|is_(U,WD)|is_(U,SKIN)|(is_(U,[SHIRT[3]])&near);c[:GY+12]=0
    c[:GY+21]&=near[:GY+21]&~is_(U,SKIN)[:GY+21];seed=st.copy();n,lab,s_,_=cv2.connectedComponentsWithStats(dil(st).astype('uint8'),connectivity=8);big=max(range(1,n),key=lambda k:s_[k,4]);seed&=lab==big
    yy,xx=np.mgrid[0:U.shape[0],0:U.shape[1]];wd_=is_(U,WD);cy,cx_2=np.argwhere(seed).mean(0);nr=dil(seed,3)
    if w=='hatchet':ok=((xx<=OX+20)|(xx>=OX+37)|(yy>=GY+36))|dil(seed,6)
    elif w=='axe':          # keep only wood that lies on the handle's own line
        best=max(np.linspace(0,np.pi,90,endpoint=False),key=lambda q:(wd_&(np.abs((xx-cx_2)*np.sin(q)-(yy-cy)*np.cos(q))<2.2)&(np.hypot(xx-cx_2,yy-cy)<(38 if w=='axe' else 24))).sum())
        ok=(np.abs((xx-cx_2)*np.sin(best)-(yy-cy)*np.cos(best))<3.2)|nr
    else:ok=(yy>=GY+34)|nr
    c&=~(wd_&~ok);c&=~(is_(U,SKIN)&(yy<GY+27)&~dil(seed,5));c&=~(is_(U,SKIN)&(yy<GY+33)&(xx>OX+22)&(xx<OX+34)&~dil(seed|(wd_&ok),4))
    lines=is_(U,[K])&dil(c&~is_(U,SHIRT))&~dil(is_(U,SHIRT));g=seed
    for _ in range(90):
        q=g|(dil(g,4 if w=='axe' else 2)&c)
        if (q==g).all():break
        g=q
    g=g|(lines&dil(g))
    return g
SW={}
for (d,w),(U,_,fr) in list(UP.items()):
    m=carried(U,w);v,fl=VIEW[d]
    if w in('axe','shotgun'):
        body=dil(wide(base(d))[...,3]>0);ex=is_(U,ST+WD+[SHIRT[3]])&~body&dil(m,4)
        if w=='shotgun':ex|=is_(U,[SHIRT[3],SHIRT[2]])&~body&(np.arange(CH_)[:,None]>GY+37)
        m=m|ex;m|=is_(U,[K])&dil(ex)&~dil(is_(U,SHIRT)&~m)
    tw0=wide(flip(PARTS[v][0]) if fl else PARTS[v][0])[...,3]>0;tw0[GY+41:]=0
    for _ in range(3):                                # no pixel of the weapon or hand may be left behind
        rest=(U[...,3]>0)&~is_(U,[K])&~m;rest[:GY+12]=0;n_,lb,ss,_c=cv2.connectedComponentsWithStats(rest.astype('uint8'),connectivity=4);d8=cv2.dilate(m.astype('uint8'),np.ones((3,3),'uint8'))>0
        for k in range(1,n_):
            q_=lb==k
            if ss[k,4]<=9 and (q_&d8).any() and (q_&~tw0).sum()*2>=ss[k,4]:m=m|q_
    k_=is_(U,[K]);nb=np.zeros(m.shape,int);nb[1:]+=m[:-1];nb[:-1]+=m[1:];nb[:,1:]+=m[:,:-1];nb[:,:-1]+=m[:,1:];m=m|(k_&(nb>=3))
    if True:pass
    tw=wide(flip(PARTS[v][0]) if fl else PARTS[v][0]);B=U.copy();B[m]=0;rk=is_(B,[K]);cb=(B[...,3]>0)&~rk;B[rk&dil(m)&~dil(cb)]=0;q=m&(tw[...,3]>0);q[GY+41:]=0;B[q]=tw[q];M=np.zeros_like(U);M[m]=U[m];sd=U[...,3]>0;inn=sd.copy();inn[1:]&=sd[:-1];inn[:-1]&=sd[1:];inn[:,1:]&=sd[:,:-1];inn[:,:-1]&=sd[:,1:];M[is_(M,[K])&~inn]=0
    sk=np.argwhere(is_(U,SKIN)&m);g=np.argwhere(is_(U,ST)&m).mean(0)
    pv=sk[np.argsort(-((sk-g)**2).sum(1))[:6]].mean(0) if w in('revolver','hatchet') else np.array([GY+36.,OX+29.])
    SW[d,w]=(B,M,pv,g)
def swing(d,w,t,walking):
    """moves the weapon, hands and forearms together by whole pixels. Nothing is ever turned or stretched, so a weapon cannot bend."""
    B,M,pv,g=SW[d,w];v,fl=VIEW[d];fx,fy=FWD[v];fx=fx*(-1 if fl else 1);one=w in('revolver','hatchet');o=B.copy()
    if walking:
        near=NEAR.get(v);rid={'front':0,'back':1,'side':1,'front3':0,'back3':1}[v];rid=1-rid if fl else rid
        a=A_[(t+(0 if rid==(near if near is not None else 0) else 4)+4)%8];lag=BOB[(t-1)%8]-BOB[t%8]
        dx=int(round(fx*a*(2.2 if one else 1.2)));dy=int(round(fy*a*(4 if one else 2)+(-abs(a)*.6 if one and abs(fx)>.3 else 0)))+(lag if not one else 0)
    else:dx=0;dy=[0,0,1,0][t%4]
    if one and (dx or dy):                 # keep the elbow end of the forearm in place, so the arm stays joined to the sleeve
        yy,xx=np.mgrid[0:M.shape[0],0:M.shape[1]];e=(M[...,3]>0)&is_(M,SKIN+[K])&(np.hypot(yy-pv[0],xx-pv[1])<4.2);o[e]=M[e]
    ys,xs=np.where(M[...,3]>0);Y,X=ys+dy,xs+dx;k=(Y>=0)&(Y<M.shape[0])&(X>=0)&(X<M.shape[1]);o[Y[k],X[k]]=M[ys[k],xs[k]]
    U0=UP[d,w][0]                                       # close pinholes that open up between sleeve and forearm
    for _ in range(2):
        s=o[...,3]>0;nb=np.zeros(s.shape,int);nb[1:]+=s[:-1];nb[:-1]+=s[1:];nb[:,1:]+=s[:,:-1];nb[:,:-1]+=s[:,1:]
        h=~s&(nb>=3)&(U0[...,3]>0);o[h]=U0[h]
    return o
IB=[0,0,1,1]
def armed(d,w,t,walking=True):
    v,fl=VIEW[d];_,_,free=UP[d,w];U=swing(d,w,t,walking);top,arms,legs=PARTS[v];b=BOB[t%8] if walking else IB[t%4];near=NEAR.get(v);fx,fy=FWD[v];lat=abs(fx);blank=lambda:np.zeros((CH_,CW_,4),'uint8')
    ph={near if near is not None else 0:0,1-(near if near is not None else 0):4};L_=[];A_free=None;behind=None
    if walking:
        def leg(k):
            i=(t+ph[k])%8;a=A_[i];far=near is not None and k!=near;q=blank();limb(q,legs[k],41,60,71,fx*a*7,fy*a*7-LF[i]*(1 if lat>.3 else .9),b,bulge=fx*KN[i],tilt=TL[i]*lat,dark=.74 if far and v=='side' else .86 if far else 1.);return q
        L_=[leg(k) for k in (sorted((0,1),key=lambda k:A_[(t+ph[k])%8]*fy) if near is None else (1-near,near))]
    else:L_=[legs[0] if near is None else legs[1-near],legs[1] if near is None else legs[near]]
    tp=blank();tp[b:]=top[:CH_-b] if b else top
    if free is not None:
        i=(t+ph[free]+4)%8;a=A_[i] if walking else 0;src=arms.get(free if v!='side' else 0);q=blank();far=near is not None and free!=near
        limb(q,src,27,37,49,fx*a*5+(0 if lat else (1 if free==0 else -1)*max(0,a*(1 if fy>0 else -1))*1.2),fy*a*5.5-abs(a)*lat*1.2+b,b,dark=.7 if far and v=='side' else .86 if far else 1.,ease=1.3)
        if far:behind=q if walking or v!='side' else None
        else:A_free=q
    o=np.zeros((CH_,W2,4),'uint8')
    def put(l,w_=False):
        l=l if w_ else wide(flip(l) if fl else l);m=l[...,3]>0;o[m]=l[m]
    if behind is not None:put(behind)
    for l in L_:put(l)
    if free is not None:
        tq=tp.copy();tq[:GY+21+b]=0;put(tq)
    u=np.zeros_like(o);u[b:]=U[:CH_-b] if b else U;put(u,True)
    if A_free is not None:put(A_free)
    kk=is_(o,[K]);col=(o[...,3]>0)&~kk;nb=dil(col);nb[1:,1:]|=col[:-1,:-1];nb[:-1,:-1]|=col[1:,1:];nb[1:,:-1]|=col[:-1,1:];nb[:-1,1:]|=col[1:,:-1];o[kk&~nb]=0
    n,lab,s_,_=cv2.connectedComponentsWithStats((o[...,3]>0).astype('uint8'),connectivity=8)
    for k in range(1,n):
        if s_[k,4]<12:o[lab==k]=0
    return Image.fromarray(outline(o))
if __name__=='__main__':
    s=3
    for wk,f in((0,'a_idle.png'),(1,'a_walk.png')):
        o=Image.new('RGB',(8*76*s,4*76*s),(100,91,77))
        for r,w in enumerate(WEP):
            for c,d in enumerate(ORDER):
                q=armed(d,w,0,bool(wk)).crop((3,0,79,80)).resize((228,240),0);o.paste(q,(c*228,r*228-6),q)
        o.save(f)
