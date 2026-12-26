"""The dead on the survivor's own template: his body, head shape, hair, beards and hats, four flat shades a material."""
import sys;sys.argv=['x'];sys.path.insert(0,'/home/claude/work/rc')
import re,json,pickle,numpy as np
from scipy import ndimage as nd
from PIL import Image,ImageDraw,ImageFont
from util import cell
import hd3
from hd3 import compose,HAIR,SK,HAT,K
E4=nd.generate_binary_structure(2,1);E8=np.ones((3,3),bool);YY,XX=np.mgrid[0:112,0:134]
SAL=[(66,54,50),(101,89,75),(138,126,102),(170,158,126),(194,183,150)];BR=[(58,40,48),(84,60,68),(112,84,88),(138,110,106)]
P=json.loads(re.search(r'HERO_PARTS=(\{.*?\});',open('/home/claude/sallow/The_Sallow/src/js/characters/player-art.js').read()).group(1))
N=pickle.load(open('N.pkl','rb'));A3=pickle.load(open('A3.pkl','rb'))
h=lambda s:[tuple(int(c[i:i+2],16) for i in(0,2,4)) for c in s.split()]
C={'cream':h('5a5243 7c725c 9f9478 bdb194'),'white':h('62625e 85857e a7a79c c3c2b4'),'blue':h('2f3a46 425160 58697a 70828f'),'denim':h('28323e 394757 4d5d6f 647687'),'rust':h('41251f 5c352b 784a3b 91604c'),
 'green':h('2f3a2c 44523e 5c6b51 768466'),'brown':h('33241b 4a3528 634938 7c5f4a'),'dark':h('1f1d1f 2f2c2e 423e40 575254'),'grey':h('37373a 4e4f52 696a6c 85868a'),'tan':h('4c3a28 6b5339 8a6e4d a68a64'),'straw':h('5d4727 836739 a88850 c7a86c'),
 'olive':h('34321f 4b4730 645f43 7e7859'),'maroon':h('351d20 4c2b2e 653b3d 7d5050'),'boot':h('2a1f19 40302a 58443a 725a4b'),'apron':h('6c6352 8f856d b1a689 cbc0a2')}
HC={'black':h('19171a 28252a 3a363b 4e494d'),'brown':h('2b1f18 432e23 5c3f2f 775441'),'grey':h('45433f 65625c 86827a a5a095'),'white':h('6d6a62 918d82 b3aea0 cfcabb'),'straw':h('4a3a25 6d5636 8f744b ad9164'),'red':h('3c2018 5b3022 7b4430 975a40')}
lum=lambda a:a[...,:3]@np.array([.299,.587,.114])
def part(a):
    v=(a[...,0].astype(int)<<16)|(a[...,1].astype(int)<<8)|a[...,2];o=np.full(a.shape[:2],'',dtype='<U10')
    for k,cs in P.items():o[np.isin(v,cs)&(a[...,3]>0)]=k
    return o
def shade(a,m,R,q=(18,50,86)):
    l=lum(a);t=np.percentile(l[m],q) if m.any() else(0,0,0);k=np.digitize(l,t)
    for i in range(4):a[m&(k==i)]=(*R[i],255)
import normal as NM
_f={}
def face(kind):
    """the approved gaunt faces, straight on, as they were drawn (feet on row 104, so 1 row lower than his)"""
    if kind not in _f:_f[kind]=NM.paint_head(NM.cut(kind,0),kind,0)
    return _f[kind]
def cloth(o,m,R,folds=(),light=()):
    """a flat garment: middle shade, darker folds and edges, a little light"""
    o[m]=(*R[2],255);e=m&~nd.binary_erosion(m,E4);o[m&nd.binary_dilation(~m,E4)&(XX>67)]=(*R[1],255)
    for x in folds:o[m&(XX==x)]=(*R[1],255)
    for x in light:o[m&(XX==x)]=(*R[3],255)
def ring(o):
    a=o[...,3]>0;s=a&~(o[...,:3]==K).all(-1);r=nd.binary_dilation(s,E4)&~a;o[r]=(*K,255);return o
