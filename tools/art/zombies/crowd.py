import sys;sys.argv=['x'];sys.path.insert(0,'/home/claude/work/rc')
import pickle,numpy as np
from PIL import Image,ImageDraw,ImageFont
from normal import SHIRT,style,CH,CW
from zexport import OR
from util import cell
N=pickle.load(open('N.pkl','rb'));TR=style.MAT[7][0]
rmp=lambda hexs:[tuple(int(h[i:i+2],16) for i in(0,2,4)) for h in hexs.split()]
SH={'blue':SHIRT,'white':rmp('56585a 74777a 95989a b0b3b2'),'rust':rmp('44302a 5e4038 78534a 8f685c'),'olive':rmp('3c3f30 545842 6c7056 83876b'),'grey':rmp('3a3a3c 525254 6c6c6d 858584'),'tan':rmp('4e3f30 6b5742 877056 a0886b')}
TT={'brown':TR,'charcoal':rmp('26262a 38383c 4c4c50 616164'),'denim':rmp('2b3037 3b424b 4c5560 5f6974'),'khaki':rmp('3f3829 585039 71684c 897f60')}
def dye(c,s,t):
    o=c.copy();c=c.copy();z=(np.arange(c.shape[0])[:,None]<104-16)&(c[...,3]>0)
    for x,y in zip(style.MAT[8][0],TR):c[z&(c[...,:3]==np.array(x)).all(-1),:3]=y
    o=c.copy()
    for a,b in((SHIRT,SH[s]),(TR,TT[t])):
        for x,y in zip(a,b):o[(c[...,:3]==np.array(x)).all(-1)&(c[...,3]>0),:3]=y
    return o
if __name__=='__main__':
    fo=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',20)
    ks=[('Farmhand','blackhand',[('white','brown'),('olive','charcoal')]),('Broken neck','brokenneck',[('rust','charcoal'),('grey','denim')]),('Open jaw','screamer',[('tan','charcoal'),('blue','khaki')]),('Withered','withered',[('grey','khaki'),('rust','denim')])]
    S=4;w,h=84,82
    def fr(a,f):  # one cell, bottom aligned
        im=Image.fromarray(a[CH-h+2-6:CH-6+2,75-w//2:75+w//2].copy());return im.resize((w*S,h*S),0)
    # still sheet
    o=Image.new('RGB',(8*w*S,4*(h*S+30)),(66,60,46));g=ImageDraw.Draw(o)
    for r,(nm,k,fits) in enumerate(ks):
        y=r*(h*S+30);g.text((14,y+8),nm,fill=(235,225,200),font=fo)
        for c,(q,fit) in enumerate([((0,0),0),((1,1),0),((2,0),0),((4,0),0),((0,4),1),((1,2,'chase'),1),((1,6),1),((2,7),1)]):
            im=fr(dye(N[k][q],*fits[fit]),0);o.paste(im,(c*w*S,y+30),im)
    o.save('normal_zombies.png')
    # moving: each kind shambling (front 3/4), hunting, seen from the side, beside the survivor
    P=[];rows=[(1,'w'),(2,'w'),(1,'c'),(0,'c')];W=4;S=3
    for t in range(24):
        im0=Image.new('RGB',(4*2*w*S//1,2*(h*S+30)),(66,60,46));g=ImageDraw.Draw(im0)
        for r,(nm,k,fits) in enumerate(ks):
            X=(r%2)*4*w*S;Y=(r//2)*(h*S+30);g.text((X+12,Y+6),nm,fill=(235,225,200),font=fo)
            for c,(f,m) in enumerate(rows):
                n=(t//2 if m=='w' else int(t/1.5))%4;q=(f,OR[f][n])+(('chase',) if m=='c' else ())
                a=dye(N[k][q],*fits[c%2]);im=Image.fromarray(a[CH-h-4:CH-4,75-w//2:75+w//2].copy()).resize((w*S,h*S),0);im0.paste(im,(X+c*w*S,Y+30),im)
        P.append(im0)
    pal=P[0].quantize(200,dither=0);[p for p in P];P=[p.quantize(palette=pal,dither=0) for p in P];P[0].save('normal_zombies.gif',save_all=True,append_images=P[1:],duration=100,loop=0)
