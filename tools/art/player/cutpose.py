"""Cuts the 32 weapon poses to the big-pixel grid, in the survivor's palette, lined up with the walk's canvas by the boots."""
from walk5 import *
import cv2,pickle
WEP=['revolver','hatchet','axe','shotgun'];ROWS={1:('down','right'),2:('dl','dr'),3:('left','up'),4:('ul','ur')}
VIEW={'down':('front',0),'dl':('front3',0),'left':('side',0),'ul':('back3',0),'up':('back',0),'ur':('back3',1),'right':('side',1),'dr':('front3',1)}
ST=[hx('2b2d31'),hx('55585b'),hx('7f8283'),hx('b0b2ab')];WD=[hx('3d281b'),hx('5d3d27'),hx('7a5233'),hx('946841')]
flip=lambda o:o[:,::-1].copy()
def base(d):
    v,fl=VIEW[d];o,_=arr(VW[v]);return flip(o) if fl else o
def feet(o):
    c=np.where(o[GY+63:GY+71,:,3].any(0))[0];return c[0],c[-1]
SPLIT=[.785]
def colour(c,dark):
    r,g,b=[float(v) for v in c];l=L(c)
    if l<34:return K
    if g/r>.795 and r-b<36 and l>40:return ST[0 if l<64 else 1 if l<94 else 2 if l<134 else 3]
    if g/r>.868 and l>110:return SHIRT[3]
    if g/r>SPLIT[0] and l>84:return SHIRT[0 if l<100 else 1 if l<120 else 2 if l<140 else 3]
    if l>97:return SKIN[0] if dark>.3 else SKIN[1 if l<116 else 2 if l<150 else 3]
    return WD[0 if l<50 else 1 if l<66 else 2 if l<86 else 3]
def sheet(i):
    a=cv2.imread(f'pose{i}.jpg')[:,:,::-1];bg=np.median(a[4:40,4:200].reshape(-1,3),0);d=np.abs(a.astype(int)-bg).max(2)
    m=(d>26).astype('uint8');inv=(1-m).astype('uint8');n,lab,st_,_=cv2.connectedComponentsWithStats(inv,connectivity=4)
    keep=[]
    for k in range(1,n):
        if st_[k,4]<=250:continue
        if st_[k,4]>200000 or np.abs(a[lab==k].astype(int)-bg).mean()<4.7:keep.append(k)
    out=np.isin(lab,keep)
    R_=a.astype(float);lum=R_@np.array([.3,.59,.11]);z=(~out)&(lum>122)&(R_[...,0]-R_[...,2]>42);v=np.sort((R_[...,1]/R_[...,0])[z][::50]);lo,hi=.74,.83
    for _ in range(30):
        t=(lo+hi)/2;lo,hi=v[v<t].mean(),v[v>=t].mean()
    SPLIT[0]=(lo+hi)/2;print('sheet',i,'skin/shirt',round(lo,3),round(hi,3));fg=(~out).astype('uint8')
    n,lab,st_,_=cv2.connectedComponentsWithStats(fg,connectivity=8);big=[k for k in range(1,n) if st_[k,4]>60000];assert len(big) in(3,8),(i,len(big))
    big.sort(key=lambda k:(st_[k,1]>600,st_[k,0]));return a,lab,st_,big
P_={}
for i in (1,2,3,4):
    a,lab,st_,big=sheet(i)
    for q,k in enumerate(big):
        if i==5:
            if q<2:continue
            d,w='ul','revolver'
        else:d=ROWS[i][q//4];w=WEP[q%4]
        x0,y0,ww,hh,_=st_[k];m=lab==k;c=hh/70.
        fr=np.where(m[int(y0+62.5*c):y0+hh].any(0))[0];B=base(d);f0,f1=feet(B);cx=(fr[0]+fr[-1]+1)/2;X0=cx-((f0+f1+1)/2)*c
        o=np.zeros((CH_,CW_+24,4),'uint8')
        for j in range(70):
            for u in range(-12,CW_+12):
                ys=slice(int(y0+(j+.12)*c),int(y0+(j+.88)*c));xa,xb=int(X0+(u+.12)*c),int(X0+(u+.88)*c)
                if xa<0 or xb>=a.shape[1]:continue
                f=m[ys,xa:xb]
                if f.mean()<.5:continue
                px_=a[ys,xa:xb][f];md=np.median(px_,0);lum=px_@np.array([.3,.59,.11]);o[GY+1+j,u+12]=T(colour(md,(lum<72).mean()))
        P_[d,w]=o
pickle.dump(P_,open('poses.pkl','wb'))
o=Image.new('RGB',(8*76*3,4*76*3),(100,91,77))
for r,w in enumerate(WEP):
    for c,d in enumerate(['down','dl','left','ul','up','ur','right','dr']):
        q=Image.fromarray(P_[d,w][:76,3:79]).resize((228,228),0);o.paste(q,(c*228,r*228),q)
o.save('poses.png')