def headof(hair,beard,hat,fc,hc,tc,bald=0):
    c=compose(hair,beard,hat,0);a=c[...,3]>0;o=c.copy();sk=a&hd3.is_(c,SK+[(224,178,151),(224,178,150)]);hr=a&hd3.is_(c,HAIR);ht=a&hd3.is_(c,HAT);bare_=compose(hair,'none',hat,0);bd=hr&~hd3.is_(bare_,HAIR)&(YY>=46)
    hr&=~((XX>=61)&(XX<=73)&(YY>=42)&~bd);rest=a&~hr&~ht&~(o[...,:3]==K).all(-1);l=lum(c);k=np.digitize(l,(90,125,150,185))
    for i in range(5):o[rest&(k==i)]=(*SAL[i],255)
    f=face(fc);fa=f[...,3]>0;fi=~(f[...,:3]==K).all(-1);box=(XX>=61)&(XX<=73)&(YY>=40)&(YY<=(51 if fc!='screamer' else 53));g=np.roll(f[:,8:142],2 if fc=='withered' else 0,0);ga=g[...,3]>0
    hairish=np.isin(g[...,0],[33,50,70,40,62,86,52,78,108])&~(g[...,:3]==K).all(-1)&np.isin(g[...,2],[26,37,51,22,33,45,48,70,96])
    top=np.where((rest|(o[...,:3]==K).all(-1))&box&a,1,0).astype(bool)&~ht&~hr
    use=box&ga&~hairish&~ht&~bd&~(hr&(YY<44))&((YY>=42)|rest);o[use]=g[use];o[box&hairish&ga&~ht&~bd&~hr&(YY>=42)]=(*SAL[2],255)
    if hr.any():shade(o,hr,HC[hc],(15,55,88))
    if ht.any():shade(o,ht,C[tc],(18,50,88))
    o[(YY==52)&(XX>=61)&(XX<=73)&(o[...,3]>0)&(fc!='screamer')]=(*K,255)
    if bald:                                                       # hair coming out in patches
        r=np.random.RandomState(bald);n=nd.gaussian_filter(r.rand(112,134),1.5);z=hr&~bd&(n>np.percentile(n[hr],80));o[z]=(*SAL[2],255);o[z&nd.binary_dilation(hr&~z,E4)]=(*SAL[1],255)
    return ring(o)
