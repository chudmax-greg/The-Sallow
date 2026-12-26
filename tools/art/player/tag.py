"""Marks which part of him every pixel belongs to. A pixel whose colour alone would say the wrong part is moved by one step in 255 to a colour of its own."""
from part import *
from scipy import ndimage as nd
import json,sys
from collections import Counter
for s in(.84,):
    for n,r in R.items():
        for i,b in enumerate(r):
            for e in(0,1):P.setdefault(tuple(min(255,int(v*s+e*.5)) for v in b),(n,i,s))
NM=['none','hair','skin','shirt','lea','tr','boot','fix','K','wpn'];ID={n:i for i,n in enumerate(NM)}
G={'hair':1,'skin':2,'shirt':3,'lea':4,'tr':5,'boot':6,'patch':7,'thr':7,'met':7,'eye':7,'scar':2,'hol':7}
code=lambda a:a[...,0].astype(int)*65536+a[...,1].astype(int)*256+a[...,2]
LUTC={}
for c,(n,i,s) in P.items():LUTC[c[0]*65536+c[1]*256+c[2]]=G[n]
def base(a):
    cd=code(a);u,inv=np.unique(cd,return_inverse=True)
    lab=np.array([LUTC.get(int(c),8 if (c>>16)<=22 else 9) for c in u])[inv].reshape(cd.shape);lab[a[...,3]==0]=0;return lab
E4=nd.generate_binary_structure(2,1);E8=np.ones((3,3),int)
def comps(m,st=E4):
    l,n=nd.label(m,st)
    for k,sl in enumerate(nd.find_objects(l),1):
        y0,y1,x0,x1=max(0,sl[0].start-1),sl[0].stop+1,max(0,sl[1].start-1),sl[1].stop+1
        yield (slice(y0,y1),slice(x0,x1)),l[y0:y1,x0:x1]==k
STEEL=[r*65536+g*256+b for r,g,b in((43,45,49),(85,88,91),(127,130,131),(176,178,171))]
def around(L,sl,m):
    v=L[sl];c=np.zeros(10,int)
    for ax,d in((0,1),(0,-1),(1,1),(1,-1)):
        q=np.zeros_like(m)
        if ax==0:q[1:]=m[:-1] if d>0 else 0
        if ax==0 and d<0:q[:]=0;q[:-1]=m[1:]
        if ax==1 and d>0:q[:,1:]=m[:,:-1]
        if ax==1 and d<0:q[:,:-1]=m[:,1:]
        q&=~m;c+=np.bincount(v[q],minlength=10)
    return c
