"""The ordinary dead: Black hands' body and movement, sallow hands with bruised fingertips, and the approved walkers' own heads in the same look."""
import blackhands_head as EG
from blackhands_head import *
Zs=pickle.load(open('Zall.pkl','rb'))
# rows of (from y, x from, x to) for each view: what counts as head on the old stills
CUT={'blackhand':[[(19,40,61),(35,45,56),(39,1,0)],[(19,40,61),(35,43,53),(39,1,0)],[(19,41,61),(34,41,57),(36,43,52),(39,1,0)],[(19,41,61),(36,42,48),(38,1,0)],[(19,41,61),(37,1,0)]],
 'brokenneck':[[(18,33,53),(33,35,52),(36,42,51),(39,1,0)],[(18,33,53),(32,34,51),(36,41,50),(40,1,0)],[(18,33,53),(28,33,49),(33,36,48),(37,42,47),(40,1,0)],[(18,46,68),(31,52,68),(33,54,68),(35,57,66),(37,1,0)],[(18,48,69),(31,54,69),(33,56,69),(35,58,68),(37,1,0)]],
 'screamer':[[(19,39,61),(35,45,55),(39,46,54),(43,1,0)],[(19,39,61),(35,42,53),(40,44,51),(43,1,0)],[(19,39,61),(34,41,54),(36,42,50),(43,1,0)],[(19,40,62),(35,42,48),(41,1,0)],[(19,39,61),(36,1,0)]],
 'withered':[[(19,41,59),(34,46,54),(38,1,0)],[(19,40,58),(34,43,51),(36,43,49),(39,1,0)],[(19,37,56),(34,38,48),(36,39,46),(39,1,0)],[(19,41,59),(33,42,48),(38,1,0)],[(18,43,61),(34,1,0)]]}
STRAW=[(62,50,36),(92,74,50),(124,102,68)];ASHY=[(52,50,48),(78,75,70),(108,104,96)];BROWN=[(40,28,22),(62,44,33),(86,62,45)]
LOOKS={'blackhand':(BROWN,30),'brokenneck':(STRAW,40),'screamer':(HAIRR,0),'withered':(ASHY,58)}
def cut(k,d):
    c=np.asarray(Zs[k][d]);m=np.zeros(c.shape[:2],bool);R=CUT[k][d]
    for (y,a,b),(y2,_,_) in zip(R,R[1:]):m[y:y2,a:b+1]=True
    m&=c[...,3]>0;n,_=nd.label(m,E8);z=np.bincount(n.ravel());z[0]=0;m=n==z.argmax();o=np.zeros((CH,CW,4),'uint8');o[14:14+c.shape[0],25:25+c.shape[1]][m]=c[m];return o   # feet (50,90) -> (75,104)
