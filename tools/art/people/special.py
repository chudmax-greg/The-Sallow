"""First ideas for the special dead, seen from the front: the same body, bent into something else."""
from dead import *
def limb(o,pts,w,R,back=False):
    """an arm or a finger through these points, w either side, lit from the left"""
    D=np.full((112,134),99.);S_=np.zeros((112,134))
    for (x0,y0),(x1,y1) in zip(pts,pts[1:]):
        dx,dy=x1-x0,y1-y0;L=max(1e-6,dx*dx+dy*dy);t=np.clip(((XX-x0)*dx+(YY-y0)*dy)/L,0,1);ex,ey=XX-x0-t*dx,YY-y0-t*dy;d=np.hypot(ex,ey);b=d<D;D[b]=d[b];S_[b]=(ex+ey*.6)[b]
    e=(D>w)&(D<=w+1.05);z=D<=w;o[e]=(*K,255);k=np.digitize(S_,(-w*.35,w*.35));
    for i in range(3):o[z&(k==i)]=(*R[[3,2,1][i]],255)
    return z
def claw(o,x,y,dx,dy,R,n=4,L=5,spread=1.6):
    """a stiff hand: thin separate fingers"""
    for i in range(n):
        q=(i-(n-1)/2)*spread;m=np.hypot(dx,dy);ux,uy=dx/m,dy/m;a=(x-uy*q,y+ux*q);t=np.linspace(0,L+(i%2),12)
        for v in t:
            X,Y=int(round(a[0]+ux*v)),int(round(a[1]+uy*v));o[Y,X]=(*R[2 if v<L*.6 else 1],255)
