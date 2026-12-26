"""The ordinary dead: the same people the town is made of, dead a long while. No hats. Same template, same garments."""
from wardrobe import *
import people as PP,random
FR=[(74,52,58),(104,70,74),(134,94,92)]                      # bruise nearest the sockets
REAL=PP.gent
def dull(c,k=.3,v=.86):
    r=R4(c);r=np.array(r,float);g=np.array([[52,46,40],[74,66,56],[96,87,73],[114,104,88]]);r=(r*(1-k)+g*k)*v;return '#%02x%02x%02x'%tuple(int(max(0,z-4)) for z in r[2])
def rnd(seed,s=1.4):
    n=nd.gaussian_filter(np.random.RandomState(seed).rand(112,134),s);return (n-n.min())/(n.max()-n.min())
def zface(o,d,f):
    """a living person's head gone over: sallow skin, sunken sockets, hollow cheeks, lips drawn off the teeth"""
    p=lambda x,y,c:o.__setitem__((y,x),(*c,255)) if 0<=x<134 and o[y,x,3] else None
    e=f.get('eyes','hollow');m=f.get('mouth','teeth');S=SAL
    if d>2:return o
    # clear the living features first
    x0,x1={0:(61,73),1:(59,67),2:(57,64)}[d]
    for y in range(42,52):
        for x in range(x0,x1+1):
            if o[y,x,3] and not f['hair_'][y,x] and not(d==2 and x<{47:57}.get(y,58)):
                p(x,y,S[3] if y<47 or abs(x-(67 if d==0 else 61))<3 else S[2])
    B={0:[(62,65),(69,72)],1:[(63,66),(59,60)],2:[(59,62)]}[d]
    for n,(a,b) in enumerate(B):
        w=b-a+1
        for x in range(a,b+1):
            p(x,43,BR[1]);p(x,47,BR[2])
            for y in(44,45,46):p(x,y,K if e!='closed' else S[2])
        if w>3:
            p(a,44,BR[0]);p(b,44,BR[0]);p(a,46,BR[1]);p(b,46,BR[1])
        for y in(44,45,46):
            if d==0 or n==0:p(b+1 if n or d else a-1,y,BR[2])
        if e=='milk':p(a+1,45,(176,172,150));p(a+2,45,(142,138,120)) if w>3 else None
        if e=='one' and n==0:p(a+1,45,(196,190,164))
        if e=='pin':p(a+(1 if n==0 else w-2),45,(206,198,168))
        if e=='closed':
            for x in range(a,b+1):p(x,45,K);p(x,46,BR[1])
        if e=='gouged':
            for x in range(a,b+1):
                p(x,47,(66,26,26));p(x,43,(66,26,26))
            for y in range(48,51):p(a+1+(y%2),y,(70,30,28))
    # nose: mostly gone
    if d==0:[p(x,y,c) for x,y,c in((67,45,S[4]),(67,46,S[4]),(66,47,BR[0]),(68,47,BR[0]),(67,47,S[2]),(67,48,S[1]))]
    elif d==1:[p(x,y,c) for x,y,c in((61,45,S[4]),(61,46,S[4]),(60,47,BR[0]),(61,47,BR[0]),(61,48,S[1]))]
    else:[p(x,y,c) for x,y,c in((57,47,S[2]),(58,47,BR[0]),(58,48,S[1]))]
    # cheeks fallen in
    for x,y in {0:((61,48),(62,48),(62,49),(63,50),(73,48),(72,48),(72,49),(71,50)),1:((65,48),(65,49),(66,48),(64,50)),2:((62,48),(62,49),(63,48),(61,50))}[d]:p(x,y,S[1])
    for x,y in {0:((61,49),(73,49)),1:((66,49),),2:((63,49),)}[d]:p(x,y,BR[1])
    M={0:(64,70),1:(59,63),2:(58,61)}[d]
    if m=='teeth':
        for x in range(M[0],M[1]+1):p(x,49,S[1] if x in M else BR[1]);p(x,50,(190,178,144) if (x-M[0])%2 else K);p(x,51,S[1])
    elif m=='shut':
        for x in range(M[0]+1,M[1]):p(x,50,BR[0])
        for x in M:p(x,51,S[1])
    elif m=='slack':
        for x in range(M[0]+1,M[1]):p(x,49,K);p(x,50,K);p(x,51,BR[0])
    elif m=='twist':
        for i,x in enumerate(range(M[0],M[1]+1)):p(x,50 if i<(M[1]-M[0])/2 else 49,K);p(x,51 if i<2 else 50,(190,178,144) if i%2 else BR[0])
    return o
