"""Zombies drawn the way the player is: his head made dead, flat patches of at most four shades per material, one outline."""
import sys;sys.argv=['x'];sys.path.insert(0,'/home/claude/work/rc')
import pickle,numpy as np,cv2
from scipy import ndimage as nd
from PIL import Image,ImageDraw,ImageFont
import animlab as AL
from hd3 import compose,HAIR as PH,SK as PS,K
from collections import Counter
CW,CH,CX,CY=150,112,75,104;E4=nd.generate_binary_structure(2,1);E8=np.ones((3,3),bool);RR=2688/2576
ASH=[(74,79,69),(108,114,97),(143,148,124),(172,175,147)]
MAT={2:(ASH,(10,34,88)),3:([(33,31,31),(46,44,44),(62,59,58)],(28,82)),5:([(80,67,53),(104,89,70),(133,117,93),(158,142,114)],(13,31,54)),9:([(80,67,53),(98,80,60)],(35,)),6:([(51,36,27),(74,51,37)],(40,)),7:([(46,35,29),(67,51,42),(87,67,55),(107,83,70)],(6,38,87)),8:([(45,32,25),(62,46,35),(86,64,48),(116,88,65)],(14,48,88))}
# ---- the dead face, by hand. x of the first letter, then rows. 1-4 skin dark to light, K black, t tooth, . leave
TOOTH=(188,184,150)
FACE={0:(61,42,['333444444333','2KKKK33KKKK2','1KKKK34KKKK1','1KKKK34KKKK1','21KK1341KK12','321112211123','332.2KK2.233'.replace('.','2'),'231333333132','21KtKtKtKK12','2112222221.1'.replace('.','1')]),
 1:(59,43,['KK3KKKKK2','KK4KKKK12','.K4KKKK12','314.KK123'.replace('.','1'),'3K2211123','333332123','.tKtKK12.','.KtKtK12.']),
 2:(57,43,['.KKKKK2..','.2KKKK12.','.2KKKK12.','.31KK122.','322111123','.K2221123','..tKtKK12','.KtKtKK12'])}
def dead_head(hair,ramp,d):
    m=d>4;q=8-d if m else d;c=compose(hair,'none','none',q).copy();c[53:]=0;o=c.copy();a=c[...,3]>0
    for i in range(4):
        o[a&(c[...,:3]==PS[i]).all(-1),:3]=ASH[i];o[a&(c[...,:3]==PH[i]).all(-1),:3]=ramp[i]
    odd=a&(c[...,0]>205)&(c[...,1]>165)&(c[...,2]>=140);o[odd,:3]=ASH[2]                                   # no scar
    for t,z in(((192,174,140),(133,117,93)),((168,149,118),(120,104,82)),((136,117,89),(104,89,70)),((109,92,72),(80,67,53))):o[a&(c[...,:3]==t).all(-1),:3]=z
    if q in FACE:
        x0,y0,rows=FACE[q]
        for j,r in enumerate(rows):
            for i,ch in enumerate(r):
                if ch!='.':o[y0+j,x0+i]=(*({'K':K,'t':TOOTH}.get(ch) or ASH[int(ch)-1]),255)
    e=(o[52,:,3]>0)&(o[52,:,:3]==K).all(-1);xs=np.arange(o.shape[1]);o[52,e&((xs<60)|(xs>73)|(q==4))]=0
    return o[:,::-1] if m else o
def clean(k,mat):
    """a shade with none of its own beside it joins the shade it has most of beside it"""
    H,W=k.shape
    for r in range(3):
        n=k.copy()
        for y,x in zip(*np.where(k>=0)):
            v=[k[y+j,x+i] for j,i in((0,1),(1,0),(0,-1),(-1,0)) if 0<=y+j<H and 0<=x+i<W and mat[y+j,x+i]==mat[y,x]]
            if v and sum(q==k[y,x] for q in v)<1:n[y,x]=Counter(v).most_common(1)[0][0]
        k=n
    return k
def shrink(lab,l,ax,s=9.75):
    """labels and brightness at full size -> material and brightness on the 150 x 112 cell, feet on CY"""
    H,W=lab.shape;M=np.zeros((CH,CW),'uint8');B=np.zeros((CH,CW));n=int(np.ceil(H/s));off=H-n*s;x0=CX-int(round(ax/s))
    for y in range(n):
        for x in range(int(np.ceil(W/s))):
            a,b,c,d=int(max(0,off+y*s)),int(off+(y+1)*s),int(x*s),int((x+1)*s);q=lab[a:b,c:d]
            if (q>0).sum()<.42*s*s:continue
            Y,X=CY-n+y+1,x0+x
            if not(0<=Y<CH and 0<=X<CW):continue
            cn=np.bincount(q.ravel(),minlength=10);cn[0]=0
            if cn[1]>.46*cn.sum():M[Y,X]=1;continue
            cn[1]=0;cn[5]+=cn[9]
            if cn[9]>.55*cn[5]:cn[5]=0
            else:cn[9]=0
            k=cn.argmax();M[Y,X]=k;v=l[a:b,c:d][q>1];B[Y,X]=v.mean()-.75*v.std()
    return M,B
