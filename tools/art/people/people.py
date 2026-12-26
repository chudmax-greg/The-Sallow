"""People on the survivor's template: any view, any step. Body without a head, then clothes, then a head."""
from folk import *
import base64,io
SRC=open('/home/claude/sallow/The_Sallow/src/js/characters/player-art.js').read()
def sheet(name):
    i=re.search(r'["\']?'+name+r'["\']?:\{',SRC).start();q=SRC[i:];m=json.loads(re.search(r'm["\']?:(\{.*?\})',q).group(1));p=re.search(r'p["\']?:\s*["\']([A-Za-z0-9+/=]+)',q).group(1);o=re.search(r'["\']?o["\']?:(\[\[.*?\]\])',q[:q.index(p[:40])] if False else q[:60000]);return m,np.asarray(Image.open(io.BytesIO(base64.b64decode(p))).convert('RGBA'))
FM,FA=sheet('fists')
def raw(key):
    """his body in one frame with no head, and how far the head sits from its standing place"""
    m=FM[key];o=np.zeros((112,134,4),'uint8');o[m[5]:m[5]+m[3],m[4]:m[4]+m[2]]=FA[m[1]:m[1]+m[3],m[0]:m[0]+m[2]];return o,(m[6] if len(m)>6 else 0,m[7] if len(m)>7 else 0)
def parts(a):
    p=part(a);k=(a[...,3]>0)&(p=='');return p
KEYS=['i0']+[f'w{i}' for i in range(8)]
isK=lambda a:(a[...,3]>0)&(a[...,:3].astype(int).sum(-1)<75)
def labels(a):
    """what every pixel of him is: skin, shirt, braces, trousers, boots, or ink"""
    p=part(a);on=a[...,3]>0;k=on&(p=='');rgb=a[...,:3].astype(int);p=p.astype('<U10');p[k]='ink'
    patch=k&(rgb.sum(-1)>=140);lace=patch&nd.binary_dilation(p=='boots',E8);clasp=patch&(np.abs(rgb[...,0]-rgb[...,2])<14);p[patch]='trousers';p[lace]='boots';p[clasp]='braces';p[on&(p=='hair')]='trousers';p[on&(p=='hat')]='trousers';p[(p=='trousers')&(YY<66)]='braces'
    # stray skin-coloured specks on his trousers are trousers
    sk=p=='skin';q,n=nd.label(sk,E8);z=np.bincount(q.ravel());p[sk&(z[q]<10)&(YY>69)]='trousers';tr=p=='trousers';q,n=nd.label(tr,E4);z=np.bincount(q.ravel());p[tr&(z[q]<25)&(YY<84)]='shirt';return p
def broad(a,p,d):
    """a heavy man's build: a column more on each side of the chest, and on each arm from the front and back"""
    win=(((61,65),(69,73)) if d in(0,4) else ((62,65),(67,70)))+(((53,57),(78,82)) if d in(0,4) else ())
    for lo,hi in win:
        x=min(range(lo,hi+1),key=lambda x:cost(a,x,53,103))
        if lo<67:a=np.concatenate([a[:,1:x+1],a[:,x:]],1);p=np.concatenate([p[:,1:x+1],p[:,x:]],1)
        else:a=np.concatenate([a[:,:x+1],a[:,x:-1]],1);p=np.concatenate([p[:,:x+1],p[:,x:-1]],1)
    return a.copy(),p.copy()
def cost(a,x,y0,y1):return (np.abs(a[y0:y1,x].astype(int)-a[y0:y1,x+1].astype(int)).sum(-1)>30).sum()
def slim(a,p,d):
    """a woman's build: two columns narrower, two rows shorter, taking out lines that repeat the one beside them"""
    for lo,hi in(((61,65),(69,73)) if d in(0,4) else ((62,66),(67,71))):
        x=min(range(lo,hi+1),key=lambda x:cost(a,x,53,103))
        if lo<67:a=np.concatenate([a[:,:1],a[:,:x],a[:,x+1:]],1);p=np.concatenate([p[:,:1],p[:,:x],p[:,x+1:]],1)
        else:a=np.concatenate([a[:,:x],a[:,x+1:],a[:,-1:]],1);p=np.concatenate([p[:,:x],p[:,x+1:],p[:,-1:]],1)
    # sleeves: one column off each arm
    for side in(0,1):
        if d not in(0,4):continue
        r=range(53,57) if side==0 else range(78,82);x=min(r,key=lambda x:cost(a,x,56,80))
        if side==0:a=np.concatenate([a[:,:1],a[:,:x],a[:,x+1:]],1);p=np.concatenate([p[:,:1],p[:,:x],p[:,x+1:]],1)
        else:a=np.concatenate([a[:,:x],a[:,x+1:],a[:,-1:]],1);p=np.concatenate([p[:,:x],p[:,x+1:],p[:,-1:]],1)
    for lo,hi in((61,66),(84,89)):
        y=min(range(lo,hi+1),key=lambda y:(np.abs(a[y].astype(int)-a[y+1].astype(int)).sum(-1)>30).sum());a=np.concatenate([a[:1],a[:y],a[y+1:]],0);p=np.concatenate([p[:1],p[:y],p[y+1:]],0)
    return a.copy(),p.copy()