def zhead(d,face,hair,hc,beard='none',look=None,seed=1,patch=22,**_):
    o,col=REAL(d,hair,hc,beard,'none','tan','own',0,face);p=hd3.full(hd3.head,d,hair);hr=hd3.is_(p,HAIR)
    if d<3:hr&=~((YY>=43)&(XX>={0:61,1:59,2:57}[d])&(XX<={0:73,1:65,2:62}[d]))
    on=o[...,3]>0;ink_=(o[...,:3]==K).all(-1);bd=np.zeros(on.shape,bool)
    if beard!='none' and d!=4:bd=hd3.is_(hd3.full(hd3.beard,d,beard),HAIR)&on
    sk=on&~hr&~ink_&~col&~bd;l=lum(o);k=np.digitize(l,(90,125,150,185))
    for i in range(5):o[sk&(k==i)]=(*SAL[min(4,i+0)],255)
    H=R4(dull(HC[hc] if hc in HC else hc,.35,.85))
    if hr.any():shade(o,hr&~ink_,H,(20,60,92))
    if bd.any():shade(o,bd&~ink_,H,(20,60,92))
    n=rnd(seed*7+3,1.6)                                            # bald patches, the scalp showing sallow and bruised
    if patch and hr.any():
        z=hr&(n>np.percentile(n[hr],100-patch));z&=nd.binary_erosion(on,E4);o[z]=(*SAL[2],255);o[z&nd.binary_dilation(hr&~z,E4)]=(*SAL[1],255);z2=z&nd.binary_erosion(z,E4);o[z2&(rnd(seed+50,1)>.55)]=(*BR[2],255);hr=hr&~z
    if hr.any():
        st_=hr&~ink_&(rnd(seed+90,.7)>.62)&(XX%2==seed%2);o[st_]=(*H[0],255)
    b=o.copy();zface(o,d,dict(look or {},hair_=hr&(YY<44)))
    if bd.any() and d<3:
        keep=bd&(YY>=49);o[keep]=b[keep]
        mo={0:(65,69),1:(59,62),2:(58,60)}[d];o[50,mo[0]:mo[1]+1]=(*K,255)
    if hr.any() and hair not in('bald','buzz','thinning') and d<3:
        r=np.random.RandomState(seed+5);x0,x1={0:(61,73),1:(60,67),2:(58,63)}[d]
        for x in r.choice(np.arange(x0,x1+1),4 if d==0 else 2,False):
            t=np.where(hr[:46,x])[0]
            if not len(t):continue
            for y in range(t.max()+1,min(t.max()+1+r.randint(2,6),50)):
                if o[y,x,3]:o[y,x]=(*H[r.randint(0,2)],255)
    return ring(o),col
def wear(o,seed,hands,top,holes=1,lowy=92):
    """dirt ground into the clothes, a few holes with skin behind them"""
    n=rnd(seed+11,2.2);on=o[...,3]>0;ink_=isK(o);cl=on&~ink_&~hands;z=cl&(n>.68)&(YY>54);a=o[...,:3].astype(float);a[z]=a[z]*.78+np.array([52,42,30])*.12;o[...,:3]=a.astype('uint8')
    r=np.random.RandomState(seed);ys,xs=np.where(cl&nd.binary_erosion(cl,np.ones((7,3)))&(YY>58)&(YY<86)&(np.abs(XX-67)>1))
    for _ in range(holes):                                         # a long ragged rip, dark at the edge, sallow skin behind
        if not len(ys):break
        i=r.randint(len(ys));y,x=ys[i],xs[i];L=r.randint(2,4);sl=r.choice([-1,1])
        for dy in range(-L,L+1):
            c=x+int(round(sl*dy/3));w=1 if abs(dy)<L-1 else 0
            for dx in range(-w-1,w+2):
                if not(0<=c+dx<134) or not cl[y+dy,c+dx]:continue
                if abs(dx)<=w and abs(dy)<L:o[y+dy,c+dx]=(*(SAL[1] if dx<0 or abs(dy)==L-1 else SAL[2]),255)
                elif dx==-w-1 or abs(dy)==L:o[y+dy,c+dx]=(*(int(v*.45) for v in o[y+dy,c+dx,:3]),255)
    return o
