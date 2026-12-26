from hands import *
from PIL import ImageDraw,ImageFont
NAME={'rev':'Patched revolver','eoka':'Spark pistol','derringer':'Derringer','pocketrev':'Pocket revolver','saa':'Colt SAA','sw38':'S&W .38','m1911':'Colt M1911','luger':'Luger','c96':'Mauser C96','flare':'Flare pistol','pipeshot':'Pipe shotgun','piperifle':'Pipe rifle','stevens':'Stevens .22','singleshot':'Single-barrel','coach':'Coach gun','win94':'Winchester 1894','spring03':'Springfield','win97':'Trench gun','rem8':'Remington 8','thompson':'Thompson','bar':'BAR','bow':'Short bow','fists':'Bare hands','knife':'Hunting knife','hammer':'Claw hammer','bat':'Baseball bat','rebar':'Rebar club','pipe':'Lead pipe','bone':'Sharpened bone','bottle':'Broken bottle','golf':'Golf club','axehandle':'Axe handle','tireiron':'Tire iron','cornknife':'Corn knife','shovel':'Trench shovel','cleaver':'Meat cleaver','razor':'Straight razor','knuckles':'Brass knuckles','poker':'Fire poker','hoe':'Garden hoe','rake':'Iron rake','huskhook':'Husking hook','shears':'Sheep shears','scoop':'Grain scoop','hoofknife':'Hoof knife','hayhook':'Hay hook','icepick':'Ice pick','flail':'Grain flail','hayknife':'Hay knife','posthole':'Post-hole digger','chain':'Log chain','snare':'Hog snare','brand':'Branding iron','woodaxe':'Wood axe','pickaxe':'Pick axe','sledge':'Sledgehammer','maul':'Splitting maul','trenchknife':'Trench knife','canesword':'Cane sword','saber':'Cavalry saber','spoke':'Wagon spoke'}
nm=lambda n:NAME.get(n,n.capitalize())
FAM={'one':('hq','hh','hs','hf'),'two':('aq','ah','as','af'),'stab':('jb','hh','js','hf'),'punch':('pg','pg','pj','pj'),'thrust':('tb','tb','tf','tf'),'sweep':('aq','mw','mw','me')}
FX={'down':0,'dl':-1,'left':-1,'ul':-1,'up':0,'ur':1,'right':1,'dr':1}
def seq(n,d,walk=True):
    """50 ms ticks: walk, stand, quick hit, stand, held heavy hit / aim"""
    f=M[n][0];v=FX[d];c=lambda s,dx=0,dy=0:fr(n,s,d,0,False,dx,dy);I=carry(n,d,0,False);out=[carry(n,d,(t//2)%8,True) for t in range(16)] if walk else []
    out+=[I]*5
    if f in('pistol','long'):
        s='aimr' if f=='pistol' else 'aims';out+=[c(s,0,2),c(s,0,1)]+[c(s)]*12+[fr(n,s,d,(t//2)%8,True) for t in range(16)]+[c(s)]*8+[c(s,0,2)]+[I]*3
    elif f=='bow':out+=[c('tb')]*14+[fr(n,'tb',d,(t//2)%8,True) for t in range(16)]+[c('tb')]*3+[I]*10
    else:
        q,h,s,e=FAM[f];out+=[c(q)]*3
        if f=='sweep':
            across=d in('down','dl','dr','up');end='me' if across else 'mt';mid=['mw','mm'] if d!='up' and across else ['mw','mw'] if across else ['mu','mw']
            out+=[c(mid[0],v),c(mid[1],v)]+[c(end)]*5+[I]*7+[c('aq')]*2+[c('aq',(t%4==1)*1 if t>3 else 0) for t in range(14)]+[c(mid[0],2*v),c(mid[1],2*v)]+[c(end,v)]*9+[I]*4
        else:
            out+=[c(s,v)]*3+[c(s)]*2+[I]*7+[c(q)]*2+[c(h,(1 if t%4==1 else 0) if t>4 else 0) for t in range(16)]
            out+=[c(s,2*v)]*2+([c(e,v)]*8 if e!=s else [c(s,2*v)]*8)+[I]*3
    return out
F1=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',13);F2=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',17)
def save(fr_,fn,ms=50):
    pal=fr_[len(fr_)//2].quantize(230,dither=0);out=[];du=[]
    for f in fr_:
        f=f.quantize(palette=pal,dither=0)
        if out and out[-1].tobytes()==f.tobytes():du[-1]+=ms
        else:out.append(f);du.append(ms)
    out[0].save(fn,save_all=True,append_images=out[1:],duration=du,loop=0);print(fn,len(out),sum(du),fr_[0].size)
def grid(cells,cols,fn,S=2,cw=112,x0=11,y0=6,y1=109,lab=None,rowlab=None):
    H=(y1-y0)*S+(16 if lab else 0);L=max(len(c) for c in cells);rows=-(-len(cells)//cols);fr_=[];bg=Image.new('RGB',(cols*cw*S,rows*H),(84,80,66));g=ImageDraw.Draw(bg)
    for i in range(len(cells)):
        X,Y=i%cols*cw*S,i//cols*H;cx=X+(DX+41-x0)*S;cy=Y+(DY+GY+71-y0)*S;g.ellipse((cx-14*S,cy-3*S,cx+14*S,cy+4*S),fill=(62,58,47))
        if lab:g.text((X+cw*S//2,Y+H-10),lab[i],font=F1,fill=(228,218,192),anchor='mm')
        if rowlab and i%cols==0:g.text((8,Y+8),rowlab[i//cols],font=F2,fill=(228,218,192))
    for t in range(L):
        o=bg.copy()
        for i,c in enumerate(cells):
            q=c[min(t,len(c)-1)].crop((x0,y0,x0+cw,y1));q=q.resize((q.width*S,q.height*S),0);o.paste(q,(i%cols*cw*S,i//cols*H),q)
        fr_.append(o)
    save(fr_,fn);return fr_
ORD=[n for f in('one','stab','punch','two','thrust','sweep','bow','pistol','long') for n in M if M[n][0]==f]
if __name__=='__main__':
    import sys
    mel=[n for n in ORD if M[n][0] in('one','stab','punch')];two=[n for n in ORD if M[n][0] in('two','thrust','sweep')];gn=[n for n in ORD if M[n][0] in('bow','pistol','long')];print(len(ORD),len(mel),len(two),len(gn))
    fr3=[]
    for ns,fn,c in((mel,'weapons_one_handed.gif',7),(two,'weapons_two_handed.gif',7),(gn,'weapons_guns_and_bow.gif',6)):
        a=grid([seq(n,'right') for n in ns],c,fn,x0=22,lab=[nm(n) for n in ns]);a[2].save(fn[:-4]+'_a.png');a[{'weapons_guns_and_bow.gif':30}.get(fn,26)].save(fn[:-4]+'_b.png');a[{'weapons_guns_and_bow.gif':28}.get(fn,46)].save(fn[:-4]+'_c.png')
    R_=['knife','fists','pitchfork','scythe','bow'];a=grid([seq(n,d,False) for n in R_ for d in D8],8,'new_movements_8_directions.gif',rowlab=['Stab','Punch','Thrust','Sweep','Bow']);a[9].save('nm_a.png');a[32].save('nm_b.png')
    R_=['woodaxe','broadaxe','shovel','pitchfork','scythe','chain'];a=grid([seq(n,d,False) for n in R_ for d in D8],8,'two_handed_8_directions.gif',rowlab=[nm(n) for n in R_])
    for i,t in enumerate((8,9,11,24,41,44,48)):a[t].crop((0,0,1792,206*5)).save(f'q{i}.png')
    R_=['hatchet','machete','hammer','saber','knife'];a=grid([seq(n,d,False) for n in R_ for d in D8],8,'one_handed_8_directions.gif',rowlab=[nm(n) for n in R_]);[a[t].save(f'q8{t}.png') for t in(9,46)]
