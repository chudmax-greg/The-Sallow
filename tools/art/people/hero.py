import json,base64,io,numpy as np
from PIL import Image
J=json.load(open('/home/claude/work/zed/hero.json'));_s={}
def sh(i):
    if i not in _s:_s[i]=np.asarray(Image.open(io.BytesIO(base64.b64decode(J['HERO_ART'][i]['p']))).convert('RGBA'))
    return _s[i]
def blit(o,im,q,dx=0,dy=0):
    p=im[q[1]:q[1]+q[3],q[0]:q[0]+q[2]];y,x=q[5]+dy,q[4]+dx;t=o[y:y+q[3],x:x+q[2]];m=p[:t.shape[0],:t.shape[1],3]>0;t[m]=p[:t.shape[0],:t.shape[1]][m]
BOB=[1,1,0,0,1,1,0,0]
def comp(i,d,up,leg,fr=0,dx=0,dy=0):
    """(body with no head, head offset, what passes in front of the head)"""
    A=J['HERO_ART'][i];o=np.zeros((112,134,4),'uint8');ov=np.zeros((112,134,4),'uint8')
    if not up:q=A['m'][f'{d}'+(f'w{leg-1}' if leg else f'i{fr}')]
    else:blit(o,sh('legs'),J['HERO_ART']['legs']['m'][f'{d}{leg}']);dy+=BOB[leg-1] if leg else 0;q=A['m'].get(f'{d}{up}')
    blit(o,sh(i),q,dx,dy);h=(q[6]+dx,q[7]+dy) if len(q)>6 else (0,0)
    if len(q)>8:blit(ov,sh(i),A['o'][q[8]],dx,dy)
    return o,h,ov
if __name__=='__main__':
    S=4;w,hh=70,84;W=['win94','hammer','hoe','rev','coach'];o=Image.new('RGB',(12*w*S,len(W)*hh*S),(66,60,46));body=set()
    for i in('fists','legs'):
        a=sh(i);body|=set(map(tuple,a[a[...,3]>0][:,:3].tolist()))
    P=set(c for v in J['HERO_PARTS'].values() for c in v)
    for r,i in enumerate(W):
        a=sh(i);cs=set(map(tuple,a[a[...,3]>0][:,:3].tolist()));extra=[c for c in cs if c not in body];print(i,len(cs),len(extra),[c for c in extra if (c[0]<<16|c[1]<<8|c[2]) in P][:8])
        A=J['HERO_ART'][i]['m'];ups={'win94':['aims'],'coach':['aims'],'rev':['aimr'],'hammer':['hq','hh','hs','hf'],'hoe':['aq','mu','mw','mt','me']}[i]
        L=[(0,None,0),(1,None,2),(2,None,4),(3,None,5),(4,None,0)]+[(d,u,0) for u in ups for d in(0,1,2,3,4)]
        for c,(d,u,l) in enumerate(L[:12]):
            if u and f'{d}{u}' not in A:continue
            b,h,ov=comp(i,d,u,l);v=b.copy();k=np.array([[ (tuple(p[:3]) not in body and p[3]>0) for p in row] for row in b]);v[k]=(255,0,255,255);im=Image.fromarray(v[22:106,32:102].copy()).resize((w*S,hh*S),0);o.paste(im,(c*w*S,r*hh*S),im)
    o.resize((o.width*2//3,o.height*2//3),0).save('/tmp/h.png')
