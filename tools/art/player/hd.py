import sys,os;sys.path.insert(0,'/home/claude/work');sys.path.insert(0,'/home/claude/work/rc')
import numpy as np,cv2,pickle
from PIL import Image
if not os.path.exists(__import__('os').path.dirname(__import__('os').path.abspath(__file__))+'/H.pkl'):
    from split import H;pickle.dump(H,open(__import__('os').path.dirname(__import__('os').path.abspath(__file__))+'/H.pkl','wb'))
H=pickle.load(open(__import__('os').path.dirname(__import__('os').path.abspath(__file__))+'/H.pkl','rb'))
HAIR=[(43,31,24),(67,46,35),(92,63,47),(119,84,61)];SK=[(107,77,59),(148,110,85),(185,143,112),(208,169,135)];K=(18,14,10)
VS=[0,1,2,3,4]              # columns: front, 3/4 left, left, 3/4 back left, back
def classes(im):
    """0 background, 1 hair, 2 skin, 3 collar or cloth, 4 grey hat, 5 black line"""
    a=im.astype(int);R,G,B=a[...,0],a[...,1],a[...,2];l=.299*R+.587*G+.114*B;c=np.zeros(l.shape,'uint8');green=(G>R+22)&(G>B+10)
    c[(l<34)]=5;c[(l>=34)&(l<112)&(R-B>=22)]=1;c[(l>=34)&(R-B<22)]=4;c[(l>=60)&(R-B<30)]=4;c[(l>=104)&(R-B>=38)&(G<R*.765)]=2;c[(l>=104)&(R-B>=30)&(G>=R*.765)]=3
    c[green]=0;return c,l,green
def load(n):
    im=np.asarray(Image.open(__import__('os').path.dirname(__import__('os').path.abspath(__file__))+f'/heads/s{n}.jpg').convert('RGB'));c,l,g=classes(im)
    if n in(2,3):                 # dark glowing background: keep only what is inside the drawn heads
        from scipy import ndimage as nd
        a=im.astype(int);sat=(a[...,0]-a[...,2]);fg=((l>=38)&(sat>=27))|(l>=80);fg=cv2.morphologyEx(fg.astype('uint8'),cv2.MORPH_OPEN,np.ones((4,4),'uint8'));k,lab,st,_=cv2.connectedComponentsWithStats(fg);keep=np.zeros(fg.shape,'uint8')
        for i in range(1,k):
            if st[i,4]>350:keep[lab==i]=1
        keep=nd.binary_fill_holes(cv2.morphologyEx(keep,cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(17,17))))
        d_=(c==0)|(c==5);c[d_&keep&(l>=26)&(sat>=14)]=1;c[~keep]=0
    elif n>=4:                    # grey felt has more blue in it than brown hair has
        a=im.astype(int);g_=(a[...,2]>.70*a[...,0])&(l>=34)&np.isin(c,(1,2,3));c[g_]=4
    return im,c,l
def cells(n):
    im,c,l=load(n);fg=(c>0).astype('uint8');k,lab,st,ce=cv2.connectedComponentsWithStats(fg,connectivity=8);out={};h,w=c.shape
    own=np.full(c.shape,-1,int);big=[(i,int(ce[i][1]/h*4),int(ce[i][0]/w*5)) for i in range(1,k) if st[i,4]>20000]
    for i in range(1,k):
        if st[i,4]<60:continue
        r,q=int(ce[i][1]/h*4),int(ce[i][0]/w*5)
        if st[i,4]<=20000:
            j=min(big,key=lambda b:abs(ce[b[0]]-ce[i]).sum());r,q=j[1],j[2]
        own[lab==i]=r*5+q
    for r in range(4):
        for q in range(5):
            m=own==r*5+q;ys,xs=np.where(m);y0,y1,x0,x1=ys.min(),ys.max()+1,xs.min(),xs.max()+1;cc=c[y0:y1,x0:x1].copy();cc[~m[y0:y1,x0:x1]]=0;out[r,q]=(im[y0:y1,x0:x1],cc,l[y0:y1,x0:x1])
    out['own']=own;return out
def tskin(d):
    h=H[d].astype(int);R,G,B=h[...,0],h[...,1],h[...,2];return (h[...,3]>0)&(R>100)&(R-B>40)&(G<R*.8)
def fit(cc,d,sx,sy):
    """slide the drawn head until its skin lies on his skin, eyes to chin. returns score, x, y of the cell's corner in his pixels"""
    t=tskin(d)[43:52,50:86].astype('float32');s=(cc==2).astype('float32');s=cv2.resize(s,(max(1,round(s.shape[1]/sx)),max(1,round(s.shape[0]/sy))),interpolation=cv2.INTER_AREA);best=(-9,0,0)
    P=np.zeros((s.shape[0]+60,s.shape[1]+80),'float32');P[30:30+s.shape[0],40:40+s.shape[1]]=s
    for y in range(P.shape[0]-9):
        yy=43-(y-30)
        if not 18<=yy<=40:continue
        for x in range(P.shape[1]-36):
            w=P[y:y+9,x:x+36];sc=2*np.minimum(w,t).sum()/(w.sum()+t.sum()+1e-6)
            if sc>best[0]:best=(sc,50-(x-40),yy)
    return best
if __name__=='__main__':
    for n in range(1,6):
        C=cells(n);print('sheet',n,[C[0,q][1].shape for q in range(5)])
        for q in range(5):
            rows=[0,1,2,3] if n in(1,4) else [0,1,2,3] if n==5 else [0,2,3] if n==2 else [0]
            if n==5:rows=[0,2,3]
            bs=max(((sum(fit(C[r,q][1],VS[q],sx,sy)[0] for r in rows),sx,sy) for sx in np.arange(12.5,17,.75) for sy in np.arange(13.5,19,.75)))
            print(n,q,'scale',bs, [tuple(np.round(fit(C[r,q][1],VS[q],bs[1],bs[2]),2)) for r in range(4)])
