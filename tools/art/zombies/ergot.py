"""Black hands with a real ergot look: waxy sallow skin, bruising round the eyes and down the arms, black fingers, hair falling out in patches."""
from oldface import *
SAL=[(66,54,50),(101,89,75),(138,126,102),(170,158,126),(194,183,150)]
BR=[(58,40,48),(84,60,68),(112,84,88),(138,110,106)]
HAIRR=[(33,28,26),(50,42,37),(70,60,51)]
CLOTH=dict(style.MAT);SHIRT=[(55,59,64),(73,78,83),(94,99,102),(115,119,118)]
style.MAT.update({2:(SAL[1:],(9,36,84)),3:([(28,24,28),(43,35,40),(60,48,54)],(30,84)),5:(SHIRT,(13,31,54)),9:([(62,55,48),(82,73,62)],(35,))})
def noise(seed,n=9):
    r=np.random.RandomState(seed);g=r.rand(n,n).astype('float32');return lambda u,v:cv2.remap(g,np.clip(u*(n-1),0,n-1).astype('float32'),np.clip(v*(n-1),0,n-1).astype('float32'),cv2.INTER_CUBIC)
def ergot_head(f,i,sc=9.75):
    lab,l,x0,y0=AL.LAB[f,i];hl=AL.HL[f,i];ax=AL.F_[f][i][2]*RR-x0;M,B=cellmap(hl,l,ax,sc);k,n=nd.label(M>0,E8);z=np.bincount(k.ravel());z[0]=0;M[k!=z.argmax()]=0
    a=old[f,i];m=nd.binary_dilation(M>1,E8)&(a[...,3]>0)
    L=a[...,:3]@np.array([.299,.587,.114]);o=np.zeros((CH,CW,4),'uint8');sk=m&(M==2);hr=m&(M==10);ink=m&~sk&~hr
    ys,xs=np.where(hr if f in(3,4,10,11) else sk|hr);t,b,p,q=ys.min(),ys.max(),xs.min(),xs.max();Y,X=np.mgrid[0:CH,0:CW];U=(X-p)/max(1,q-p);V=(Y-t)/max(1,b-t);lying=(f,i) in((6,4),(6,7),(5,3),(5,6),(5,7),(5,5))
    vw={0:0,1:1,2:2,3:3,4:4,5:2,6:2,7:2,8:0,9:1,10:3,11:4}[f]
    # skin
    s5=np.digitize(L,(52,84,112,138));
    for j,c in enumerate(SAL):o[sk&(s5==j)]=(*c,255)
    o[ink]=(*K,255)
    # bruised round the sockets and mouth: skin that touches a black hollow inside the face
    solid=nd.binary_fill_holes(sk|hr|ink);inner=ink&nd.binary_erosion(solid,E8,2);c,n=nd.label(inner,E4)
    for j in range(1,n+1):
        z=c==j
        if z.sum()<4:continue
        r1=nd.binary_dilation(z,E8)&sk;r2=nd.binary_dilation(z,E4,2)&sk&~r1
        for r,sh in((r1,-1),(r2,0)):
            g=np.clip(s5+sh,0,3);r=r&((s5<4)|(r is r1))
            for u,cc in enumerate(BR):o[r&(g==u)]=(*cc,255)
    bl=noise(40+vw,6)(U,V);z=sk&(bl>.80)&(s5<4)&(s5>0)
    for u,cc in enumerate(BR):o[z&(np.clip(s5-1,0,3)==u)]=(*cc,255)
    # hair: gone in patches, matted strings in between
    nz=noise(11+vw,7)(U,V)+.16*noise(3+vw,14)(U,V);thr=np.percentile(nz[hr],54) if hr.any() else 1;bald=hr&(nz<thr);bald=nd.binary_opening(bald,E4)|(bald&nd.binary_erosion(hr,E4));keep=hr&~bald
    ln=np.sin(X*2.1+V*3+vw)+.25*(L-np.median(L[hr]))/12 if hr.any() else X*0
    for u,cc in enumerate(HAIRR):o[keep&(np.digitize(ln,(-.35,.75))==u)]=(*cc,255)
    e=nd.binary_dilation(keep,E4);
    for u,cc in((0,SAL[1]),(1,SAL[2]),(2,SAL[3])):
        g=np.digitize(L,(48,66));o[bald&(g==u)]=(*cc,255)
    o[bald&e]=(*SAL[1],255);o[bald&(noise(70+vw,8)(U,V)>.78)]=(*BR[2],255)
    # ragged outline: where the hair is gone the skull sits a pixel lower
    if not lying:
        for x in range(CW):
            c_=np.where((sk|hr)[:,x])[0]
            if not len(c_):continue
            y=c_[0]
            if bald[y,x] and hr[y,x] and y>t:o[:y+1,x]=0
    # strings hanging past the hairline
    if not lying and hr.any():
        r=np.random.RandomState(5+vw)
        low={x:np.where(keep[:,x])[0].max() for x in range(CW) if keep[:,x].any()}
        xs_=sorted(low);pick=[xs_[int(len(xs_)*w)] for w in((.04,.2,.36,.62,.86,.97) if vw<3 else (.08,.24,.5,.7,.93))]
        for x in pick:
            n_=r.randint(2,5)
            for y in range(low[x]+1,low[x]+1+n_):
                if y<CH and o[y,x,3] and not inner[y,x]:o[y,x]=(*HAIRR[0 if y%2 else 1],255)
        for x in xs_[1::4]:                                          # loose ends on top
            y=np.where(keep[:,x])[0].min()
            if r.rand()<.6 and y>1:o[y-1,x]=(*HAIRR[1],255)
    s=(o[...,3]>0)&~(o[...,:3]==K).all(-1);kk=(o[...,3]>0)&~s;hu=np.zeros((CH,CW),'uint8');pt_=np.argwhere(sk|hr)[:,::-1].astype('int32');cv2.fillConvexPoly(hu,cv2.convexHull(pt_),1);kk&=nd.binary_dilation(s,E8)&(hu>0)|nd.binary_dilation(s,E4)|(ink&(hu>0));o[~s&~kk]=0;ring=nd.binary_dilation(s,E4)&~s;o[ring]=(*K,255)
    if (f,i)==(5,3):
        fx=np.where(sk)[1].min();z=(X<fx-1)&(Y>CY-8)&(o[...,3]>0)&~(o[...,:3]==K).all(-1);o[z]=(43,35,40,255)
    return o
