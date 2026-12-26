"""Last step: tags the colours, takes his head out of every frame, packs it all for the game. python3 finish.py <player-art.js>"""
import slots,tag,hd3,json,base64,io,sys
from slots import *
def pack2(pics):
    """pictures -> one sheet. Same pictures share a place. Returns the sheet and [x,y,w,h,ox,oy] for each"""
    sl={};order=[];ref=[]
    for o in pics:
        ys,xs=np.where(o[...,3]>0)
        if not len(ys):ref.append(None);continue
        y0,y1,x0,x1=ys.min(),ys.max()+1,xs.min(),xs.max()+1;q=o[y0:y1,x0:x1].copy();q[q[...,3]==0]=0;h=(q.shape,q.tobytes())
        if h not in sl:sl[h]=len(order);order.append(q)
        ref.append((sl[h],int(x0),int(y0)))
    W_=640;pos=[None]*len(order);x=y=rh=0
    for i in sorted(range(len(order)),key=lambda i:-order[i].shape[0]):
        h,w=order[i].shape[:2]
        if x+w>W_:x=0;y+=rh;rh=0
        pos[i]=(x,y,w,h);x+=w;rh=max(rh,h)
    A=np.zeros((y+rh,W_,4),'uint8')
    for q,(x,y,w,h) in zip(order,pos):A[y:y+h,x:x+w]=q
    return A,[None if r is None else [*pos[r[0]],r[1],r[2]] for r in ref]
def cellof(A,m):
    o=np.zeros((112,134,4),'uint8');x,y,w,h,ox,oy=m;o[oy:oy+h,ox:ox+w]=A[y:y+h,x:x+w];return o
b64=lambda A:base64.b64encode(tag.png(A)).decode()
O=tag.run()
for c,(p,_) in tag.TABLE.items():tag.LUTC[c[0]*65536+c[1]*256+c[2]]=p
ART={};err=[];hint={}
for n in O:
    M_=tag.D[n]['m'];rest={k:v for k,v in tag.D[n].items() if k not in('p','m')}
    if n=='legs':A,r=pack2([cellof(O[n],m) for m in M_.values()]);ART[n]=dict(p=b64(A),m=dict(zip(M_,r)));continue
    done={};pics=[];who={}
    for k,m in M_.items():
        q=(tuple(m),k[0])
        if q not in done:
            d=int(k[0]);a=cellof(O[n],m);h=hint.setdefault((d,k[1:]),[]);b,off,f,v=split(a,d,h)
            if off not in h and v>.9:h.append(off)
            # put his own head back: must give the frame we started from
            t=np.zeros_like(a);ys,xs=np.where(slots.TP[d][...,3]>0);t[ys+off[1],xs+off[0]]=slots.TP[d][ys,xs];z=b.copy();u=t[...,3]>0;z[u]=t[u];u=f[...,3]>0;z[u]=f[u]
            err.append((int((np.abs(z.astype(int)-a).max(-1)>3).sum()),n,k));done[q]=(len(pics),off);pics+=[b,f]
        who[k]=done[q]
    A,r=pack2(pics);m2={}
    fr=[];fi={}
    for k,(i,off) in who.items():
        e=r[i]+[off[0],off[1]]
        if r[i+1]:
            t=tuple(r[i+1])
            if t not in fi:fi[t]=len(fr);fr.append(r[i+1])
            e.append(fi[t])
        m2[k]=e
    ART[n]=dict(p=b64(A),m=m2,o=fr,**rest)
err.sort(reverse=True);print('worst differences after putting his own head back:',err[:12],'mean',np.mean([e[0] for e in err]),'frames',len(err))
# the heads
keys=[];pics=[];cuts=[]
fi_=O['fists']
for d in range(8):
    for h in hd3.HAIRS:
        if h=='messy':
            a=cellof(fi_,tag.D['fists']['m'][f'{d}i0']);z=slots.TP[d][...,3]>0;a[~z]=0;p=a
        else:p=hd3.full(hd3.head,d,h).copy()
        keys.append(f'{d}h_{h}');pics.append(p)
    for b in hd3.BEARDS:keys.append(f'{d}b_{b}');pics.append(hd3.full(hd3.beard,d,b).copy())
    for t in hd3.HATS:
        o,c=hd3.full(hd3.hat,d,t);keys.append(f'{d}t_{t}');pics.append(o.copy())
        if c.any():q=np.zeros((112,134,4),'uint8');q[c]=(255,0,255,255);q[:14]=0;q[70:]=0;q[:,:38]=0;q[:,96:]=0;keys.append(f'{d}c_{t}');pics.append(q)
A,r=pack2(pics);HEADS=dict(p=b64(A),m={k:v for k,v in zip(keys,r) if v})
parts={}
for c,(p,b) in tag.TABLE.items():parts.setdefault(p,[]).append(c[0]*65536+c[1]*256+c[2])
P_={tag.NM[p].replace('lea','braces').replace('tr','trousers').replace('boot','boots'):sorted(v) for p,v in parts.items()};P_['hat']=[r*65536+g*256+b for r,g,b in hd3.HAT]
assert not set(P_['hat'])&{v for k in P_ if k!='hat' for v in P_[k]};cols=np.concatenate([np.unique(tag.code(O[n])) for n in O]);print('hat colours used elsewhere:',set(P_['hat'])&set(cols.tolist()))
J=lambda o:json.dumps(o,separators=(',',':'))
with open(sys.argv[1],'w') as f:
    f.write("""// ---------- the player's frames (made by tools/art/player, do not edit by hand): one small picture per weapon, the legs, and his heads ----------
// m: frame -> [x, y, w, h in the picture, x, y on a 134 x 112 cell whose feet are at (67,103), how far his head sits from its standing place x, y, number in o].
// o: what passes in front of his head in that frame (an arm, a gun). Frame names start with the direction, 0 to 7 (see dir8).
""")
    f.write("// which colours in the pictures belong to which part of him, so each part can be dyed (see heroDye in draw-player.js)\nconst HERO_PARTS="+J(P_)+";\n")
    f.write("// his heads, by direction: h_ a head with that hair, b_ a beard, t_ a hat, c_ the hair that hat hides\nconst HERO_HEADS="+J(HEADS)+";\nconst HERO_ART={\n")
    for n in ART:f.write(J(n)+':'+J(ART[n])+',\n')
    f.write('};\n')