def paint_head(a,k,d):
    ramp,pct=LOOKS[k];on=a[...,3]>0;rgb=a[...,:3].astype(float);L=rgb@np.array([.299,.587,.114]);ink=on&(L<33);warm=rgb[...,0]-rgb[...,1]>7
    eye=on&(L>195)&(k=='screamer')&(d<3)
    if k=='blackhand':hr=on&~ink&(L<72)&(rgb[...,2]>L-14)
    else:hr=on&~ink&warm&((L<80) if k=='screamer' else True)
    sk=on&~ink&~hr
    Y,X=np.mgrid[0:CH,0:CW];ys,xs=np.where(on);t,b,p,q=ys.min(),ys.max(),xs.min(),xs.max();U,V=(X-p)/(q-p),(Y-t)/(b-t)
    top=V<(.5 if d<3 else .85)
    # tidy: a lone hair speck in the face is skin, and the other way round
    for _ in range(2):
        nh=nd.uniform_filter(hr.astype(float),3)*9;ns=nd.uniform_filter(sk.astype(float),3)*9;f1=hr&(nh<=2)&(ns>=3);f2=sk&(ns<=2)&(nh>=4);hr=(hr&~f1)|f2;sk=(sk&~f2)|f1
    o=np.zeros((CH,CW,4),'uint8');s5=np.digitize(L,(52,80,108,132))
    for j,c in enumerate(SAL):o[sk&(s5==j)]=(*c,255)
    o[ink]=(*K,255);solid=nd.binary_fill_holes(on);inner=ink&nd.binary_erosion(solid,E8,2);c,n=nd.label(inner,E4)
    for j in range(1,n+1):
        z=c==j
        if z.sum()<4:continue
        r1=nd.binary_dilation(z,E8)&sk;r2=nd.binary_dilation(z,E4,2)&sk&~r1
        for r,sh in((r1,-1),(r2,0)):
            g=np.clip(s5+sh,0,3);r=r&((s5<4)|(r is r1))
            for u,cc in enumerate(BR):o[r&(g==u)]=(*cc,255)
    sd={'blackhand':140,'brokenneck':240,'screamer':340,'withered':440}[k]
    bl=noise(sd+d,6)(U,V);z=sk&(bl>.8)&(s5<4)&(s5>0)
    for u,cc in enumerate(BR):o[z&(np.clip(s5-1,0,3)==u)]=(*cc,255)
    if hr.any():
        nz=noise(sd+20+d,7)(U,V)+.16*noise(sd+30+d,14)(U,V);bald=hr&(nz<np.percentile(nz[hr],pct)) if pct else hr&False;bald=nd.binary_opening(bald,E4)|(bald&nd.binary_erosion(hr,E4));keep=hr&~bald
        ln=np.sin(X*2.1+V*3+d)+.25*(L-np.median(L[hr]))/12
        for u,cc in enumerate(ramp):o[keep&(np.digitize(ln,(-.35,.75))==u)]=(*cc,255)
        g=np.digitize(L-np.median(L[hr])+60,(50,66))
        for u in range(3):o[bald&(g==u)]=(*SAL[u+1],255)
        o[bald&nd.binary_dilation(keep,E4)]=(*SAL[1],255);o[bald&(noise(sd+50+d,8)(U,V)>.78)]=(*BR[2],255)
    if eye.any():o[eye]=(222,212,178,255)
    s=(o[...,3]>0)&~(o[...,:3]==K).all(-1);kk=(o[...,3]>0)&~s;kk&=inner|nd.binary_dilation(s,E4);o[~s&~kk]=0;ring=nd.binary_dilation(s,E4)&~s;o[ring&(o[...,3]==0)]=(*K,255);return o
mid=lambda h:np.array([(np.where(h[...,3]>0)[j].min()+np.where(h[...,3]>0)[j].max())/2 for j in(0,1)])
def turned(h,ang):
    if not ang:return h
    r=np.zeros((CH,CW,4),'uint8');m=mid(h);r=np.roll(h,(int(round(CH/2-m[0])),int(round(CW/2-m[1]))),(0,1));r=turnhead(r,ang);m2=mid(r);return r
TILT={(1,7):32,(2,7):34,(3,7):32,(4,7):-8,(5,1):-8,(5,2):-30,(5,3):-90,(5,4):34,(5,5):52,(5,6):90,(5,7):90}
V5={5:2}
# the body once, with a living man's idea of hands: the same waxy skin, only the fingertips bruised
def bodies():
    keep=EG.paint,EG.arms,dict(style.MAT);tips={}
    def paint2(M,B,*a):
        M=M.copy();B=B.copy();h=M==3;s=M==2
        if h.any():
            near=lambda m,k:nd.binary_dilation(m,E4,k);w=(M<2)&near(h,2)&near(s,2)&near((M>1),1)&nd.binary_fill_holes(nd.binary_closing(h|s,E8,2));B[w]=B[s].mean()-B[s].std() if s.any() else 0;s=s|w
            if s.sum()>6:B[h]=(B[h]-B[h].mean())/max(3,B[h].std())*min(16,max(8,B[s].std()))+B[s].mean()
            far=nd.distance_transform_edt(~s) if s.any() else np.zeros(h.shape);M[h|w]=2;o,M2=keep[0](M,B,*a);t=h&(far>max(4.5,np.percentile(far[h],62)));L=o[...,:3]@np.array([.299,.587,.114]);g=np.digitize(L,(100,135,165))
            for u in range(4):o[t&(M2==2)&(g==u)]=(*BR[u],255)
            return o,M2
        return keep[0](M,B,*a)
    EG.paint=paint2;EG.arms=lambda o,M,f,i:o
    try:return EG.build()
    finally:EG.paint,EG.arms=keep[:2]