SKIN={**{str(i):[tuple(int(min(232,int(c[j:j+2],16)*k)) for j in(1,3,5)) for k in q_] for i,(c,q_) in enumerate((('#cfa884',(.55,.76,.96,1.08)),('#bd9270',(.55,.76,.97,1.1)),('#a67653',(.54,.76,.98,1.13)),('#8a5c3f',(.54,.76,1,1.16)),('#6d4730',(.54,.77,1,1.2)),('#543627',(.56,.78,1,1.24))))},'fair':h('6b4d3b 946e55 b98f70 d0a987'),'tan':h('5a3d2c 80593f a47654 bd9270'),'dead':SAL[1:]}
def skin(o,m,S):
    if S=='own' or not m.any():return
    l=lum(o);k=np.digitize(l,(90,125,150))
    for i in range(4):o[m&(k==i)]=(*SKIN[S][i],255)
# her face, by hand. x of the first column, then one row of letters per line from row 43: 1-4 skin dark to light, K ink, b brow, w white, e eye, l L lips, c cheek, . leave
FACE_F={0:(61,43,['3bbb34 3bbb3'.replace(' ','3'),'3KKK3343KKK3'+'3','3Kew3343weK33','3222334332223','3cc333433cc33','3333322233333','33333lll33333','233333LL33332','K22233333222K']),
 1:(59,43,['b3433bbb33','K343KKKK33','K3433ewK33','3443322233','34433cc333','3322333333','ll33333332','LL33333322','3333333222']),
 2:(58,43,['33bbb33','3KKK333','3ewK333','3322333','33cc333','.333333','.ll3333','.LL3333','.333322'])}
FC={'K':K,'b':(92,63,47),'w':(196,190,172),'e':(74,84,78),'l':(134,72,62),'L':(166,98,82),'c':(192,134,108)}
def lady(d,hair,hc,beard='none',hat='none',tc='tan',S='own',glasses=0):
    c=compose(hair,'none',hat,d);hr=hd3.is_(c,HAIR);ht=hd3.is_(c,HAT);o=c.copy();sk=hd3.is_(c,SK);box=np.zeros(hr.shape,bool)
    if d in FACE_F:
        x0,y0,R=FACE_F[d];x1=x0+len(R[0]);sc=(o[...,3]>0)&(YY>=39)&(YY<=43)&(o[...,0]>210)&(XX>=x0)&(XX<=x1+1);o[sc]=(*SK[2],255);br=hr&(YY==42)&(XX>=x0)&(XX<x1)&False
        for j,r in enumerate(R):
            for i,ch in enumerate(r):
                y,x=y0+j,x0+i
                if ch=='.' or not c[y,x,3] or (ht[y,x]):continue
                if hr[y,x] and (i in(0,len(r)-1)) and hair!='bun' and j<2:continue
                o[y,x]=(*(FC.get(ch) or SK[int(ch)-1]),255);box[y,x]=True
        br=FC['b']
        if hc!='brown':
            z=box&(o[...,:3]==br).all(-1);o[z]=(*(HC[hc] if hc in HC else R4(hc))[1 if hc!='white' else 0],255)
    hr&=~box
    if hc!='brown' and hr.any():shade(o,hr,HC[hc] if hc in HC else R4(hc),(15,55,88))
    if ht.any():shade(o,ht,R4(tc),(18,50,88))
    sk=hd3.is_(o,SK);skin(o,sk,S);col=(o[...,3]>0)&(YY>=51)&np.any([(c[...,:3]==q).all(-1) for q in((192,174,140),(168,149,118),(136,117,89),(109,92,72))],0);return o,col
def R4(c):
    """any colour the game gives a garment, as four shades"""
    if isinstance(c,list):return c
    if c in C:return C[c]
    b=np.array([int(c[i:i+2],16) for i in(1,3,5)],float);b*=min(1,178/max(1,b.mean()));return [tuple(int(v) for v in np.clip(b*k+q,0,225)) for k,q in((.5,2),(.74,3),(1,4),(1.2,8))]
GL=[(58,52,46),(176,182,172)]
def gent(d,hair,hc,beard='none',hat='none',tc='tan',S='own',glasses=0):
    c=compose(hair,beard,hat,d);o=c.copy();hr=hd3.is_(c,HAIR);ht=hd3.is_(c,HAT);bare_=compose(hair,'none',hat,d);face=(YY>=42)&(YY<=51)&(XX>={0:61,1:57,2:56,3:55,4:99}[d])&(XX<={0:73,1:67,2:64,3:61,4:0}[d]);bd=hr&~hd3.is_(bare_,HAIR)
    brow=hr&face&~bd
    if hr.any():
        t=hr&~brow
        if t.any():shade(o,t,HC[hc] if hc in HC else R4(hc),(15,55,88))
        o[brow]=(*((HC[hc] if hc in HC else R4(hc))[1 if hc not in('white','grey') else 0]),255)
    if ht.any():shade(o,ht,R4(tc),(18,50,88))
    sc=(o[...,3]>0)&(o[...,0]>210)&(YY>=38)&(YY<=48);o[sc]=(*SK[2],255);sk=hd3.is_(o,SK);skin(o,sk,S);col=(c[...,3]>0)&(YY>=51)&np.any([(c[...,:3]==q).all(-1) for q in((192,174,140),(168,149,118),(136,117,89),(109,92,72))],0);return o,col
