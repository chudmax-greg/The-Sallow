"""Bodies without a weapon, plus where the weapon goes: BODY[s,d], GR[s,d]=(hand x,y, degrees counter-clockwise from right)."""
import attack as AT
from attack import *
RAW2=pickle.load(open('atk2.pkl','rb'));MAGc=(255,0,255)
D8=['down','dl','left','ul','up','ur','right','dr'];OLD=['aimr','aims','hq','hs','hh','hf','aq','as','ah','af'];NEW=['jb','js','pg','pj','tb','tf','mw','me']
def heal(o,rm,belt=True):
    """rm = pixels taken away; shirt and skin close over the gap, everything else goes clear"""
    o=o.copy();o[rm]=0;src=o.copy();H=o.shape[0]
    for y,x in np.argwhere(rm):
        if belt and y>=BELT-2:continue
        up=next((k for k in range(1,7) if y-k>=0 and src[y-k,x,3] and tuple(src[y-k,x,:3])!=tuple(K) and not rm[y-k,x]),None);dn=next((k for k in range(1,7) if y+k<H and src[y+k,x,3] and tuple(src[y+k,x,:3])!=tuple(K) and not rm[y+k,x]),None)
        if up and (dn or y+7>=BELT):
            c=src[y-up,x] if not dn or up<=dn else src[y+dn,x]
            if y<DY+GY+18:continue
            o[y,x]=c if is_(c[None,None],SHIRT+SKIN+LEA)[0,0] else T(SHIRT[1])
    return o
def edge_of(o,m):
    k=is_(o,[K]);keep=(o[...,3]>0)&~k&~m;return dil(m)&k&~dil(keep)
GR={};BODY={};VIS={}
# --- new sheets: the magenta rod says it all
for (s,d),P in RAW2.items():
    P=P.copy();r=is_(P,[MAGc]);n,l,z=comps(r)
    if r.sum()>=4:
        ys,xs=np.where(r);wide_=np.ptp(xs)>6;a=np.polyfit(xs,ys,1)[0] if wide_ else 0;GR[s,d]=[xs,ys,a]
        ring=dil(r)&is_(P,[K]);oth=dil((P[...,3]>0)&~is_(P,[K])&~r);rm=r|(ring&~oth);rm|=ring&oth&(YY!=0)&dil(rm)&~dil(is_(P,SKIN)&~r);P=heal(P,rm)
    VIS[s,d]=r;AT.RAW[s,d]=P
FIX={}
def hand(o,x,y,r=6):
    sk=np.argwhere(is_(o,SKIN));q=np.hypot(sk[:,0]-y,sk[:,1]-x);return sk[q<r].mean(0)[::-1]
def old(s,d):
    o=top(s,d).copy();st=is_(o,ST);hz=roll(headof(d),*AT._T[s,d][1])[...,3]>0;n,l,z=comps(st);ks=[k for k in range(1,n) if z[k,4]>=6 and not((np.abs(XX[l==k].mean()-(DX+41))<13) and abs(YY[l==k].mean()-BELT)<5 and s not in('as','hs'))]
    if not ks:return o,None
    m=np.isin(l,ks)
    for _ in range(4):m|=dil(m)&is_(o,ST+[SHIRT[3]])&~(is_(o,[SHIRT[3]])&dil(is_(o,SHIRT[:3]),1)&~dil(st,1))
    kb=max(ks,key=lambda k:z[k,4]);cy,cx=np.argwhere(l==kb).mean(0);sk=np.argwhere(is_(o,SKIN)&~er(hz,1));q=np.hypot(sk[:,0]-cy,sk[:,1]-cx)
    if s[0]=='h' or s=='aimr':hy_,hx_=sk[q<q.min()+6].mean(0)
    else:hy_,hx_=sk[q<q.min()+6].mean(0)
    wd=is_(o,WD)&~hz;best=None;base_=np.arctan2(cy-hy_,cx-hx_);R=np.hypot(cy-hy_,cx-hx_)
    for th in base_+np.radians(np.arange(-32,33,2)):
        for off in(-1,0,1):
            t=(XX-hx_)*np.cos(th)+(YY-hy_)*np.sin(th);D=np.abs(-(XX-hx_)*np.sin(th)+(YY-hy_)*np.cos(th)-off);sc=(wd&(D<1.3)&(t>-22)&(t<R+4)).sum()-.02*abs(np.degrees(th-base_))
            if best is None or sc>best[0]:best=(sc,th,off)
    th,off=best[1:];t=(XX-hx_)*np.cos(th)+(YY-hy_)*np.sin(th);D=np.abs(-(XX-hx_)*np.sin(th)+(YY-hy_)*np.cos(th)-off);w=is_(o,WD)&(D<2.6)&(t<R+5)&(t>-24)&~er(hz,1)
    m|=w;m|=edge_of(o,m);GR[s,d]=(hx_-off*np.sin(th),hy_+off*np.cos(th),-np.degrees(th));return heal(o,m),m
if __name__=='__main__':
    for s in OLD:
        for d in D8:BODY[s,d],_=old(s,d)
    S=3;o=Image.new('RGB',(8*104*S,5*104*S),(100,91,77))
    for part in(0,1):
        o=Image.new('RGB',(8*104*S,5*100*S),(100,91,77));g=ImageDraw.Draw(o) if 'ImageDraw' in globals() else None
        from PIL import ImageDraw as ID;g=ID.Draw(o)
        for r,s in enumerate(OLD[part*5:part*5+5]):
            for c,d in enumerate(D8):
                q=Image.fromarray(BODY[s,d]).crop((15,0,119,100)).resize((104*S,100*S),0);X,Y=c*104*S,r*100*S;o.paste(q,(X,Y),q)
                if (s,d) in GR:
                    x,y,a=GR[s,d];x=(x+.5-15)*S+X;y=(y+.5)*S+Y;a=np.radians(a);g.line((x-10*np.cos(a)*S,y+10*np.sin(a)*S,x+22*np.cos(a)*S,y-22*np.sin(a)*S),fill=(0,255,255),width=1);g.ellipse((x-3,y-3,x+3,y+3),outline=(255,0,0));g.text((X+4,Y+4),f'{s} {d} {GR[s,d][2]:.0f}',fill='white')
        o.save(f'g{part}.png')
    print({k:tuple(round(float(v),1) for v in g) for k,g in GR.items() if k[0] in OLD})