ink=lambda o,m:o.__setitem__(m,(*K,255))
def bodyof(shirt='cream',pants='brown',boots='boot',strap='brown',wear=(),hands=0,**w):
    c=cell('fists','0i0').copy();c[:53]=0;p=part(c);keys=set(p.ravel());o=c.copy();sk=(p=='skin');neckv=(XX>=62)&(XX<=72)&(YY<=59);
    arm=(XX<=58)|(XX>=76)
    # his skin gone sallow, the fingertips bruised
    l=lum(c);k=np.digitize(l,(90,125,150,185))
    for i in range(5):o[sk&(k==i)]=(*SAL[i],255)
    hand=arm&(YY>=70)&(YY<=80)&sk
    if hands:
        for i in range(4):o[hand&(YY>=74)&(np.digitize(l,(90,120,150))==i)]=(*[(28,24,28),(43,35,40),(60,48,54),(72,56,64)][i],255)
        o[hand&(YY>=72)&(YY<74)]=(*BR[1],255);o[hand&(YY==71)]=(*BR[3],255)
    else:
        for i in range(4):o[hand&(YY>=77)&(np.digitize(l,(90,120,150))==i)]=(*BR[i],255)
    m={k_:p==k_ for k_ in keys};top=np.zeros(p.shape,bool)
    for k_ in keys:
        if k_ and 'shirt' in k_:top|=m[k_]
    legs=np.zeros(p.shape,bool)
    for k_ in keys:
        if k_ in('pants','patch'):legs|=m[k_]
    legs|=(YY>=70)&(YY<=93)&(~arm|(YY>80))&~sk&~(o[...,:3]==K).all(-1)&(o[...,3]>0)
    foot=(YY>=94)&(o[...,3]>0)&~(o[...,:3]==K).all(-1);st=(YY<70)&(YY>=52)&(o[...,3]>0)&~top&~sk&~(o[...,:3]==K).all(-1);tear=sk&(YY<69)&~neckv;top|=tear
    shade(o,top,C[shirt],(16,40,62));shade(o,foot,C[boots] if boots!='bare' else SAL[1:],(20,50,86));shade(o,legs,C[pants] if pants!='bare' else SAL[1:],(25,55,88))
    edge=(YY<70)&(YY>=53)&~arm&(o[...,:3]==K).all(-1)&nd.binary_dilation(st,E8)
    if strap:shade(o,st,C[strap],(30,60,95))
    else:
        o[st|((XX>=58)&(XX<=76)&(YY>=54)&(YY<=69)&~sk&(edge))]=(*C[shirt][2],255);o[(XX==59)&(YY>=58)&(YY<70)|(XX==75)&(YY>=58)&(YY<70)]=(*K,255)
    A=o.copy()                                                      # for putting his arms back over a skirt or a coat
    armz=arm&(YY>=53)&(YY<=81)&(o[...,3]>0);armz&=(YY<70)|sk|((o[...,:3]==K).all(-1)&nd.binary_dilation(sk&(YY>=70),E8))
    def skirt(R,y0,hem,w0,w1,folds,light=()):
        t=np.clip((YY-y0)/(hem-y0),0,1);hw=np.round(w0+(w1-w0)*t);m=(np.abs(XX-67)<=hw)&(YY>=y0)&(YY<=hem);jag=(YY==hem)&(XX%5==1);m&=~jag;o[(YY>=y0)&(YY<=hem)&~armz]=0;cloth(o,m&~armz,R);
        for x in folds:
            xx=np.round(67+(x-67)*(w0+(w1-w0)*t)/w1);o[m&~armz&(XX==xx)&(YY>y0+3)]=(*R[1],255)
        for x in light:
            xx=np.round(67+(x-67)*(w0+(w1-w0)*t)/w1);o[m&~armz&(XX==xx)&(YY>y0+5)&(YY<hem-3)]=(*R[3],255)
        o[m&~armz&(YY>=hem-1)]=(*R[1],255);o[m&~armz&(YY>=hem-1)&(XX%4==0)]=(*R[0],255);return m
    if 'bib' in wear:
        R=C[pants];b=(XX>=61)&(XX<=73)&(YY>=61)&(YY<=70);o[(YY>=69)&(YY<=72)&(XX>=60)&(XX<=74)]=(*R[2],255);o[b]=(*R[2],255);o[b&((YY==61)|(XX==61)|(XX==73))]=(*R[3],255);pk=(XX>=64)&(XX<=70)&(YY>=63)&(YY<=67);o[pk&((YY==63)|(YY==67)|(XX==64)|(XX==70))]=(*R[1],255);o[(YY==72)&(XX>=60)&(XX<=74)]=(*R[1],255)
        for x in(61,73):o[60:62,x]=(*C['straw'][3],255)
        ink(o,(YY==60)&(XX>62)&(XX<72))
    if 'vest' in wear:
        R=C[w['vest']];t=(XX>=59)&(XX<=75)&(YY>=53)&(YY<=71)&(o[...,3]>0);v=np.abs(XX-67)<=np.maximum(0,(63-YY)*.55+.6);z=t&~v;o[z]=(*R[2],255);o[z&((XX==60)|(XX==74)|((XX==67+3)&(YY>64)))]=(*R[1],255);o[z&(np.abs(XX-67)<=np.maximum(0,(63-YY)*.55+.6)+1)&(YY<63)]=(*R[1],255);ink(o,(XX==67)&(YY>=63)&(YY<=71));ink(o,((XX==59)|(XX==75))&(YY>=57)&(YY<=71));
        for y in(64,67,70):o[y,66]=(*C['straw'][2],255)
        o[(YY==71)&t&(np.abs(XX-67)>1)]=(*R[0],255)
    if 'dress' in wear:
        R=C[w['dress']];tt=(o[...,3]>0)&(YY<70)&~(o[...,:3]==K).all(-1)&~sk;shade(o,top|tt&~arm,R,(16,40,70));o[(YY>=52)&(YY<=54)&(np.abs(XX-67)<=5)&~sk&(o[...,3]>0)]=(*C['white'][2],255);skirt(R,69,w.get('hem',93),8,13,(57,61,64,70,73,77),(59,75));o[(YY==69)&(np.abs(XX-67)<=8)]=(*R[0],255)
        if 'apron' in wear:
            Q=C['apron'];ap=(YY>=70)&(YY<=w.get('hem',93)-5)&(np.abs(XX-67)<=5+(YY-70)*.13);o[ap]=(*Q[2],255);o[ap&((np.abs(XX-67)>=4+(YY-70)*.13))]=(*Q[1],255);o[ap&(XX==65)&(YY>74)]=(*Q[1],255);o[ap&(XX==70)&(YY>77)]=(*Q[1],255);o[(YY==69)&(np.abs(XX-67)<=8)]=(*Q[3],255);o[ap&(YY==w.get('hem',93)-5)]=(*Q[0],255)
            for y,x in((79,67),(80,67),(80,68),(81,68),(84,66)):o[y,x]=(*C['tan'][1],255)
    if 'cardigan' in wear:
        R=C[w['cardigan']];z=(o[...,3]>0)&(YY>=53)&(YY<=74)&~(o[...,:3]==K).all(-1)&~(sk&(arm))&(np.abs(XX-67)>3)&(~((YY>69)&arm));shade(o,z&(YY<70),R,(16,40,70));o[z&(YY>=70)]=(*R[1],255)
    if 'coat' in wear:
        R=C[w['coat']];tt=(o[...,3]>0)&(YY<70)&~(o[...,:3]==K).all(-1);keep=np.abs(XX-67)<=np.maximum(0,(62-YY)*.5);z=tt&~keep;shade(o,z&arm,R,(16,40,72));o[z&~arm]=(*R[2],255);ink(o,((XX==59)|(XX==75))&(YY>=57)&(YY<70));hem=w.get('hem',90);m=skirt(R,69,hem,8,w.get('flare',12),(58,63,72,76),());ink(o,(XX==67)&(YY>=62)&(YY<=hem))
        lp=(np.abs(XX-67)<=np.maximum(0,(62-YY)*.5)+2)&~keep&(YY<=63)&(YY>=53);o[lp]=(*R[3],255);o[lp&(XX>67)]=(*R[1],255)
        for y in range(65,min(hem,82),5):o[y,69]=(*R[3],255)
        o[(YY==76)&(np.abs(np.abs(XX-67)-5)<=1)]=(*R[0],255)
        if 'tie' in wear:o[(np.abs(XX-67)<=(YY>55)*.5)&(YY>=54)&(YY<=61)]=(*C['maroon'][1],255);o[54:56,66:69]=(*C['maroon'][1],255)
        cuff=arm&(YY>=68)&(YY<70)&~(o[...,:3]==K).all(-1)&(o[...,3]>0);o[cuff]=(*R[1],255);sl=arm&(YY>=70)&(YY<=73)&sk;o[sl]=(*R[2],255);o[sl&(YY==73)]=(*R[1],255)
    if 'shawl' in wear:
        R=C[w['shawl']];z=(YY>=53)&(YY<=71)&(np.abs(XX-67)<=6+(YY-52)*.9)&(np.abs(XX-67)<=16)&(YY<=71-np.abs(np.abs(XX-67)-8)*.35);cloth(o,z,R);o[z&((XX+YY)%6==0)&(XX<67)]=(*R[1],255);o[z&((XX-YY)%6==0)&(XX>67)]=(*R[1],255);o[z&(XX==67)]=(*R[0],255);fr=nd.binary_dilation(z,E4)&~z&(YY>62);o[fr&(XX%2==0)]=(*R[3],255)
    return ring(o)
