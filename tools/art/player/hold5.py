"""Weapon holds for the big-pixel survivor. Hands and weapon are placed in body space (right, forward, up) and projected for each of 8 facings,
so the weapon is always in his right hand. Arms are drawn as blocky two-part limbs in the shirt and skin colours."""
from walk5 import *
DIRS={'down':('front',0,(0,1)),'dl':('front3',0,(-.71,.71)),'left':('side',0,(-1,0)),'ul':('back3',0,(-.71,-.71)),'up':('back',0,(0,-1)),'ur':('back3',1,(.71,-.71)),'right':('side',1,(1,0)),'dr':('front3',1,(.71,.71))}
st0,st1,st2,st3=hx('23252a'),hx('4b4e52'),hx('74777a'),hx('a4a7a4');w0,w1,w2=hx('3d281b'),hx('644329'),hx('87603c');tp=hx('8f8468');rs=hx('6e4630')
PALW={'0':st0,'1':st1,'2':st2,'3':st3,'a':w0,'b':w1,'c':w2,'t':tp,'r':rs}
SPR={ # drawn pointing right; (gx,gy) = where the right hand grips
'revolver':(3,4,["...1........1.","..122322333332",".1112211222221",".ab12210......",".abt.1........","bbt...........","ab............"]),
'hatchet':(4,5,["...............33...","..............1223..","..............12223.","..............112223","bbbttbbbbcbbbbb11223","aaattaaaabaaaaa1122.","..............1r2...","...............1...."]),
'axe':(11,6,["................................332....","...............................12223...","..............................112223..","..............................1112223.","..............................11122223","cbbbbbbbcbbbbbbttbbbbbbcbbbbbbb1112223","baaaaaaabaaaaaattaaaaaabaaaaaaa1112r23","..............................111r223.","..............................1112r3..","...............................122...."]),
'shotgun':(11,5,["...............1....................","..........122222112222222222222222223","...bb....a112222111111111111111111112","cccbbbbbaaa111110bccbttbccb000000000.","cbbbbbbbbaaa..1..abbattabba..........","bbbbttbbb.aa.11......................","bbbatta..............................","aaa.................................."])}
def proj(d,b,p):
    fx,fy=DIRS[d][2];rx,ry=-fy,fx;r,f,z=p
    return np.array([CW_/2+r*rx+f*fx,GY+26+b+(r*ry*.32+f*fy*.45)-z])
depth=lambda d,p:p[0]*DIRS[d][2][0]+p[1]*DIRS[d][2][1]
EDGE=(1,2,3)
def ik(S,H,side,a=10.,c=11.):
    S,H=np.array(S,float),np.array(H,float);v=H-S;D=np.linalg.norm(v);
    if D>a+c-.3:H=S+v*(a+c-.3)/D;v=H-S;D=a+c-.3
    n=v/D;x=(a*a-c*c+D*D)/(2*D);h=np.sqrt(max(0,a*a-x*x));pole=np.array([.55*side,-.55,-.65]);pole-=n*pole.dot(n);pole/=np.linalg.norm(pole)+1e-6
    return S+n*x+pole*h,H
YY,XX=np.mgrid[0:CH_,0:CW_]
def cap(o,A,B,ra,rb,pal,edge,cuff=None,open_=0.):
    A,B=np.array(A),np.array(B);v=B-A;L2=max(v.dot(v),1e-3);px_=XX+.5-A[0];py=YY+.5-A[1];t=np.clip((px_*v[0]+py*v[1])/L2,0,1)
    dx=px_-t*v[0];dy=py-t*v[1];D=np.sqrt(dx*dx+dy*dy);r=ra+(rb-ra)*t;lit=(-.55*dx-.75*dy)/r
    e=(D<=r+1)&(D>r)&(t>=open_);m=e&(o[...,3]>0);o[m]=T(edge);o[e&~m]=T(EDGE)
    i=D<=r
    for lo,hi,c in((-9,-.42,pal[0]),(-.42,.12,pal[1]),(.12,9,pal[2])):o[i&(lit>lo)&(lit<=hi)]=T(c)
    if cuff:
        o[i&(t>.3)&(t<.42)&(lit<.15)]=T(pal[0]);o[i&(t>.5)&(t<.58)&(lit>-.2)&(lit<.7)]=T(pal[1])
    if cuff and np.sqrt(L2)>3:
        o[i&(t>.74)&(t<1)]=T(cuff[1]);o[i&(t>.68)&(t<=.76)]=T(cuff[0])
