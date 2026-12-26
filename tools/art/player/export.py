"""Packs the approved frames for the game: one small picture per weapon plus the legs."""
from allgif import *
import attack as AT,io,base64,json,sys
BOBS=AT.BOB
_t=AT.top;AT.top=lambda s,d:np.zeros((XH,XW,4),'uint8') if s=='none' else _t(s,d)
_w=AT.waist;AT.waist=lambda s,d:0 if s=='none' else _w(s,d)
LEG={(d,k):np.asarray(AT.compose('none',d,max(0,k-1),k>0)) for d in D8 for k in range(9)}
POSES={'one':['hq','hh','hs','hf'],'stab':['jb','hh','js','hf'],'two':['aq','ah','as','af'],'punch':['pg','pj'],'thrust':['tb','tf'],'sweep':['aq','mu','mw','mm','mt','me'],'pistol':['aimr'],'long':['aims'],'bow':['tbr','tb']}
def upper(n,s,d):
    o=np.asarray(fr(n,s,d)).copy();l=LEG[d,0];same=(o==l).all(2)&(l[...,3]>0);o[same]=0;return o
def check():
    bad=[]
    for n,s in(('hatchet','hs'),('sledge','ah'),('win94','aims'),('luger','aimr'),('scythe','me'),('pitchfork','tb'),('sledge','af')):
        for d in D8:
            for t in(0,3,5):
                a=np.asarray(fr(n,s,d,t,True));o=LEG[d,t+1].copy();u=np.roll(upper(n,s,d),BOBS[t],0);m=u[...,3]>0;o[m]=u[m];bad.append(((a!=o).any(2).sum(),n,s,d,t))
    bad.sort(reverse=True);print('layer check, most differing pixels:',bad[:4],'mean',sum(b[0] for b in bad)/len(bad))
def pack(tiles):
    """tiles: key -> 134x112 picture. Same pictures share a slot."""
    slots={};meta={};order=[]
    for k,o in tiles.items():
        ys,xs=np.where(o[...,3]>0);y0,y1,x0,x1=ys.min(),ys.max()+1,xs.min(),xs.max()+1;q=o[y0:y1,x0:x1];h=(q.shape,q.tobytes())
        if h not in slots:slots[h]=len(order);order.append(q)
        meta[k]=[slots[h],int(x0),int(y0)]
    W_=640;pos=[None]*len(order);x=y=rh=0
    for i in sorted(range(len(order)),key=lambda i:-order[i].shape[0]):
        h,w=order[i].shape[:2]
        if x+w>W_:x=0;y+=rh;rh=0
        pos[i]=(x,y,w,h);x+=w;rh=max(rh,h)
    A=np.zeros((y+rh,W_,4),'uint8')
    for i,q in enumerate(order):x,y,w,h=pos[i];A[y:y+h,x:x+w]=q
    A[A[...,3]==0]=0;cols=np.unique(A.reshape(-1,4),axis=0);cols=[tuple(c) for c in cols if c[3]];assert len(cols)<256,len(cols)
    lut={c:i+1 for i,c in enumerate(cols)};flat=A.reshape(-1,4);code=(flat.astype(np.uint32)*np.array([1,256,65536,16777216],np.uint32)).sum(1);u,inv=np.unique(code,return_inverse=True);mp=np.array([lut.get(tuple(int((c>>(8*j))&255) for j in range(4)),0) for c in u],'uint8');im=Image.fromarray(mp[inv].reshape(A.shape[:2]),'P');im.putpalette([0,0,0]+[int(v) for c in cols for v in c[:3]])
    b=io.BytesIO();im.save(b,'PNG',transparency=0,optimize=True);return b.getvalue(),{k:[*pos[s],ox,oy] for k,(s,ox,oy) in meta.items()}
def tip(n,s,d):
    """how far the muzzle is from his feet, measured on the picture"""
    a=np.asarray(fr(n,s,d)).astype(int);b=np.asarray(fr(n,s,d))[...,3]>0;ys,xs=np.where(b&(YY<DY+GY+52));v=FW[d]
    if d in('down','up'):x,y,*_=spot(s,d);return [int(round(x-67)),int(round(y-103))-(0 if d=='down' else 3)]
    i=(xs*(1 if v[0]>0 else -1)).argmax();x=xs[i];col=ys[xs==x];return [int(x-67),int(np.median(col))-103]
if __name__=='__main__':
    check();DATA={};tot=0
    png,m=pack({f'{D8.index(d)}{k}':v for (d,k),v in LEG.items()});DATA['legs']={'p':png,'m':m}
    for n in ORD:
        f=M[n][0];T_={}
        for i,d in enumerate(D8):
            if f!='bow':
                for t in range(4):T_[f'{i}i{t}']=np.asarray(carry(n,d,t,False))
                for t in range(8):T_[f'{i}w{t}']=np.asarray(carry(n,d,t,True))
            for s in POSES[f]:T_[f'{i}{s}']=upper(n,s,d)
        png,m=pack(T_);DATA[n]={'p':png,'m':m,'f':f};tot+=len(png)
        if f in('pistol','long'):DATA[n]['tip']=[tip(n,POSES[f][0],d) for d in D8]
    pickle.dump(DATA,open('export.pkl','wb'));print(len(DATA),'atlases',tot//1024,'KB');print({n:DATA[n]['tip'] for n in('rev','win94')})