def specs(o,d):
    B={0:((61,65),(69,73)),1:((62,66),(59,60)),2:((58,62),),3:(),4:()}[d]
    for a_,b_ in B:
        for x in range(a_,b_+1):
            for y in(44,45,46):
                if not o[y,x,3]:continue
                if y in(44,46) or x in(a_,b_):o[y,x]=(*GL[0],255)
        if b_-a_>2:o[45,a_+1]=(*GL[1],255)
    for x in {0:(66,67,68),1:(67,68,69,70),2:(63,64,65,66),3:(),4:()}[d]:
        if o[45,x,3]:o[45,x]=(*GL[0],255)
    return o
def torso(p):
    """left and right edge of his waist, and the row it is on"""
    t=p=='trousers';ys=np.where(t&(YY>66))[0];wy=int(ys.min());r=np.where(t[wy+1:wy+6].any(0))[0];n=nd.label(t[wy+1:wy+6].any(0))[0];z=np.bincount(n);z[0]=0;r=np.where(n==z.argmax())[0];return int(r.min()),int(r.max()),wy
def dressed(d,key,fit):
    a,off=raw(f'{d}{key}');p=labels(a);dy0=off[1]
    if fit.get('woman'):a,p=slim(a,p,d);dy0+=2
    if fit.get('sturdy') and not fit.get('woman'):a,p=broad(a,p,d)
    a[isK(a)]=(*K,255);o=a.copy();ink=p=='ink';sk=p=='skin';skin(o,sk,fit.get('skin','own'));sh=p=='shirt';br=p=='braces';tr=p=='trousers';bt=p=='boots';x0,x1,wy=torso(p);w1=70+off[1]+(1 if fit.get('woman') else 0)
    if d==2:wy=w1;x0=min(x0,61);x1=max(x1,72)
    cx=(x0+x1)/2
    tear=sk&(YY<wy-2)&(((np.abs(XX-67)>6)&(d in(0,4)))|((d in(1,2,3))&(XX>69 if d<3 else XX<62)));sh|=tear
    R=R4(fit['top']);shade(o,sh,R,(16,40,62))
    if fit.get('strap'):shade(o,br,R4(fit['strap']),(30,60,95))
    else:
        o[br]=(*R[2],255);o[br&nd.binary_dilation(ink,E4)&(XX>cx)]=(*R[1],255)
        n_,k_=nd.label(ink,E8);z=np.bincount(n_.ravel());sm=ink&(z[n_]<7)&(YY<wy)
        if d>=3:o[sm]=(*R[1],255)
    if fit.get('plain'):o[(p=='shirt')&False]=0
    low=R4(fit['low']) if fit['low'] not in SKIN else SKIN[fit['low']];shade(o,tr,low,(25,55,88));shade(o,bt,R4(fit.get('boots','boot')),(20,50,86))
    hands=sk&(YY>=wy-2)&~tear;q,n=nd.label(hands,E8);cs=[(q==j) for j in range(1,n+1) if (q==j).sum()>12];big=max(cs,key=lambda m:XX[m].mean()) if cs else hands;fwd=d==2 and len(cs)>0 and XX[big].mean()<66
    W=1 if fit.get('woman') else -1 if fit.get('sturdy') else 0;tm={0:(60+W,74-W),1:(59,69),2:(70,77) if fwd else (58,65),3:(61+W,74-W),4:(59+W,75-W)}[d];tor=(sh|br|(ink&(YY<wy)))&(XX>=tm[0])&(XX<=tm[1])&(YY<=wy)&(o[...,3]>0)&~nd.binary_dilation(a[...,3]==0,E4);fx={0:67,1:63,2:59,3:-99,4:-99}[d]
    def sleeves(Q):
        shade(o,(sh|br)&~tor,Q,(16,40,72))
        for m in cs:
            b=np.where(m)[0].max();z=m&(YY<=b-7);z|=hands&~np.any(cs,0)&(YY<=b-6)&(np.abs(XX-XX[m].mean())<7);o[z]=(*Q[2],255);o[m&(YY==b-7)]=(*Q[1],255);o[z&nd.binary_dilation(ink,E4)&(XX>np.median(XX[m]))]=(*Q[1],255)
    SKN=SK if fit.get('skin','own')=='own' else SKIN[fit['skin']]
    lg_=fit.get('legs')
    if lg_=='knickers':
        z=tr&(YY>=85);shade(o,z,R4(fit.get('socks','#8a7f68')),(25,55,88));o[tr&(YY==84)]=(*low[0],255);o[tr&(YY==83)]=(*low[3],255);o[z&((YY-85)%3==2)]=(*R4(fit.get('socks','#8a7f68'))[1],255)
    elif lg_=='breeches':
        Z=R4(fit.get('boots','boot'));z=tr&(YY>=83);shade(o,z,Z,(25,60,90));o[tr&(YY==83)]=(*Z[3],255);o[tr&(YY==84)]=(*Z[1],255);o[tr&(YY==82)]=(*low[1],255)
    elif lg_=='ragged':
        z=tr&(YY>=86+(XX*5%4));shade(o,z,SKN,(25,55,88));o[tr&(YY==85+(XX*5%4))]=(*low[0],255);kn=tr&(((np.abs(XX-(x0+3))<=1)&(np.abs(YY-80)<=1))|((np.abs(XX-(x1-3))<=1)&(np.abs(YY-76)<=1)));o[kn]=(*SKN[2],255)
    if fit.get('tank'):
        z=(sh|br)&~tor;shade(o,z,SKN,(18,48,82));o[tor&(YY<57+dy0)&(np.abs(XX-fx)<=3)&(d<3)]=(*SKN[2],255);o[tor&(YY==57+dy0)&(np.abs(XX-fx)<=3)&(d<3)]=(*R[1],255)
    before=o.copy()
    if 'skirt' in fit:
        Q=R4(fit['skirt']);hem=fit.get('hem',92)+(dy0 if dy0<3 else 2)-(2 if fit.get('woman') else 0);hand=sk&(YY>=wy-2)&~tear;arm=hand|(ink&nd.binary_dilation(hand,E8))|((sh|br)&(YY>=wy))
        lg=(tr|bt)&(YY>=hem-7)&(YY<=hem+1);lx=np.where(lg.any(0))[0];a0,a1=(lx.min(),lx.max()) if len(lx) else (x0,x1);fl=fit.get('flare',3);b0=max(min(a0-1,x0-fl),x0-8);b1=min(max(a1+1,x1+fl),x1+8)
        sm=np.where(sh.any(0))[0];wipe=(YY>=wy)&(YY<=hem)&~arm;o[wipe]=0;M=np.zeros(sk.shape,bool);U=np.zeros(sk.shape)
        for y in range(wy,hem+1):
            t=(y-wy)/(hem-wy);t=t**.8;l,r=int(round(x0+(b0-x0)*t)),int(round(x1+(b1-x1)*t));M[y,l:r+1]=True;U[y,l:r+1]=(np.arange(l,r+1)-l)/max(1,r-l)
        M&=~((YY==hem)&((XX-b0)%5==2));vis=M&~arm;o[vis]=(*Q[2],255);gap=(YY>=wy-2)&(YY<wy)&(XX>=x0)&(XX<=x1)&~arm&((o[...,3]==0)|ink)&(d==2);gap&=nd.binary_dilation((sh|br)&(YY<wy),np.ones((5,1)));o[gap]=(*R[1],255)
        for u,i,t0 in fit.get('folds',((.12,3,.25),(.27,1,.2),(.42,1,.45),(.6,1,.15),(.7,3,.5),(.8,1,.35),(.93,1,0))):
            for y in range(wy+int((hem-wy)*t0)+1,hem+1):
                r=np.where(M[y])[0]
                if len(r):
                    x=int(round(r[0]+u*(r[-1]-r[0])));
                    if vis[y,x]:o[y,x]=(*Q[i],255)
        for y in range(wy,hem+1):
            r=np.where(M[y])[0]
            if len(r) and vis[y,r[-1]]:o[y,r[-1]]=(*Q[1],255)
        o[vis&(YY>=hem-1)]=(*Q[1],255);o[vis&(YY>=hem-1)&(XX%4==1)]=(*Q[0],255)
        if fit.get('open') and d<2:
            c_=lambda y:fx+(0 if d==0 else -(y-wy)*.06);op=np.zeros(M.shape,bool)
            for y in range(wy,hem+1):op[y]=np.abs(np.arange(M.shape[1])-c_(y))<=2+(y-wy)*.09
            op&=vis&(before[...,3]>0);o[op]=before[op];e=nd.binary_dilation(op,E4)&vis&~op;o[e]=(*Q[0],255)
        if fit.get('apron'):
            A_=R4(fit['apron']);lo,hi={0:(.14,.86),1:(.0,.66),2:(.0,.42),3:(2,2),4:(2,2)}[d];ah=hem-6;z=vis&(U>=lo)&(U<=hi)&(YY<=ah);o[z]=(*A_[2],255);o[z&~nd.binary_erosion(z|arm|(YY<=wy),E4)]=(*A_[1],255)
            for u in(.35,.62):
                w=lo+(hi-lo)*u;zz=z&(np.abs(U-w)<.028)&(YY>wy+5);o[zz]=(*A_[1],255)
            o[z&(YY==ah)]=(*A_[0],255)
            if d==4:
                for y,x in((wy+1,int(cx)-1),(wy+1,int(cx)+2),(wy+2,int(cx)-2),(wy+2,int(cx)+3),(wy+3,int(cx)-1),(wy+4,int(cx)-1),(wy+3,int(cx)+2),(wy+5,int(cx)+2)):o[y,x]=(*A_[2],255)
        o[vis&(YY==wy)]=(*(R4(fit['apron'])[3] if fit.get('apron') else R4(fit['belt'])[1] if fit.get('belt') else Q[0]),255)
    if fit.get('over') :                                             # cardigan: open at the front, whole behind
        Q=R4(fit['over']);sleeves(Q);g={0:np.abs(XX-67)<=3,1:(XX>=x0+1)&(XX<=x0+5),2:(XX<=61) if not fwd else XX<0,3:XX<0,4:XX<0}[d];z=(sh|br)&~g&(YY<=wy+3);shade(o,z,Q,(16,40,66));ed=nd.binary_dilation(g,E4)&z;o[ed]=(*Q[3],255);tl=(YY>=wy)&(YY<=wy+4)&(XX>=x0-1)&(XX<=x1+1)&~g&(o[...,3]>0)&~sk&~(ink&nd.binary_dilation(sk,E8));o[tl]=(*Q[2],255);o[tl&(YY==wy+4)]=(*Q[0],255);o[tl&(YY==wy+3)&(XX%2==0)]=(*Q[1],255)
    if fit.get('bib'):
        Q=R4(fit['bib']);z0=61 if d<3 else 65;bx={0:(61+W,73-W),1:(59,67),2:(70,77) if fwd else (58,62),3:(63+W,74-W),4:(61+W,73-W)}[d];z=(sh|br|(ink&~nd.binary_dilation(a[...,3]==0,E4)))&(XX>=bx[0])&(XX<=bx[1])&(YY>=z0+dy0-(2 if W else 0))&(YY<wy);o[z]=(*Q[2],255);t=np.where(z)[0].min() if z.any() else 0;o[z&(YY==t)]=(*Q[3],255);o[z&(XX==bx[1])]=(*Q[1],255)
        bl=(ink)&(YY>=wy-1)&(YY<=wy+2)&(XX>=x0)&(XX<=x1)&~nd.binary_dilation(sk,E8);o[bl]=(*Q[2],255);o[bl&(YY==wy+1)]=(*Q[1],255)
        if d in(0,1):
            px=(64,70) if d==0 else (60,64);pk=z&(XX>=px[0])&(XX<=px[1])&(YY>=t+2)&(YY<=t+6);o[pk&((YY==t+2)|(YY==t+6)|(XX==px[0])|(XX==px[1]))]=(*Q[1],255)
            for x in(bx[0],bx[1]):
                if z[t,x]:o[t,x]=(168,140,84,255)
    if fit.get('vest'):
        Q=R4(fit['vest']);v=np.abs(XX-fx)<=np.maximum(0,(63+dy0-YY)*.55+.6);z=tor&~v&(YY>=53+dy0);z|=(YY>=wy)&(YY<=wy+1)&(XX>=x0)&(XX<=x1)&~hands&(o[...,3]>0);o[z]=(*Q[2],255);o[z&nd.binary_dilation(v&(YY<63+dy0),E4)]=(*Q[1],255);o[z&(XX>=tm[1]-1)&(d!=2)]=(*Q[1],255);o[z&(YY==wy+1)]=(*Q[0],255)
        if d<2:
            b=z|v;o[(XX==fx)&(YY>=63+dy0)&(YY<=wy+1)]=(*K,255)
            for y in range(64+dy0,wy,3):o[y,fx-1]=(168,140,84,255)
        if d>2:o[z&(YY==wy-4)&(np.abs(XX-(67 if d==4 else 68))<=3)]=(*Q[1],255)
    if fit.get('coat'):                                              # jacket, duster, greatcoat: the skirt of it is made above
        Q=R4(fit['coat']);sleeves(Q);n0=62+dy0;keep=(np.abs(XX-fx)<=np.maximum(0,(n0-YY)*.5))&(YY<n0);keep|=bool(fit.get('open') and d<2)&(np.abs(XX-fx)<=2);z=tor&~keep;o[z]=(*Q[2],255);o[z&(XX==tm[1])&(d in(0,4))]=(*Q[1],255)
        if d<3:
            lp=z&(np.abs(XX-fx)<=np.maximum(0,(n0-YY)*.5)+2)&(YY<n0+1)&(YY>=53);o[lp]=(*Q[3],255);o[lp&(XX>fx)]=(*Q[1],255)
        if d in(0,1) and not fit.get('open'):
            o[(XX==fx)&(YY>=n0)&(YY<wy)]=(*K,255)
            for y in range(n0+2,wy,4):
                o[y,fx+2]=(*(Q[3] if not fit.get('double') else (168,140,84)),255)
                if fit.get('double') and tor[y,fx-3]:o[y,fx-3]=(168,140,84,255)
        if fit.get('double'):                                       # epaulettes
            for x_ in ((55,56,57,58),(76,77,78,79)) if d in(0,4) else ((71,72,73,74),) if d==1 else ((66,67,68,69),) if d==2 else ((56,57,58,59),):
                for x in x_:
                    ys=np.where(o[:,x,3]>0)[0];ys=ys[(ys>50)]
                    if len(ys):
                        y=[q for q in ys if tuple(o[q,x,:3])!=K];y=y[0] if y else 0
                        if y:o[y,x]=(*Q[3],255);o[y+1,x]=(*Q[0],255)
        if d==0:o[(XX==59+W)&(YY>=57+dy0)&(YY<wy)|(XX==75-W)&(YY>=57+dy0)&(YY<wy)]=(*K,255)
        o[(YY>=wy-1)&(YY<=wy+1)&(XX>=x0)&(XX<=x1)&~hands&(o[...,3]>0)&~nd.binary_dilation(hands,E8)]=(*Q[2],255)
        if fit.get('belt'):o[(YY==wy)&(XX>=x0)&(XX<=x1)&~hands&(o[...,3]>0)]=(*R4(fit['belt'])[1],255)
        u={0:.5,1:.3,3:.45,4:.5}.get(d)
        if u is not None and 'skirt' in fit and not(fit.get('open') and d<2):
            for y in range(wy+(1 if d<2 else 9),hem+1):
                r_=np.where(M[y])[0]
                if len(r_):
                    x=int(round(r_[0]+u*(r_[-1]-r_[0])));x=fx if d==0 else x
                    if vis[y,x]:o[y,x]=(*K,255)
    if fit.get('knit'):                                              # sweater: whole, ribbed at the hem
        Q=R4(fit['knit']);sleeves(Q);o[tor|sh&(np.abs(XX-67)<99)&tor]=(*Q[2],255);z=tor;o[z&(XX>=tm[1]-1)&(d!=2)]=(*Q[1],255);o[z&((YY-dy0)%5==0)&(XX%2==0)]=(*Q[1],255);b=(YY>=wy-1)&(YY<=wy+2)&(XX>=x0)&(XX<=x1)&~hands&(o[...,3]>0)&~nd.binary_dilation(hands,E8);o[b]=(*Q[1],255);o[b&(XX%2==0)]=(*Q[0],255)
    if fit.get('scrap'):                                             # a coat made of other coats: patches, big stitches, a plate on one shoulder
        PT=[('#6e2f28',0),('#5b6650',1),('#8a7650',2),('#3f4a58',3)];on_=(o[...,3]>0)&~(o[...,:3]==K).all(-1)&~hands
        SP={0:[(61,58,4,5),(69,63,5,6),(53,60,4,5),(62,69,6,5)],1:[(60,60,4,5),(64,67,6,5),(73,60,5,5),(60,72,4,4)],2:[(66,58,5,5),(62,70,5,5),(69,72,4,4),(58,62,3,5)],3:[(62,57,5,5),(68,64,5,6),(56,60,4,5),(63,71,5,4)],4:[(61,57,6,5),(69,64,5,6),(53,61,4,5),(62,70,5,5)]}[d]
        for (c_,j),(x,y,w,h_) in zip(PT,SP):
            Q=R4(c_);y+=dy0;z=on_&(XX>=x)&(XX<x+w)&(YY>=y)&(YY<y+h_)&(YY<=wy+6);o[z]=(*Q[2],255);o[z&((YY==y+h_-1)|(XX==x+w-1))]=(*Q[1],255);o[z&((YY==y)|(XX==x))&((XX+YY)%2==0)]=(196,184,150,255)
        PL=(1 if d in(0,1,2) else -1);a_=(o[...,3]>0)&(YY>=52)&(YY<=58+dy0)&{0:XX>=75,1:XX>=70,2:(XX>=64)&(XX<=74),3:XX<=61,4:XX<=59}[d];a_=a_&~(o[...,:3]==K).all(-1);S_=h('3c3f42 5c6064 7d8286 9a9fa1');shade(o,a_,S_,(15,45,80));o[a_&(YY==58+dy0)]=(*S_[0],255)
    if fit.get('bandolier'):
        t0,t1=54+dy0,wy-1;xa,xb={0:(73,61),1:(69,60),2:(65,59),3:(62,73),4:(61,73)}[d]
        if not fwd:
            for y in range(t0,t1+1):
                c_=xa+(xb-xa)*(y-t0)/(t1-t0)
                for x in range(int(round(c_))-1,int(round(c_))+2):
                    if o[y,x,3] and not (hands[y,x]):o[y,x]=(*(C['brown'][1] if x!=int(round(c_)) else (178,146,82) if y%2==0 else C['brown'][0]),255)
    if fit.get('gloves'):
        Q=R4('#6a5238') if fit['gloves']=='work' else R4('#3e3630')
        for m in cs:
            b=np.where(m)[0].max();z=m&(YY>=b-7)&((YY<=b) if fit['gloves']=='work' else (YY<=b-3));shade(o,z,Q,(18,45,85));o[z&(YY==b-7)]=(*Q[0],255)
    if fit.get('wrap'):                                              # poncho or cloak: one cloth hung over his shoulders and arms
        Q=R4(fit['wrap']);kind=fit.get('kind','cloak');low_=(88 if kind=='cloak' else 74)+min(dy0,2);A0=o[...,3]>0;l=r_=None;M2=np.zeros(A0.shape,bool);U2=np.zeros(A0.shape)
        core=np.where(A0[56:60].any(0))[0];cl,cr=core.min(),core.max();cc=(cl+cr)/2
        for y in range(52+dy0,low_+1):
            rr=np.where(A0[y])[0]
            if not len(rr):rr=np.array([l if l is not None else cl,r_ if r_ is not None else cr])
            a_,b_=max(rr.min(),int(cc-16 if d in(0,4) else cc-14)),min(rr.max(),int(cc+16 if d in(0,4) else cc+14))
            l=a_ if l is None else min(l,a_);r_=b_ if r_ is None else max(r_,b_)
            if kind=='cloak' and y>80 and y%4==0:l-=0;r_+=0
            M2[y,l:r_+1]=True;U2[y,l:r_+1]=(np.arange(l,r_+1)-l)/max(1,r_-l)
        if kind=='poncho':M2&=YY<=low_+3-np.abs(XX-cc)*.42
        else:
            M2&=~((YY==low_)&(XX%5==2));o[(YY<=low_)&(YY>=80)&~M2&False]=0
            if d<2:
                g_=np.abs(XX-(67 if d==0 else 62)-0)<=np.maximum(0,(YY-60-dy0)*.13);g_&=(YY>60+dy0);M2&=~g_
        if kind=='poncho':o[(YY>=54)&(YY<=low_-3)&~M2]=0
        else:
            lf=np.array([np.where(M2[y])[0].min() if M2[y].any() else 0 for y in range(112)])[:,None];rt=np.array([np.where(M2[y])[0].max() if M2[y].any() else 133 for y in range(112)])[:,None];o[(YY>=54)&(YY<=low_)&((XX<lf)|(XX>rt))]=0
        o[M2]=(*Q[2],255);bot=M2&~np.roll(M2,-1,0)
        for u,i,y0 in((.1,3,57),(.2,1,60),(.33,1,64),(.62,3,62),(.72,1,60),(.86,1,58),(.95,1,55)):
            z=M2&(np.abs(U2-u)<.021)&(YY>=y0+dy0);o[z]=(*Q[i],255)
        ed=M2&(np.roll(~M2,-1,1));o[ed]=(*Q[1],255);tp=M2&(YY<=54+dy0);o[tp]=(*Q[3],255)
        if kind=='poncho':
            for k_,cc_ in((5,fit.get('band','#b08a52')),(7,'#3a2c26')):
                line=M2&(np.abs((low_+3-np.abs(XX-cc)*.42)-YY-k_)<.6);o[line]=(*R4(cc_)[2],255)
        else:
            gap_=nd.binary_dilation(~M2,E4)&M2&(YY>61+dy0)&(np.abs(XX-(67 if d==0 else 62))<6)&(d<2);o[gap_]=(*Q[0],255)
        o[bot]=(*Q[0],255);up=np.roll(bot,-1,0)&M2;o[up]=(*Q[1],255)
        if d<2 and kind=='cloak':
            x_=67 if d==0 else 62;o[56+dy0,x_-1:x_+2]=(168,140,84,255)
    if fit.get('armband'):
        Q=R4(fit['armband']);xs=(75,83) if d in(0,4) else (70,82) if d==1 else (64,76) if d==2 else (52,61);z=(sh|br)&~tor&(XX>=xs[0])&(XX<=xs[1])&(YY>=61+dy0)&(YY<=64+dy0)&~hands
        if not(fit.get('_flip') and d in(2,)):o[z]=(*Q[2],255);o[z&(YY==64+dy0)]=(*Q[1],255)
    if fit.get('plates'):                                            # steel strapped over the chest
        S_=h('3c3f42 5a5e61 777c7f 969b9c');z=tor&(YY>=57+dy0)&(YY<=wy-2);o[z]=(*S_[2],255);o[z&((YY==57+dy0)|(XX==tm[0]))]=(*S_[3],255);o[z&((YY==wy-2)|(XX==tm[1])|(YY==63+dy0))]=(*S_[1],255);o[z&(YY==64+dy0)]=(*S_[3],255)
        for x in(tm[0]+2,tm[1]-2):
            for y in(60+dy0,67+dy0):
                if z[y,x]:o[y,x]=(*S_[0],255)
    o=ring(o);hd,col=(lady if fit.get('woman') else gent)(d,**fit['head'],S=fit.get('skin','own'))
    if fit.get('glasses'):hd=specs(hd.copy(),d)
    if fit.get('patch') and d<3 and not(d==2 and fit.get('_flip')):  # on his left eye, whichever way he is turned
        hd=hd.copy();e_={0:(69,72),1:(63,66),2:(59,62)}[d] if not(fit.get('_flip') and d==1) else (59,60)
        for x in range(e_[0],e_[1]+1):
            for y in(44,45,46):
                if hd[y,x,3]:hd[y,x]=(26,22,20,255)
        for x,y in {0:[(68,43),(67,42),(66,41),(65,40),(73,45)],1:[(62,43),(61,42),(67,45),(68,45)],2:[(63,45),(64,45),(65,45),(58,43)]}[d]:
            if hd[y,x,3] and tuple(hd[y,x,:3])!=K:hd[y,x]=(26,22,20,255)
    hd=hd.copy();shade(hd,col,R4(fit.get('collar') or fit['top']),(10,40,70));hd=np.roll(hd,(dy0,off[0]),(0,1));m=hd[...,3]>0;o[m]=hd[m]
    if fit.get('scarf'):                                             # wound round his neck, one end hanging
        Q=R4(fit['scarf']);dx_,dy_=off[0],dy0;xs={0:(60,74),1:(59,71),2:(58,70),3:(60,73),4:(60,74)}[d];t=np.zeros(m.shape,bool)
        for y in range(51,56):
            i_=1 if y in(51,55) else 0;t[y+dy_,xs[0]+i_+dx_:xs[1]+1-i_+dx_]=True
        if d<3:
            hx={0:70,1:64,2:60}[d]
            for y in range(56,65):t[y+dy_,hx+dx_:hx+3+dx_]=True
        elif d==3:
            for y in range(56,63):t[y+dy_,66+dx_:69+dx_]=True
        o[t]=(*Q[2],255);o[t&(YY==53+dy_)&(XX%3!=0)]=(*Q[1],255);o[t&(YY==51+dy_)]=(*Q[3],255);o[t&(YY==55+dy_)&(XX%2==0)]=(*Q[0],255);o[t&(YY>56+dy_)&(XX==({0:72,1:66,2:62,3:68}.get(d,0)+dx_))]=(*Q[1],255);e=nd.binary_dilation(t,E4)&~t&(YY>=51+dy_);o[e&(YY>55+dy_)]=(*K,255);o[e&(YY<=55+dy_)&(o[...,3]==0)]=(*K,255)
    k,n=nd.label(o[...,3]>0,E8);s=np.bincount(k.ravel());s[0]=0;o[(k>0)&(s[k]<14)]=0;return o
