// ---------- appearance data (player, guards and every zombie share one body system) ----------
const SKINS=['#f0c8a0','#d8a880','#c08a62','#a06e48','#7a4e32','#5a3826'];
const HAIRC=['#1e1a16','#3a2a1c','#5a3e26','#8a6a3e','#b89a5e','#7a2e1a','#9a9a92','#d8d0c0'];
const CLOTHC=['#6a4a30','#4e5a3e','#3e4a5a','#5a3a3a','#6a6250','#3a3a3e','#7a6a4a','#4a3a52','#8a7a62','#2e3a2e'];
const SHIRTC=['#8a7a62','#a89a80','#6a7268','#7a5a4a','#5a6a7a','#9a8a6a'];
const BOTC=['#3a3028','#2e3440','#3c4a5a','#4a4234','#2a2a2a','#5a4a36'];
const BOOTC=['#1e1812','#3a2a1c','#2a2a2a','#4a3a2a'];
const HEADC=['#2e2218','#3a3a3e','#5a3a2a','#4e5a3e','#6a5a3a','#7a2e1a'];
const SCARFC=['#6e2a1e','#3e4a5a','#5a5a3a','#7a6a4a','#4a2a3a'];
// what the player's clothes can be dyed: id, name, colour. All cloth, leather and dye a county like this had in 1932. The first of each is the drawing as made (player-art.js).
const WEARC={
  shirt:[['ecru','Unbleached cotton','#a89576'],['white','Sunday white','#bcb6a4'],['chambray','Faded chambray','#74818a'],['indigo','Indigo work blue','#485363'],['flannel','Gray flannel','#83807a'],['drab','Army olive drab','#77704f'],['butternut','Butternut','#93774a'],['barn','Barn-red flannel','#7c453b'],['bottle','Bottle green','#525c4a'],['tobacco','Tobacco brown','#775840'],['black','Mourning black','#413d3b']],
  trousers:[['wool','Brown wool','#5f4738'],['denim','Blue denim','#4a5462'],['charcoal','Charcoal wool','#56534f'],['black','Black wool','#3a3634'],['duck','Tan duck canvas','#846b4a'],['khaki','Khaki drill','#7d7050'],['drab','Army olive drab','#5c583d'],['serge','Navy serge','#373e4a'],['cord','Russet corduroy','#684532']],
  boots:[['brown','Brown leather','#5f4735'],['black','Black leather','#383331'],['tan','Tan work leather','#836646'],['russet','Army russet','#6e4630'],['oxblood','Oxblood','#5a2e28'],['gray','Worn gray','#625c54']]};
const wearOf=(L,k)=>{const v=(L.wear||{})[k];return WEARC[k].find(o=>o[0]===v)||WEARC[k][0]};
const HAIRS=['short','messy','buzz','thick','thinning','bald','long','ponytail','bun','braid'];
// the 12 drawn faces (characters/head-art.js). Men first, then women. FACE_PARTS keeps the old face settings in step, for the portraits.
const FACES_M=['veteran','scarecrow','bulldog','brawler','farmhand','gambler','greenhorn','preacher'],FACES_F=['widow','nurse','drifter','matron'],FACES=[...FACES_M,...FACES_F];
const FACE_PARTS={veteran:['square','hooded','heavy','long','frown'],scarecrow:['narrow','narrow','thin','hooked','thin'],bulldog:['square','hooded','flat','broad','frown'],brawler:['square','narrow','angled','crooked','wide'],
  farmhand:['round','normal','flat','broad','smirk'],gambler:['square','narrow','angled','hooked','smirk'],greenhorn:['oval','normal','flat','long','thin'],preacher:['long','droopy','thin','long','thin'],
  widow:['oval','normal','arched','small','full'],nurse:['oval','normal','arched','small','full'],drifter:['oval','narrow','arched','long','full'],matron:['oval','hooded','arched','small','full']};
