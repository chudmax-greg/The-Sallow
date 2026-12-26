from turn import *
import turn
R_=2688/2576
F_={ # face points, arm lines (cuff to wrist), belt x
0:[([(390,160),(322,165),(450,125),(405,225)],[(298,350,290,420),(510,345,515,410)],408),([(925,190),(985,145)],[(865,355,868,440),(1080,345,1083,420)],965),([(1605,150),(1545,130),(1675,165),(1580,215)],[(1475,345,1470,410),(1670,345,1685,425)],1570),([(2200,215),(2140,185),(2262,185),(2195,262)],[(2080,360,2078,430),(2285,355,2290,425)],2190),
 ([(405,900),(335,870),(470,870),(405,955)],[],395),([(1000,880),(943,850),(1065,885),(985,940)],[(850,900,840,850),(1095,1075,1130,1130)],965),([(1590,920),(1512,865),(1655,865)],[(1560,1085,1610,1140),(1685,1000,1715,1050)],1548),([(2190,820),(2130,850),(2250,850),(2190,875)],[(2060,1030,2010,1075),(2280,1030,2330,1075)],2175)],
1:[([(285,180),(348,145),(340,215)],[(260,365,245,425),(435,360,435,420)],355),([(865,215),(920,180),(915,250)],[(845,390,835,450),(1005,380,1000,445)],955),([(1505,165),(1565,135),(1550,215)],[(1480,360,1460,420),(1645,350,1645,410)],1585),([(2125,215),(2185,170),(2170,255)],[(2115,365,2108,435),(2270,355,2265,425)],2215),
 ([(290,910),(350,875),(330,960)],[(240,980,165,1000),(370,1005,290,1030)],410),([(890,920),(958,885),(955,965)],[(785,930,760,880),(1080,1055,1100,1125)],985),([(1470,940),(1530,890),(1530,970)],[(1415,1080,1370,1130),(1700,1015,1740,1065)],1615),([(2310,840),(2360,870),(2262,885)],[(2145,940,2080,960),(2265,1000,2190,1035)],2240)],
2:[([(330,160),(392,138),(375,190)],[(437,345,437,410)],435),([(855,195),(897,165),(910,215)],[(985,345,985,410),(912,360,908,400)],980),([(1420,160),(1482,138),(1470,185)],[(1540,345,1535,410)],1540),([(2050,200),(2087,165),(2105,210)],[(2150,350,2145,415),(2082,370,2078,420)],2160),
 ([(330,890),(390,868),(365,935)],[(320,940,220,945),(350,985,250,1005)],465),([(860,895),(912,873),(905,920)],[(1080,860,1085,820),(935,1080,930,1140)],1015),([(1435,950),(1488,915),(1500,975)],[(1455,1065,1370,1120),(1695,1020,1715,1075)],1625),([(2190,840),(2245,870),(2195,885)],[(2085,955,2010,985),(2130,1005,2050,1040)],2155)],
3:[([(255,165),(270,145)],[(270,355,255,400),(447,325,452,380)],370),([(850,190),(870,165)],[(890,370,870,425),(1075,340,1080,400)],1000),([(1480,165),(1492,145)],[(1505,340,1480,390),(1675,330,1672,390)],1600),([(2085,205),(2105,180)],[(2130,375,2110,425),(2310,345,2315,400)],2235),
 ([(250,885),(262,870),(240,850)],[(250,925,200,920),(200,980,140,985)],390),([(888,870),(900,855)],[(825,880,810,830),(1085,1040,1110,1085)],985),([(1455,925),(1458,905)],[(1435,1045,1380,1065),(1705,1025,1725,1070)],1620),([(2205,845),(2240,835),(2205,885)],[(2110,1005,2055,1045),(2320,1060,2370,1100)],2178)],
4:[([(400,185),(330,135),(465,130)],[(300,350,295,415),(508,350,510,420)],405),([],[(875,370,870,435),(1092,350,1095,415)],995),([(1600,175),(1680,150)],[(1490,345,1485,405),(1700,345,1700,405)],1592),([(2110,170),(2260,165)],[(2068,355,2065,420),(2290,350,2292,410)],2185),
 ([(325,875),(460,875)],[(280,895,270,880),(515,890,520,880)],395),([(880,905),(995,835)],[(870,1065,835,1120),(1110,860,1105,825)],995),([(1540,870),(1650,940)],[(1450,1025,1410,1085),(1655,1065,1650,1080)],1558),([(2145,870),(2275,905)],[(2050,1050,2010,1085),(2280,1060,2340,1095)],2165)],
5:[([(215,215),(262,165),(270,230)],[(248,375,225,445),(320,375,295,445)],342),([(735,310),(782,250),(790,310)],[(770,460,765,520),(835,460,820,535)],920),([(1215,380),(1250,325),(1290,370)],[(1295,475,1255,535),(1340,490,1295,550)],1480),([(1840,590),(1900,560),(1925,575)],[(1920,640,1850,645)],2170),
 ([(355,840),(408,865),(365,885)],[(235,945,170,950),(270,985,205,1005)],200),([(910,960),(955,995)],[(795,985,755,955),(780,1045,735,1030)],600),([(1540,1250),(1555,1300),(1500,1270)],[(1370,1340,1300,1340)],1130),([(2365,1250),(2380,1300),(2320,1270)],[(2180,1340,2115,1340)],1950)]}
