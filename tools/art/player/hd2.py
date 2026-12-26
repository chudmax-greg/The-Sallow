import sys;sys.argv=['x'];from hd import *
F=2240/2156
EYE={1:(222,630,1069,1482),2:(198,618,1044,1485),3:(205,638,1065,1491),4:(239,655,1076,1487),5:(242,640,1074,1498)}
ST=['short','buzz','thick','thinning'],['bald','long','ponytail','bun'],['braid','beard','mustache','facewrap'],['fedora','widebrim','bowler','flatcap'],['beanie','hood','bandana','goggles']
SX,SU,SL=14.3,14.3,17.5
def ys_of(eye):
    e=[];
    for r in range(18,75):
        v=r-45.5;e.append(eye+v*(SU if v<0 else SL))
    return np.array(e)
def shrink(im,c,l,eye,x0):
    """his pixels: class, brightness and mean colour. x0 = sheet x of his column 40"""
    yy=ys_of(eye);xx=x0+np.arange(0,56)*SX;H_,W_=c.shape;C=np.zeros((112,134),int);Lm=np.zeros((112,134));RGB=np.zeros((112,134,3))
    for i in range(len(yy)-1):
        a,b=int(round(yy[i])),int(round(yy[i+1]))
        if b<=0 or a>=H_:continue
        for j in range(55):
            p,q=int(round(xx[j])),int(round(xx[j+1]))
            if q<=0 or p>=W_:continue
            bl=c[max(a,0):b,max(p,0):q];n=np.bincount(bl.ravel(),minlength=6).astype(float);area=(b-a)*(q-p);n[0]+=area-bl.size
            solid=n[1:5].sum()
            if solid<.30*area:
                k=5 if n[5]>.5*area else 0
            else:k=1+int(np.argmax(n[1:5]))
            C[18+i,40+j]=k
            if k:m=bl==k;Lm[18+i,40+j]=l[max(a,0):b,max(p,0):q][m].mean();RGB[18+i,40+j]=im[max(a,0):b,max(p,0):q][m].mean(0)
    return C,Lm,RGB
OUT={}
def build():
    for n in range(1,6):
        im,c,l=load(n);C=cells(n);h,w=c.shape
        # corner of each cell on the sheet
        im2,cc,ll=im,c,l
        fg=(c>0).astype('uint8')
        for r in range(4):
            for q in range(5):
                x0,x1=max(0,int(w/5*q)-70),min(w,int(w/5*(q+1))+70);off=int(w/5*q)-x0
                ey=EYE[n][r]*F;top,bot=int(max(0,ey-250)),int(min(h,ey+260))
                sub=c[top:bot,x0:x1].copy()
                # leave out anything belonging to the row above or below
                im_,cq,lq=C[r,q];
                sub[C['own'][top:bot,x0:x1]!=r*5+q]=0
                d=VS[q];t=tskin(d);sk=(sub==2);best=None
                if d==4:
                    xs=np.where((sub>0).any(0))[0];bx=[(xs.min()+xs.max())/2-(67-40)*SX]
                else:
                    bx=None;yy=ys_of(ey-top);rows=[(int(yy[y-18]),int(yy[y-17])) for y in range(43,52)];R=np.stack([sk[a:b].mean(0) for a,b in rows])
                    cs=np.concatenate([np.zeros((9,1)),np.cumsum(R,1)],1)
                    for x in np.arange(-190+off,200+off,1.):
                        e=np.clip(np.round(x+np.arange(10,47)*SX),0,sub.shape[1]).astype(int);v=(cs[:,e[1:]]-cs[:,e[:-1]])/SX;tt=t[43:52,50:86];s=2*np.minimum(v,tt).sum()/(v.sum()+tt.sum()+1e-6)
                        if best is None or s>best[0]:best=(s,x)
                    bx=[best[1]]
                if (n,r,d)==(2,0,3):bx=[-150+off]
                OUT[ST[n-1][r],d]=(*shrink(im[top:bot,x0:x1],sub,l[top:bot,x0:x1],ey-top,bx[0]),best and round(float(best[0]),2),bx[0]-off)
    pickle.dump(OUT,open(__import__('os').path.dirname(__import__('os').path.abspath(__file__))+'/OUT.pkl','wb'))
if __name__=='__main__':
    build();names=[s for g in ST for s in g];print({k:(v[3],round(v[4])) for k,v in OUT.items()})
    S=6;W=50;o=Image.new('RGB',(5*W*S*2,10*46*S),(120,130,150))
    for i,nm in enumerate(names):
        for q,d in enumerate(VS):
            C_,L_,RGB,_,_=OUT[nm,d];a=np.zeros((112,134,3),'uint8');a[:]=(120,130,150);a[C_>0]=RGB[C_>0].astype('uint8')
            o.paste(Image.fromarray(a[18:64,42:92]).resize((W*S,46*S),0),((i%2*5+q)*W*S,i//2*46*S))
    o.save(__import__('os').path.dirname(__import__('os').path.abspath(__file__))+'/hd2.png')