def view(dd,key,fit):
    d=dd if dd<5 else 8-dd;o=dressed(d,key,dict(fit,_flip=dd>4));return o[:,::-1] if dd>4 else o
H_=lambda hair,hc,beard='none',hat='none',tc='tan':dict(hair=hair,hc=hc,beard=beard,hat=hat,tc=tc)
COAT=((.2,1,.2),(.78,1,.3),(.93,1,0))
# the people of Warwick as the game already lists them (npcs/townsfolk.js): their own tops, hats and colours
TOWN=[('Amos Haskins','Farmer',dict(top='#8a7a62',bib='denim',low='denim',strap='denim',head=H_('short','grey','beard','widebrim','#7a6a4a'))),
('Opal Haskins','Produce',dict(woman=1,top='white',over='#5a3a3a',skirt='#4a4234',low='dark',hem=92,strap=None,belt='brown',head=H_('bun','grey',hat='bandana',tc='#6a5a3a'))),
('Abram Quill','Mayor',dict(top='#d8cfbd',coat='#3a3630',skirt='#3a3630',hem=88,flare=2,folds=COAT,low='#2a2a2a',boots='#2a2624',strap=None,collar='#d8cfbd',glasses=1,head=H_('short','white','mustache','bowler','#26262b'))),
('Brother Ezra','Preacher',dict(top='#d0c8b4',coat='#29292e',skirt='#29292e',hem=93,flare=3,folds=COAT,low='#2a2a2a',boots='#2a2624',strap=None,collar='#d0c8b4',head=H_('long','black','none','widebrim','#222226'))),
('Mae Dunaway','Barkeep',dict(woman=1,top='#d0c8b4',vest='#4a3226',low='#4a3f3a',skirt='#4a3f3a',hem=92,strap=None,skin='tan',head=H_('ponytail','black'))),
('Verity Lowell','Clothier',dict(woman=1,top='#6a5a4a',skirt='#6a5a4a',low='fair',hem=90,belt='maroon',strap=None,collar='#d8cfbd',skin='fair',head=H_('long','red'))),
('Merrit Shaw','Grocer',dict(top='#cfc6b2',vest='#3e4a3a',low='#4a4234',strap=None,head=H_('thinning','brown','mustache','flatcap','#5a3a2a'))),
('Anselm Boyd','Blacksmith',dict(top='#b8ad98',bib='#4a4a3e',low='#4a4a3e',strap='#4a4a3e',skin='tan',head=H_('buzz','black','beard','flatcap','#3a3a3e'))),
('Dale Ward','Carpenter',dict(top='#c8c0b0',coat='#5a4a36',skirt='#5a4a36',hem=77,flare=1,folds=((.93,1,0),),low='#3a3028',strap=None,collar='#c8c0b0',head=H_('messy','straw','none','flatcap','#6a5a3a'))),
('Mabel Ward','Laundress',dict(woman=1,top='#4e5a62',skirt='#4e5a62',low='dark',hem=93,apron='apron',strap=None,collar='white',head=H_('braid','brown')))]
if __name__=='__main__':
    S=4;w,hh=46,80;o=Image.new('RGB',(9*w*S,10*hh*S),(66,60,46))
    for r,(n,j,f) in enumerate(TOWN):
        for i,k in enumerate(KEYS):im=Image.fromarray(dressed(2,k,f)[26:106,44:90].copy()).resize((w*S,hh*S),0);o.paste(im,(i*w*S,r*hh*S),im)
    o.crop((0,0,o.width,o.height)).resize((o.width//2,o.height//2),0).save('/tmp/s0.png')
    # still: each of them front, three-quarter and behind, with the survivor for scale
    fo=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',17);fs=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',14)
    S=4;w,hh=54,78;W_=6;R=[('Your survivor','',None)]+TOWN;R=R[:6]+[R[0]]+R[6:]
    def cel(f,d,k):
        if f is None:c=cell('fists',f'{d if d<5 else 8-d}{k}');return c[:,::-1] if d>4 else c
        return view(d,k,f)
    lay=[(i%6,i//6) for i in range(12)]
    def page(fn):
        o=Image.new('RGB',(6*w*S,2*(hh*S+44)),(66,60,46));g=ImageDraw.Draw(o)
        for (x,y),(n,j,f) in zip(lay,R):
            c=fn(f);im=Image.fromarray(c[27:27+hh,67-w//2:67+w//2].copy()).resize((w*S,hh*S),0);X,Y=x*w*S,y*(hh*S+44);o.paste(im,(X,Y+42),im);g.text((X+w*S//2,Y+16),n,fill=(235,225,200),font=fo,anchor='mm');g.text((X+w*S//2,Y+34),j,fill=(170,160,140),font=fs,anchor='mm')
        return o
    F=[];D=[]
    for d in range(8):
        for i in range(8):F.append(page(lambda f:cel(f,d,f'w{i}')));D.append(95)
    mix=np.unique(np.concatenate([np.asarray(q).reshape(-1,3)[::3] for q in F[::5]]),axis=0);pal=Image.fromarray(mix[None].astype('uint8')).quantize(255,method=0,dither=0);F=[q.quantize(palette=pal,dither=0) for q in F];F[0].save('warwick_walking.gif',save_all=True,append_images=F[1:],duration=D,loop=0)
    A_=page(lambda f:cel(f,0,'i0'));B_=page(lambda f:cel(f,3,'i0'));A_.save('warwick_people.png');B_.save('/tmp/back.png')