function headFace(L){const set=L.sex==='f'?FACES_F:FACES_M;return set.includes(L.face)?L.face:set[((L.seed|0)>>>0)%set.length]}
// which drawn outfit a look wears on the full-size body (characters/body-art.js). Tops not drawn yet borrow the nearest drawn one, in their own colour.
// every top and bottom has its own drawn layer now (tools/art/body/outfits.py); overalls and the dress bring their own legs
const OUTFIT_TOPS=new Set(['suspenders','shirt','vest','jacket','overalls','dress','duster','greatcoat','cardigan','sweater','tank','scrap','poncho','cloak']),OUTFIT_LEGS=new Set(['pants','skirt','breeches','knickers','ragged']);
const SLEEVED=new Set(['jacket','duster','greatcoat','cardigan','sweater','scrap']);   // tops whose own cloth runs down the arms
function outfitOf(L){const t=OUTFIT_TOPS.has(L.top)?L.top:'suspenders',b=t==='overalls'||t==='dress'?t:(OUTFIT_LEGS.has(L.bottom)?L.bottom:'pants'),under=t==='suspenders'||t==='shirt'||t==='tank';
  return{key:t+'|'+b,shirt:under?(L.topC||'#8a7a62'):(L.shirtC||'#8a7a62'),outer:L.topC||'#6a4a30'}}
