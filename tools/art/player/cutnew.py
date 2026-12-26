"""Cuts the magenta-rod pose sheets to the big-pixel grid. RAW2[sheet,dir]; the rod stays pure magenta."""
import re
src=open('cutatk.py').read();exec(src[:src.index("RAW={}")])
MAG=(255,0,255);NEW=['jb','js','pg','pj','tb','tf','mw','me']
def two(v):
    a,b=np.percentile(v,20),np.percentile(v,80)
    for _ in range(30):m=(a+b)/2;a,b=v[v<m].mean(),v[v>=m].mean()
    return (a+b)/2
RAW2={}
for s in NEW:
    a=cv2.imread(f'atk/{s}.jpg')[:,:,::-1];f_=a.astype(int);mg=(f_[...,0]>90)&(f_[...,2]>90)&(f_[...,1]*1.7<np.minimum(f_[...,0],f_[...,2]))
    mgd=cv2.dilate(mg.astype('uint8'),np.ones((5,5),'uint8'))>0;m=mask(np.where(mgd[...,None],0,a).astype('uint8'))|mgd
    a=np.clip(a.astype(float)*(REF/np.median(a[4:20].reshape(-1,3).astype(float),0)),0,255).astype('uint8')
    q=a[m&~mgd].astype(float)[::7]+.01;l=q@np.array([.3,.59,.11]);r=q[:,1]/q[:,0];b=q[:,2]/q[:,0];k=(l>95)&(r<.79)&(r>.62);CUT[s]=two(r[k])
    n,lab,st_,_=cv2.connectedComponentsWithStats(m.astype('uint8'),connectivity=8);big=[k for k in range(1,n) if st_[k,4]>50000];big.sort(key=lambda k:(st_[k,1]+st_[k,3]>900,st_[k,0]));print(s,len(big),round(CUT[s],3));assert len(big)==8
    for d,k in zip(O8,big):
        x0,y0,ww,hh,_=st_[k];M_=lab==k;bot=y0+hh;gl=np.where(M_[int(bot-1.6*C0):bot-2].any(0))[0];f0,f1=feet(base(d));cx=(gl[0]+gl[-1]+1)/2;X0=cx-((f0+f1+1)/2+OX+DX)*C0;Y0=bot-(GY+71+DY)*C0;o=np.zeros((XH,XW,4),'uint8')
        for j in range(XH):
            for u in range(XW):
                ya,yb=int(Y0+(j+.12)*C0),int(Y0+(j+.88)*C0);xa,xb=int(X0+(u+.12)*C0),int(X0+(u+.88)*C0)
                if ya<0 or yb>=a.shape[0] or xa<0 or xb>=a.shape[1]:continue
                f=M_[ya:yb,xa:xb]
                if f.mean()<.5:continue
                if mg[ya:yb,xa:xb].mean()>.45:o[j,u]=T(MAG);continue
                p=a[ya:yb,xa:xb][f&~mg[ya:yb,xa:xb]]
                if len(p)<4:o[j,u]=T(K);continue
                o[j,u]=T(colr(np.median(p,0),((p@np.array([.3,.59,.11]))<72).mean(),s))
        RAW2[s,d]=o
RAW2['pj','dr']=RAW2['js','dr'].copy()
pickle.dump(RAW2,open('atk2.pkl','wb'))
s=2;o=Image.new('RGB',(8*134*s,8*90*s),(100,91,77))
for r,w in enumerate(NEW):
    for c_,d in enumerate(O8):
        q=Image.fromarray(RAW2[w,d]).crop((0,22,134,112)).resize((134*s,90*s),0);o.paste(q,(c_*134*s,r*90*s),q)
o.save('n1.png')
