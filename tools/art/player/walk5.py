"""8-step walk + 4-step idle for the big-pixel survivor. Parts are bent by sliding whole pixel rows (never rotated), so pixels stay square."""
from v5 import *
CW_,CH_=58,82;GY=4                      # canvas; sprite rows start at GY
T=lambda c:(*c,255)
def arr(p):
    a=np.asarray(p).copy();o=np.zeros((CH_,CW_,4),'uint8');ox=CW_//2-round(cx_[id(p)]);o[GY:GY+a.shape[0],ox:ox+a.shape[1]]=a;return o,ox
def mid(p):
    a=np.asarray(p)[22:40,:,3];c=np.where(a.sum(0)>0)[0];return (c[0]+c[-1])/2
VW={'front':F[0],'side':F[1],'back':F[2],'front3':F3,'back3':B3}
cx_={id(p):mid(p) for p in VW.values()}
FWD={'front':(0,.32),'side':(-1,0),'back':(0,-.32),'front3':(-.72,.26),'back3':(-.72,-.26)}
R=lambda y0,y1,x0,x1:[(x,y) for y in range(y0,y1+1) for x in range(x0,x1+1)]
# arm masks and how to rebuild the body behind them, in sprite coordinates
SP={
'front':dict(arms=[(R(27,49,0,9),0),(R(27,49,26,34),1)],split=lambda x,y:0 if x<=17 else 1,fill=[(R(41,49,8,9),K),(R(41,49,26,27),K),(R(27,37,9,9),K),(R(27,37,26,26),K),(R(38,40,9,9),K),(R(38,40,26,26),K)]),
'back':dict(arms=[(R(27,49,0,8),0),(R(27,49,27,34),1)],split=lambda x,y:0 if x<=17 else 1,fill=[(R(41,49,8,8),K),(R(41,49,27,27),K),(R(27,37,8,8),K),(R(27,37,27,27),K),(R(38,40,8,8),K),(R(38,40,27,27),K)]),
'side':dict(arms=[(R(27,37,10,21)+R(38,49,9,17),0)],split=None,clear=R(38,49,18,21),fill=[(R(27,37,10,18),SHIRT[2]),(R(27,37,17,18),SHIRT[1]),(R(27,37,19,19),K),(R(38,38,9,17),K),(R(39,39,9,17),TR[0]),(R(40,40,9,17),K),(R(41,49,9,16),TR[2]),(R(41,49,15,16),TR[1]),(R(41,49,17,17),K),(R(38,40,18,18),K)]),
'front3':dict(arms=[(R(27,37,17,26)+R(38,49,15,24),1),(R(27,49,0,4),0)],split=lambda x,y:1 if x>=(12 if 61<=y<=65 else 10 if y>65 else 11) else 0,fill=[(R(27,37,17,21),SHIRT[2]),(R(27,37,20,21),SHIRT[1]),(R(27,37,22,22),K),(R(38,38,15,21),K),(R(39,39,15,20),TR[0]),(R(40,40,15,21),K),(R(39,39,21,21),K),(R(41,49,15,20),TR[2]),(R(41,49,19,20),TR[1]),(R(41,49,21,21),K),(R(27,48,5,5),K)]),
'back3':dict(arms=[(R(27,37,1,9)+R(38,49,1,9),0),(R(27,37,24,27)+R(38,48,22,27),1)],split=lambda x,y:0 if x<=14 else 1,fill=[(R(27,37,5,9),SHIRT[2]),(R(27,37,5,5),K),(R(38,38,5,9),K),(R(39,39,6,9),TR[0]),(R(40,40,5,9),K),(R(39,39,5,5),K),(R(41,49,6,9),TR[2]),(R(41,49,6,6),TR[1]),(R(41,49,5,5),K),(R(27,37,24,24),K),(R(38,49,22,22),TR[1]),(R(38,49,23,23),K)])}
NEAR={'side':0,'front3':1,'back3':0}
def split(v):
    p=VW[v];o,ox=arr(p);S=SP[v];body=o.copy();arms={}
    for pts,k in S['arms']:
        m=np.zeros_like(o)
        for x,y in pts:
            if 0<=x+ox<CW_:m[y+GY,x+ox]=o[y+GY,x+ox];body[y+GY,x+ox]=0
        arms[k]=m
    for x,y in S.get('clear',[]):body[y+GY,x+ox]=0
    for pts,c in S['fill']:
        for x,y in pts:body[y+GY,x+ox]=T(c)
    if v=='side':   # the sleeve's outer line is redrawn each frame, so it can swing clear of the back
        for y in range(27,38):
            for x in range(18,22):
                if tuple(arms[0][y+GY,x+ox,:3])==K:arms[0][y+GY,x+ox]=0
        for y in range(27,38):
            if arms[0][y+GY,10+ox,3]:arms[0][y+GY,10+ox]=T(SHIRT[0])
    top=body.copy();top[GY+41:]=0;low=body.copy();low[:GY+41]=0;legs={}
    if S['split'] is None:legs={0:low,1:low.copy()}
    else:
        for k in(0,1):legs[k]=np.zeros_like(low)
        for y in range(41,72):
            for x in range(p.width):
                if low[y+GY,x+ox,3]:legs[S['split'](x,y)][y+GY,x+ox]=low[y+GY,x+ox]
    return top,arms,legs
PARTS={v:split(v) for v in VW}
def whole_arm(v,near,far,dx):          # the far arm is a full arm behind the body, not just the sliver you see standing still
    a=PARTS[v][1][near];n=np.zeros_like(a)
    if dx<0:n[:,:dx]=a[:,-dx:]
    else:n[:,dx:]=a[:,:-dx]
    PARTS[v][1][far]=n
