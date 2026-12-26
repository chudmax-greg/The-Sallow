"""Sixteen different faces on the one head. Each is a list of features, drawn the same from the front, the angle and the side."""
from people import *
DK=(74,52,42);W_=(196,190,172);LIP=(134,76,64);LIP2=(168,104,88);RED=(190,126,100)
EYE={'gray':(120,124,116),'blue':(84,106,124),'brown':(78,54,38),'green':(88,104,74),'pale':(158,166,160)}
def base(o,d):
    """wipe his own features: plain skin, a lit forehead and nose side, shade at the edge and under the chin"""
    x0,x1={0:(61,73),1:(59,68),2:(57,65)}[d];h_=hd3.is_(o,HAIR)
    for y in range(39,52):
        for x in range(x0,x1+1):
            if not o[y,x,3]:continue
            if y<43 and h_[y,x]:continue
            if d==2 and x<{47:57}.get(y,58 if y<48 or y>49 else 59):continue
            if (o[y,x,:3]==K).all() and (y<43 or x==x0 and d==2):continue
            o[y,x]=(*SK[2],255)
    for y in range(44,51):
        if d==0:o[y,73]=(*SK[1],255)
    for x in range(x0,x1+1):
        if o[51,x,3] and not (o[51,x,:3]==K).all():o[51,x]=(*SK[1],255)
    return o
