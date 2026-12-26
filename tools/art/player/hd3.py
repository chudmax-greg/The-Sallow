"""Puts the hair, beards and hats on his own approved face. Layers per view: bare head, stubble, hair, beard, hat."""
import sys,pickle,numpy as np
from PIL import Image
from scipy import ndimage as nd
from collections import Counter
H=pickle.load(open(__import__('os').path.dirname(__import__('os').path.abspath(__file__))+'/H.pkl','rb'));OUT=pickle.load(open(__import__('os').path.dirname(__import__('os').path.abspath(__file__))+'/OUT.pkl','rb'))
HAIR=[(43,31,24),(67,46,35),(92,63,47),(119,84,61)];SK=[(107,77,59),(148,110,85),(185,143,112),(208,169,135)];K=(18,14,10)
HAT=[(47,45,43),(73,70,66),(103,99,93),(131,126,118)]
E4=nd.generate_binary_structure(2,1);E8=np.ones((3,3),bool);Z=lambda:np.zeros((112,134,4),'uint8')
is_=lambda a,cs:np.any([(a[...,:3]==c).all(-1) for c in cs],0)&(a[...,3]>0)
KK=tuple(int(v) for v in Counter(map(tuple,H[0][H[0][...,3]>0][:,:3].tolist())).most_common(9)[0][0]) if 0 else None
def ink():
    c=Counter()
    for d in H:c.update(map(tuple,H[d][H[d][...,3]>0][:,:3].tolist()))
    return min((k for k in c if sum(k)<60),key=lambda k:-c[k])
K=ink();YY,XX=np.mgrid[0:112,0:134]
def put(o,m,c):o[m]=(*c,255)
def ramp(o,m,l,R,q=(12,62,93),soft=True):
    """the brightness of a drawn part, spread over his own four shades"""
    if not m.any():return
    f=np.where(m,l,np.nan);w=np.pad(f,1,constant_values=np.nan)
    with np.errstate(all='ignore'):
        import warnings;warnings.simplefilter('ignore');md=np.nanmedian(np.stack([w[1+j:113+j,1+i:135+i] for j in(-1,0,1) for i in(-1,0,1)]),0)
    l=np.where(m,.45*l+.55*md,l) if soft else l;t=np.percentile(l[m],q);k=np.digitize(l,t);k=np.clip(k,0,3)
    for i in range(4):put(o,m&(k==i),R[i])
def main(m,mn=3):
    k,n=nd.label(m,E8);z=np.bincount(k.ravel());return m&(z[k]>=mn)

FB={0:(61,73),1:(57,67),2:(56,64),3:(55,61),4:(0,-1)}
HAIRS=['short','messy','buzz','thick','thinning','bald','long','ponytail','bun','braid'];HATS=['fedora','widebrim','bowler','flatcap','beanie','hood','bandana','goggles','facewrap'];BEARDS=['none','beard','mustache']
def ring(o,also=None):
    a=o[...,3]>0;b=a if also is None else a|also;solid=a&~is_(o,[K]);r=nd.binary_dilation(solid,E4)&~b;put(o,r,K);return o
def parts(d):
    t=H[d].copy();t[53:]=0;x0,x1=FB[d];fb=(XX>=x0)&(XX<=x1)&(YY>=42);col=is_(t,[(192,174,140),(168,149,118),(136,117,89),(109,92,72)])
    hair=is_(t,HAIR)&~fb;ink_=is_(t,[K]);skin=(t[...,3]>0)&~hair&~ink_&~col
    keepk=(ink_&(YY>=43)&(fb|(nd.binary_dilation(skin&(YY>=43),E8))))|(ink_&(YY>=51))
    return t,fb,hair,skin,col,keepk
def bare(d):
    t,fb,hair,skin,col,kk=parts(d);C,L,_,_,_=OUT['bald',d];o=Z()
    sk=np.isin(C,(1,2))&(YY<=(43 if d==0 else 45 if d in(1,2) else 50));sk&=~col
    if d in(1,2):sk|=np.isin(C,(1,2))&(YY<=50)&(XX>x_ear(d))
    sk=main(nd.binary_fill_holes(sk),20)
    l=np.where(sk,L,0);m=sk;put(o,m,SK[2])
    if m.any():
        lo,hi=np.percentile(l[m],(20,90));put(o,m&(l<lo),SK[1]);put(o,m&(l>hi)&(YY<41),SK[3])
    hole=hair&(YY>=44);put(o,hole&(sk|nd.binary_dilation(skin,E8)),SK[1])      # where hair used to be, next to his ear and neck
    q=skin|col|kk;o[q]=t[q];return o