def dress(B,A3,k):
    H={d:paint_head(cut(k,d),k,d) for d in range(5)};R={d:cut('blackhand',d) for d in range(5)};O={}
    def top(body,ref,f,i,dy=0):
        v=V5.get(f,f);h=H[v];t=TILT.get((f,i),0);off=mid(h)-mid(R[v]);a=np.deg2rad(t);off=np.array([off[0]*np.cos(a)+off[1]*np.sin(a),off[1]*np.cos(a)-off[0]*np.sin(a)]);h=turned(h,t);p=mid(ref)+off-mid(h)+(dy,0)
        g=np.roll(h,(int(round(p[0])),int(round(p[1]))),(0,1));return g
    for f in range(6):
        for i in range(8):
            b=B[f,i,'body'].copy();h=top(b,A3[f,i,'head'],f,i);
            if f==5 and i in(3,6,7):h=np.roll(h,min(0,CY-np.where(h[...,3]>0)[0].max()),0)
            o=b if k=='blackhand' or (f==5 and i in(3,6,7)) else neck(b,h,A3[f,i,'head']);O[f,i,'body']=o;O[f,i,'head']=h;O[f,i]=tidy(stamp(o.copy(),h,0,0))
    for f in range(5):
        for i in range(4):
            c=B[f,i,'chase'].copy();r=A3[f,4,'head'];z=B[f,i,'chase'];best=min(range(-6,7),key=lambda dy:(np.roll(r,dy,0)[...,:3].astype(int)[np.roll(r,dy,0)[...,3]>0]-z[...,:3].astype(int)[np.roll(r,dy,0)[...,3]>0]).__abs__().sum())
            rr=np.roll(r,best,0)>0;c2=c.copy();u=B[f,4,'body'];u2=np.roll(u,best,0);w=rr[...,3];c2[w]=u2[w];h=np.roll(O[f,4,'head'],best,0);n=c2 if k=='blackhand' else neck(c2,h,np.roll(r,best,0));O[f,i,'chase']=tidy(stamp(n,h,0,0))
    return O
def neck(b,h,ref):
    """skin from where his neck comes out of the collar to a head that no longer sits square on it"""
    o=b.copy();ry,rx=np.where(ref[...,3]>0);hy,hx=np.where(h[...,3]>0);T=np.array([ry.max()-1,rx[ry>=ry.max()-4].mean()]);C=mid(h);n=int(np.abs(C-T).max())+1
    Y,X=np.mgrid[0:CH,0:CW];d=C-T;L2=max(1,(d*d).sum());u=np.clip(((Y-T[0])*d[0]+(X-T[1])*d[1])/L2,0,1);r=np.hypot(Y-T[0]-u*d[0],X-T[1]-u*d[1]);side=(X-T[1])*d[0]-(Y-T[0])*d[1]
    free=(b[...,3]==0)|(b[...,:3]==K).all(-1);z=free&(r<=3.4);e=free&(r>3.4)&(r<=4.4)&(b[...,3]==0);o[e]=(*K,255);o[z]=(*SAL[2],255);o[z&(side*np.sign(d[0] or 1)>3)]=(*SAL[1],255);o[z&(noise(9,14)(X/CW*4%1,Y/CH*4%1)>.7)]=(*BR[2],255)
    o[z&nd.binary_dilation(h[...,3]>0,E4,2)]=(*BR[1],255);return o
def tidy(o):
    k,n=nd.label(o[...,3]>0,E8);z=np.bincount(k.ravel());z[0]=0;o[(k>0)&(z[k]<40)]=0;return o
if __name__=='__main__':
    A3=pickle.load(open('A3.pkl','rb'));import os
    if 1:pickle.dump(bodies(),open('B.pkl','wb'))
    B=pickle.load(open('B.pkl','rb'));N={}
    for k in CUT:N[k]=dress(B,A3,k)
    pickle.dump(N,open('N.pkl','wb'));S=4;w,h=84,86;cols=[(0,0),(1,1),(2,0),(3,0),(4,0),(0,4),(2,4),(1,6),(2,7),(5,3)];o=Image.new('RGB',(len(cols)*w*S,4*h*S),(66,60,46))
    for r,k in enumerate(N):
        for c,q in enumerate(cols):im=Image.fromarray(N[k][q][CH-h+2:,75-w//2:75+w//2].copy()[:h]);im=im.resize((w*S,im.height*S),0);o.paste(im,(c*w*S,r*h*S),im)
    o.save('n1.png')