def corpse(d,key,fit,z):
    """z: face, eyes, mouth, seed, stoop"""
    f=dict(fit);f['skin']='dead'
    for k in('top','low','vest','coat','skirt','over','bib','knit','wrap','strap','scarf','apron','collar','belt'):
        if f.get(k) and not(k=='low' and f[k] in SKIN):f[k]=dull(f[k])
    f['boots']=dull(f.get('boots','boot'),.2,.9);
    for k in('glasses','patch','gloves','plates'):f.pop(k,None)
    if f.get('low') in SKIN:f['low']='dead'
    H=f['head'];E_=np.zeros((112,134,4),'uint8');PP.gent=PP.lady=lambda *a,**k:(E_.copy(),np.zeros((112,134),bool))
    dd=d if d<5 else 8-d
    try:o=dressed(dd,key,f)
    finally:PP.gent=PP.lady=REAL
    fem=bool(f.get('woman'));dy0=raw(f'{dd}{key}')[1][1]+(2 if fem else 0);dx0=raw(f'{dd}{key}')[1][0]
    sk=np.any([(o[...,:3]==q).all(-1) for q in SAL],0)&(o[...,3]>0);h_=sk&(YY>=66);q,n=nd.label(h_,E8)
    hands=np.zeros(sk.shape,bool)
    for j in range(1,n+1):
        m=q==j
        if m.sum()<10 or np.where(m)[0].min()>82:continue
        hands|=m;b=np.where(m)[0].max()
        lx=np.array([np.where(r)[0].min() if r.any() else 0 for r in m])[:,None];hi=m&(o[...,:3]==SAL[4]).all(-1)&(XX>lx+1);o[hi]=(*SAL[3],255);o[m&(rnd(z['seed']+7,1.2)>.7)&(YY<b-3)]=(*SAL[2],255)
        t=m&(YY>=b-3);l=lum(o);g=np.digitize(l,(80,120,150));
        for i in range(4):o[t&(g==i)]=(*BR[i],255)
        if z.get('black'):
            t=m&(YY>=b-8)
            for i in range(4):o[t&(g==i)]=(*[(24,20,24),(38,31,36),(52,42,48),(66,52,60)][i],255)
            o[m&(YY<b-8)&(YY>=b-10)]=(*BR[1],255)
    if f.get('scrap'):
        for q_ in('#6e2f28','#5b6650','#8a7650','#3f4a58'):
            for u_,v_ in zip(R4(q_),R4(dull(q_,.5,.72))):o[(o[...,:3]==u_).all(-1)]=(*v_,255)
    o=wear(o,z['seed'],hands,None,z.get('holes',1))
    # stoop: everything above the belt slides forward, the head hangs off the front of it
    st=z.get('stoop',3);wy=70;s={0:0,1:-1,2:-1,3:1,4:0}[dd]
    if s:
        r=o.copy()
        for y in range(0,wy):r[y]=np.roll(o[y],int(round(s*st*max(0,wy-y)/18)),0)
        o=r
    elif st:
        c=76 if dd==0 else 58;side=(XX>=c) if (z['seed']%2==0)==(dd==0) else (XX<=134-c if dd==0 else XX<=58)   # one shoulder lower
        side=(XX>=76) if z['seed']%2==0 else (XX<=58);r=o.copy();a=np.where(side[...,None],o,0);sh=np.roll(a,2,0);lo=YY<=83;r[side&lo]=sh[side&lo];o=r
    hd,col=zhead(dd,H['face'],H['hair'],H['hc'],H.get('beard','none'),z,z['seed'],z.get('patch',22))
    hd=hd.copy();shade(hd,col,R4(f.get('collar') or f['top']),(10,40,70))
    if z.get('wide'):pass
    hx=s*(st+1)+(z.get('tilt',0) if dd in(0,4) else 0)*(1 if dd==0 else -1);hy={0:3,1:3,2:3,3:3,4:4}[dd] if st else 0
    a=z.get('angle',0)*(1 if dd!=4 else -1)
    if a and dd in(0,4,1):
        im=Image.fromarray(hd).rotate(a,Image.NEAREST,center=(67,52));hd=np.asarray(im).copy()
    if dd==4 and st:hd[52:]=0
    if not f.get('scarf'):
        pass
    if dd in(1,2,3) and st:                                          # his neck, reaching forward to where the head has got to
        x1=67+dx0+hx+(1 if dd<3 else -1);x0=67+dx0+s*st*.7+(2 if dd<3 else -2)
        for y in range(50+dy0,60+dy0):
            t=(y-50-dy0)/9;c=x1+(x0-x1)*t
            for x in range(int(c-4),int(c+5)):
                if o[y,x,3] and not isK(o[y:y+1,x:x+1])[0,0]:continue
                if o[y,x,3] and y>57+dy0:continue
                o[y,x]=(*(SAL[1] if x>c+1 else SAL[2]),255)
    hd=np.roll(hd,(dy0+hy,dx0+hx),(0,1));m=hd[...,3]>0;m&=~((YY>=53+dy0)&False);o[m]=hd[m]
    o=ring(o);k,n=nd.label(o[...,3]>0,E8);c=np.bincount(k.ravel());c[0]=0;o[(k>0)&(c[k]<14)]=0
    return o[:,::-1] if d>4 else o