def x_ear(d):return {1:70,2:69}[d]
def head(h,d):
    t,fb,hair,skin,col,kk=parts(d)
    if h=='messy':return H[d].copy()*(YY<53)[...,None].astype('uint8')
    o=bare(d)
    if h!='bald':
        C,L,_,_,_=OUT[h,d];m=C==1;low=skin&(YY>=44)
        own=main((C==2)&(YY<43),4);put(o,own&(o[...,3]==0),SK[2])
        if h in('ponytail','bun','braid'):          # tied back: short hair close to the skull, then the knot or tail
            B_,LB,_,_,_=OUT['buzz',d];tail=(YY<34) if h=='bun' else {0:YY<0,1:XX>=70,2:XX>=71,3:XX>=66,4:np.abs(XX-67)<=4}[d]&(YY<=(61 if h=='braid' else 53 if d<3 else 56))
            m&=(YY<47)|tail;add=(B_==1)&~m&(YY<=50);m|=add;L=np.where(add,LB*.8,L)
        m&=~(fb&(YY>=43))
        if h=='long' and d==4:pass
        elif h=='long':m&=~(low&(is_(H[d],SK[2:]))&(YY<51))
        else:m&=~low
        if d<3:m&=~((YY>=46)&(XX<{0:0,1:66,2:64}[d]))
        if h not in('long','ponytail','braid'):m&=YY<=51
        m=nd.binary_closing(m,E8)&~(fb&(YY>=43))&~(low if h!='long' else low&(YY<51))|m
        inner=nd.binary_fill_holes(m|(skin&(YY>=39)))&~m&~skin&(YY<44)&(C!=2);m|=inner&(C!=0)
        m=main(m,4 if h!='long' else 14)&(YY<=(56 if h=='long' else 99));l=np.where((C==1)|(h in('ponytail','bun','braid')),L,np.median(L[m&(C==1)]) if (m&(C==1)).any() else 60);ramp(o,m,l,HAIR)
        z=is_(o,[K])&~kk&~m;o[z]=0
    out=is_(o,[K])&(YY<43);o[out]=0;ring(o)
    hm=is_(o,HAIR);o[is_(o,[K])&(YY>=53)&~nd.binary_dilation(hm&(YY>=50),E4)]=0;return o
def beard(b,d):
    t,fb,hair,skin,col,kk=parts(d);o=Z()
    if d==4:return o
    face=fb|((XX>=57)&(XX<={0:76,1:69,2:67,3:61}[d])&(YY>=44));st=skin&(YY>=47)&(is_(t,[SK[0],SK[1],HAIR[3]]))&(XX>=FB[d][0]-1)&(XX<=FB[d][1]+3)
    if d==0:st&=~((YY==48)&(XX>=65)&(XX<=69))
    put(o,st&(YY<51),SK[2]);put(o,st&(YY>=51),SK[1])
    if b=='none':return o
    C,L,_,_,_=OUT[b,d];m=(C==1)&(YY>=47)
    lim={0:(59,75),1:(54,68),2:(54,67),3:(53,60)}[d];m&=(XX>=lim[0])&(XX<=lim[1])
    if b=='beard':
        m&=YY<=54;jaw=fb&(YY>=49)&(YY<=52)&(t[...,3]>0)
        if d<3:m|=jaw
        else:m|=fb&(YY>=48)&(YY<=52)&skin
        m=main(nd.binary_closing(m,E8)|m,6);l=np.where(C==1,L,np.median(L[m&(C==1)]) if (m&(C==1)).any() else 60);ramp(o,m,l,HAIR,(8,52,92))
        if d<3:
            mo=is_(t,[K])&fb&(YY==50)&nd.binary_erosion(m,E4);put(o,mo,K)
    else:
        if d==3:return o
        m&=YY<=50;m=main(m,5);l=L;ramp(o,m,l,HAIR,(4,45,90))
    q=(o[...,3]>0)|((H[d][...,3]>0)&(YY<53));ring(o,q)
    if b=='mustache':o[is_(o,[K])&(YY>50)]=0
    return o