def draw(o,d,f,hairR,female):
    """built like the survivor's own face: a strong dark brow, dark eyes with one light pixel, clean skin, one shadow under the nose"""
    g=lambda k,v=None:f.get(k,v)
    def p(x,y,c,over=False):
        if 0<=y<112 and (o[y,x,3] or over) and not (y<43 and hd3.is_(o[y:y+1,x:x+1],HAIR)[0,0]):o[y,x]=(*(c if isinstance(c,tuple) else SK[c-1]),255)
    L_=sum(hairR[0])/3;B0=hairR[0] if L_<55 else (74,64,54);B1=hairR[1] if L_<55 else (112,102,88)
    if L_<34:B0,B1=(30,24,22),(52,42,38)
    ec=EYE[g('eye','brown')];b,nose,mouth,jaw,lid=g('brow','flat'),g('nose','mid'),g('mouth','flat'),g('jaw','square'),g('lid','dark')
    # one near eye and one far eye from each side. x of the inner corner, which way is out, width
    E={0:[(64,-1,3,1),(70,1,3,1)],1:[(63,1,3,1),(60,-1,2,0)],2:[(59,1,3,1)]}[d]
    for q,(x,s,n,_) in enumerate(E):
        X=[x+s*i for i in range(n)];W=X+[X[-1]+s] if n==3 else X
        if not female:
            sh={'dark':1,'open':2,'tired':1}[lid]
            for z in X:p(z,44,sh)
            for z,c in zip(X,(K,ec,K) if n==3 else (ec,K)):p(z,45,c)
            for z in X:p(z,46,2)
            if lid=='tired':p(X[0],46,1);p(X[1] if n==3 else X[0],46,1)
            if lid=='open':p(X[-1],46,3)
        else:
            for z in X:p(z,44,K)
            seq=((WHT,ec,K) if d==0 or q else (ec,WHT,K)) if lid in('dark','open','tired') else (K,ec,K)
            for z,c in zip(X,seq if n==3 else (ec,K)):p(z,45,c)
            if lid=='tired':[p(z,46,2) for z in X]
        # brow
        i_=range(len(W))
        if b=='flat':[p(z,43,B0 if not female else B1) for z in W]
        elif b=='heavy':[(p(z,43,B0),p(z,42,B1)) for z in W]
        elif b=='thin':[p(z,43 if not female else 42,B1) for z in X]
        elif b=='angled':[p(z,43 if i<2 else 42,B0) for i,z in enumerate(W)]
        elif b=='arched':[p(z,42 if i in(1,2) else 43,B1) for i,z in enumerate(W)]
        elif b=='sad':[p(z,42 if i==0 else 43,B0 if not female else B1) for i,z in enumerate(X)]
    # nose: lit down the middle, one shadow under it
    if d==0:
        w={'small':(67,),'mid':(66,67),'broad':(66,67,68),'long':(66,67),'bent':(66,67)}[nose];y0={'small':46,'mid':44,'broad':45,'long':43,'bent':43}[nose]
        for y in range(y0-1,47):
            for x in w:p(x+(1 if nose=='bent' and y>44 else 0),y,4)
        for x in {'small':(66,67),'mid':(66,67,68),'broad':(65,66,67,68),'long':(66,67,68),'bent':(67,68,69)}[nose]:p(x,47,NS if not female else 2)
        if nose=='bent':p(68,44,2);p(68,45,2)
    elif d==1:
        for y in range(46 if nose=='small' else 44,48):p(61,y,4)
        if nose!='small':p(60,46,4);p(60,47,4)
        p(60,48,NS if not female else 2);p(61,48,NS if not female else 2)
        if nose in('broad','long','bent'):p(58,47,3,True)
        if nose in('long','bent'):p(58,46,3,True)
        if nose=='broad':p(62,48,NS)
    else:
        if nose in('long','broad','bent'):p(56,47,3,True);p(57,46,3,True)
        if nose=='bent':p(57,45,3,True)
        if nose=='broad':p(58,48,1)
    # mouth
    c0=(56,38,30)
    M={'flat':([(x,50,c0) for x in range(65,69)],[(x,50,c0) for x in(59,60,61)],[(59,50,c0),(60,50,c0)]),'wide':([(x,50,c0) for x in range(64,71)],[(x,50,c0) for x in(59,60,61,62)],[(59,50,c0),(60,50,c0),(61,50,c0)]),
       'down':([(x,50,c0) for x in range(65,70)]+[(64,51,1),(70,51,1)],[(59,50,c0),(60,50,c0),(61,50,c0),(62,51,1)],[(59,50,c0),(60,50,c0),(61,51,1)]),'smirk':([(65,50,c0),(66,50,c0),(67,50,c0),(68,50,c0),(69,49,c0)],[(59,50,c0),(60,50,c0),(61,49,c0)],[(59,50,c0),(60,49,c0)]),
       'lips':([(66,49,LIP),(67,49,LIP),(68,49,LIP),(66,50,LIP2),(67,50,LIP2),(68,50,LIP2)],[(59,49,LIP),(60,49,LIP),(59,50,LIP2),(60,50,LIP2)],[(59,49,LIP),(59,50,LIP2)]),
       'full':([(x,49,LIP) for x in range(65,70)]+[(66,50,LIP2),(67,50,LIP2),(68,50,LIP2)],[(59,49,LIP),(60,49,LIP),(61,49,LIP),(59,50,LIP2),(60,50,LIP2)],[(59,49,LIP),(60,49,LIP),(59,50,LIP2)]),
       'red':([(65,49,(130,48,44)),(66,49,(130,48,44)),(67,49,(130,48,44)),(68,49,(130,48,44)),(69,49,(130,48,44)),(66,50,(160,68,60)),(67,50,(160,68,60)),(68,50,(160,68,60))],[(59,49,(130,48,44)),(60,49,(130,48,44)),(61,49,(130,48,44)),(59,50,(160,68,60)),(60,50,(160,68,60))],[(59,49,(130,48,44)),(60,49,(130,48,44)),(59,50,(160,68,60))]),
       'thin':([(x,50,LIP) for x in range(65,70)],[(59,50,LIP),(60,50,LIP),(61,50,LIP)],[(59,50,LIP),(60,50,LIP)])}[mouth][d]
    for x,y,c in M:p(x,y,c)
    # at most a mark or two, one shade off the skin
    SC=(218,180,158)
    P_={'gaunt':([(62,48,2),(62,49,2),(63,50,2),(72,48,2),(72,49,2),(71,50,2),(62,47,2),(72,47,2)],[(65,48,2),(65,49,2),(64,50,2),(66,47,2)],[(62,48,2),(62,49,2),(61,50,2)]),
        'folds':([(64,49,2),(63,50,2),(70,49,2),(71,50,2)],[(62,49,2),(63,50,2)],[(61,49,2),(62,50,2)]),'lines':([(65,41,2),(66,41,2),(67,41,2),(68,41,2),(69,41,2)],[(61,41,2),(62,41,2),(63,41,2)],[(59,41,2),(60,41,2)]),
        'freckles':([(63,47,2),(65,47,2),(69,47,2),(71,47,2)],[(63,47,2),(65,47,2)],[(60,47,2),(62,47,2)]),'rosy':([(62,47,RED),(63,47,RED),(71,47,RED),(72,47,RED)],[(64,47,RED),(65,47,RED)],[(61,47,RED),(62,47,RED)]),
        'scar':([(71,41,SC),(71,42,SC),(71,43,SC),(71,46,SC),(71,47,SC)],[(65,41,SC),(65,42,SC),(65,43,SC),(65,46,SC),(65,47,SC)],[(61,42,SC),(61,43,SC),(61,46,SC),(61,47,SC)]),
        'stubble':([(x,51,1) for x in range(62,73)]+[(62,50,2),(63,50,2),(71,50,2),(72,50,2),(62,49,2),(72,49,2)]+[(64,49,2),(70,49,2)],[(x,51,1) for x in range(60,68)]+[(64,50,2),(65,50,2),(66,50,2),(66,49,2)],[(x,51,1) for x in range(59,65)]+[(62,50,2),(63,50,2),(63,49,2)]),
        'pencil':([(65,49,c0),(66,49,c0),(68,49,c0),(69,49,c0)],[(59,49,c0),(61,49,c0)],[(59,49,c0),(60,49,c0)]),'mole':([(70,49,c0)],[(62,48,c0)],[(61,48,c0)])}
    for k in g('marks',()):
        for x,y,c in P_[k][d]:p(x,y,c)
    # the jaw
    clr=lambda x,y:o.__setitem__((y,x),(0,0,0,0))
    if jaw in('narrow','round','pointed') and d==0:
        T={'round':{51:1},'narrow':{50:1,51:1},'pointed':{49:1,50:1,51:2}}[jaw]
        for y,t in T.items():
            for i in range(t):
                for x in(60+i,74-i):clr(x,y)
            p(60+t,y,K,True);p(74-t,y,K,True)
        for i in range(T[51]):
            for x in(60+i,74-i):clr(x,52)
    if jaw=='pointed' and d==1:clr(58,51);p(59,51,K)
    if jaw=='wide' and d==0:
        for y in(48,49,50,51):p(60,y,3 if y<51 else 2,True);p(74,y,2,True);p(59,y,K,True);p(75,y,K,True)
        for x in(60,74):p(x,52,K,True)
    if jaw in('strong','wide') and d:p(58,50,3,True);p(58,51,2,True);p(57,51,K,True) if d==2 else None;p(58,52,K,True)
    if jaw=='long':
        r=range(62,73) if d==0 else range(59,67) if d==1 else range(59,65)
        for x in r:p(x,52,2,True);p(x,53,K,True)
        if d==0:[p(x,52,K,True) for x in(61,73)]
        else:p(58,52,K,True);p(r[-1]+1,52,K,True)
    return o