def widen(o,cols,low=(60,61,62,62,63,71,72,73,73,74)):
    """a heavier man: arms and belly wider above, the legs wider below, outlines left one pixel thick"""
    r=[]
    for y0,y1,cs in((0,82,cols),(82,112,low)):
        q=o[y0:y1]
        for x in sorted(cs,reverse=True):q=np.concatenate([q[:,:x],q[:,x:x+1],q[:,x:]],1)
        r.append(q)
    q=np.concatenate(r,0);l=len(cols)//2;return ring(q[:,l:l+134].copy())
def person(head,body,dx=0,dy=2,wide=None,droop=1):
    o=bodyof(**body)
    if wide:o=widen(o,wide)
    if droop:                                                       # one shoulder hangs lower than the other
        z=o[:,76 if not wide else 80:].copy();q=o[:,76 if not wide else 80:];q[1:82]=z[:81];q[53]=0;f=(z[82:]);q[82:]=f
    h_=np.roll(headof(**head),(dy,dx),(0,1));m=h_[...,3]>0;o[m]=h_[m];k,n=nd.label(o[...,3]>0,E8);s=np.bincount(k.ravel());s[0]=0;o[(k>0)&(s[k]<12)]=0;return o
F=lambda hair,beard='none',hat='none',fc='blackhand',hc='brown',tc='tan',bald=0:dict(hair=hair,beard=beard,hat=hat,fc=fc,hc=hc,tc=tc,bald=bald)
CAST=[('Farmhand',lambda:person(F('messy',hc='brown',bald=3),dict(shirt='cream',pants='denim',strap='denim',wear=('bib',)),-1)),
('Farm wife',lambda:person(F('bun',fc='withered',hc='grey',bald=5),dict(shirt='blue',strap=None,boots='boot',pants='dark',wear=('dress','apron'),dress='blue',hem=94),-2)),
('Big farmer',lambda:person(F('bald'),dict(shirt='white',pants='denim',strap='denim',wear=('bib',)),0,3,[54,55,60,62,63,71,72,74,78,79])),
('Laborer',lambda:person(F('short',beard='mustache',hat='flatcap',hc='black',tc='tan'),dict(shirt='tan',pants='olive',strap=None,wear=('vest',),vest='dark'),1)),
('Old-timer',lambda:person(F('thinning',beard='beard',fc='withered',hc='white'),dict(shirt='white',pants='brown',strap='brown'),-2,3)),
('Undertaker',lambda:person(F('thinning',fc='withered',hc='black'),dict(shirt='white',pants='dark',boots='dark',strap=None,wear=('coat','tie'),coat='dark',hem=81,flare=10),1)),
('Widow',lambda:person(F('long',hat='hood',fc='withered',hc='white',tc='maroon'),dict(shirt='brown',strap=None,pants='dark',wear=('dress','shawl'),dress='brown',shawl='grey',hem=96),-2,4)),
('Scarecrow',lambda:person(F('messy',hat='widebrim',hc='straw',tc='straw'),dict(shirt='rust',pants='denim',strap='denim',wear=('bib',)),2)),
('Overcoat',lambda:person(F('short',hat='fedora',hc='black',tc='dark'),dict(shirt='white',pants='dark',strap=None,wear=('coat',),coat='brown',hem=92,flare=13),0)),
('Sleeper',lambda:person(F('messy',fc='screamer',hc='grey',bald=9),dict(shirt='cream',pants='bare',boots='bare',strap=None,wear=('dress',),dress='cream',hem=88),1,1)),
('Schoolteacher',lambda:person(F('long',hc='red',bald=2),dict(shirt='green',pants='bare',strap=None,wear=('dress','cardigan'),dress='green',cardigan='maroon',hem=90),-1)),
('Black hands',lambda:person(F('messy',hc='black',bald=7),dict(shirt='blue',pants='brown',strap='brown',hands=1),-1))]
if __name__=='__main__':
    S=7;w,hh=46,78;fo=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',22);R=[(n,f()) for n,f in CAST];pickle.dump(R,open('folk.pkl','wb'));R=[('Your survivor',cell('fists','0i0'))]+R;R+=[('Your survivor',cell('fists','0i0'))];cols=7
    o=Image.new('RGB',(cols*w*S,2*(hh*S+40)),(66,60,46));g=ImageDraw.Draw(o)
    for i,(n,c) in enumerate(R):
        X=i%cols*w*S;Y=i//cols*(hh*S+40);im=Image.fromarray(c[28:28+hh,67-w//2:67+w//2].copy()).resize((w*S,hh*S),0);o.paste(im,(X,Y+34),im);g.text((X+w*S//2,Y+20),n,fill=(235,225,200),font=fo,anchor='mm')
    o.save('townsfolk_on_your_template.png')