T_={n:f for n,j,f in TOWN}
def bare(f,**k):
    f=dict(f);f['head']=dict(f['head'],hat='none',**k);return f
Z_=lambda seed,eyes='hollow',mouth='teeth',**k:dict(seed=seed,eyes=eyes,mouth=mouth,**k)
DEAD=[('Farmer',bare(T_['Amos Haskins']),Z_(4,'hollow','teeth',angle=-6,tilt=-1)),
('Grandmother',bare(T_['Opal Haskins']),Z_(7,'milk','slack',tilt=1,angle=5)),
('Barmaid',bare(T_['Mae Dunaway']),Z_(9,'pin','teeth',angle=9,tilt=-2)),
('Grocer',bare(T_['Merrit Shaw']),Z_(12,'one','twist',tilt=1)),
('Laundress',bare(T_['Mabel Ward']),Z_(15,'hollow','slack',angle=-10,tilt=2)),
('Preacher',bare(T_['Brother Ezra']),Z_(18,'pin','shut')),
('Carpenter',bare(T_['Dale Ward']),Z_(21,'milk','teeth',angle=12,tilt=-2)),
('Drifter',bare(dict(SHOW[4][2])),Z_(24,'one','teeth')),
('Heavy man',bare(dict(SHOW[7][2]),beard='none',face='Bulldog'),Z_(27,'hollow','twist',angle=-5)),
('Old soldier',bare(dict(SHOW[6][2])),Z_(30,'hollow','shut',tilt=1)),
('Clothier',bare(T_['Verity Lowell']),Z_(34,'hollow','teeth',angle=-7,tilt=1)),
('Farm boy',bare(dict(SHOW[0][2])),Z_(39,'milk','slack',angle=8,tilt=-1))]
BLACK=('Black hands',dict(top='#74818a',strap='brown',low='#5e4634',head=dict(hair='messy',hc='black',face='Scarecrow',beard='none',hat='none')),Z_(3,'hollow','teeth',black=1,angle=-8,tilt=-1,patch=34,stoop=3))
if __name__=='__main__':
    S=4;w,hh=50,80;L=DEAD+[BLACK];cols=[(0,'i0'),(1,'w1'),(2,'w3'),(3,'w5'),(4,'i0')]
    o=Image.new('RGB',(3*(5*w*S+20),5*hh*S),(66,60,46))
    for i,(n,f,z) in enumerate(L):
        for c,(d,k) in enumerate(cols):
            v=corpse(d,k,f,z);im=Image.fromarray(v[26:106,67-w//2:67+w//2].copy()).resize((w*S,hh*S),0);o.paste(im,(i%3*(5*w*S+20)+c*w*S,i//3*hh*S),im)
    o.save('/tmp/dead.png')