def hat(n,d):
    C,L,RGB,_,_=OUT[n,d];o=Z()
    if n=='facewrap':
        m=(C==3)&(YY>=45)&(YY<=(53 if d<3 else 57))
        if d==0:m&=(XX>=59)&(XX<=75)
        if d==4:m&=~((YY>=52)&(np.abs(XX-67)>5))
        if d==3:m&=~((YY>=52)&(XX<67))
        if d in(1,2):m&=~((YY>=51)&(XX>65)&(XX<71))
        m=main(nd.binary_closing(m,E8)|m,6)
    else:
        m=C==4;big=main(m,12);m=big if n!='goggles' else main(m,3)
        if n in('fedora','widebrim','bowler','flatcap','beanie'):
            k,_=nd.label(m,E8);z=np.bincount(k.ravel());z[0]=0;m=k==z.argmax()
        if n=='hood':m=nd.binary_fill_holes(nd.binary_closing(m,E8)) if d>=3 else nd.binary_closing(m,E8)
        else:
            m=nd.binary_closing(m,E8);m&=YY<=(58 if n=='bandana' else 50)
            if n!='goggles':
                f=nd.binary_fill_holes(m);m=f
        if d<3 and n=='goggles':m&=YY<44
        t,fb,hair,skin,col,kk=parts(d)
        if n!='hood':m&=~(fb&(YY>=42))
        else:m&=~(fb&(YY>=42)&(d<3))
        m=main(m,5)
    if n=='hood' and d in(1,2):
        t,fb,hair,skin,col,kk=parts(d);m|=nd.binary_fill_holes(m|(fb&(YY>=42)))&~m&~fb&(YY>=34)&(YY<=42)&(C!=1)
    l=np.where(np.isin(C,(3,4)),L,45.);ramp(o,m,l,HAT,(18,50,88) if n!='goggles' else (30,62,85),n!='goggles')
    if n=='goggles':
        put(o,m&(L>122)&(d!=4),(168,172,166))
    ring(o)
    cut=np.zeros(m.shape,bool)
    if n not in('goggles','facewrap'):
        xs=np.where(m.any(0))[0];end={}
        for x in xs:
            r=np.where(m[:,x])[0];e=r[0]
            while e+1<112 and m[e+1,x]:e+=1
            end[x]=e;cut[:e+1,x]=True
        if n=='hood':
            hull=nd.binary_fill_holes(m|((YY>=50)&(YY<=62)&(XX>=xs[0])&(XX<=xs[-1])));cut=~hull
            if d<3:cut&=~((fb|(nd.binary_dilation(fb&(YY>=42),E4)))&(YY>=41)&(YY<53))
            if d==0:cut|=~m&(YY<YY[m].min()+4)
        else:
            cut[:end[xs[0]]+1,:xs[0]]=True;cut[:end[xs[-1]]+1,xs[-1]+1:]=True
    return o,cut
flip=lambda a:a[:,::-1]
def full(fn,d,*k):
    if d<=4:return fn(*k,d)
    r=fn(*k,8-d);return tuple(flip(q) for q in r) if isinstance(r,tuple) else flip(r)
def compose(h,b,t,d):
    o=full(head,d,h).copy()
    if b!='stubble':q=full(beard,d,b);m=q[...,3]>0;o[m]=q[m]
    if t!='none':q,cut=full(hat,d,t);o[cut]=0;m=q[...,3]>0;o[m]=q[m]
    return o
if __name__=='__main__':
    S=6;x0,x1,y0,y1=46,88,20,64;W,Hh=(x1-x0)*S,(y1-y0)*S
    def sheet(items,f,ds=(0,1,2,3,4)):
        n=(len(items)+1)//2;o=Image.new('RGB',(W*len(ds)*2,n*Hh),(120,130,150))
        for i,k in enumerate(items):
            for q,d in enumerate(ds):
                p=Image.new('RGBA',(134,112),(120,130,150,255));p.alpha_composite(Image.fromarray(compose(*k,d)));o.paste(p.crop((x0,y0,x1,y1)).resize((W,Hh),0).convert('RGB'),((i%2*len(ds)+q)*W,i//2*Hh))
        o.save(f)
    sheet([(h,'stubble','none') for h in HAIRS],'h1.png');sheet([('messy',b,'none') for b in BEARDS]+[('short','beard','fedora'),('long','beard','none'),('bald','beard','none')],'h2.png');sheet([('messy','stubble',t) for t in HATS]+[('long','none','widebrim')],'h3.png')