def arms(o,M,f,i):
    """the black climbs from the fingers: dark purple, then bruise, then sallow"""
    h=M==3;s=(M==2)
    if not h.any():return o
    d=nd.distance_transform_edt(~h);lum=o[...,:3]@np.array([.299,.587,.114]);g=np.digitize(lum,(100,135,165))
    for lo,hi,sh in((0,1.5,0),(1.5,3.3,1),(3.3,4.6,2)):
        z=s&(d>lo)&(d<=hi)
        for u in range(4):o[z&(g==u)]=(*BR[min(3,max(0,sh+(u>1)))],255)
    Y,X=np.mgrid[0:CH,0:CW];z=s&(d>4.6)&(np.sin(X*1.3+f)+np.sin(Y*1.1+X*.6)>1.35);o[z]=(*BR[2],255);return o
def build():
    A={}
    for f in range(6):
        F=AL.figs(f);BY={}
        for i in range(8):AL.color(f,i,F)
        for i in range(8):
            lab,l,x0,y0=AL.LAB[f,i];H=lab.shape[0];ax=AL.F_[f][i][2]*RR-x0;b=lab.copy();b[lab==4]=0;b[(lab==1)&(cv2.dilate((lab==4).astype('uint8'),np.ones((15,15),'uint8'))>0)&(cv2.dilate(((lab>1)&(lab!=4)).astype('uint8'),np.ones((9,9),'uint8'))==0)]=0
            M,B=shrink(b,l,ax);o,M=paint(M,B,f<5 or i in(0,4),LACE.get(f));o=arms(o,M,f,i);k_,n_=nd.label(o[...,3]>0,E8);z_=np.bincount(k_.ravel());o[(k_>0)&(z_[k_]<(30 if (f,i)==(5,3) else 9))]=0
            h=ergot_head(f,i)
            if f==4 and i in(0,2):                               # one head for the whole walk seen from behind, so his hair does not change with each step
                g=ergot_head(4,3);p=[np.where((q[...,3]>0)&~(q[...,:3]==K).all(-1)) for q in(h,g)];w=[(np.median(a[1][a[0]<a[0].min()+12]),a[0].min()) for a in p];n_=np.roll(np.roll(g,int(w[0][1]-w[1][1]),0),int(round(w[0][0]-w[1][0])),1);u=n_[...,3]>0;h=h.copy();top=np.where(u)[0].max()-3;h[:top]=0;h[u]=n_[u]
            A[f,i,'body']=o.copy();A[f,i,'head']=h
            hy=np.where(h[...,3]>0);tuft=o.copy()
            if (f,i) in((0,3),(0,4),(0,6),(4,0),(5,2),(5,1)):o[:hy[0].min()+6,hy[1].min()-1:hy[1].max()+2]=0;A[f,i,'body']=o.copy()
            if f==4 and i in(0,2):                               # his neck, whole from hair to collar
                h=np.roll(h,2,0);h[:2]=0;q=(h[...,3]>0)&np.isin(h[...,0],[c[0] for c in HAIRR]);ys,xs=np.where(q);bt=ys.max();cx=int(np.median(xs))
                h[bt+2:]=0
                for x in range(cx-5,cx+6):
                    sh=np.where((o[bt:,x,3]>0)&np.isin(M[bt:,x],(5,6,9)))[0];end=bt+sh[0] if len(sh) else bt
                    for y in range(bt,end):o[y,x]=(*(K if abs(x-cx)==5 else BR[0] if y<bt+2 else BR[2] if y<bt+3 else SAL[2]),255)
                A[f,i,'body']=o.copy();A[f,i,'head']=h
            A[f,i]=stamp(o,h,0,0);BY[i]=CY-int(round((y0+H-AL.BELT[f][i]*RR)/9.75))
            if f<5 and i<4:
                p,keep=AL.LEG[f,i];q=np.where(keep,7,0).astype('uint8');g=cv2.cvtColor(p,cv2.COLOR_RGB2GRAY).astype(float);q[keep&(g<=30)]=1;M,B=shrink(q,g,ax);A[f,i,'leg']=paint(M,B,True,LACE.get(f))[0]
        if f<5:
            for i in range(4):
                c=A[f,i,'leg'].copy();dy=BY[i]-BY[4];up=A[f,4,'body'].copy();up[BY[4]+2:]=0;u=np.roll(up,dy,0);c[:BY[i]-1]=0;z=u[...,3]>0;c[z]=u[z];A[f,i,'chase']=stamp(c,A[f,4,'head'],0,dy)
    return A
