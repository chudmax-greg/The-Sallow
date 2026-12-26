"""Takes his head out of every finished frame: body, then a head slot (where it goes), then whatever passes in front of his head."""
from tag import *
import hd3
from hd3 import H as HT
TP={}
for d in range(8):
    h=HT[d].copy();h[53:]=0;TP[d]=h
def pts(d):
    ys,xs=np.where(TP[d][...,3]>0);k=(ys<51);return ys[k],xs[k],TP[d][ys[k],xs[k],:3].astype(int)
PT={d:pts(d) for d in range(8)}
def find(a,d,hint=None):
    ys,xs,c=PT[d];best=(-1,0,0);A=np.full((112+60,134+80,3),-99,int);A[30:142,40:174][a[...,3]>0]=a[...,:3][a[...,3]>0]
    def sc(dx,dy):return (np.abs(A[ys+30+dy,xs+40+dx]-c).max(1)<=3).mean()
    if hint:
        for dx,dy in hint:
            v=sc(dx,dy)
            if v>.9:return v,dx,dy
    for dy in range(-12,20):
        for dx in range(-24,25):
            v=sc(dx,dy)
            if v>best[0]:best=(v,dx,dy)
    return best
def split(a,d,hint=None):
    v,dx,dy=find(a,d,hint);t=np.zeros_like(a);ys,xs=np.where(TP[d][...,3]>0);t[ys+dy,xs+dx]=TP[d][ys,xs];T_=t[...,3]>0;op=a[...,3]>0
    same=T_&op&(np.abs(a[...,:3].astype(int)-t[...,:3]).max(-1)<=3);occ=T_&op&~same;Y,X=np.mgrid[0:112,0:134];chin=52+dy
    L=base(a);keep=np.zeros_like(occ)
    for sl,m in comps(occ,E8):                                     # odd pixels of his own hair and outline are not something in front
        mm=np.zeros_like(occ);mm[sl]|=m;lab=L[mm]
        if m.sum()>=5 and not np.isin(lab,(1,8)).all() and (Y[mm].min()<chin-1):keep|=mm
    body=a.copy();erase=T_&~keep&~((Y>=chin-1)&np.isin(L,(3,4,8)));body[erase]=0
    free=op&~T_;tuft=free&(L==1)&(Y<chin-4)&(X>66+dx-14)&(X<66+dx+14)          # loose hair left over from the drawn poses
    for sl,m in comps(tuft,E8):
        if m.sum()<=30:body[sl][m]=0
    k=(body[...,3]>0)&(L==8)&(Y<chin-4);col=(body[...,3]>0)&(L!=8);body[k&~nd.binary_dilation(col,E8)&(np.abs(X-66-dx)<16)]=0
    front=np.zeros_like(a)
    if keep.any():
        zone=(body[...,3]>0)&(Y<=chin-1);f=nd.binary_propagation(keep&zone,E8,zone)|keep;front[f]=body[f]
    return body,(dx,dy),front,v
if __name__=='__main__':
    import sys
    bad=[]
    for n in ('fists','hatchet','woodaxe','sledge','win94','luger','bow','scythe'):
        for k in D[n]['m']:
            if k[1] in 'iw' and not k.endswith(('0','3')):continue
            a=cell(n,k);b,o,f,v=split(a,int(k[0]));bad.append((round(float(v),2),n,k,o,int((f[...,3]>0).sum())))
    bad.sort();print(bad[:25]);print(len(bad),np.mean([x[0] for x in bad]))
