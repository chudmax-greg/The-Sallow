"""Cuts the portrait sheets into layers, fits every layer to all twelve heads, packs them for the game.
python3 cut.py ../../../src/js/characters/portrait-art.js
Every pixel is one of the flat colours in KEY. The game swaps those for the colours the player picked."""
import sys,json,base64,io,os
from PIL import Image,ImageDraw
import numpy as np
from scipy import ndimage as nd
HERE=os.path.dirname(os.path.abspath(__file__))+'/sheets/'
CW,CH=241,284;W,H=136,160;S=W/CW                       # one panel on the sheets, one portrait in the game
KEY=dict(ink=(1,0,0),skin=(2,0,0),shirt=(3,0,0),white=(4,0,0),hair=(5,0,0),hat=(6,0,0),cloth=(7,0,0),blood=(8,0,0),bruise=(9,0,0),burn=(10,0,0),stub=(11,0,0),scar=(12,0,0),lens=(13,0,0),dirt=(14,0,0),freck=(15,0,0),cut=(255,0,0))
COL=dict(ink=(17,12,9),skin=(163,132,96),shirt=(180,160,128),hair=(80,48,33),hat=(76,48,36),blood=(105,18,14),bruise=(112,76,88),burn=(150,96,84),cloth=(184,166,136),lens=(28,20,16))
X0=[7,254,501,748];Y0=[5,298,590]
def sheet(n):
    s=np.asarray(Image.open(HERE+n).convert('RGB')).astype(float)
    return [s[Y0[i//4]:Y0[i//4]+CH,X0[i%4]:X0[i%4]+CW].copy() for i in range(12)]
L=lambda a:a@np.array([.3,.59,.11])
faces,hair,items=sheet('faces.jpg'),sheet('hair.jpg'),sheet('items.jpg')
REF=hair[8]*0+items[11]                                # a panel whose top half is the plain bald man
def shift(a,dy,dx):return np.roll(a,(dy,dx),(0,1))
def line_up(a,b,box):
    y0,y1,x0,x1=box;best=(1e9,0,0)
    for dy in range(-7,8):
        for dx in range(-6,7):
            e=np.abs(shift(a,dy,dx)[y0:y1,x0:x1]-b[y0:y1,x0:x1]).mean()
            if e<best[0]:best=(e,dy,dx)
    return best
bald=faces[0]                                          # the veteran, bald: what every item was drawn on
def fitted(P,box):
    out=[]
    for a in P:
        e,dy,dx=line_up(a,bald,box);out.append(shift(a,dy,dx))
    return out
hair=fitted(hair,(125,180,75,170));it=[]
for i,a in enumerate(items):
    e,dy,dx=line_up(a,bald,(125,180,75,170) if i not in(6,) else (100,135,75,170));it.append(shift(a,dy,dx))
items=it
def small(p,box,n):                                    # base.jpg and bald.png are the earlier, bigger drawings
    a=Image.open(HERE+n).convert('RGB').crop(box).resize((245,291),Image.LANCZOS);return np.asarray(a).astype(float)[:CH,:CW]
messy0=small(0,(0,0,366,435),'base.jpg');bald0=small(0,(0,0,366,435),'bald.png')
yy,xx=np.mgrid[:CH,:CW]
def grown(m,k):return nd.binary_dilation(m,iterations=k)
def tidy(m,n=25):
    lab,c=nd.label(m,np.ones((3,3)));sz=nd.sum(m,lab,range(1,c+1));return np.isin(lab,[i+1 for i,v in enumerate(sz) if v>=n])
def classify(a,names):
    P=np.array([COL[n] for n in names],float);d=((a[:,:,None,:]-P)**2).sum(-1);return d.argmin(-1)
def lay(a,ref,region,names,thr=30,reach=4,tight=False):
    """what is on this panel and not on the bald man, with the ink that belongs to it"""
    am=nd.median_filter(a,(3,3,1));sa=am[...,0]-am[...,2];sr=ref[...,0]-ref[...,2]
    d=nd.median_filter(np.abs(a-ref).max(2),3)>thr;d|=(sa>17)&(L(am)>30)&(nd.median_filter(sr,5)<17);d|=nd.binary_opening((L(am)<23)&(nd.median_filter(L(ref),5)>28)&(nd.median_filter(sr,5)<17),iterations=1);d&=region;d=tidy(d,20);ink=(L(a)<27)&region
    m=d|(ink&grown(d,reach));m=nd.binary_closing(m,iterations=2)
    if not tight:m=nd.binary_fill_holes(m)
    m&=region;m=tidy(m,30);c=classify(a,names)
    out=np.zeros((CH,CW),'uint8')
    for i,n in enumerate(names):out[m&(c==i)]=KEY[n][0]
    out[276:]=out[275]                                  # run off the bottom edge
    return out
T=np.ones((CH,CW),bool);top=yy<150
def poly(p):
    m=Image.new('L',(CW,CH));ImageDraw.Draw(m).polygon(p,fill=1);return np.asarray(m)>0
B={}
brow=poly([(0,0),(241,0),(241,150),(172,150),(172,126),(168,104),(150,92),(120,92),(92,96),(74,106),(72,150),(0,150)])   # everything round the face above the ears
face_in=poly([(74,100),(168,96),(170,150),(160,215),(84,215),(72,150)])
hn=['ink','hair']
B['h_short']=lay(hair[0],bald,brow,hn);B['h_buzz']=lay(hair[1],bald,brow,hn,24);B['h_thick']=lay(hair[2],bald,brow,hn);B['h_thinning']=lay(hair[3],bald,brow,hn)
B['h_long']=lay(hair[4],bald,(~face_in)&~((yy>205)&(xx>78)&(xx<166)),hn);B['h_ponytail']=lay(hair[5],bald,brow|((xx>160)&(xx<217)&(yy>150)),hn)
B['h_bun']=lay(hair[6],bald,brow,hn);B['h_braid']=lay(hair[7],bald,brow|((xx>160)&(xx<217)&(yy>150)),hn)
B['h_messy']=lay(messy0,bald0,poly([(0,0),(241,0),(241,128),(178,128),(171,112),(166,99),(140,100),(95,103),(82,110),(72,130),(0,130)]),hn)
jaw=(yy>158)&(yy<264)&(xx>66)&(xx<182)
B['h_messy'][nd.median_filter(((L(messy0)>78)&(yy>70)).astype('uint8'),3)>0]=0
B['b_mustache']=lay(hair[8],bald,jaw&(yy<212)&(yy>166),hn);B['b_beard']=lay(hair[9],bald,jaw,hn)
tn=['ink','hat']
hatz=poly([(0,0),(241,0),(241,150),(190,150),(182,126),(168,104),(120,98),(74,106),(64,126),(56,150),(0,150)])
for k,a in dict(widebrim=hair[10],fedora=hair[11],bowler=items[0],flatcap=items[1],beanie=items[2]).items():B['t_'+k]=lay(a,bald,hatz,tn)
B['t_hood']=lay(items[3],bald,~poly([(120,48),(160,85),(172,120),(170,170),(158,215),(126,284),(114,284),(90,215),(72,170),(66,120),(84,80)]),tn)
B['t_bandana']=lay(items[4],bald,(yy<166)&~poly([(60,122),(172,112),(178,125),(178,170),(60,170)])&(yy>64)&~((xx<187)&(yy>112)),tn,tight=True);B['t_goggles']=lay(items[5],bald,(yy<112)&(yy>50)&poly([(60,66),(90,48),(154,48),(184,66),(184,112),(60,112)]),tn,tight=True)
B['t_facewrap']=lay(items[6],bald,poly([(66,138),(170,138),(184,152),(238,165),(238,212),(176,236),(150,262),(126,281),(112,281),(84,240),(60,190)]),tn)
B['e_glasses']=lay(items[7],bald,(yy>108)&(yy<156)&(xx>66)&(xx<184),['ink'],40,1,True);B['e_patch']=lay(items[8],bald,(yy>60)&(yy<156)&(xx>62)&(xx<184),['ink'],40,2)
B['w_band']=lay(items[9],bald,poly([(56,66),(100,56),(184,66),(190,118),(176,120),(170,104),(120,100),(80,112),(72,122),(56,118)]),['ink','cloth'],13)
br=items[9];B['w_band'][nd.median_filter(((br[...,0]-br[...,1]>45)&(br[...,1]<70)&(B['w_band']>0)&(xx<110)).astype('uint8'),3)>0]=KEY['blood'][0]
r=items[10];red=(r[...,0]-r[...,1]>30)&(r[...,0]-r[...,2]>40)&(r[...,1]<78);red=tidy(nd.binary_closing(red,iterations=2),12)
def flat(m,n):
    o=np.zeros((CH,CW),'uint8');o[m]=KEY[n][0];return o
B['w_scalp']=flat(red&(yy<118),'blood');B['w_nose']=flat(red&(yy>160)&(yy<190)&(xx>98)&(xx<134),'blood');B['w_lip']=flat(red&(yy>186)&(xx>110),'blood');B['w_cheek']=flat(red&(yy>118)&(xx<98),'blood')
B['w_eye']=lay(r,bald,(yy>113)&(((xx-91)/22.)**2+((yy-134)/17.)**2<1),['ink','skin','bruise'],24)
b=items[11];pk=(b[...,0]-b[...,2]<62)&(L(b)>75)&(L(b)<140)&(yy>150)&(xx>120)&(xx<172)&(yy<232);B['m_burn']=flat(tidy(nd.median_filter(pk.astype('uint8'),3)>0,60),'burn')
def draw(fn,n):
    m=Image.new('L',(CW,CH));fn(ImageDraw.Draw(m));return flat(np.asarray(m)>0,n)
B['m_scar']=draw(lambda d:(d.polygon([(157,84),(162,85),(155,101),(150,117),(146,116),(149,100)],fill=1),d.polygon([(143,138),(147,139),(143,150),(139,151)],fill=1)),'scar')   # side and lean match the sprite: top by the ear, down through the brow to under the eye
B['m_eyescar']=draw(lambda d:(d.polygon([(88,98),(92,97),(95,122),(91,123)],fill=1),d.polygon([(93,142),(97,141),(101,168),(98,169)],fill=1)),'scar')
def st(d):
    d.line((84,100,110,92),fill=1,width=2)
    for k in range(4):d.line((88+k*6,93-k*1.8,90+k*6,104-k*1.8),fill=1,width=2)
B['m_stitches']=draw(st,'ink')
B['m_freckles']=draw(lambda d:[d.rectangle((x,y,x+2,y+2),fill=1) for x,y in [(84,150),(90,155),(97,151),(88,161),(95,164),(136,149),(142,156),(149,151),(155,158),(146,164),(138,162)]],'freck')
B['m_bruise']=draw(lambda d:d.polygon([(138,163),(143,157),(152,158),(158,154),(161,162),(158,169),(161,175),(152,177),(148,182),(143,175),(137,172)],fill=1),'bruise')
# stubble: the darker patch on the first drawing's jaw
q=nd.median_filter(L(messy0),3);s_=(q>80)&(q<114)&(yy>166)&(yy<222)&(xx>78)&(xx<172);B['s_stubble']=flat(tidy(nd.binary_closing(nd.binary_opening(s_,iterations=1),iterations=1),30),'stub')
# --- the twelve heads: middle and width of the skull, its top, eyes, mouth, jaw, chin
F={'veteran':(122,120,42,93,134,143,128,117,192,80,164,217),'scarecrow':(122,107,42,101,130,147,129,122,190,86,154,215),'bulldog':(121,131,44,90,130,145,127,117,183,58,186,223),'brawler':(126,125,42,88,125,150,124,117,183,73,177,215),
'farmhand':(122,127,43,96,126,148,126,124,183,62,183,217),'gambler':(122,111,41,91,126,143,126,117,191,87,159,222),'greenhorn':(121,118,43,94,130,143,129,120,186,83,160,210),'preacher':(124,104,34,99,122,149,121,122,196,88,157,228),
'widow':(121,119,41,95,130,143,129,119,188,80,164,215),'nurse':(120,121,43,90,128,146,126,119,182,66,176,220),'drifter':(122,122,41,88,122,141,121,117,186,70,172,222),'matron':(123,128,43,93,126,147,124,124,182,62,189,215)}
V=F['veteran']
def warp(m,ax,bx,ay,by):                                # new x = ax*x+bx
    X=(xx-bx)/ax;Y=(yy-by)/ay;return nd.map_coordinates(m,[Y,X],order=0,mode='constant')
def fit(m,k,f):
    if k[0]=='h' or k[0]=='t' and k!='t_facewrap' or k in('w_band','w_scalp'):
        a=f[1]/V[1];cy=1+(V[2]-f[2])/150.                 # the skull: as wide as this one, and up to its top
        a=1+(a-1)*(1 if k[0]!='t' else .85);return warp(m,a,f[0]-a*V[0],cy,f[2]-cy*V[2])
    if k in('b_beard','b_mustache','s_stubble','t_facewrap','w_lip','w_nose','m_burn'):
        jw,vw=f[10]-f[9],V[10]-V[9];a=jw/vw
        if k in('b_mustache','w_lip','w_nose'):a=1+(a-1)*.45
        c0=V[7] if k in('w_lip','w_nose','b_mustache') else (V[9]+V[10])/2;c1=f[7] if k in('w_lip','w_nose','b_mustache') else (f[9]+f[10])/2
        ay=np.clip((f[11]-f[8])/(V[11]-V[8]),.95,1.3);return warp(m,a,c1-a*c0,ay,f[8]-ay*V[8])
    a=(f[5]-f[3])/(V[5]-V[3]);left=k in('e_glasses',) # eyes: each item follows the eye it sits on
    if k=='e_glasses':return warp(m,a,(f[3]+f[5])/2-a*(V[3]+V[5])/2,1,(f[4]+f[6])/2-(V[4]+V[6])/2)
    i=3 if k in('w_eye','w_cheek','m_eyescar','m_stitches') else 5
    if k=='m_freckles':return warp(m,a,(f[3]+f[5])/2-a*(V[3]+V[5])/2,1,(f[4]+f[6])/2-(V[4]+V[6])/2)
    return warp(m,1,f[i]-V[i],1,f[i+1]-V[i+1])
def shrink(m,thin=()):
    """to game size: each game pixel takes the colour that fills most of it, ink a little sooner so lines hold"""
    out=np.zeros((H,W),'uint8');best=np.full((H,W),.42)
    y=(np.arange(H)+.5)/S;ids=[i for i in np.unique(m) if i]
    big=lambda b:np.asarray(Image.fromarray((b*255).astype('uint8')).resize((round(CW*S),round(CH*S)),Image.BOX).convert('L')).astype(float)/255
    tot=0
    for i in ids:
        c=np.zeros((H,W));g=big(m==i);h,w=g.shape;c[:min(H,h),:min(W,w)]=g[:H,:W];tot=tot+c
        c=c*(1.25 if i==KEY['ink'][0] else 1);t=c>best;out[t]=i;best=np.maximum(best,np.where(t,c,best))
        if i in thin:out[c>.3]=i
    return out
SPLIT,WHITE=59,146
def bust(a,f):
    a=nd.median_filter(a,(2,2,1));l=L(a);sat=(a[...,0]-a[...,2])
    bg=(l>26)&(l<56)&(sat<22);lab,_=nd.label(bg);e=np.unique(np.concatenate([lab[1],lab[:200,1],lab[:200,-2]]));o=np.isin(lab,e[e>0]);o=nd.binary_opening(o,iterations=1)|(yy<20)|((yy<215)&((xx<4)|(xx>CW-5)))
    m=np.full((CH,CW),KEY['skin'][0],'uint8')
    ok=(l>95).astype(float);sm=nd.uniform_filter(sat*ok,9)/np.maximum(nd.uniform_filter(ok,9),.02)
    low=yy>f[11]-22
    m[tidy((sm<SPLIT)&low&(l>74)&~((yy<f[11]+3)&(xx>f[9]+3)&(xx<f[10]-3)),140)]=KEY['shirt'][0]
    m[l<74]=KEY['ink'][0]
    for ex,ey in((f[3],f[4]),(f[5],f[6])):
        z=(np.abs(xx-ex)<17)&(np.abs(yy-ey)<10);m[nd.binary_opening(z&(l>WHITE),iterations=1)]=KEY['white'][0]
    m[o]=0;return m
def crop(m):
    ys,xs=np.where(m>0)
    if not len(ys):return None
    y0,y1,x0,x1=ys.min(),ys.max()+1,xs.min(),xs.max()+1;return m[y0:y1,x0:x1],int(x0),int(y0)
def cut_of(k,m):
    """where a hat hides hair: everything above its lowest edge, and to its sides"""
    if k in('t_bandana','t_goggles','t_facewrap'):return None
    o=np.zeros((H,W),'uint8');ys,xs=np.where(m>0)
    if k=='t_hood':
        for y in range(H):
            r=np.where(m[y]>0)[0]
            if not len(r):o[y]=255 if y<ys.min() else 0;continue
            mid=[x for x in range(r.min(),r.max()+1) if m[y,x]==0];o[y]=255
            if mid:o[y,min(mid):max(mid)+1]=0
        return o
    lo=np.full(W,-1)
    for x in range(W):
        c=np.where(m[:,x]>0)[0]
        if len(c):lo[x]=c.max()
    v=np.where(lo>=0)[0];lo[:v.min()]=lo[v.min()]+2;lo[v.max()+1:]=lo[v.max()]+2
    for x in range(W):o[:lo[x]+1,x]=255
    return o
def pack(L_):
    items_=[(k,)+crop(m) for k,m in L_.items() if m is not None and crop(m)];items_.sort(key=lambda t:-t[1].shape[0]);AW=512;x=y=rh=0;pos={}
    for k,q,ox,oy in items_:
        h,w=q.shape
        if x+w>AW:x=0;y+=rh;rh=0
        pos[k]=[x,y,w,h,ox,oy];x+=w;rh=max(rh,h)
    A=np.zeros((y+rh,AW),'uint8')
    for k,q,ox,oy in items_:x,y,w,h=pos[k][:4];A[y:y+h,x:x+w]=q
    im=Image.fromarray(A,'P');pal=[]
    for i in range(256):pal+=[i,0,0]
    im.putpalette(pal);b=io.BytesIO();im.save(b,'PNG',transparency=0,optimize=True);return base64.b64encode(b.getvalue()).decode(),pos
def build():
    R={}
    for i,(n,f) in enumerate(F.items()):
        L_={'bust':shrink(bust(faces[i],f),(KEY['white'][0],))}
        for k,m in B.items():
            s=shrink(fit(m,k,f),(KEY['scar'][0],KEY['blood'][0],KEY['freck'][0]) if k[0] in 'mw' else ((1,) if k=='e_glasses' else ()))
            L_[k]=s
            if k[0]=='t':L_['c_'+k[2:]]=cut_of(k,s)
        R[n]=(L_,[round(v*S,1) for v in f])
    return R
if __name__=='__main__':
    R=build();out=['// ---------- portrait pictures, made by tools/art/portraits/cut.py. Never edit by hand ----------','// p: one sheet per face, every pixel a colour key (see PORT_KEY in portraits.js). m: piece -> x,y,w,h on the sheet, then where it goes. e: eyes',
        'const PORT_ART={']
    for n,(L_,f) in R.items():
        p,pos=pack(L_);out.append(json.dumps(n)+':'+json.dumps({'p':p,'m':pos,'e':[f[3],f[4],f[5],f[6]]},separators=(',',':'))+',')
    out.append('};');open(sys.argv[1],'w').write('\n'.join(out)+'\n');print(sys.argv[1],os.path.getsize(sys.argv[1]))