def noarms(o):
    """take his hanging arms off, leaving the shoulders. Whatever they hung in front of is trouser or skirt"""
    r=o.copy();sk=np.any([(o[...,:3]==q).all(-1) for q in SAL+BR],0)&(o[...,3]>0);out=(XX<=57)|(XX>=77);r[out&(YY>=59)&(YY<=84)]=0
    z=sk&(YY>=70)&(YY<=84)&((XX<=60)|(XX>=74));cl=(o[...,3]>0)&~sk&~isK(o)&(YY>=74)&(YY<=84)
    c=o[cl&(XX>62)&(XX<72)];r[z&~out]=c[len(c)//2] if len(c) else (*K,255)
    for x,y0 in((58,59),(76,59)):r[y0:72,x]=(*K,255)
    return ring(r)
SK4=[SAL[0],SAL[1],SAL[2],SAL[3]];INK4=[(20,17,20),(30,25,29),(44,36,42),(60,48,56)]
def scratcher():
    f=dict(top='#7a705c',strap=None,low='#4a4238',legs='ragged',tank=1,head=dict(hair='thinning',hc='brown',face='Scarecrow',beard='none',hat='none'));o=corpse(0,'i0',f,Z_(51,'gouged','shut',patch=70,stoop=3))
    o=noarms(o);Q=SK4;SC=(92,50,42)
    limb(o,[(56,58),(50,69),(57,75),(69,72)],2.3,Q);claw(o,70,72,1,.1,Q,4,4)                     # one arm held out along his belly
    limb(o,[(78,58),(83,67),(75,68)],2.3,Q);[o.__setitem__((slice(68,75),x),(*(Q[3] if x%2 else K),255)) for x in range(65,73)];o[75,65:73:2]=(*BR[0],255);limb(o,[(76,68),(71,68)],2,Q)                      # the other digging into it
    for i,(x,y) in enumerate(((54,71),(57,74),(60,73),(63,73),(66,72),(52,66),(53,63))):
        for k in range(3):
            if (o[y+k-1,x+(k==2),:3]!=K).any() and o[y+k-1,x+(k==2),3]:o[y+k-1,x+(k==2)]=(*SC,255)
    for x,y in((63,38),(64,39),(65,40),(70,37),(70,38),(71,39),(71,40),(66,58),(67,59),(68,60),(64,60),(65,61)):
        if o[y+3,x,3] and tuple(o[y+3,x,:3])!=K:o[y+3,x]=(*SC,255)
    return o
def seized():
    """seen from the side, or it doesn't read: bolt upright, head wrenched back, arms curled up to the chest"""
    f=dict(top='#8a8068',vest='#3a3833',low='#3a3630',strap=None,head=dict(hair='short',hc='black',face='Preacher',beard='none',hat='none'));z=Z_(60,'pin','teeth',patch=14,stoop=0,holes=0);keep=zhead
    global zhead_
    import dead as DD
    DD.zhead=lambda *a,**k:(np.zeros((112,134,4),'uint8'),np.zeros((112,134),bool))
    try:o=corpse(2,'i0',f,z)
    finally:DD.zhead=keep
    sk=np.any([(o[...,:3]==q).all(-1) for q in SAL+BR],0)&(o[...,3]>0);lo=np.array(R4(dull('#3a3630')));m=nd.binary_dilation(sk&(YY>=66)&(YY<=86),E8)&(o[...,3]>0)&(YY>=69)
    in_=m&(XX>=60)&(XX<=73);o[m]=0;o[in_]=(*lo[2],255);o[in_&(XX>=71)]=(*lo[1],255);o=ring(o)
    r=o.copy()                                                      # chest pushed out, the back bowed
    for y in range(52,70):r[y]=np.roll(o[y],-int(round(2*np.sin((y-52)/18*np.pi))),0)
    o=r
    limb(o,[(66,57),(66,49)],3.4,SK4)                               # throat
    for y in range(47,56):o[y,64]=(*SAL[4],255);o[y,67]=(*SAL[1],255)
    hd,_=zhead(2,'Preacher','short','black',look=z,seed=60,patch=14);hd=hd.copy();hd[52:]=0;im=np.asarray(Image.fromarray(hd).rotate(-62,Image.NEAREST,center=(66,48))).copy();im=np.roll(im,(-4,1),(0,1));m=im[...,3]>0;o[m]=im[m]
    sl=R4(dull('#8a8068'))
    limb(o,[(66,59),(68,68)],3.1,sl);limb(o,[(67,70),(56,62)],2.1,SK4)
    for i,(x,y) in enumerate(((55,62),(53,63),(56,64))):
        for k in range(5):o[y+k,x-(k>2)]=(*SAL[3 if k<3 else 1],255)
        o[y+5,x-1]=(*BR[0],255)
    o=ring(o);return o
def caller():
    f=dict(woman=1,top='#a89c84',skirt='#a89c84',low='dead',hem=94,strap=None,boots='#a89c84',head=dict(hair='long',hc='#5e564a',face='Widow',beard='none',hat='none'));o=corpse(0,'i0',f,Z_(71,'pin','slack',patch=34,stoop=3,holes=2))
    S=SAL
    # the jaw has come right down, the cheeks stretched after it
    for y in range(50,65):
        t=(y-50)/14;w=4.6-1.6*max(0,t-.55)*2.2
        for x in range(58,77):
            d=abs(x-67)
            if d<=w+1.2:o[y,x]=(*K,255)
            if d<=w:o[y,x]=(*(S[1] if x>67 else S[2]),255)
            if d<=w-1.3 and 50<=y<=61:o[y,x]=(18,12,14,255)
            if d<=w-1.3 and 58<=y<=60:o[y,x]=(70,40,46,255)
    o[65,64:71]=(*K,255)
    for x in(64,66,68,70):o[51,x]=(190,178,144,255)
    for x in(65,67,69):o[61,x]=(170,158,126,255)
    for a,b in((62,65),(69,72)):                                    # eyes with no lids left
        for x in range(a,b+1):
            for y in(47,48,49):o[y,x]=(*((214,206,178) if x in(a+1,a+2) or y==48 else BR[0]),255)
        o[48,a+1]=(*K,255)
    ft=(YY>=95)&(o[...,3]>0)&~isK(o);l=lum(o);g=np.digitize(l,np.percentile(l[ft],(25,55,88)));
    for i in range(4):o[ft&(g==i)]=(*SAL[[0,1,2,3][i]],255)
    return o
def burning():
    f=dict(top='#7a705c',strap=None,low='#3f3830',legs='ragged',head=dict(hair='thinning',hc='black',face='Brawler',beard='none',hat='none'));z=Z_(83,'milk','teeth',patch=75,stoop=2,holes=0,black=1)
    o=corpse(0,'i0',f,z);R=R4(dull('#7a705c'));t=np.any([(o[...,:3]==q).all(-1) for q in R],0)&(o[...,3]>0)&(YY<72)
    # stripped to the waist: chest and ribs instead of the shirt
    b=(YY>=54)&(YY<70)&(XX>=50)&(XX<=84)&(o[...,3]>0)&~((np.abs(XX-67)<8)&(YY<58)&(isK(o)))&~((np.abs(XX-67)<9)&(YY<56));edge=nd.binary_dilation(o[...,3]==0,E4);b&=~edge;o[b]=(*SAL[3],255);o[b&(XX>71)]=(*SAL[2],255)
    for x in(59,75):o[58:70,x]=(*K,255)
    o[58:69,67]=(*SAL[2],255)
    for y in(60,63,66):
        for k in range(2,7):o[y+(k>4),67-k]=(*SAL[1],255);o[y+(k>4),67+k]=(*SAL[0+(k>4)],255)
    o[57,61:66]=(*SAL[1],255);o[57,69:74]=(*SAL[1],255)
    n=rnd(84,2.0);n2=rnd(85,1.0);sk=np.any([(o[...,:3]==q).all(-1) for q in SAL],0)&(o[...,3]>0)
    up=np.clip((YY-50)/26,0,1)*.55*(np.abs(XX-67)>8)+.18*(YY>84)                                   # it climbs from the hands and feet
    red=sk&(n+up>.62);o[red]=np.where((lum(o)>140)[red][:,None],np.array([[142,82,68,255]]),np.array([[104,56,50,255]])).astype('uint8')
    ch=sk&(n+up>.8);o[ch]=(*INK4[2],255);o[ch&(n2>.55)]=(*INK4[1],255)
    ft=(YY>=94)&(o[...,3]>0)&~isK(o);l=lum(o);g=np.digitize(l,np.percentile(l[ft],(25,55,88)))
    for i in range(4):o[ft&(g==i)]=(*INK4[i],255)
    return o
def housewife():
    f=bare(dict(woman=1,top='#5a4e48',skirt='#5a4e48',low='dark',hem=93,apron='apron',strap=None,collar='#b8ad98',head=dict(hair='bun',hc='brown',face='Homesteader',beard='none',hat='none')))
    o=corpse(0,'i0',f,Z_(96,'closed','shut',patch=8,stoop=3,holes=0));
    hd=o[24:58].copy();hd[(YY[24:58]>=57)]=0;o=noarms(o);sl=R4(dull('#5a4e48'));W=[(92,88,78),(128,122,106),(168,161,142),(198,191,170)]
    for s in(-1,1):
        X=lambda x:67+s*x
        limb(o,[(X(9.5),60),(X(11),67)],2.6,sl);limb(o,[(X(11),69),(X(7),73)],2.0,SK4)
    # the bowl she is still mixing in, long dried out
    B=[(48,33,24),(74,52,37),(101,73,50),(128,95,66)]
    limb(o,[(75,60),(70,70)],.6,B)                                  # spoon
    for y,w in zip(range(70,81),(11,11,11,10.5,10,9,8,7,6,5,4)):
        for x in range(54,81):
            d=abs(x-67)
            if d<=w+1:o[y,x]=(*K,255)
            if d<=w and y<80:o[y,x]=(*(B[3] if y==71 else B[1] if x>72 or y>77 else B[2]),255)
    for x in range(57,78):o[69,x]=(*K,255);o[70,x]=(*(W[0] if x%4 else (44,40,36)),255)
    o[70,56]=o[70,78]=(*B[3],255)
    for x0 in(56,75):                                               # floury fingers over the rim
        for x in range(x0,x0+4):
            for y in range(69,75):o[y,x]=(*(W[3] if (x-x0)%2==0 else W[1]),255)
            o[75,x]=(*K,255)
    # head sunk right down, loose hair over nearly all of the face
    m=np.zeros((112,134),bool);full=np.zeros_like(o);full[24:58]=hd;H=R4(dull(HC['brown'],.35,.8));r=np.random.RandomState(7)
    for x in range(60,75):
        L=54+r.randint(-3,3)
        if x in(70,71):L=44
        for y in range(38,L):
            if full[y,x,3] and not isK(full[y:y+1,x:x+1])[0,0] or (full[y,x,3] and 43<y<50):full[y,x]=(*H[(0,1,2,1,1)[(x*3+y//5)%5]],255)
    full[48,70]=(206,198,168,255);full[48,71]=(*K,255);full[47,70:72]=(*K,255);full[49,70:72]=(*BR[1],255)
    full=np.roll(ring(full),2,0);m=(full[...,3]>0)&(np.abs(XX-67)<=11)&(YY<=57);o[m]=full[m]
    return o
SP=[('The Scratcher',scratcher),('The Caller',caller),('The Praying Man',seized),('The Burning Man',burning),('The Housewife',housewife)]
if __name__=='__main__':
    S=9;w,hh=46,82;o=Image.new('RGB',(5*w*S,hh*S+40),(66,60,46));g=ImageDraw.Draw(o);fo=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',24)
    for i,(n,fn) in enumerate(SP):
        v=ring(fn());im=Image.fromarray(v[25:107,67-w//2:67+w//2].copy()).resize((w*S,hh*S),0);o.paste(im,(i*w*S,40),im);g.text((i*w*S+w*S//2,24),n,fill=(235,225,200),font=fo,anchor='mm')
    o.save('/tmp/sp.png')