whole_arm('front3',1,0,-14);whole_arm('back3',0,1,17)
def stamp(d,s,y,x):
    if 0<=y<CH_ and 0<=x<CW_ and s[3]:d[y,x]=s
def limb(dst,src,y0,y1,yE,dx,dy,top,bulge=0,tilt=0,dark=1.,toe=-1,ease=1.):
    """rows y0..y1 stretch and slide from a fixed top (moved by `top`) to an end moved by (dx,dy); rows y1+1..yE (boot / hand) move as one piece."""
    n=(y1-y0+1)+dy-top;n=max(4,int(round(n)))
    S=src.copy()
    if dark<1:S[...,:3]=(S[...,:3]*dark).astype('uint8')
    for j in range(n):
        t=(j+.5)/n;sy=GY+y0+min(y1-y0,int(t*(y1-y0+1)));off=int(round(dx*t**ease+bulge*np.sin(np.pi*t)))
        for x in range(CW_):stamp(dst,S[sy,x],GY+y0+int(round(top))+j,x+off)
    if yE>y1:
        xs=np.where(S[GY+y1+1:GY+yE+1,:,3].any(0))[0]
        if len(xs)==0:return
        a,b=xs[0],xs[-1];base=GY+y0+int(round(top))+n-(GY+y1+1);off=int(round(dx))
        for x in range(a,b+1):
            u=(x-a)/max(1,b-a);u=u if toe<0 else 1-u     # 0 at the toe
            ly=int(round(tilt*(u if tilt>0 else -(1-u)))) if tilt else 0
            for y in range(GY+y1+1,GY+yE+1):
                Y=y+base-ly
                if Y>=0:stamp(dst,S[y,x],Y,x+off)
A_=[1,.5,0,-.5,-1,-.6,.15,.75];LF=[0,0,0,0,.5,3,3.4,1.4];KN=[0,.4,.4,0,.3,2.6,2.8,1];TL=[-1.2,0,0,0,2.6,2.6,.8,-.6];BOB=[1,1,0,0,1,1,0,0]
def frame(v,t,stride=7.,arm=5.):
    top,arms,legs=PARTS[v];fx,fy=FWD[v];o=np.zeros((CH_,CW_,4),'uint8');b=BOB[t%8];near=NEAR.get(v);lateral=abs(fx)
    phase={near if near is not None else 0:0,1-(near if near is not None else 0):4}
    def leg(k):
        i=(t+phase[k])%8;a=A_[i];far=near is not None and k!=near
        d=np.zeros_like(o);limb(d,legs[k],41,60,71,fx*a*stride,fy*a*stride-LF[i]*(1 if lateral>.3 else .9),b,bulge=fx*KN[i],tilt=TL[i]*lateral,dark=.74 if far and v=='side' else .86 if far else 1.)
        return d
    def armd(k):
        i=(t+phase[k]+4)%8;a=A_[i];far=near is not None and k!=near;d=np.zeros_like(o)
        limb(d,arms[k],27,37,49,fx*a*arm+(0 if lateral else (1 if k==0 else -1)*max(0,a*(1 if fy>0 else -1))*1.2),fy*a*arm*1.1-abs(a)*lateral*1.2+b,b,dark=.86 if far else 1.,ease=1.3)
        return d
    lay=[]
    if near is None:
        order=sorted((0,1),key=lambda k:A_[(t+phase[k])%8]*fy)
        lay=[leg(k) for k in order]
    else:lay=[leg(1-near),leg(near)]
    if near is not None and v!='side':
        far=armd(1-near);lay=[far]+lay
    if v=='side':     # the far arm shows in front of or behind the body
        i=t%8;a=A_[i];d=np.zeros_like(o);limb(d,arms[0],27,37,49,fx*a*arm,-abs(a)*1.2+b,b,dark=.7,ease=1.3);lay=[d]+lay
    tp=np.zeros_like(o);tp[b:]=top[:CH_-b] if b else top;lay.append(tp)
    if near is None:lay+=[armd(0),armd(1)]
    else:lay.append(armd(near))
    for l in lay:
        m=l[...,3]>0;o[m]=l[m]
    return Image.fromarray(outline(o))
def outline(o):
    q=o.copy();s=o[...,3]>0;kk=s&(o[...,0]==K[0])&(o[...,1]==K[1])&(o[...,2]==K[2])
    c=s&~kk&~((o[...,:3].astype(int).sum(2))<50);n=np.zeros_like(s);n[1:]|=c[:-1];n[:-1]|=c[1:];n[:,1:]|=c[:,:-1];n[:,:-1]|=c[:,1:]
    q[n&~s]=T(K);return q
def idle(v,t):
    o,_=arr(VW[v]);up=[0,1,1,0][t%4]
    if up:
        q=o.copy();q[GY-1:GY+32]=o[GY:GY+33];o=q
    return Image.fromarray(o)
WALK={v:[frame(v,t) for t in range(8)] for v in VW};IDLE={v:[idle(v,t) for t in range(4)] for v in VW}
if __name__=='__main__':
    s=3;o=Image.new('RGB',(8*CW_*s,5*CH_*s),(100,91,77))
    for r,v in enumerate(['front','front3','side','back3','back']):
        for t in range(8):
            q=WALK[v][t].resize((CW_*s,CH_*s),0);o.paste(q,(t*CW_*s,r*CH_*s),q)
    o.save('walk_sheet.png')
