"""Turns the game's own look list (top, bottom, hat, colours, extras) into the new drawing, so nobody has to be dressed by hand."""
from faces16 import *
SKINS_={'own':0}
def fitOf(L,sex='m',hair='short',hc='brown',face='Veteran',beard='none',hat='none',tc='tan',skin='own'):
    t,b=L['top'],L.get('bottom','pants');c,bc=L.get('topC','tan'),L.get('bottomC','brown');u=L.get('under','#cfc6b2');f=dict(low=bc,strap=None,head=dict(hair=hair,hc=hc,beard=beard,hat=hat,tc=tc,face=face),skin=skin)
    if L.get('boots'):f['boots']=L['boots']
    if sex=='f':f['woman']=1
    if t=='shirt':f['top']=c
    elif t=='suspenders':f.update(top=c,strap='brown')
    elif t=='tank':f.update(top=c,tank=1)
    elif t=='sweater':f.update(top=c,knit=c)
    elif t=='cardigan':f.update(top=u,over=c)
    elif t=='vest':f.update(top=u,vest=c)
    elif t=='overalls':f.update(top=u,bib=c,low=c,strap=c)
    elif t=='dress':f.update(top=c,skirt=c,low='dark',hem=92,belt='brown')
    elif t=='jacket':f.update(top=u,coat=c,skirt=c,hem=77,flare=1,folds=((.93,1,0),),collar=u)
    elif t=='scrap':f.update(top=u,coat=c,skirt=c,hem=79,flare=1,folds=((.93,1,0),),collar=u,scrap=1)
    elif t=='greatcoat':f.update(top=u,coat=c,skirt=c,hem=90,flare=3,folds=COAT,collar=c,double=1,belt='brown')
    elif t=='duster':f.update(top=u,coat=c,skirt=c,hem=93,flare=3,folds=COAT,collar=u,open=1)
    elif t in('poncho','cloak'):f.update(top=u,wrap=c,kind=t)
    if t!='dress' and t!='overalls':
        if b in('knickers','breeches','ragged'):f['legs']=b
        if b=='skirt' and 'skirt' not in f:f.update(skirt=bc,low='dark',hem=92,belt='brown')
    for k in('scarf','gloves','bandolier','glasses','patch','plates','sturdy'):
        if L.get(k):f[k]=L[k]
    return f