if __name__=='__main__':
    A=build();pickle.dump(A,open('A3.pkl','wb'));from util import cell
    S=9;o=Image.new('RGB',(5*70*S,2*84*S),(66,60,46));Lx=[cell('fists','0i0')[24:108,32:102],A[0,0][25:109,40:110],A[1,1][25:109,40:110],A[2,0][25:109,35:105],A[2,4][25:109,25:95],cell('fists','2i0')[24:108,32:102],A[3,1][25:109,40:110],A[0,4][25:109,40:110],A[1,5][25:109,30:100],A[4,0][25:109,40:110]]
    for n,c in enumerate(Lx):im=Image.fromarray(c.copy()).resize((70*S,84*S),0);o.paste(im,(n%5*70*S,n//5*84*S),im)
    o.save('st1.png')
    S=3;w,h=100,90;o=Image.new('RGB',(8*w*S,9*h*S),(66,60,46))
    for k,c in A.items():
        if len(k)==2:f,i=k;im=Image.fromarray(c[CH-h:,CX-50:CX+50].copy()).resize((w*S,h*S),0);o.paste(im,(i*w*S,f*h*S),im)
        elif k[2]=='chase':n=k[0]*4+k[1];im=Image.fromarray(c[CH-h:,CX-50:CX+50].copy()).resize((w*S,h*S),0);o.paste(im,(n%8*w*S,(6+n//8)*h*S),im)
    o.save('st2.png')
