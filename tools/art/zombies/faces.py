from style import *
import style
from util import cell
PAL={'K':K,'t':(188,184,150),'w':(214,211,188),'d':(62,30,26)}
def P(y,rows):return y,[r.replace(' ','') for r in rows.strip().split('\n')]
F={}
F['Hanging jaw']={0:P(42,'''
321111111123
31KKK32KKK13
1KKKK32KKKK1
1KKwK32KwKK1
11KK1321KK11
32112KK21123
32112KK21123
321KKKKKK123
31KtKtKtKK13
31KKddddKK13
31KddddddK13
.31KddddK13.
.31tKtKtK13.
..21111112..'''),1:P(42,'''
..3111111123
.KKK42KKK12.
.KKK4KKKKK1.
.KKw4KKwKK1.
.K1K41KKK11.
.K3KK211112.
.K2K2111123.
.KKKKKK1123.
.KtKtKtK122.
.KKdddKK12K.
..KddddK11K.
..KKddKK1K..
..KtKtK11K..
..KK2221K...
....KKKK....'''),2:P(42,'''
.K3111123..
..KKKKK1...
..KKKKKK1..
..KwKKKK1..
..K2KKK12..
.K3K11112..
.KKK21123..
..KKKKK12..
..KtKtKK12.
..KKdddK11.
...KddddK1K
...KKddK1K.
..KtKtK11K.
..K22211K..
...KKKKK...''')}
F['Skinned grin']={0:P(42,'''
333322223333
2KKKK33KKKK2
1KKKK33KKKK1
1KKwK33KwKK1
2KKK1KK1KKK2
32111KK11123
1K22222222K1
KttKttKttKtK
KKKKKKKKKKKK
1tKttKttKtt1
.1222222221.'''),1:P(43,'''
.KKK42KKKK2.
.KKK4KKKKK1.
.KKw4KKwKK1.
.K2KK2KKK12.
.K2KK111123.
.K2222222K2.
.KtKttKttK1.
.KKKKKKKKK1.
.KtKttKtK1K.
..K122221K..'''),2:P(43,'''
..KKKKK1...
..KKKKKK1..
..KwKKKK1..
..K2KKK12..
.K2K11123..
..K22222K..
..KtKttKtK.
..KKKKKKKK.
..KtKttKK1.
..K12221K..
...KKKKK...''')}
F['Silent scream']={0:P(42,'''
344444444443
322333333223
31KK3333KK13
1KKKK33KKKK1
1KKKK33KKKK1
2KKK1331KKK2
31K123321K13
321K2KK2K123
3212KKKK2123
321KKKKKK123
321KKddKK123
.21KKddKK12.
.21KKKKKK12.
.2211KK1122.
..22111122..'''),1:P(43,'''
.K334322222.
.KKK43KKK12.
.KKK4KKKKK1.
.KKK4KKKKK1.
.K1K41KKK12.
.K2K221K123.
.K2KK22K123.
.K2KKK21122.
.KKKKKK212K.
..KKddK21K..
..KKddK21K..
..KKKKK11K..
..K21111K...
...KKKKK....'''),2:P(43,'''
..K32222...
..KKKK12...
..KKKKK1...
..KKKKK12..
.K31KK12...
.K3K1K123..
..KK2K123..
..KKK212...
..KKKK21...
..KKdK21K..
..KKdK21K..
..KKKK11K..
..K2111K...
...KKKK....''')}
F['Rotted cheek']={0:P(42,'''
333333333322
2KKKK3321112
KwwwK332KKK1
KwKwK33KKKK1
KwwwK33KKKK1
2KKK1KK1KK12
322122211KK1
3211KKKKKtKK
321KtKtKttKt
211KddddKtKK
.12KtKtKtK1.
..1122222...'''),1:P(43,'''
.KKK4221112.
.Kww42KKKK1.
.KKw4KKKKK1.
.Kww41KKK12.
.KKKK21K123.
.K2KK211KK1.
.KKKKKKKttK.
.KtKtKtKtKK.
.KddddKttK1.
..KtKtKKK1K.
..K122211K..
...KKKKKK...'''),2:P(43,'''
..K3KKK1...
..KKKKKK1..
..KKKKKK1..
..K2KKK12..
.K3K1K123..
..K211KK1..
..KKKKttK..
..KtKtKtKK.
..KddKtKK1.
..KtKtKK1K.
..K12211K..
...KKKKK...''')}
F['No eyes']={0:P(42,'''
333333333333
322222222223
321112211123
311112211113
321112211123
332223322233
33321KK12333
3321KKKK1233
321KtKtKK123
32KKddddKK23
32KddddddK23
.2KKddddKK2.
.21KtKtKK12.
..21222212..'''),1:P(42,'''
..3333333333
.K224322223.
.K114211112.
.K114211112.
.K214211123.
.K324322233.
.K3KK233223.
.K2KKKK2123.
.KKtKtKK122.
.KKddddK12K.
..KddddK1K..
..KKddKK1K..
..KtKtK11K..
..KK2221K...
....KKKK....'''),2:P(43,'''
..K22222...
..K11112...
..K11112...
..K21123...
.K332233...
.KKK3223...
..KKKK22...
..KtKtK1...
..KKdddK1..
...KdddK1K.
...KKddK1K.
..KtKtK1K..
..K2221K...
...KKKK....''')}
X0={0:61,1:57,2:55}
def scary(name,d,hair='thinning',ramp=BLACK):
    m=d>4;q=8-d if m else d;sv=dict(style.FACE);style.FACE.clear();o=dead_head(hair,ramp,q);style.FACE.update(sv)
    if q in(0,1,2):
        o[(o[...,3]>0)&(o[...,:3]==(224,177,153)).all(-1),:3]=ASH[2]
        y,rows=F[name][q]
        if y+len(rows)>53:o[51:53]=0                                       # the jaw hangs past where his chin was
        for j,r in enumerate(rows):
            assert len(r)==(12 if q<2 else 11),(name,q,j,r)
            for i,ch in enumerate(r):
                if ch!='.':o[y+j,X0[q]+i]=(*(PAL.get(ch) or ASH[int(ch)-1]),255)
        # lank strands
        for x,a,b in {0:((62,37,43),(65,35,40),(71,36,41)),1:((60,37,42),(65,36,41)),2:((59,36,41),(62,36,43))}[q]:
            for y in range(a,b):
                if o[y,x,3]:o[y,x,:3]=ramp[1]
        s=(o[...,3]>0)&~(o[...,:3]==K).all(-1);e=nd.binary_dilation(s,E4)&(o[...,3]==0);o[e]=(*K,255)
    return o[:,::-1] if m else o