WHT=(186,180,162);NS=(128,94,72)
MEN={'Veteran':dict(brow='heavy',lid='dark',eye='pale',nose='mid',mouth='down',jaw='strong',marks=('scar','stubble')),
'Scarecrow':dict(brow='thin',lid='tired',eye='pale',nose='long',mouth='flat',jaw='pointed',marks=('gaunt',)),
'Bulldog':dict(brow='heavy',lid='dark',eye='brown',nose='broad',mouth='down',jaw='wide',marks=()),
'Brawler':dict(brow='angled',lid='dark',eye='blue',nose='bent',mouth='wide',jaw='strong',marks=('stubble',)),
'Farmhand':dict(brow='flat',lid='open',eye='blue',nose='broad',mouth='smirk',jaw='round',marks=('freckles',)),
'Gambler':dict(brow='arched',lid='dark',eye='green',nose='mid',mouth='smirk',jaw='pointed',marks=()),
'Greenhorn':dict(brow='sad',lid='open',eye='brown',nose='mid',mouth='flat',jaw='narrow',marks=()),
'Preacher':dict(brow='flat',lid='tired',eye='gray',nose='long',mouth='flat',jaw='long',marks=('gaunt',))}
LADIES={'Widow':dict(brow='sad',lid='tired',eye='gray',nose='small',mouth='lips',jaw='narrow',marks=('gaunt',)),
'Nurse':dict(brow='thin',lid='dark',eye='brown',nose='small',mouth='lips',jaw='round',marks=()),
'Drifter':dict(brow='angled',lid='narrow',eye='green',nose='mid',mouth='full',jaw='pointed',marks=('scar',)),
'Matron':dict(brow='flat',lid='dark',eye='blue',nose='small',mouth='lips',jaw='wide',marks=('rosy',)),
'Homesteader':dict(brow='flat',lid='dark',eye='blue',nose='small',mouth='full',jaw='round',marks=('freckles',)),
'Schoolmarm':dict(brow='thin',lid='narrow',eye='gray',nose='mid',mouth='thin',jaw='narrow',marks=()),
'Grandmother':dict(brow='thin',lid='narrow',eye='blue',nose='small',mouth='thin',jaw='round',marks=('folds',)),
'Barmaid':dict(brow='arched',lid='dark',eye='green',nose='small',mouth='red',jaw='round',marks=('mole',))}
def headx(d,face,hair,hc,beard='none',hat='none',tc='tan',S='own',glasses=0):
    HCR=HC[hc] if hc in HC else R4(hc);o=hd3.full(hd3.head,d,hair).copy();fem=face in LADIES;f=(LADIES if fem else MEN)[face]
    if d<=3:
        q=hd3.full(hd3.beard,d,'none');m=q[...,3]>0;o[m]=q[m]
    sc=(o[...,3]>0)&(o[...,0]>210)&(YY>=38)&(YY<=48);o[sc]=(*SK[2],255);col=(o[...,3]>0)&(YY>=51)&np.any([(o[...,:3]==q).all(-1) for q in((192,174,140),(168,149,118),(136,117,89),(109,92,72))],0)
    if d<3:base(o,d)
    hr=hd3.is_(o,HAIR);
    if d<3:hr&=~((YY>=43)&(XX>={0:61,1:59,2:57}[d])&(XX<={0:73,1:65,2:62}[d]))
    H0=o.copy();
    if hr.any():shade(o,hr,HCR,(15,55,88))
    if d<3:
        z=~hr;t=H0.copy();draw(t,d,dict(f,jaw='square') if beard=='beard' else f,HCR,fem);ch=(t!=H0).any(-1)&~hr;o[ch]=t[ch]
    sk=hd3.is_(o,SK);skin(o,sk,S);col&=o[...,3]>0
    if beard in('beard','mustache') and d!=4:
        q=hd3.full(hd3.beard,d,beard);bm=hd3.is_(q,HAIR);ik=(q[...,3]>0)&isK(q);t=o.copy();t[bm]=q[bm];shade(t,bm,HCR,(8,52,92));t[ik]=(*K,255);o=t;col&=~(bm|ik)
    if hat!='none':
        q,cutm=hd3.full(hd3.hat,d,'bowler' if hat=='helmet' else hat);q=q.copy();cutm=cutm.copy()
        if hat=='helmet':                                            # a shallow steel bowl with a wide flat brim
            cutm|=q[...,3]>0;ys=np.where(q[...,3]>0)[0];y0,y1=ys.min(),ys.max();q[y0+4:y1-3]=np.concatenate([q[y0:y0+3],q[y0+6:y1-4]],0)[:y1-3-y0-4] if False else q[y0+4:y1-3];n_=q.copy();n_[:]=0;keep_=[y for y in range(y0,y1+1) if y not in(y0+4,y0+6,y0+8)];n_[y1+1-len(keep_):y1+1]=q[keep_];q=n_
            br_=np.where(q[y1-3:y1+1,:,3]>0)
            for y in range(y1-3,y1):
                x=np.where(q[y,:,3]>0)[0]
                if len(x)>20:
                    a_,b_=x.min(),x.max();e1,e2=q[y,a_+1].copy(),q[y,b_-1].copy();q[y,a_-2:a_+1]=e1;q[y,b_:b_+3]=e2;q[y,a_-3]=(*K,255);q[y,b_+3]=(*K,255)
            o[(YY<y1-2)&(o[...,3]>0)&(YY<43)&(q[...,3]==0)&hd3.is_(hd3.full(hd3.head,d,hair),HAIR)&(YY<y1-3)]=0
        o[cutm]=0
        if hat=='hood' and d in(0,1,2):
            z=(o[...,3]>0)&(YY<42)&(q[...,3]==0);o[z]=(*R4(tc)[0],255)
            if d==1:o[(o[...,3]>0)&(XX<61)&(YY<45)&(q[...,3]==0)&(XX<59)]=(*R4(tc)[0],255)
        ht=hd3.is_(q,HAT);shade(q,ht,R4(tc),(18,50,88));m=q[...,3]>0;o[m]=q[m];col&=~(cutm|m)
    o=ring(o)
    if glasses:o=specs(o,d)
    return o,col&(o[...,3]>0)