def figs(f):
    im=np.asarray(Image.open(f'w{f}.jpg').convert('RGB'));H,W=im.shape[:2];a=im.astype(int);m=~((a[...,1]>a[...,0]+14)&(a[...,1]>a[...,2]+8)&(a.sum(-1)>130));m=cv2.morphologyEx(m.astype('uint8'),cv2.MORPH_OPEN,np.ones((3,3),'uint8'))
    k,lb,st,ce=cv2.connectedComponentsWithStats(m);L=[i for i in range(1,k) if st[i,4]>40000];top=sorted([i for i in L if st[i,1]+st[i,3]<H*.52],key=lambda i:ce[i][0]);bot=sorted([i for i in L if i not in top],key=lambda i:ce[i][0]);o={}
    for q,i in enumerate(top+bot):x,y,w,h=st[i,:4];o[q]=(im[y:y+h,x:x+w],lb[y:y+h,x:x+w]==i,x,y)
    assert len(o)==8,(f,len(o));return o
def color(f,i,F):
    p,m,x0,y0=F[i];a=p.astype(float);l=a@np.array([.299,.587,.114]);H,W=l.shape;PX=(np.arange(W)[None]+x0)/R_+np.zeros((H,1));PY=(np.arange(H)[:,None]+y0)/R_+np.zeros((1,W));face,arms,belt=F_[f][i]
    # the white glint in the sockets goes
    hole=cv2.dilate(((l>120)&(cv2.blur(l.astype('float32'),(31,31))<62)).astype('uint8'),np.ones((9,9),'uint8'))>0;a[hole&m]=(14,12,10);l=a@np.array([.299,.587,.114]);R,G,B=a[...,0],a[...,1],a[...,2];br=B/(R+1)
    k,lb,st,ce=cv2.connectedComponentsWithStats((m&(l>62)&(R-B>12)).astype('uint8'),connectivity=4);b_=np.where(st[:,4]>250,np.arange(k),0)[lb];_,ix=nd.distance_transform_edt(b_==0,return_indices=True);near=b_[ix[0],ix[1]]
    S=set()
    for x,y in face:
        n=near[min(H-1,max(0,int(y*R_-y0))),min(W-1,max(0,int(x*R_-x0)))]
        if st[n,4]<24000:S.add(n)
    neut=(R-B<=13)
    sk=np.isin(near,list(S))&m&(l>30)&~(neut&(l<95));FX,FY=face[0] if face else (925,160);fc=np.hypot(PX-FX,PY-FY)<115;sk&=fc;armk=np.zeros_like(m)
    for x1,y1,x2,y2 in arms:
        vx,vy=x2-x1,y2-y1;n=np.hypot(vx,vy);t=((PX-x1)*vx+(PY-y1)*vy)/n;d=np.abs((PX-x1)*vy-(PY-y1)*vx)/n;z=(t>-12)&(t<n+30)&(d<(15 if f==3 and i<4 and x1==arms[-1][0] else 31 if i<4 else 40))&m
        big=[c for c in np.unique(near[z]) if st[c,4]>11000 and (z&(near==c)).sum()<.35*(near==c).sum()];y=z&~np.isin(near,big)&(l>30)&~(neut&(l<80))
        if y.sum()<.35*(z&(l>30)).sum():y=z&(l>30)&~(neut&(l<80))&(d<31)
        sk|=y;armk|=y
    lying=f==5 and i in(3,7,6)
    o=a.copy();mu=130.;t=np.clip(112+(l-mu)*1.1,34,182);o[sk]=np.stack([t+2,t*1.02+2,t*.88],-1)[sk]
    zone=np.hypot(PX-FX,PY-FY)<(150 if f!=3 and f!=4 else 180)
    for x1,y1,x2,y2 in arms:
        vx,vy=x2-x1,y2-y1;n=np.hypot(vx,vy);t=((PX-x1)*vx+(PY-y1)*vy)/n;d=np.abs((PX-x1)*vy-(PY-y1)*vx)/n;zone|=(t>-10)&(t<n+(150 if i>3 else 105))&(d<(80 if i>3 else 56)) if f<6 else (t>-20)&(t<n+190)&(d<120)
    if not arms:zone|=PY<1040
    hand=m&~sk&(R-B<=16)&(l>30)&(l<95)&zone;o[hand]=np.stack([l*.80,l*.79,l*.76],-1)[hand]
    ls=cv2.GaussianBlur(l.astype('float32'),(0,0),4)
    for x1,y1,x2,y2 in arms:                  # the black hand past each wrist, whatever tint the sheet gave it
        vx,vy=x2-x1,y2-y1;n=np.hypot(vx,vy);t=((PX-x1)*vx+(PY-y1)*vy)/n;d=np.abs((PX-x1)*vy-(PY-y1)*vx)/n;z=(t>n-25)&(t<n+125)&(d<62)&m&(l>30)&(ls<70)&~sk&(l<88)&(R-B<(16 if f==3 else 34));z=cv2.morphologyEx(z.astype('uint8'),cv2.MORPH_OPEN,np.ones((7,7),'uint8'))>0
        z=cv2.morphologyEx(z.astype('uint8'),cv2.MORPH_CLOSE,np.ones((21,21),'uint8')).astype(bool)&m&~sk&(l>30)&(l<92);o[z]=np.stack([l*.80,l*.79,l*.76],-1)[z];hand|=z
    hc=m&~sk&~hand&(l>30)&(l<98)&(R-B<34)&(PY<FY+(25 if f in(0,1,2,5) else 95))&(np.hypot(PX-FX,PY-FY)<135);o[hc]=np.stack([l*.86,l*.84,l*.80],-1)[hc];hand|=hc
    hr=hand&(np.hypot(PX-FX,PY-FY)<(125 if f in(0,1,2,5) else 175)) if f in(0,1,2,5) else np.zeros_like(m);o[hr]=np.stack([l*.86,l*.84,l*.80],-1)[hr]
    # trousers and boots share one brown, whatever the sheet
    if lying:below=PX>2100 if i==3 else (PX<1330 if i==6 else PX<2140)
    else:
        by=[None]*8
        by=BELT[f][i];below=PY>by
        if (f,i) in HALF:px_,py_,nx_,ny_=HALF[f,i];below=(PX-px_)*nx_+(PY-py_)*ny_>0
        if (f,i) in REG:below=REG[f,i](PX,PY)
    pt=m&~sk&~hand&below&(l>30);patch=pt&(cv2.GaussianBlur(l.astype('float32'),(0,0),6)>112)&(br<.67);patch=cv2.dilate(patch.astype('uint8'),np.ones((13,13),'uint8')).astype(bool)&pt
    if patch.any():
        ref=np.median(l[pt&~patch&(l>60)]);l2=l.copy();l2[patch]=ref+(l[patch]-np.median(l[patch]))*.25;l=l2
    o[pt]=np.stack([l*1.02,l*.76,l*.60],-1)[pt]
    sh=m&~sk&~hand&~below&(l>30);strap=sh&(l<88)&(br<.70);st_=sh&(br<.575)&(l>75);o[sh]=(.45*a[sh]+.55*np.stack([l,l*.92,l*.77],-1)[sh])*.84;o[st_]=(.4*a[st_]*.74+.6*np.stack([l*.80,l*.70,l*.56],-1)[st_])
    o[strap]=np.stack([l*.88,l*.70,l*.56],-1)[strap]
    lab=np.zeros(l.shape,'uint8');lab[m&(l<=34)]=1;lab[sh]=5;lab[st_]=9;lab[strap]=6;lab[pt]=7;lab[hand]=3;lab[sk]=2
    C0.update({3:[(312,110),(905,135),(1535,110),(2140,140),(305,835),(960,835),(1495,860),(2290,850)],4:[(388,110),(928,140),(1623,100),(2183,140),(392,845),(922,850),(1612,885),(2215,860)]})
    hx,hy=C0[f][i] if f in C0 else ((FX,FY-25) if f==0 else (FX+10,FY-30) if f==1 else (FX+45,FY-30) if f==2 or i<3 else (FX+30,FY+10));q=np.hypot(PX-hx,PY-hy)
    if (f,i)==(0,4):
        z=m&(PY>850)&(PY<1015)&((PX<333)|(PX>470))&(l<75);lab[z]=np.where(l[z]<=17,1,3)
    hd_=((sk&fc)|hc|hr)&(np.hypot(PX-FX,PY-FY)<150)|m&(q<(96 if (f,i) in((0,4),(4,4)) else 122 if f in(0,1,2,5) else 118 if f>=6 else 108))&np.isin(lab,(1,3))&(PY<hy+(45 if f!=5 else 70) if f<6 else True)
    if (f,i)==(0,4):hd_&=~((PY>850)&((PX<333)|(PX>470)))
    hd_&=~armk
    if (f,i) in CUT:hd_&=CUT[f,i](PX,PY)
    if f>=7:
        for x1,y1,x2,y2 in arms:                              # fingers are thin here: keep them hand, not outline
            vx,vy=x2-x1,y2-y1;n=np.hypot(vx,vy);t=((PX-x1)*vx+(PY-y1)*vy)/n;d=np.abs((PX-x1)*vy-(PY-y1)*vx)/n;z=m&(t>n-5)&(t<n+135)&(d<78)&(l<92)&~hd_&~(below&(t<n+8));lab[z]=np.where(l[z]<=13,1,3)
    if f==6 and i==5:z=m&(PY>1112)&(PX<860)&(l<80)&(l>24)&~armk&(PY<1200)&~below;hd_&=~z;lab[z]=3
    if f==6 and i==3:z=m&(np.hypot(PX-2088,PY-320)<62)&(PX<2124)&(l>22);lab[z]=3
    hl=np.zeros_like(lab);hl[hd_]=10;hl[hd_&sk]=2;hl[(l<=34)&m&(cv2.dilate(hd_.astype('uint8'),np.ones((13,13),'uint8'))>0)&(PY<hy+110)]=1;HL[f,i]=hl;lab[hd_]=4
    if (f,i) in PANT:z=PANT[f,i](PX,PY)&m&((lab!=2)|((f,i)==(8,2)))&(lab!=4)&(l>26);lab[z]=7
    LAB[f,i]=(lab,l.copy(),x0,y0)
    # the legs alone, whole behind the hands
    hs=(hand|sk)&below;hd=cv2.dilate(hs.astype('uint8'),np.ones((21,21),'uint8'))>0;leg=pt|(m&below&(l<=30)&~hd);L_=o.copy();keep=leg.copy()
    if f<5 and i<4:
        hw={0:70,1:64,2:56,3:66,4:72}[f];rows=np.where(hs.any(1))[0];y0b=int(by*R_-y0);y1b=min(H-1,(rows.max() if len(rows) else y0b)+12);bx=belt*R_-x0
        xs_=np.where(leg[y1b:y1b+14].any(0))[0];lx,rx=xs_.min(),xs_.max();rng=np.ones_like(m)
        for y in range(y0b,y1b+1):
            t=(y-y0b)/(y1b-y0b);a0=(1-t)*(bx-hw)+t*lx;b0=(1-t)*(bx+hw)+t*rx;rng[y]=(np.arange(W)>=a0)&(np.arange(W)<=b0)
        fill=rng&hd&~leg&below&(np.arange(H)<=y1b)[:,None];keep=(leg|fill)&rng
        src=pt&~hd&(l>55);_,ix=nd.distance_transform_edt(~src,return_indices=True);L_[fill]=o[ix[0],ix[1]][fill]
        k3,l3,s3,_=cv2.connectedComponentsWithStats(keep.astype('uint8'));keep=(s3[:,4]>1500)[l3]&(l3>0)
    LEG[f,i]=(np.clip(L_,0,255).astype('uint8'),keep)
    return np.clip(o,0,255).astype('uint8'),m,(belt*R_-x0)