function setFaceParts(L){L.face=headFace(L);const p=FACE_PARTS[L.face];[L.fshape,L.feyes,L.fbrows,L.fnose,L.fmouth]=p;return L}
const FACIAL=['none','stubble','beard','mustache'];
const HEADS=['none','fedora','widebrim','bowler','flatcap','beanie','hood','bandana','goggles','facewrap'];
const TOPS=['duster','greatcoat','cloak','jacket','scrap','poncho','cardigan','sweater','vest','suspenders','overalls','shirt','tank','dress'];
const BOTTOMS=['pants','breeches','knickers','ragged','skirt'];
const FACE_SHAPES=['oval','round','square','long','narrow'],FACE_EYES=['normal','narrow','wide','droopy','hooded'],FACE_BROWS=['flat','arched','angled','heavy','thin'],FACE_NOSES=['small','broad','long','hooked','crooked'],FACE_MOUTHS=['thin','wide','full','frown','smirk'];
const EYESC=['#3a2a1c','#5a4a2a','#3e5a7a','#4a6a4a','#6a6a66','#7a5a2a'],AGES=['young','adult','old'],GEAR=['canteen','dogtags','rope','watch'],BUILDS=['gaunt','sturdy'],EYEWEAR=['none','glasses','patch'],GLOVES=['none','fingerless','work'],MARKS=['scar','eyescar','burn','freckles','bruise','stitches','dirt'];
const LABEL={fedora:'Fedora',cardigan:'Cardigan',suspenders:'Shirt & braces',breeches:'Breeches & puttees',knickers:'Knickers & socks',pants:'Trousers',skirt:'Long skirt',jacket:'Work jacket',vest:'Waistcoat',shirt:'Work shirt',duster:'Duster coat',poncho:'Poncho',dress:'Dress',beanie:'Watch cap',glasses:'Round spectacles',dogtags:'ID discs',watch:'Pocket watch',canteen:'Army canteen',rope:'Coiled rope',bandana:'Bandana',hood:'Hood',pipeshot:'Pipe shotgun',eoka:'Spark pistol',piperifle:'Pipe rifle',short:'Short',messy:'Messy',buzz:'Buzzed',bald:'Bald',long:'Long',ponytail:'Ponytail',bun:'Top Knot',thick:'Thick',thinning:'Thinning',veteran:'Veteran',scarecrow:'Scarecrow',bulldog:'Bulldog',brawler:'Brawler',farmhand:'Farmhand',gambler:'Gambler',greenhorn:'Greenhorn',preacher:'Preacher',widow:'Widow',nurse:'Nurse',drifter:'Drifter',matron:'Matron',braid:'Braid',none:'None',stubble:'Stubble',beard:'Beard',mustache:'Mustache',widebrim:'Wide-brim hat',bowler:'Bowler',flatcap:'Newsboy cap',goggles:'Driving goggles',facewrap:'Face wrap',greatcoat:'Greatcoat',cloak:'Cloak',scrap:'Scrap leather',sweater:'Sweater',overalls:'Overalls',tank:'Undershirt',cargo:'Breeches',ragged:'Torn pants',gaunt:'Gaunt',oval:'Oval',round:'Round',square:'Square',narrow:'Narrow',normal:'Normal',droopy:'Droopy',hooded:'Hooded',flat:'Flat',arched:'Arched',angled:'Angled',heavy:'Heavy',thin:'Thin',small:'Small',broad:'Broad',hooked:'Hooked',crooked:'Crooked',full:'Full',frown:'Frown',smirk:'Smirk',wide:'Wide',young:'Young',adult:'Adult',old:'Old',canteen:'Canteen',knife:'Hunting knife',hatchet:'Hatchet',hammer:'Claw hammer',bat:'Baseball bat',rebar:'Rebar club',bow:'Short bow',dogtags:'Dog tags',rope:'Rope coil',watch:'Wristwatch',sturdy:'Sturdy',glasses:'Glasses',patch:'Eye patch',fingerless:'Fingerless',work:'Work gloves',scar:'Cheek scar',eyescar:'Eye scar',burn:'Burn',freckles:'Freckles',bruise:'Bruise',stitches:'Stitches',dirt:'Grime',yes:'Yes',no:'No',beanie:'Beanie',cap:'Cap',hood:'Hood',bandana:'Bandana',duster:'Duster',jacket:'Jacket',poncho:'Poncho',hoodie:'Hoodie',vest:'Vest',shirt:'Shirt',dress:'Dress',pants:'Pants',shorts:'Shorts',skirt:'Skirt',m:'Male',f:'Female',tireiron:'Tire iron',shovel:'Shovel',cornknife:'Corn knife'};
const DEFAULT_LOOK={sex:'m',build:'gaunt',skin:1,hair:'messy',hairC:'#3a2a1c',facial:'stubble',head:'widebrim',headC:'#2e2218',top:'duster',topC:'#6a4a30',shirtC:'#8a7a62',bottom:'pants',bottomC:'#3a3028',boots:'#1e1812',scarf:'#6e2a1e',eyewear:'none',gloves:'fingerless',bandolier:false,marks:['scar','dirt'],seed:1234,eyes:'#3e5a7a',age:'adult',gear:['canteen'],smelee:'knife',sside:'bow',face:'veteran',fshape:'square',feyes:'hooded',fbrows:'heavy',fnose:'long',fmouth:'frown'};
const mixHex=(a,b,t)=>{const A=parseInt(a.slice(1),16),B=parseInt(b.slice(1),16),m=s=>Math.round(((A>>s)&255)*(1-t)+((B>>s)&255)*t);return '#'+[16,8,0].map(s=>m(s).toString(16).padStart(2,'0')).join('')};
const pickR=a=>a[Math.floor(Math.random()*a.length)];
const wpick=pairs=>{let t=Math.random()*pairs.reduce((s,p)=>s+p[1],0);for(const [v,w] of pairs){if((t-=w)<=0)return v}return pairs[0][0]};
function randLook(zombie){return setFaceParts(randLook0(zombie))}
function randLook0(zombie){const sex=Math.random()<.5?'m':'f';
  const hair=sex==='m'?wpick([['short',4],['messy',3],['buzz',2],['thick',2],['thinning',1.5],['bald',1.5],['long',1],['ponytail',1]]):wpick([['long',4],['ponytail',3],['bun',2],['braid',2],['short',1],['messy',1],['buzz',.4]]);
  const top=zombie?wpick([['shirt',3],['suspenders',3],['vest',2.5],['overalls',2.5],['jacket',2],['cardigan',1.5],['sweater',1.2],['tank',1],['dress',sex==='f'?3:0],['duster',.6],['greatcoat',.7],['poncho',.3],['cloak',.3],['scrap',.3]]):pickR(TOPS.filter(t=>t!=='dress'||sex==='f'));
  const marks=MARKS.filter(()=>Math.random()<(zombie?.12:.2));
  return {sex,build:Math.random()<(zombie?.85:.75)?'gaunt':'sturdy',skin:Math.floor(Math.random()*SKINS.length),hair,hairC:zombie?wpick([[pickR(HAIRC),3],['#9a9a92',1],['#5a5a52',1]]):pickR(HAIRC),
    facial:sex==='m'?wpick([['none',3],['stubble',3],['beard',2],['mustache',1]]):'none',
    head:zombie?wpick([['none',7],['fedora',1.4],['flatcap',1.4],['bowler',.6],['beanie',.5],['widebrim',.5],['bandana',.3],['hood',.3],['goggles',.15],['facewrap',.2]]):pickR(HEADS),headC:pickR(HEADC),
    top,topC:pickR(CLOTHC),shirtC:pickR(SHIRTC),bottom:sex==='f'?wpick([['pants',2],['ragged',1.2],['skirt',top==='dress'?0:4],['breeches',.5],['knickers',.4]]):wpick([['pants',5],['breeches',1.5],['ragged',1.5],['knickers',.8]]),
    bottomC:pickR(BOTC),boots:pickR(BOOTC),scarf:Math.random()<(zombie?.1:.45)?pickR(SCARFC):null,
    eyewear:Math.random()<.12?(Math.random()<.75?'glasses':'patch'):'none',gloves:Math.random()<(zombie?.15:.5)?pickR(['fingerless','work']):'none',bandolier:!zombie&&Math.random()<.25,marks,seed:(Math.random()*1e9)|0,eyes:pickR(EYESC),age:zombie?wpick([['young',1],['adult',3],['old',1.5]]):wpick([['young',1],['adult',3],['old',1]]),gear:GEAR.filter(g=>Math.random()<(zombie?(g==='dogtags'||g==='watch'?.12:0):.35)),face:pickR(sex==='f'?FACES_F:FACES_M)}}
