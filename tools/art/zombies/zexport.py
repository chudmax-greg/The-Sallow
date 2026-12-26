"""packs one zombie's frames into a picture for the game: src/js/characters/zombie-art.js"""
import sys;sys.argv=['x'];sys.path.insert(0,'/home/claude/work/rc')
import pickle,numpy as np,io,base64,json
from PIL import Image
from collections import Counter
from eyes import eyes
CW,CH=150,112
def rot(h,ang,dx=0,dy=0):
    if ang:
        ys,xs=np.where(h[...,3]>0);cy,cx=ys.max()-3,xs.mean();out=np.zeros_like(h);a=np.deg2rad(ang);Y,X=np.mgrid[0:h.shape[0],0:h.shape[1]];acc=[]
        for u in(-.33,0,.33):
            for v in(-.33,0,.33):
                yy,xx=Y+u-cy,X+v-cx;sx=np.round(np.cos(a)*xx+np.sin(a)*yy+cx).astype(int);sy=np.round(-np.sin(a)*xx+np.cos(a)*yy+cy).astype(int);ok=(sx>=0)&(sx<h.shape[1])&(sy>=0)&(sy<h.shape[0]);z=np.zeros_like(h);z[ok]=h[sy[ok],sx[ok]];acc.append(z)
        acc=np.stack(acc)
        for y,x in zip(*np.where((acc[...,3]>0).sum(0)>=5)):out[y,x]=Counter(tuple(c) for c in acc[:,y,x] if c[3]).most_common(1)[0][0]
        h=out
    return np.roll(np.roll(h,dy,0),dx,1)
def put(b,h):o=b.copy();m=h[...,3]>0;o[m]=h[m];return o
OR={0:[0,1,2,3],1:[2,0,1,3],2:[2,1,0,3],3:[0,2,1,3],4:[0,1,2,3]}
def frames(A):
    F={}
    for f in range(5):
        for n,i in enumerate(OR[f]):F[f'{f}w{n}']=A[f,i];F[f'{f}c{n}']=A[f,i,'chase']
        b,h=A[f,0,'body'],A[f,0,'head'];s={0:-1,1:1,2:1,3:1,4:1}[f]
        F[f'{f}i0']=A[f,0];F[f'{f}i1']=put(b,rot(h,16*s));F[f'{f}i2']=put(b,rot(h,-18 if f in(1,2,3) else 0,-1 if f in(1,2,3) else 0,3))
        for k,i in(('r',4),('u',5),('s',6),('h',7)):F[f'{f}{k}']=A[f,i]
    for i in range(4):F[f'f{i}']=A[5,i];F[f'b{i}']=A[5,4+i]
    return F
def pack(F,W=1024):
    it=[]
    for k,c in F.items():
        ys,xs=np.where(c[...,3]>0);x0,x1,y0,y1=xs.min(),xs.max()+1,ys.min(),ys.max()+1;it.append((k,c[y0:y1,x0:x1],int(x0),int(y0)))
    seen={};m={};x=y=rh=0;rows=[]
    for k,c,ox,oy in sorted(it,key=lambda t:-t[1].shape[0]):
        s=c.tobytes()+bytes(str(c.shape),'ascii')
        if s not in seen:
            h,w=c.shape[:2]
            if x+w>W:x=0;y+=rh;rh=0
            seen[s]=(x,y);rows.append((c,x,y));x+=w;rh=max(rh,h)
        m[k]=[*seen[s],c.shape[1],c.shape[0],ox,oy]
    o=np.zeros((y+rh,W,4),'uint8')
    for c,X,Y in rows:o[Y:Y+c.shape[0],X:X+c.shape[1]]=c
    b=io.BytesIO();Image.fromarray(o).quantize(255,method=2,dither=0).save(b,'PNG');chk=np.asarray(Image.open(io.BytesIO(b.getvalue())).convert('RGBA'));al=o[...,3]>0
    if (chk[al]!=o[al]).any() or (chk[...,3]>0).sum()!=al.sum():b=io.BytesIO();Image.fromarray(o).save(b,'PNG')
    return b.getvalue(),m
def write(kinds,out='/home/claude/sallow/The_Sallow/src/js/characters/zombie-art.js'):
    s="""// ---------- the dead's frames (made by tools/art/zombies, do not edit by hand): one picture per kind ----------
// m: frame -> [x, y, w, h in the picture, x, y on a 150 x 112 cell whose feet are at (75,104)]. Names start with the direction, 0 to 4 (5 to 7 are 3 to 1 flipped):
// e: where his eyes are in that frame (the red glint while he hunts you).
// w0-3 shamble, c0-3 coming at you with its arms out, i0-2 standing (head level, tipped, hanging), r reaching, u arm up, s arm down, h hit. f0-3 falls on its face, b0-3 on its back.
const ZED_ART={};
"""
    for k,F in kinds.items():
        p,m=pack(F);print(k,len(F),len(p));E={n:e for n,c in F.items() if n[0] in '012' and (e:=eyes(c,int(n[0])))};s+=f"ZED_ART.{k}={{e:{json.dumps(E,separators=(',',':'))},m:{json.dumps(m,separators=(',',':'))},p:'{base64.b64encode(p).decode()}'}};\n"
    open(out,'w',newline='\n').write(s)
if __name__=='__main__':
    A=pickle.load(open('/home/claude/work/zed/A3.pkl','rb'));F=frames(A);write({'blackhands':F})
    S=3;ks=[f'{f}{k}' for f in range(5) for k in('i0','i1','i2','c0','r','u','s','h')];o=Image.new('RGB',(8*90*S,5*88*S),(66,60,46))
    for n,k in enumerate(ks):im=Image.fromarray(F[k][24:,30:120].copy()).resize((90*S,88*S),0);o.paste(im,(n%8*90*S,n//8*88*S),im)
    o.save('zx.png')
