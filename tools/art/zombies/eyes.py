"""finds the eye sockets in a frame, so the game can put its red glint in them while he hunts you"""
import numpy as np
def eyes(c,view,two=None):
    if view>2:return []
    a=c[...,3]>0;rgb=c[...,:3].astype(float);L=rgb@[.299,.587,.114];ys,xs=np.where(a);dark=a&(L<34);face=a&(((rgb[...,0]-rgb[...,1]>12)&(L>34)&(rgb[...,2]>rgb[...,1]-6))|(L>120))
    # head = hair-topped columns: rows from the highest hair pixel, away from raised hands
    best=[]
    for y in range(6,60):
        for x in range(30,120):
            if not dark[y,x]:continue
            d=dark[y-1:y+2,x-1:x+2].sum();r=face[y-3:y+4,x-3:x+4].sum();pale=(L[y-4:y+5,x-4:x+5]>140).sum()
            hair=((L[max(0,y-12):y-3,x-3:x+9]<75)&a[max(0,y-12):y-3,x-3:x+9]&(rgb[max(0,y-12):y-3,x-3:x+9,0]>rgb[max(0,y-12):y-3,x-3:x+9,2])).sum()
            if view==2 and hair<22:continue
            if d>=5 and pale>=9:best.append((d*1.5+r*.5+pale*.25,y,x))
    best.sort(reverse=True)
    if not best:return []
    if view==2:
        for t in best:
            if 9<=best[0][1]-t[1]<=16 and 3<=t[2]-best[0][2]<=12:best[0]=t;break
    out=[best[0][1:]]
    if view==0:
        for s,y,x in best[1:]:
            if 5<=abs(x-out[0][1])<=12 and abs(y-out[0][0])<=5:out.append((y,x));break
    return [(int(x),int(y)) for y,x in out]
if __name__=='__main__':
    import sys;sys.argv=['x']
    from zexport import *
    A=pickle.load(open('A3.pkl','rb'));F=frames(A);ks=['w0','w1','w2','w3','c0','c1','c2','c3','i0','i1','i2','r','u','s','h'];o=Image.new('RGB',(15*120,3*150),(90,90,90))
    for f in range(3):
        for n,k in enumerate(ks):
            c=F[f'{f}{k}'].copy();e=eyes(c,f)
            for x,y in e:c[y,x]=(255,74,42,255)
            x,y=e[0] if e else(75,45);im=Image.fromarray(c[max(0,y-14):max(0,y-14)+28,x-11:x+11].copy()).resize((110,140),0);o.paste(im,(n*120,f*150),im)
    o.save('eyes.png')