function zombieExtras(look){const rot=Math.random()<.18,base=SKINS[look.skin],skin=rot?mixHex(base,'#8a8670',.75):mixHex(base,'#7a8a66',.5);
  return {seed:(Math.random()*1e9)|0,skin,skinD:hex2(skin,-24),ribs:Math.random()<(rot?.3:.08),oneArm:Math.random()<.07,bare:Math.random()<.35,bloody:R(2,5)}}
const hh=(x,y,k)=>{const s=Math.sin(x*127.1+y*311.7+k*74.7)*43758.5453;return s-Math.floor(s)};
function vnoise(x,y,sc){const gx=Math.floor(x/sc),gy=Math.floor(y/sc),fx=x/sc-gx,fy=y/sc-gy,a=hh(gx,gy,9),b=hh(gx+1,gy,9),c=hh(gx,gy+1,9),d=hh(gx+1,gy+1,9),sx=fx*fx*(3-2*fx),sy=fy*fy*(3-2*fy);return a+(b-a)*sx+(c-a)*sy+(a-b-c+d)*sx*sy}

// a body outfit = its legs layer under its top layer, joined once and kept (both are stored before the walk bob, see body-art.js)
function bodySet(BV,L){const OC=outfitOf(L);let S=BV.c[OC.key];if(S)return S;const [t,l]=OC.key.split('|'),T=BV.tops[t]||BV.tops.suspenders,G=BV.legs[l]||BV.legs.pants;
  const j=(a,b)=>a.map((x,i)=>x.concat(b[i]));S={w:j(G.w,T.w),wa:T.wa,wb:G.wb,wo:G.wb,i:j(G.i,T.i),ia:T.ia,ib:G.ib,io:G.ib.map(()=>0),r:j(G.r,T.r),ra:T.ra,rb:G.rb,ro:G.rb};BV.c[OC.key]=S;return S}