def paint(M,B,feet=True,lace=None):
    M=M.copy();o=np.zeros((CH,CW,4),'uint8')
    if feet:                                                                                              # boots: the last rows above each foot's sole
        fg=M>0;low=np.array([np.where(fg[:,x])[0].max() if fg[:,x].any() else -1 for x in range(CW)])
        for x in range(CW):
            w=low[max(0,x-3):x+4];b=w.max()
            if b>CY-15:
                for y in range(max(0,b-10),CH):
                    if M[y,x]==7:M[y,x]=8
    for k,(ramp,q) in MAT.items():
        m=M==k
        if not m.any():continue
        w=m.astype('float32');b=cv2.GaussianBlur((B*w).astype('float32'),(0,0),.45)/np.maximum(cv2.GaussianBlur(w,(0,0),.45),.05)
        t=np.percentile(b[m],q);g=np.where(m,np.digitize(b,t),-1);g=clean(g,M)
        for i,c in enumerate(ramp):o[m&(g==i)]=(*c,255)
    cuff=(M==7)&(np.roll(M,-1,0)==8);o[cuff]=(*MAT[7][0][3],255)
    if lace is not None:                                                                                 # laces, the same thread as his
        k,n=nd.label(M==8,E8)
        for j in range(1,n+1):
            ys,xs=np.where(k==j)
            if len(ys)<30:continue
            y0=ys.min();row=xs[(ys>=y0+1)&(ys<=y0+3)]
            if len(row)<6:continue
            cx=int(round(row.min()+(row.max()-row.min())*lace))
            for q in range(4):
                for x in ((cx,) if q%2 else (cx-1,cx+1)):
                    if 0<=x<CW and M[y0+1+q,x]==8:o[y0+1+q,x]=(141,113,86,255)
    s=M>1;r=nd.binary_dilation(s,E4)&~s;inn=nd.binary_fill_holes(s|r)&(M==1);o[r|inn]=(*K,255)
    return o,M
def turnhead(h,ang):
    """turns a head, keeping its flat colours"""
    if not ang:return h
    S=8;ys,xs=np.where(h[...,3]>0);cy,cx=(ys.min()+ys.max())/2,(xs.min()+xs.max())/2;out=np.zeros_like(h);a=np.deg2rad(ang)
    Y,X=np.mgrid[0:h.shape[0],0:h.shape[1]];sub=[(i+.5)/4-.5 for i in range(4)];votes={}
    acc=[]
    for u in sub:
        for v in sub:
            yy,xx=Y+u-cy,X+v-cx;sx=np.round(np.cos(a)*xx+np.sin(a)*yy+cx).astype(int);sy=np.round(-np.sin(a)*xx+np.cos(a)*yy+cy).astype(int);ok=(sx>=0)&(sx<h.shape[1])&(sy>=0)&(sy<h.shape[0]);z=np.zeros_like(h);z[ok]=h[sy[ok],sx[ok]];acc.append(z)
    acc=np.stack(acc);co=(acc[...,0].astype(int)<<24)|(acc[...,1].astype(int)<<16)|(acc[...,2].astype(int)<<8)|acc[...,3]
    for y,x in zip(*np.where((acc[...,3]>0).sum(0)>=8)):
        v=[c for c in co[:,y,x] if c&255];q=Counter(v).most_common(1)[0][0];out[y,x]=(q>>24&255,q>>16&255,q>>8&255,255)
    return out
#   head turn per pose: + is clockwise
TURN={(1,7):32,(2,7):34,(3,7):32,(5,1):-8,(5,2):-30,(5,3):-90,(5,4):34,(5,5):52,(5,6):90,(5,7):90,(0,1):-14,(4,1):-14}
VIEW={0:0,1:1,2:2,3:3,4:4,5:2}
def head_at(f,i,hair,ramp):
    lab,l,x0,y0=AL.LAB[f,i];ys,xs=np.where(lab==4);belt=AL.F_[f][i][2]*RR-x0
    a,b=np.percentile(ys,(.5,99.5));c,d=np.percentile(xs,(.5,99.5));H=lab.shape[0];cx=CX-belt/9.75+(c+d)/2/9.75;cy=CY-H/9.75+(a+b)/2/9.75
    h=turnhead(dead_head(hair,ramp,VIEW[f]),TURN.get((f,i),0));Y,X=np.where(h[...,3]>0);return h,int(round(cx-(X.min()+X.max())/2)),int(round(cy+.5-(Y.min()+Y.max())/2))