import people as PP
def _hd(d,face=None,S='own',**k):return headx(d,face,S=S,**k)
PP.gent=PP.lady=lambda d,hair,hc,beard='none',hat='none',tc='tan',S='own',glasses=0,face='Veteran':headx(d,face,hair,hc,beard,hat,tc,S)
FACE_OF={'Amos Haskins':'Preacher','Opal Haskins':'Grandmother','Abram Quill':'Bulldog','Brother Ezra':'Scarecrow','Mae Dunaway':'Barmaid','Verity Lowell':'Homesteader','Merrit Shaw':'Gambler','Anselm Boyd':'Brawler','Dale Ward':'Farmhand','Mabel Ward':'Nurse'}
for n,j,f in TOWN:f['head']['face']=FACE_OF[n]
if __name__=='__main__':
    fo=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',18);fs=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',14);BG=(66,60,46)
    m_=lambda t,l='#4a4234',**k:dict(top=t,low=l,strap=None,**k);w_=lambda t,**k:dict(woman=1,top=t,skirt=t,low='dark',hem=92,strap=None,**k)
    L=[('Veteran','short','grey','own',m_('#77704f')),('Scarecrow','messy','straw','fair',dict(top='#7c453b',bib='denim',strap='denim',low='denim')),('Bulldog','buzz','brown','own',m_('#a89576',vest='#3a3a3e')),('Brawler','short','black','tan',m_('#83807a')),
    ('Farmhand','thick','red','fair',dict(top='#a89576',bib='#4a4a3e',strap='#4a4a3e',low='#4a4a3e')),('Gambler','thinning','black','own',dict(top='#d0c8b4',coat='#3a3630',skirt='#3a3630',hem=88,flare=2,folds=COAT,low='dark',strap=None,collar='#d0c8b4')),('Greenhorn','messy','brown','fair',m_('#74818a')),('Preacher','thinning','white','own',dict(top='#d0c8b4',coat='#29292e',skirt='#29292e',hem=92,folds=COAT,low='dark',strap=None,collar='#d0c8b4')),
    ('Widow','bun','black','fair',w_('#2f2c30')),('Nurse','long','brown','own',w_('#8f8c82',apron='apron')),('Drifter','ponytail','straw','own',dict(woman=1,top='#5e5a48',low='#4a3a2a',strap=None)),('Matron','bun','grey','fair',w_('#6a5a4a',apron='apron')),
    ('Homesteader','braid','red','fair',w_('#525c4a')),('Schoolmarm','bun','brown','own',dict(woman=1,top='white',over='#3e4a46',skirt='#4a4234',low='dark',hem=92,strap=None,belt='brown')),('Grandmother','bun','white','fair',dict(woman=1,top='#8a7a62',over='#5a3a3a',skirt='#3a3a3e',low='dark',hem=93,strap=None)),('Barmaid','long','black','tan',dict(woman=1,top='#d0c8b4',vest='#4a3226',skirt='#4a3f3a',low='dark',hem=92,strap=None))]
    for q in L:q[4]['head']=dict(hair=q[1],hc=q[2],face=q[0]);q[4]['skin']=q[3]
    S=6;w,hh=31,40;o=Image.new('RGB',(4*(3*w*S+16),4*(hh*S+36)),BG);g=ImageDraw.Draw(o)
    for i,q in enumerate(L):
        X=(i%4)*(3*w*S+16)+8;Y=(i//4)*(hh*S+36);g.text((X+6,Y+8),q[0],fill=(235,225,200),font=fo)
        for d in range(3):c=dressed(d,'i0',q[4]);im=Image.fromarray(c[27:27+hh,52:52+w].copy()).resize((w*S,hh*S),0);o.paste(im,(X+d*w*S,Y+34),im)
    o.save('faces16.png')
    S=4;w,hh=54,78;R=[('Your survivor','',None)]+TOWN;R=R[:6]+[R[0]]+R[6:];o=Image.new('RGB',(6*w*S,2*(hh*S+44)),BG);g=ImageDraw.Draw(o)
    for i,(n,j,f) in enumerate(R):
        c=cell('fists','0i0') if f is None else dressed(0,'i0',f);im=Image.fromarray(c[27:27+hh,67-w//2:67+w//2].copy()).resize((w*S,hh*S),0);X,Y=(i%6)*w*S,(i//6)*(hh*S+44);o.paste(im,(X,Y+42),im);g.text((X+w*S//2,Y+16),n,fill=(235,225,200),font=fo,anchor='mm');g.text((X+w*S//2,Y+34),j,fill=(170,160,140),font=fs,anchor='mm')
    o.save('warwick_new_faces.png')