def fist(o,H,far):
    x,y=int(round(H[0]))-3,int(round(H[1]))-3
    for j in range(-1,7):
        for i in range(-1,7):
            c=(i in(-1,6))+(j in(-1,6))
            if c==2:continue
            X,Y=x+i,y+j
            if not(0<=X<CW_ and 0<=Y<CH_):continue
            o[Y,X]=T(K) if c else T(SKIN[3] if j==1 and i in(1,3) else SKIN[0] if (j>=4 and i in(1,3,5)) else SKIN[1] if j==5 or i==5 else SKIN[2])
def arm(d,b,S,H,side,dim):
    o=np.zeros((CH_,CW_,4),'uint8');f=o.copy();E_,H=ik(S,H,side);s,e,h=proj(d,b,S),proj(d,b,E_),proj(d,b,H)
    cap(o,s,e,3.7,3.5,(SHIRT[1],SHIRT[2],SHIRT[3]),SHIRT[0],(SHIRT[0],SHIRT[2]),.3)
    v=h-e;n=np.linalg.norm(v)
    if n>2:cap(o,e+v/n*min(2.5,n*.3),h,2.4,2.2,(SKIN[1],SKIN[2],SKIN[3]),SKIN[0])
    fist(f,h,0)
    if dim:
        for q in(o,f):
            k=q[...,0]>4;q[k,:3]=(q[k,:3]*.86).astype('uint8')
    return o,f,H
def weapon(d,b,name,G,dr):
    gx,gy,rows=SPR[name];h=len(rows);w=max(map(len,rows));o=np.zeros((CH_,CW_,4),'uint8');dr=np.array(dr,float);dr/=np.linalg.norm(dr)
    p=proj(d,b,G);q=proj(d,b,np.array(G)+dr*10);u=q-p;k=max(np.linalg.norm(u)/10,.42);u=u/(np.linalg.norm(u)+1e-6);v=np.array([-u[1],u[0]])
    if u[0]<-.05:v=-v                                    # keep the top of the weapon up when it points left
    X=XX+.5-p[0];Y=YY+.5-p[1];U=np.floor((X*u[0]+Y*u[1])/k+gx+.5).astype(int);V=np.floor(X*v[0]+Y*v[1]+gy+.5).astype(int)
    for y in range(CH_):
        for x in range(CW_):
            a,c=U[y,x],V[y,x]
            if 0<=c<h and 0<=a<len(rows[c]) and rows[c][a]!='.':o[y,x]=T(PALW[rows[c][a]])
    s=o[...,3]>0;n=np.zeros_like(s);n[1:]|=s[:-1];n[:-1]|=s[1:];n[:,1:]|=s[:,:-1];n[:,:-1]|=s[:,1:];o[n&~s]=T(K);return o
SH=lambda side:(10.5*side,-1.,-1.)
def pose(name,sw,sy):
    """right hand, left hand (None = swings free), weapon direction. sw = arm swing -1..1, sy = small up/down"""
    if name=='revolver':return (10,9+1.2*sw,-13+sy),None,(-.05,1,-.42+.05*sw)
    if name=='hatchet':return (12,6+2.2*sw,-16+sy),None,(.3,.5-.1*sw,.85)
    if name=='axe':
        R_=np.array((8.5,6.+.8*sw,-17.5+sy));D_=np.array((-.7,.16,.68));D_/=np.linalg.norm(D_);return tuple(R_),tuple(R_+D_*13),D_
    R_=np.array((5.,2.+.6*sw,-12.5+sy));D_=np.array((-.32,.9,-.24+.04*sw));D_=D_/np.linalg.norm(D_);return tuple(R_),tuple(R_+D_*10.5),D_