def fixup(a,key,wid=''):
    L=base(a);d=int(key[0]);pose=key[1] not in 'iw' if not key[1:].isdigit() else False
    hc=[(m.sum(),sl,m) for sl,m in comps(L==1,E8)]
    if hc:
        n,sl,m=max(hc,key=lambda t:t[0]);hy,hx=np.where(m);ht,hb,hl,hr=hy.min()+sl[0].start,hy.max()+sl[0].start,hx.min()+sl[1].start,hx.max()+sl[1].start
        inhead=lambda sl,m:(lambda y,x:ht-6<=y.mean()+sl[0].start<=ht+26 and hl-4<=x.mean()+sl[1].start<=hr+4)(*np.where(m))
        for sl,m in list(comps(L==4,E8)):                      # leather-brown on his head is hair or an eye socket
            c=around(L,sl,m);y,x=np.where(m);cy=y.mean()+sl[0].start
            if d!=4 and cy<=ht+4 and hl-3<=x.mean()+sl[1].start<=hr+3 and (c[1] or cy<ht):L[sl][m]=1;continue
            if d==4 and cy<=ht+15 and c[1]>=max(2,c[3]):L[sl][m]=1;continue
            if not inhead(sl,m) or c[3]:continue
            L[sl][m]=1 if cy<=ht+8 or c[1]>c[2] else 7
        for k,sl,m in hc:                                       # his mouth is not hair
            y=np.where(m)[0].mean()+sl[0].start
            if k<n and k<=14 and y>ht+14:L[sl][m]=7
        cx=(hl+hr)/2;h3=(code(a)==119*65536+84*256+61)&(L==1)     # the light brown round his ear is skin, not hair
        for sl,m in comps(h3,E8):
            if np.where(m)[0].mean()+sl[0].start>ht+9 and around(L,sl,m)[2]>=2:L[sl][m]=2
    if not pose and L.max()>=5:
        t=[(m.sum(),sl,m) for sl,m in comps(L==5)]
        if t:
            big_=max(t,key=lambda q:q[0])[0]
            for k,sl,m in t:
                if k<big_ and around(L,sl,m)[2]>=3 and k<70 and np.where(m)[1].mean()+sl[1].start not in(0,) and abs(np.where(m)[1].mean()+sl[1].start-67)>9:L[sl][m]=7
    cd=code(a);steel=np.isin(cd,STEEL);near=nd.binary_dilation(steel,E8,3)
    if pose:                                                    # wood-brown straps on his back and chest
        for sl,m in list(comps(L==9)):
            if (steel[sl]&m).any():continue
            c=around(L,sl,m);k=m.sum()
            if c[3]+c[4]>=.5*c[1:].sum() and k<70:L[sl][m]=3 if k<=6 or (a[sl][m][:,:3].mean()>100) else 4
            elif k<=5 and c[1]+c[2]+c[3]>=.5*c[1:].sum():L[sl][m]=1+int(np.argmax(c[1:4]))
    for sl,m in list(comps(L==3)):                              # a weapon's bright edge, the bowstring, or a stray speck
        c=around(L,sl,m);k=m.sum();v=steel[sl];st=(nd.binary_dilation(m,E4)&~m&v).sum()
        if k<120 and (st>=max(2,.25*c[1:].sum()) or (k<=12 and st and st>=c[2]) or (k<=6 and near[sl][m].any() and c[2]+c[4]<=st+1)):L[sl][m]=7
        elif wid=='bow' and c[0]>=.4*c.sum() and k<=6:L[sl][m]=7
        elif k<=4 and c[1]>c[2]+c[4]:L[sl][m]=1
        elif k<=14 and c[2]>c[4]+c[9]+c[5] and c[2]>=.4*c[[2,8]].sum():L[sl][m]=2
    if pose:
        for sl,m in list(comps(L==2)):                          # skin-brown shading on his shirt
            c=around(L,sl,m);k=m.sum();y,x=np.where(m);y=y.mean()+sl[0].start;x=x.mean()+sl[1].start
            if k>=70 or c[3]+c[4]<.55*c[[2,3,4,5,7,8,9]].sum() or c[9]>2:continue
            if hc and d in(0,1,2,6,7) and abs(x-cx)<7 and y<ht+29:continue
            L[sl][m]=3
        for sl,m in list(comps(L==4)):
            c=around(L,sl,m)
            if m.sum()<=2 and c[3]>=2 and c[4]==0:L[sl][m]=3
            elif m.sum()<=12 and c[2]>=3 and c[3]==0:L[sl][m]=2
        for sl,m in list(comps(L==1)):
            c=around(L,sl,m)
            if m.sum()<=8 and c[3]>c[2]+c[9]:L[sl][m]=3
    else:
        for sl,m in list(comps(L==9)):                          # the shaded pixels on his braces
            c=around(L,sl,m)
            if m.sum()<=5 and c[4]>=.5*c[1:].sum():L[sl][m]=4
    return L
