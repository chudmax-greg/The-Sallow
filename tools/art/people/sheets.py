from special import *
def clean(o):
    s=(o[...,3]>0)&~isK(o);k=isK(o)&~nd.binary_dilation(s,E8)&nd.binary_dilation(o[...,3]==0,E8);o=o.copy();o[k]=0;return o
fo=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',22);BG=(66,60,46);INK=(235,225,200)
S=6;w,hh=44,80;L=DEAD[:6]+DEAD[6:]+[];C=6;pw=2*w*S+10;o=Image.new('RGB',(4*pw,3*(hh*S+34)),BG);g=ImageDraw.Draw(o)
for i,(n,f,z) in enumerate(L):
    X=i%4*pw;Y=i//4*(hh*S+34);g.text((X+pw//2,Y+20),n,fill=INK,font=fo,anchor='mm')
    for c,(d,k) in enumerate(((0,'i0'),((1,'w1'),(2,'w3'),(3,'w5'))[i%3])):
        v=clean(corpse(d,k,f,z));im=Image.fromarray(v[27:107,67-w//2:67+w//2].copy()).resize((w*S,hh*S),0);o.paste(im,(X+c*w*S+5,Y+34),im)
o.save('the_ordinary_dead.png')
S=8;w=46;hh=82;L=[(n,fn()) for n,fn in SP];L[3]=('The Burned Man',L[3][1]);L=[('Black hands',corpse(0,'i0',*BLACK[1:]))]+L
o=Image.new('RGB',(6*w*S,hh*S+40),BG);g=ImageDraw.Draw(o)
for i,(n,v) in enumerate(L):
    v=clean(ring(v));im=Image.fromarray(v[25:107,67-w//2:67+w//2].copy()).resize((w*S,hh*S),0);o.paste(im,(i*w*S,40),im);g.text((i*w*S+w*S//2,24),n,fill=INK,font=fo,anchor='mm')
o.save('special_dead_ideas.png')
