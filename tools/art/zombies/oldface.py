from style import *
import style
from faces import scary
old=pickle.load(open('A.pkl','rb'));A=pickle.load(open('A2.pkl','rb'))
def cellmap(hl,l,ax,s=9.75):
    H,W=hl.shape;n=int(np.ceil(H/s));off=H-n*s;x0=CX-int(round(ax/s));M=np.zeros((CH,CW),'uint8');B=np.zeros((CH,CW));I=np.zeros((CH,CW));loc=cv2.GaussianBlur(l.astype('float32'),(0,0),9)
    for y in range(n):
        for x in range(int(np.ceil(W/s))):
            a,b,c,d=int(max(0,off+y*s)),int(off+(y+1)*s),int(x*s),int((x+1)*s);q=hl[a:b,c:d]
            if (q>0).sum()<.42*s*s:continue
            Y,X=CY-n+y+1,x0+x
            if not(0<=Y<CH and 0<=X<CW):continue
            v=l[a:b,c:d][q>0];I[Y,X]=(q==1).sum()/(q>0).sum();n2=(q==2).sum();n1=(q==10).sum();M[Y,X]=1 if I[Y,X]>.5 or not n1+n2 else (2 if n2>=n1 else 10);w=l[a:b,c:d][q>1]
            if len(w):B[Y,X]=w.mean()-(loc[a:b,c:d][q>1].mean()-w.mean())*.0-.9*w.std()
    return M,B
RAMP5=[(52,56,50),(80,86,75),(112,118,100),(146,151,127),(178,181,152)]
def head(f,i,mode):
    lab,l,x0,y0=AL.LAB[f,i];hl=AL.HL[f,i];ax=AL.F_[f][i][2]*RR-x0;M,B=cellmap(hl,l,ax)
    k,n=nd.label(M>0,E8);z=np.bincount(k.ravel());z[0]=0;M[k!=z.argmax()]=0
    if mode=='raw':
        o=np.zeros((CH,CW,4),'uint8');a=old[f,i];m=nd.binary_dilation(M>1,E8)&(a[...,3]>0);o[m]=a[m];return o
    o=np.zeros((CH,CW,4),'uint8');sig={'clean':.38,'drawn':.6}[mode]
    for t,ramp,q in((2,RAMP5,(9,24,45,80)),(10,BLACK,(18,58,90))):
        m=M==t
        if not m.any():continue
        w=m.astype('float32');b=cv2.GaussianBlur((B*w).astype('float32'),(0,0),sig)/np.maximum(cv2.GaussianBlur(w,(0,0),sig),.05);g=np.where(m,np.digitize(b,np.percentile(b[m],q)),-1);g=clean(g,M)
        if mode=='drawn':g=clean(np.where(m,g,-1),M)
        for j,c in enumerate(ramp):o[m&(g==j)]=(*c,255)
    s=M>1;r=nd.binary_dilation(s,E4)&~s;inn=nd.binary_fill_holes(s|r)&(M==1);o[r|inn]=(*K,255);return o
if __name__=='__main__':
    for f in(0,1,2):
        F=AL.figs(f)
        for i in range(8):AL.color(f,i,F)
    S=9;w,h=50,62;fo=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',26);R=['raw','clean','drawn'];T=['A','B','C']
    o=Image.new('RGB',(3*w*S,3*(h*S+44)),(66,60,46));g=ImageDraw.Draw(o)
    for r,md in enumerate(R):
        g.text((16,r*(h*S+44)+10),T[r],fill=(235,225,200),font=fo)
        for j,f in enumerate((0,1,2)):
            b=A[f,0,'body'].copy();hd=head(f,0,md);z=hd[...,3]>0;b[z]=hd[z];cx={0:75,1:72,2:70}[f];im=Image.fromarray(b[24:24+h,cx-w//2:cx+w//2].copy()).resize((w*S,h*S),0);o.paste(im,(j*w*S,r*(h*S+44)+44),im)
    o.save('oldface.png')