S4=np.array(R['shirt']);SCODE=[c[0]*65536+c[1]*256+c[2] for c in R['shirt']]
def mend(a,L,key,wid):
    """repairs his shirt: brown, skin-coloured and black specks that do not belong there, pinholes, and the torn shoulder, are filled with the shade round them"""
    a=a.copy();L=L.copy();d=int(key[0]);pose_=key[1] not in 'iw' if not key[1:].isdigit() else False;h=np.where(L==1)
    if not len(h[0]):return a,L
    ht=h[0].min();cx=np.median(h[1]) if d not in(2,6) else 67;H_,W_=L.shape;a0=a[...,3]>0
    def fill(m,lo=1):
        todo=m.copy()
        for _ in range(12):
            if not todo.any():break
            sh=L==3;n=0
            for y,x in np.argwhere(todo):
                c=[tuple(a[y+j,x+i,:3]) for j in(-1,0,1) for i in(-1,0,1) if (i or j) and 0<=y+j<H_ and 0<=x+i<W_ and sh[y+j,x+i]]
                if len(c)<2:continue
                l=sorted(.299*q[0]+.587*q[1]+.114*q[2] for q in c)[len(c)//2];k=int(np.argmin([abs(l-v) for v in(94,119,150,175)]));a[y,x]=[*S4[max(lo,k)],255];todo[y,x]=False;n+=1
            L[m&~todo]=3
            if not n:break
    # 1. specks of another colour with shirt on nearly every side
    true=np.isin(code(a),SCODE)|(np.isin(code(a),[c[0]*65536+c[1]*256+c[2] for c in P if P[c][0]=='shirt']))
    bad=(L==3)&~true
    for v in(2,9,7,4,1,5):
        for sl,m in list(comps(L==v,E8 if v in(2,9) else E4)):
            c=around(L,sl,m);k=m.sum();y,x=np.where(m);y=y.mean()+sl[0].start;x=x.mean()+sl[1].start;t=c[1:].sum()
            if y<ht+19 or k>(16 if v in(2,9) else 3) or not t:continue
            if v==7 and np.isin(code(a)[sl][m],[163*65536+162*256+152,171*65536+144*256+104]).any():continue           # clips and stitching
            if v==2 and d in(0,1,2,6,7) and abs(x-cx)<8 and (y<ht+30 if pose_ else True) and y<ht+30 and not(pose_ and (k<=4 or y>ht+25)):continue             # his open collar
            if c[3]>=.62*t or (pose_ and v in(2,9) and k<=16 and c[3]+c[4]>=.55*t and c[3]>=2) or (v in(2,9) and k<=9 and c[3]>=.45*t and c[2 if v==9 else 9]==0 and c[3]>=4):bad[sl]|=m;
    # the torn shoulder: bare skin with a dark brown rim, well away from his collar and hands
    hole=np.isin(code(a),[75*65536+50*256+41]);t_=(L==2)|hole;rip=np.zeros_like(hole)
    for sl,m in list(comps(t_,E8)):
        c=around(np.where(t_,2,L),sl,m);k=m.sum();y,x=np.where(m);y=y.mean()+sl[0].start;x=x.mean()+sl[1].start
        if ht+18<y<ht+30 and k<=16 and c[3]>=.4*c[1:].sum() and c[9]==0 and not(d in(0,1,7) and abs(x-cx)<6):rip[sl]|=m
    rim=nd.binary_dilation(rip,E8)&(code(a)==SCODE[0])&(L==3);rip|=rim;L[bad|rip]=0;fill(bad);fill(rip,2)
    # 2. black specks in the cloth. Long lines are folds, seams and the edges of his arms: they stay
    kk=(L==8);touch=np.zeros_like(kk)
    for v in(0,1,2,5,6,7,9):touch|=nd.binary_dilation(L==v,E8 if v==0 else E4)
    q=kk&~touch
    for sl,m in list(comps(kk&(np.arange(H_)[:,None]>ht+20),E8)):
        inn=(q[sl]&m).sum();x=np.where(m)[1].mean()+sl[1].start
        if m.sum()<=5 and inn>=m.sum()-1 and not(d in(0,1,7) and abs(x-cx)<6 and m.sum()<=1):L[sl][m]=0;z=np.zeros_like(kk);z[sl]|=m;fill(z)
    # 3. pinholes
    ho=~a0&nd.binary_fill_holes(a0)
    for sl,m in list(comps(ho)):
        c=around(L,sl,m)
        if m.sum()<=4 and c[3]>=1 and c[3]+c[8]>=.7*c.sum():z=np.zeros_like(kk);z[sl]|=m;fill(z)
    return a,L
TAG={};USED=set(P)|{tuple(int(v) for v in c) for n in D for c in np.unique(atlas(n)[...,:3].reshape(-1,3),axis=0)};TABLE={}
for c,(n,i,s) in P.items():
    if G[n]<7:TABLE[c]=(G[n],c)
def tagcol(c,p):
    k=(c,p)
    if k in TAG:return TAG[k]
    for e in sorted(((x,y,z) for x in(-2,-1,0,1,2) for y in(-2,-1,0,1,2) for z in(-2,-1,0,1,2)),key=lambda e:sum(v*v for v in e)):
        q=tuple(min(255,max(0,c[j]+e[j])) for j in range(3))
        if q not in USED:USED.add(q);TAG[k]=q;break
    if p<7:TABLE[q]=(p,c)
    return q
def run(names=None):
    out={}
    for n in names or D:
        A=atlas(n).copy();done=set()
        for key,(sx,sy,w,h,x,y) in D[n]['m'].items():
            if (sx,sy) in done:continue
            done.add((sx,sy));a=cell(n,key);L=fixup(a,key,n);a2,L=mend(a,L,key,n);z=(a2[...,3]>0)&(a[...,3]==0);sub=A[sy:sy+h,sx:sx+w];sub[:]=np.where((a2[y:y+h,x:x+w]!=a[y:y+h,x:x+w]).any(-1,keepdims=True),a2[y:y+h,x:x+w],sub);B=base(a2);ch=(L!=B)&(L>0)
            if ch.any():
                for yy,xx in zip(*np.where(ch[y:y+h,x:x+w])):
                    c=tuple(int(v) for v in sub[yy,xx,:3]);sub[yy,xx,:3]=tagcol(c,int(L[yy+y,xx+x]))
        out[n]=A
    return out

def png(A):
    A=A.copy();A[A[...,3]==0]=0;cd=code(A);cd[A[...,3]==0]=-1;u,inv=np.unique(cd,return_inverse=True);u=[int(c) for c in u];assert len(u)<=256,len(u)
    if u[0]!=-1:u=[-1]+u;inv=inv+1
    im=Image.fromarray(inv.reshape(cd.shape).astype('uint8'),'P');im.putpalette([v for c in u for v in((0,0,0) if c<0 else (c>>16,c>>8&255,c&255))]);b=io.BytesIO();im.save(b,'PNG',transparency=0,optimize=True);return b.getvalue()
if __name__=='__main__':
    import base64
    O=run();dst=sys.argv[1];worst=max(int(np.abs(O[n].astype(int)-atlas(n)).max()) for n in O);print('largest change to any approved colour, out of 255:',worst,'| extra tags',len(TAG),'| table',len(TABLE))
    parts={}
    for c,(p,b) in TABLE.items():parts.setdefault(p,[]).append(c[0]*65536+c[1]*256+c[2])
    head="""// ---------- the player's frames (made by tools/art/player, do not edit by hand): one small picture per weapon, plus the legs ----------
// m: frame -> [x, y, w, h in the picture, x, y on a 134 x 112 cell whose feet are at (67,103)]. Frame names start with the direction, 0 to 7 (see dir8).
"""
    lines=[head,"// which colours in the pictures belong to which part of him, so each part can be dyed (see heroDye in draw-player.js)\n","const HERO_PARTS="+json.dumps({NM[p].replace('lea','braces').replace('tr','trousers').replace('boot','boots'):sorted(v) for p,v in parts.items()},separators=(',',':'))+";\n","const HERO_ART={\n"]
    for n in O:
        v=dict(D[n]);v['p']=base64.b64encode(png(O[n])).decode();o={'p':v.pop('p'),**v};lines.append(json.dumps(n)+':'+json.dumps(o,separators=(',',':'))+',\n')
    lines.append('};\n');open(dst,'w').write(''.join(lines))
