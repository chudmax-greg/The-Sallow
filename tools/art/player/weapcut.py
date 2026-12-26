"""Lifts the Higgsfield tools off their sheets: colour + mask, each lying flat, handle left."""
import numpy as np,cv2,pickle
A=['bat','rebar','pipe','board','golf','singletree','axehandle','shovel','hoe','rake','scoop','crowbar','hayknife','posthole','brand']
B=['woodaxe','pickaxe','sledge','maul','mattock','broadaxe','pulaski','pitchfork','snare','poker','scythe','flail','chain','saber','canesword']
C=['knife','bone','bottle','razor','hoofknife','icepick','shears','trenchknife','hayhook','huskhook','knuckles','hatchet','hammer','machete','brick','cornknife','cleaver','sickle','tireiron','blackjack','nightstick','billhook','spoke','bow']
W={};tiles=[]
for f,names,cols,rows in(('w1',A,3,5),('w2',B,3,5),('w3',C,6,4)):
    a=cv2.imread(f'atk/{f}.jpg')[:,:,::-1];H,Wd=a.shape[:2];mx=a.max(2)
    for i,n in enumerate(names):
        x0,x1=i%cols*Wd//cols,(i%cols+1)*Wd//cols;y0,y1=i//cols*H//rows,(i//cols+1)*H//rows
        if f=='w2' and i//cols in(0,1):y0,y1=(0,335) if i<3 else (345,640)
        if f=='w2' and i//cols==2:y0,y1=640,930
        if f=='w2' and i//cols==3:y0,y1=950,1240
        if f=='w2' and i//cols==4:y0,y1=1245,1500
        s=a[y0:y1,x0:x1];v=mx[y0:y1,x0:x1].astype('uint8');t=(cv2.GaussianBlur(v,(3,3),0)>(44 if n=='nightstick' else 56 if n=='flail' else 64)).astype('uint8')
        l_=cv2.connectedComponentsWithStats(t,connectivity=8);m=np.zeros_like(t)
        for k in range(1,l_[0]):
            if l_[2][k,4]>150 and (np.percentile(v[l_[1]==k],75)>(58 if n in('nightstick','flail','huskhook') else 98)):m[l_[1]==k]=1
        m=cv2.morphologyEx(np.pad(m,20),cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(9,9)))[20:-20,20:-20]
        l_=cv2.connectedComponentsWithStats(m,connectivity=8);kb=max(range(1,l_[0]),key=lambda k:l_[2][k,4]);keep=np.zeros_like(m)
        for k in range(1,l_[0]):
            if l_[2][k,4]>.012*l_[2][kb,4]:keep[l_[1]==k]=1
        ys,xs=np.where(keep);p=(slice(ys.min(),ys.max()+1),slice(xs.min(),xs.max()+1));W[n]=(s[p].copy(),keep[p]>0)
        c=np.full((130,300,3),(100,91,77),'uint8');im,mm=W[n];im=np.where(mm[...,None],im,(100,91,77)).astype('uint8');k=min(290/im.shape[1],120/im.shape[0]);q=cv2.resize(im,None,fx=k,fy=k,interpolation=cv2.INTER_AREA);c[4:4+q.shape[0],4:4+q.shape[1]]=q;tiles.append(c)
pickle.dump(W,open('weap.pkl','wb'));tiles+= [tiles[0]*0]*(-len(tiles)%7);cv2.imwrite('n2.png',np.vstack([np.hstack(tiles[i:i+7]) for i in range(0,len(tiles),7)])[:,:,::-1])