BELT={0:[362,362,362,362,1072,1075,1070,1030],1:[365,375,358,370,1085,1085,1085,1070],2:[338,342,338,345,1065,1068,1065,1055],3:[355,350,352,350,1062,1062,1055,1068],4:[350,345,348,345,1072,1062,1062,1078],5:[385,465,470,0,1040,1120,0,0]}
HALF={};REG={};CUT={};PANT={};C0={};LEG={};LAB={};HL={}
CW,CH,CX,CY=150,112,75,104
def cellw(o,ax,s,W0,off=0):
    c=np.zeros((CH,CW,4),'uint8');ys,xs=np.where(o[...,3]>0);fy=ys.max();x0=CX-int(round(ax/s))-1
    for y,x in zip(ys,xs):
        Y,X=y+CY-fy,x+x0
        if 0<=Y<CH and 0<=X<CW:c[Y,X]=o[y,x]
    return c
if __name__=='__main__':
    raw={}
    for f in range(6):
        F=figs(f)
        for i in range(8):q,m,ax=color(f,i,F);raw[f,i]=cellw(small2(q,m,9.75,False),ax,9.75,q.shape[1])
        if f<5:
            foot={i:F[i][3]+F[i][0].shape[0] for i in range(8)};BY={}
            for i in range(8):
                BY[i]=CY-int(round((foot[i]-BELT[f][i]*R_)/9.75))
                if i<4:raw[f,i,'leg']=cellw(small2(*LEG[f,i],9.75,False),F_[f][i][2]*R_-F[i][2],9.75,0)
            up=raw[f,4]
            for i in range(4):                 # arms out, walking: the reaching upper body on the walking legs
                c=raw[f,i,'leg'].copy();dy=BY[i]-BY[4];cut=BY[4]+2;u=np.zeros_like(c);u[max(0,dy):CH+min(0,dy)]=np.where((np.arange(CH)<cut)[:,None,None],up,0)[max(0,-dy):CH-max(0,dy)];c[:BY[i]-1]=0;z=u[...,3]>0;c[z]=u[z];raw[f,i,'chase']=c
    ks=[k for k in raw if len(k)<3 or k[2]!='leg'];cs=pal([raw[k] for k in ks],44);A=dict(zip(ks,cs));pickle.dump(A,open('A.pkl','wb'))
    S=3;w,h=100,88;o=Image.new('RGB',(8*w*S,7*h*S),(66,60,46))
    for k,c in A.items():
        if len(k)>2:continue
        f,i=k;im=Image.fromarray(c[CH-h:CH,CX-50:CX+50].copy()).resize((w*S,h*S),0);o.paste(im,(i*w*S,(f+1)*h*S),im)
    Zb=pickle.load(open('Zall.pkl','rb'))['blackhand']
    for i in range(8):im=Image.fromarray(np.pad(Zb[i],((0,0),(0,0),(0,0)))[8:96]).resize((w*S,h*S),0);o.paste(im,(i*w*S,0),im)
    o.save('A.png')
    o=Image.new('RGB',(8*w*S,3*h*S),(66,60,46))
    for f in range(5):
        for i in range(4):
            c=A[f,i,'chase'];im=Image.fromarray(c[CH-h:CH,CX-50:CX+50].copy()).resize((w*S,h*S),0);n=f*4+i;o.paste(im,(n%8*w*S,n//8*h*S),im)
    o.save('chase.png');print(o.size)