SHOW=[('Sweater','knickers',fitOf(dict(top='sweater',topC='#5a5f4a',bottom='knickers',bottomC='#4a4234'),face='Farmhand',hair='thick',hc='red',hat='flatcap',tc='#5a4a36')),
('Tank top','ragged trousers',fitOf(dict(top='tank',topC='#b0a78f',bottom='ragged',bottomC='#4a4a52'),face='Brawler',hair='buzz',hc='black',skin='tan')),
('Poncho','breeches',fitOf(dict(top='poncho',topC='#7a4a34',bottom='breeches',bottomC='#4a4234'),face='Gambler',hair='short',hc='black',hat='widebrim',tc='#4a3a2c')),
('Cloak','',fitOf(dict(top='cloak',topC='#3e4438',bottom='pants',bottomC='#3a3028'),face='Scarecrow',hair='long',hc='brown',hat='hood',tc='#3e4438')),
('Scrap coat','gloves',fitOf(dict(top='scrap',topC='#5a4a38',bottom='ragged',bottomC='#3a3a34',gloves='fingerless'),face='Drifter',sex='f',hair='ponytail',hc='straw',hat='goggles')),
('Duster','bandolier',fitOf(dict(top='duster',topC='#7a6448',bottom='breeches',bottomC='#3a3a3e',bandolier=1),face='Veteran',hair='short',hc='grey',beard='mustache',hat='widebrim',tc='#5a4632')),
('Greatcoat','scarf',fitOf(dict(top='greatcoat',topC='#4a5058',bottom='breeches',bottomC='#2e2e32',scarf='#6e2a1e',boots='#2a2420'),face='Preacher',hair='short',hc='white',beard='beard')),
('Heavy build','eyepatch',fitOf(dict(top='suspenders',topC='#8a8676',bottomC='#4a3a2c',sturdy=1,patch=1),face='Bulldog',hair='bald',hc='black',beard='beard')),
('Warwick guard','helmet, scarf',fitOf(dict(top='greatcoat',topC='#4a4e3a',bottom='breeches',bottomC='#2a2c30',boots='#1e1812',scarf='#7a2018',gloves='work',bandolier=1),face='Brawler',hair='short',hc='brown',hat='helmet',tc='#54584a')),
('Warwick guard','chest plate',fitOf(dict(top='jacket',topC='#5a5440',bottom='pants',bottomC='#3a3a30',boots='#161412',scarf='#8a1e16',plates=1),sex='f',face='Homesteader',hair='braid',hc='brown',hat='helmet',tc='#5a5e60')),
('Sweater','skirt',fitOf(dict(top='sweater',topC='#6a4a4a',bottom='skirt',bottomC='#3e4248',scarf='#7a6a4a'),sex='f',face='Schoolmarm',hair='bun',hc='grey')),
('Cloak','',fitOf(dict(top='cloak',topC='#5a3a3a',bottom='skirt',bottomC='#3a3634'),sex='f',face='Widow',hair='long',hc='black',hat='hood',tc='#5a3a3a'))]
def sheet_(rows,cols,S=4,w=46,hh=80):
    o=Image.new('RGB',(len(cols)*w*S,len(rows)*hh*S),(66,60,46))
    for r,f in enumerate(rows):
        for i,(d,k) in enumerate(cols):im=Image.fromarray(view(d,k,f)[26:106,67-w//2:67+w//2].copy()).resize((w*S,hh*S),0);o.paste(im,(i*w*S,r*hh*S),im)
    return o
import random
CLOTHC=['#6a4a30','#4e5a3e','#3e4a5a','#5a3a3a','#6a6250','#3a3a3e','#7a6a4a','#4a3a52','#8a7a62','#2e3a2e'];BOTC=['#3a3028','#2e3440','#3c4a5a','#4a4234','#2a2a2a','#5a4a36'];BOOTC=['#1e1812','#3a2a1c','#2a2a2a','#4a3a2a'];HAIRC=['#1e1a16','#3a2a1c','#5a3e26','#8a6a3e','#b89a5e','#7a2e1a','#9a9a92','#d8d0c0'];SCARFC=['#6e2a1e','#3e4a5a','#5a5a3a','#7a6a4a','#4a2a3a']
TOPS=['duster','greatcoat','cloak','jacket','scrap','poncho','cardigan','sweater','vest','suspenders','overalls','shirt','tank','dress'];HEADS=['none','fedora','widebrim','bowler','flatcap','beanie','hood','bandana','goggles','facewrap']
def rand(q):
    """the game's own dice for a stranger (randLook in characters/appearance.js)"""
    W=lambda P:q.choices([p[0] for p in P],[p[1] for p in P])[0];sex=q.choice('mf');t=q.choice([x for x in TOPS if x!='dress' or sex=='f']);L=dict(top=t,topC=q.choice(CLOTHC),under=q.choice(['#8a7a62','#a89c84','#cfc6b2','#74787a']),bottomC=q.choice(BOTC),boots=q.choice(BOOTC))
    L['bottom']=W([('pants',2),('ragged',1.2),('skirt',4),('breeches',.5),('knickers',.4)]) if sex=='f' else W([('pants',5),('breeches',1.5),('ragged',1.5),('knickers',.8)])
    if q.random()<.45:L['scarf']=q.choice(SCARFC)
    if q.random()<.5:L['gloves']=q.choice(['fingerless','work'])
    if q.random()<.25:L['bandolier']=1
    if q.random()<.12:L[q.choice(['glasses','glasses','patch'])]=1
    if q.random()<.25:L['sturdy']=1
    hair=W([('short',4),('messy',3),('buzz',2),('thick',2),('thinning',1.5),('bald',1.5),('long',1),('ponytail',1)]) if sex=='m' else W([('long',4),('ponytail',3),('bun',2),('braid',2),('short',1),('messy',1)])
    return fitOf(L,sex=sex,hair=hair,hc=q.choice(HAIRC),face=q.choice(list(LADIES if sex=='f' else MEN)),beard=W([('none',6),('beard',2),('mustache',1)]) if sex=='m' else 'none',hat=q.choice(HEADS+['none','none']),tc=q.choice(['#2e2218','#4a4234','#3a3a3e','#5a4a36','#4e5a3e','#6a5a3a']),skin=str(q.choices(range(6),(3,3,2,1.5,1.2,1))[0]))
if __name__=='__main__':
    BG=(66,60,46);fo=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',17);fs=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',14);S=4;w,hh=54,80
    CC={};
    def fr(i,f,d,k):
        if (i,d,k) not in CC:CC[i,d,k]=Image.fromarray(view(d,k,f)[26:26+hh,67-w//2:67+w//2].copy()).resize((w*S,hh*S),0)
        return CC[i,d,k]
    def page(d,k):
        o=Image.new('RGB',(6*w*S,2*(hh*S+44)),BG);g=ImageDraw.Draw(o)
        for i,(n,j,f) in enumerate(SHOW):
            im=fr(i,f,d,k);X,Y=i%6*w*S,i//6*(hh*S+44);o.paste(im,(X,Y+42),im);g.text((X+w*S//2,Y+16),n,fill=(235,225,200),font=fo,anchor='mm');g.text((X+w*S//2,Y+34),j,fill=(170,160,140),font=fs,anchor='mm')
        return o
    F=[page(d,f'w{i}') for d in range(8) for i in range(8)];mix=np.unique(np.concatenate([np.asarray(q).reshape(-1,3)[::3] for q in F[::5]]),axis=0);pal=Image.fromarray(mix[None].astype('uint8')).quantize(255,method=0,dither=0);F=[q.quantize(palette=pal,dither=0) for q in F];F[0].save('wardrobe_walking.gif',save_all=True,append_images=F[1:],duration=95,loop=0)
    page(0,'i0').save('wardrobe.png');page(1,'w1').save('/tmp/w1.png')
    q=random.Random(1932);o=Image.new('RGB',(12*46*S,4*(hh*S-8)),BG)
    for i in range(48):
        f=rand(q);d=[0,1,2,3,7,0,1,6,0,5,4,0][(i*5+i//12)%12];k=['i0','w1','w3','w5'][i%4] if d else 'i0';im=Image.fromarray(view(d,k,f)[26:26+hh,67-23:67+23].copy()).resize((46*S,hh*S),0);o.paste(im,(i%12*46*S,i//12*(hh*S-8)),im)
    o.save('random_crowd.png')