def flip(o):return np.roll(o[:,::-1],-0,axis=1)
def held(d,name,t,walking=True):
    v,fl,_=DIRS[d];top,arms,legs=PARTS[v];b=BOB[t%8] if walking else 0;near=NEAR.get(v);fx,fy=FWD[v]
    # which drawn arm is his right one
    rightId={'front':0,'back':1,'side':1,'front3':0,'back3':1}[v];rightId=1-rightId if fl else rightId;leftId=1-rightId
    if walking:
        ph={near if near is not None else 0:0,1-(near if near is not None else 0):4};aR=A_[(t+ph[rightId]+4)%8];sw,sy=aR,-.4*abs(aR)
    else:sw,sy=0,[0,.6,1,.4][t%4]
    H_R,H_L,D_=pose(name,sw,sy)
    lat=abs(fx);blank=lambda:np.zeros((CH_,CW_,4),'uint8');L=[]
    if walking:
        def leg(k):
            i=(t+ph[k])%8;a=A_[i];far=near is not None and k!=near;q=blank();limb(q,legs[k],41,60,71,fx*a*7,fy*a*7-LF[i]*(1 if lat>.3 else .9),b,bulge=fx*KN[i],tilt=TL[i]*lat,dark=.74 if far and v=='side' else .86 if far else 1.);return q
        order=sorted((0,1),key=lambda k:A_[(t+ph[k])%8]*fy) if near is None else (1-near,near);L=[leg(k) for k in order]
    else:L=[legs[0] if near is None else legs[1-near],legs[1] if near is None else legs[near]]
    tpn=blank();tpn[b:]=top[:CH_-b] if b else top
    if not walking and [0,1,1,0][t%4]:
        q=tpn.copy();q[GY-1:GY+32]=tpn[GY:GY+33];tpn=q
    L.append(tpn);L=[flip(l) if fl else l for l in L];behind,front=[],[]
    if H_L is None:           # the free arm keeps its normal swing
        q=blank();i=(t+ph[leftId]+4)%8 if walking else 0;a=A_[i] if walking else 0
        src=arms.get(leftId if v!='side' else 0)
        limb(q,src,27,37,49,fx*a*5+(0 if lat else (1 if leftId==0 else -1)*max(0,a*(1 if fy>0 else -1))*1.2),fy*a*5.5-abs(a)*lat*1.2+b,b,dark=.7 if v=='side' and leftId!=near else .86 if near is not None and leftId!=near else 1.,ease=1.3)
        if walking or near is None or leftId==near:(front if near is None or leftId==near else behind).append(flip(q) if fl else q)
    ra,rf,Hr=arm(d,b,SH(1),H_R,1,depth(d,SH(1))<-3);wp=weapon(d,b,name,Hr,D_)
    B=lambda S_,H_:depth(d,H_)<-1 if d=='up' else depth(d,(np.array(S_)+np.array(H_))/2)<-1.5
    wb=depth(d,np.array(Hr)+np.array(D_)*(4 if name in('revolver','hatchet') else 9))<-1.5;rb=B(SH(1),Hr)
    if name in('revolver','hatchet'):wb=wb or (rb and depth(d,Hr)<0);wb=wb and rb
    limbs=[(rb,ra)];fists=[(rb,rf)]
    if H_L is not None:
        la,lf,Hl=arm(d,b,SH(-1),H_L,-1,depth(d,SH(-1))<-3);lb=B(SH(-1),Hl);limbs.append((lb,la));fists.append((lb,lf))
    behind+=[l for k,l in limbs if k]+([wp] if wb else [])+[l for k,l in fists if k]
    front+=[l for k,l in limbs if not k]+([] if wb else [wp])+[l for k,l in fists if not k]
    if not wb and rb and d!='up':front.append(rf)
    if not wb and H_L is not None and lb and d!='up':front.append(lf)
    o=blank();sh={tuple(c) for c in SHIRT+LEA+[SKIN[2]]}
    for l in behind+L+front:
        e=(l[...,3]>0)&(l[...,0]==1)&(l[...,1]==2)&(l[...,2]==3);m=(l[...,3]>0)&~e
        for y,x in zip(*np.where(e)):o[y,x]=T(SHIRT[0]) if o[y,x,3] and tuple(o[y,x,:3]) in sh else T(K)
        o[m]=l[m]
    return Image.fromarray(outline(o))
ORDER=['down','dl','left','ul','up','ur','right','dr'];WEP=['revolver','hatchet','axe','shotgun']
if __name__=='__main__':
    s=3
    for k,f in((0,'hold_idle.png'),(1,'hold_walk.png')):
        o=Image.new('RGB',(8*CW_*s,4*CH_*s),(100,91,77))
        for r,n in enumerate(WEP):
            for c,d in enumerate(ORDER):
                q=held(d,n,0,bool(k)).resize((CW_*s,CH_*s),0);o.paste(q,(c*CW_*s,r*CH_*s),q)
        o.save(f)