def stamp(o,h,dx,dy):
    ys,xs=np.where(h[...,3]>0)
    for y,x in zip(ys,xs):
        if 0<=y+dy<CH and 0<=x+dx<CW:o[y+dy,x+dx]=h[y,x]
    return o
LACE={0:.5,1:.4,2:.3}
BLACK=[(32,29,29),(43,40,40),(57,53,51),(74,69,65)]
def build(hair='short',ramp=BLACK):
    A={}
    for f in range(6):
        F=AL.figs(f);BY={}
        for i in range(8):AL.color(f,i,F)
        for i in range(8):
            lab,l,x0,y0=AL.LAB[f,i];H=lab.shape[0];ax=AL.F_[f][i][2]*RR-x0;b=lab.copy();b[lab==4]=0;b[(lab==1)&(cv2.dilate((lab==4).astype('uint8'),np.ones((15,15),'uint8'))>0)&(cv2.dilate(((lab>1)&(lab!=4)).astype('uint8'),np.ones((9,9),'uint8'))==0)]=0
            M,B=shrink(b,l,ax);o,M=paint(M,B,f<5 or i in(0,4),LACE.get(f));h,dx,dy=head_at(f,i,hair,ramp)
            if (f,i) in((0,3),(0,4),(0,6),(4,0),(5,2),(5,1)):                 # stray tufts of the old hair
                q=np.where(h[...,3]>0);o[:q[0].min()+dy+6,q[1].min()+dx-1:q[1].max()+dx+2]=0
            k_,n_=nd.label(o[...,3]>0,E8);z_=np.bincount(k_.ravel());o[(k_>0)&(z_[k_]<(30 if (f,i)==(5,3) else 9))]=0;A[f,i,'body']=o.copy();A[f,i,'hd']=(dx,dy);A[f,i]=stamp(o,h,dx,dy)
            BY[i]=CY-int(round((y0+H-AL.BELT[f][i]*RR)/9.75))
            if f<5 and i<4:
                p,keep=AL.LEG[f,i];q=np.where(keep,7,0).astype('uint8');g=cv2.cvtColor(p,cv2.COLOR_RGB2GRAY).astype(float);q[keep&(g<=30)]=1;M,B=shrink(q,g,ax);A[f,i,'leg']=paint(M,B,True,LACE.get(f))[0]
        if f<5:
            h,hx,hy=head_at(f,4,hair,ramp)
            for i in range(4):
                c=A[f,i,'leg'].copy();dy=BY[i]-BY[4];up=A[f,4,'body'].copy();up[BY[4]+2:]=0;u=np.roll(up,dy,0);c[:BY[i]-1]=0;z=u[...,3]>0;c[z]=u[z];A[f,i,'chase']=stamp(c,h,hx,hy+dy)
    return A
if __name__=='__main__':
    A=build();pickle.dump(A,open('A2.pkl','wb'));from util import cell
    S=9;o=Image.new('RGB',(5*70*S,2*84*S),(66,60,46));L=[cell('fists','0i0')[24:108,32:102],A[0,0][25:109,40:110],A[1,1][25:109,40:110],A[2,0][25:109,35:105],A[2,4][25:109,25:95],cell('fists','2i0')[24:108,32:102],A[3,1][25:109,40:110],A[0,4][25:109,40:110],A[1,5][25:109,30:100],A[2,7][25:109,30:100]]
    for n,c in enumerate(L):im=Image.fromarray(c.copy()).resize((70*S,84*S),0);o.paste(im,(n%5*70*S,n//5*84*S),im)
    o.save('st1.png')
    S=3;w,h=100,90;o=Image.new('RGB',(8*w*S,9*h*S),(66,60,46))
    for k,c in A.items():
        if len(k)==2:f,i=k;im=Image.fromarray(c[CH-h:,CX-50:CX+50].copy()).resize((w*S,h*S),0);o.paste(im,(i*w*S,f*h*S),im)
        elif k[2]=='chase':n=k[0]*4+k[1];im=Image.fromarray(c[CH-h:,CX-50:CX+50].copy()).resize((w*S,h*S),0);o.paste(im,(n%8*w*S,(6+n//8)*h*S),im)
    o.save('st2.png')
