"""Cuts the aiming / swinging pose sheets to the big-pixel grid on a roomier canvas."""
from armed import *
import pickle
XW,XH,DX,DY=134,112,26,28                      # roomy canvas; (DX,DY) = where the normal 82x82 canvas sits in it
O8=['down','dl','left','ul','up','ur','right','dr']
C0=650*2688/2576/70
SC={'aims':1,'aimr':1,'aimr2':1.106,'hq':1,'hs':1,'hh':.93,'hf':.985,'aq':1,'as':1,'ah':.755,'af':.985}
def mask(a):
    bg=np.median(np.concatenate([a[4:20].reshape(-1,3),a[-20:-4].reshape(-1,3)]),0);d=np.abs(a.astype(int)-bg).max(2);m=(d>26).astype('uint8')
    n,lab,st_,_=cv2.connectedComponentsWithStats((1-m).astype('uint8'),connectivity=4);keep=[]
    for k in range(1,n):
        if st_[k,4]<=250:continue
        if st_[k,4]>200000:keep.append(k);continue
        x_,y_,w_,h_=st_[k,:4];q_=lab[y_:y_+h_,x_:x_+w_]==k;pq=np.pad(q_,1).astype('uint8');q3=[cv2.erode(pq,np.ones((n_,n_),'uint8'))[1:-1,1:-1]>0 for n_ in(9,7,5,3)];q_=next((z_ for z_ in q3 if z_.sum()>=25),q_);px=a[y_:y_+h_,x_:x_+w_][q_].astype(float);dv=np.abs(px-bg).mean();lean=(px.mean(0)-bg);warm=abs((lean[0]-lean[2]))
        Y0_,X0_=max(0,y_-9),max(0,x_-9);sub=a[Y0_:y_+h_+9,X0_:x_+w_+9].astype(float);own=(lab[Y0_:y_+h_+9,X0_:x_+w_+9]==k).astype('uint8');ring=(cv2.dilate(own,np.ones((17,17),'uint8'))>0)&(own==0)
        pale=((sub@np.array([.3,.59,.11])>140)&(sub[...,1]/(sub[...,0]+1)>.785)&(sub[...,2]/(sub[...,0]+1)>.62)&ring).sum()/max(1,ring.sum())
        if dv<4.4 and px.std(0).mean()<3.6 and pale<.05:keep.append(k)
        elif dv<9:print('   solid',st_[k,:5].tolist(),round(dv,1),round(px.std(0).mean(),1))
    return ~np.isin(lab,keep)
REF=np.array([106.,97.,80.])
CUT={'aims':.752,'aimr':.72,'aimr2':.725,'hq':.745,'hs':.755,'hh':.732,'hf':.752,'aq':.722,'as':.725,'ah':.717,'af':.735};SKL={'hq':82,'hh':84}
def colr(c,dark,s):
    cut,skl=CUT[s],SKL.get(s,92)
    r,g,b=[float(v)+.01 for v in c];l=L(c);p,q=g/r,b/r
    if l<36:return K
    if p>.795 and q>.645:return SHIRT[3] if l>138 else ST[0 if l<56 else 1 if l<86 else 2 if l<120 else 3]
    if l>skl:
        if p>cut and l>90:return SHIRT[1 if l<112 else 2 if l<136 else 3]
        return SKIN[0] if dark>.3 else SKIN[1 if l<110 else 2 if l<142 else 3]
    if l>74 and (p>cut or q>cut-.205):return SHIRT[0 if l<88 else 1]
    return WD[0 if l<46 else 1 if l<62 else 2 if l<82 else 3]
RAW={}
for s in SC:
    a=cv2.imread(f'atk/{s}.jpg')[:,:,::-1];m=mask(a);a=np.clip(a.astype(float)*(REF/np.median(a[4:20].reshape(-1,3).astype(float),0)),0,255).astype('uint8')
    n,lab,st_,_=cv2.connectedComponentsWithStats(m.astype('uint8'),connectivity=8);big=[k for k in range(1,n) if st_[k,4]>50000]
    big.sort(key=lambda k:(st_[k,1]+st_[k,3]>900 if s!='aimr2' else 0,st_[k,0]));dirs=['right','dr','ul','up'] if s=='aimr2' else O8;print(s,len(big));assert len(big)==len(dirs)
    c=C0*SC[s]
    for d,k in zip(dirs,big):
        x0,y0,ww,hh,_=st_[k];M_=lab==k;bot=y0+hh
        fr=np.where(M_[int(bot-7.5*c):bot-2].any(0))[0]
        # feet only (a low axe head can hang beside the boots): widest run that starts on the ground line
        gl=np.where(M_[int(bot-1.6*c):bot-2].any(0))[0];fr=np.array([gl[0],gl[-1]])
        f0,f1=feet(base(d));cx=(fr[0]+fr[-1]+1)/2;X0=cx-((f0+f1+1)/2+OX+DX)*c;Y0=bot-(GY+71+DY)*c
        o=np.zeros((XH,XW,4),'uint8')
        for j in range(XH):
            for u in range(XW):
                ya,yb=int(Y0+(j+.12)*c),int(Y0+(j+.88)*c);xa,xb=int(X0+(u+.12)*c),int(X0+(u+.88)*c)
                if ya<0 or yb>=a.shape[0] or xa<0 or xb>=a.shape[1]:continue
                f=M_[ya:yb,xa:xb]
                if f.mean()<.5:continue
                p=a[ya:yb,xa:xb][f];md=np.median(p,0);lu=p@np.array([.3,.59,.11]);o[j,u]=T(colr(md,(lu<72).mean(),s))
        RAW[s,d]=o
for d in('right','dr','ul','up'):RAW['aimr',d]=RAW['aimr2',d]
pickle.dump(RAW,open('atk.pkl','wb'))
if __name__=='__main__':
    s=2;N=['aimr','aims','hq','hs','hh','hf','aq','as','ah','af']
    for part,nn in enumerate((N[:5],N[5:])):
        o=Image.new('RGB',(8*118*s,5*108*s),(100,91,77))
        for r,w in enumerate(nn):
            for c_,d in enumerate(O8):
                q=Image.fromarray(RAW[w,d][2:110,8:126].copy()).resize((118*s,108*s),0);o.paste(q,(c_*118*s,r*108*s),q)
        o.save(f'raw{part}.png')