if __name__=='__main__':
    A=pickle.load(open('A2.pkl','rb'));S=7;w,h=58,62;ns=list(F);fo=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',26);W=3*w*S
    o=Image.new('RGB',(2*W+40,3*(h*S+50)),(66,60,46));g=ImageDraw.Draw(o)
    def body(d,hd,f):
        b=A[f,0,'body'].copy();dx,dy=A[f,0,'hd'];return stamp(b,hd,dx,dy)
    for n,nm in enumerate(['Now']+ns):
        X,Y=n%2*(W+40),n//2*(h*S+50);t=f'{n}. {nm}' if n else 'Now';g.text((X+20,Y+12),t,fill=(235,225,200),font=fo)
        for j,f in enumerate((0,1,2)):
            c=A[f,0] if not n else body(f,scary(nm,f),f);ys,xs=np.where(c[...,3]>0);cx=75 if f==0 else 72 if f==1 else 70
            im=Image.fromarray(c[24:24+h,cx-w//2:cx+w//2].copy()).resize((w*S,h*S),0);o.paste(im,(X+j*w*S,Y+50),im)
    o.save('faces.png');print(o.size)
    S=3;o=Image.new('RGB',(6*60*S,84*S),(66,60,46))
    for n,nm in enumerate(['Now']+ns):
        c=A[0,0] if not n else body(0,scary(nm,0),0);im=Image.fromarray(c[24:108,45:105].copy()).resize((60*S,84*S),0);o.paste(im,(n*60*S,0),im)
    o.save('faces_small.png')
