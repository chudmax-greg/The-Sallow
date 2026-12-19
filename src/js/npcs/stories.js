// ---------- stories: who it happened to, what went wrong, what was left. Picked in pieces so no two sound alike, and whatever you find has to match ----------
// what: 'dead' the dead got them, 'men' armed men, 'sick' a fever, 'broke' bad luck, 'row' they turned on each other, 'ran' they left in a hurry
const STORY={
  wagon:{who:['A trader out of Harrow','A tinker and his boy','A family moving to Vell','Two brothers hauling salt','A preacher with a cart','A peddler nobody knew'],
    what:[['broke','threw a wheel'],['broke','lost the mule'],['dead','got caught by the dead'],['men','got stopped by men with rifles'],['ran','left the cart and ran'],['sick','took sick on the way']],
    left:[['food','There was food on it.'],['tools','It was loaded with tools.'],['medicine','There was medicine in the box.'],['water','They had water barrels, full ones.'],['locked','There was a locked box under the seat.']]},
  cellar:{who:['Old $','The widow $','$, that hermit,','One of the $ sisters','Old man $'],
    what:[['sick','died of a fever'],['dead','got taken by the dead'],['broke','died in the cold snap'],['broke','went quiet a week ago'],['ran','walked off and never came back']],
    left:[['food','That cellar is still full.'],['water','Kept water down there. Barrels of it.'],['drink','Made whiskey. Everybody knew it.'],['medicine','Used to nurse. Kept a cupboard of it.'],['locked','Never trusted the bank, either.']]},
  guns:{who:['A deputy','A gate guard from Northgate','An old hunter','A bounty man','One of the Harrow watch'],
    what:[['dead','went down fighting the dead'],['men','got shot off his horse'],['sick','crawled off with a fever'],['ran','dropped everything and ran'],['broke','broke a leg and froze']],
    left:[['pistol','Wore a good pistol.'],['rifle','Carried a rifle you would kill for.'],['shotgun','Had a shotgun and a belt of shells.'],['ammo','Had more shells than sense.']]},
  camp:{who:['Three scavengers','A family of four','Two boys from Warwick','Some of Cray\'s men','Foragers from Fenwick','A surveyor and his crew'],
    what:[['dead','got hit by the dead in the night'],['sick','all took a fever'],['row','fell out with each other'],['ran','left in the middle of supper'],['men','were robbed in their sleep']],
    left:[['tools','Their tools are still lying there.'],['food','They had a week of food.'],['medicine','They had powder with them, for all the good it did.'],['weapon','One of them had a good blade.'],['scrap','They had been stripping the old machines.']]},
  person:{who:['A girl from one of the farms','An old man','A trader\'s boy','A woman on her way to Vell','One of the scavengers','A farmhand'],
    what:[['cut','is out there with a bad cut'],['ribs','took a fall and can\'t get up'],['scared','is hiding and won\'t come out'],['bite','got separated from the others'],['cut','barely got clear of the dead']],
    left:[['x','Somebody heard them calling.'],['x','Nobody will go.'],['x','They won\'t last another night.'],['x','They were alive this morning.']]}};
const WHERE_WORD={wagon:['','over ','out '],cellar:['','out ',''],guns:['','out ',''],camp:['','out ',''],person:['','out ','']};
function newStory(kind){const S=STORY[kind],w=pick(S.what),l=pick(S.left);return{who:S.who.indexOf(pick(S.who)),what:S.what.indexOf(w),left:S.left.indexOf(l),ord:Math.random()<.35?1:0}}
function tellStory(kind,st,where,nm){const S=STORY[kind],who=S.who[st.who].replace('$',nm.split(' ').slice(-1)[0]),what=S.what[st.what][1],left=S.left[st.left][1];return st.ord?`${left} ${who} ${what} ${where}.`.replace(/^There was/,'There was').replace(/^(\w)/,c=>c.toUpperCase()):`${who} ${what} ${where}. ${left}`}
const storyWhat=(k,st)=>STORY[k].what[st.what][0],storyLeft=(k,st)=>STORY[k].left[st.left][0];
// what is lying there is what they said was lying there
function storyLoot(kind,st,d){const L=[],s=(k,n)=>{const e=L.find(o=>o.k===k);if(e)e.n+=n;else L.push({t:'stack',k,n})},am=()=>pick(['rounds','shells','rifle']),left=storyLeft(kind,st),gun=(ok,tier)=>{const all=GUN_TIER_LIST(tier).filter(ok);if(all.length)L.push({t:'gun',id:pick(all)})},rich=Math.random()<.06+.5*d;
  if(left==='food'){s('food',R(2,3));s(pick(['pork','bread','veg']),R(1,2))}else if(left==='tools'){const t=meleeOf(rich?'rare':'uncommon');if(t)L.push({t:'tool',k:t,dur:Math.round(MELEE[t].dur*(.6+Math.random()*.4))});s('repairkit',1);s('scrap',R(4,8))}
  else if(left==='medicine'){s('bandages',R(2,3));s('fever',R(1,3));if(Math.random()<.5)s('drugs',1)}else if(left==='water'){s('water',R(3,4));s('food',1)}else if(left==='drink'){s('booze',R(2,4));s('food',1)}
  else if(left==='locked')L.push({t:'cash',n:Math.round(R(25,60)*(1+d)),why:'In a locked box, until you opened it.'});
  else if(left==='pistol'){gun(g=>GUNS[g].pistol,rich?'epic':'good');s('rounds',R(5,10))}else if(left==='rifle'){gun(g=>!GUNS[g].pistol&&GUNS[g].ammo==='rifle',rich?'epic':'good');s('rifle',R(5,10))}else if(left==='shotgun'){gun(g=>GUNS[g].ammo==='shells',rich?'epic':'good');s('shells',R(4,8))}else if(left==='ammo'){s(am(),R(10,16));s(am(),R(6,10))}
  else if(left==='weapon'){const t=meleeOf(rich?'rare':'uncommon');if(t)L.push({t:'tool',k:t,dur:Math.round(MELEE[t].dur*(.6+Math.random()*.4))});s('food',1)}else if(left==='scrap'){s('scrap',R(8,14));s('repairkit',1)}
  if(kind==='wagon'&&Math.random()<.5)s(am(),R(4,8));if(kind==='cellar'&&left!=='water')s('water',1);return L}
// ---------- what the place looks like ----------
// pieces are offsets in tiles from the thing you search
const SCENES={camp:{dead:{tents:[[-3,-1,1],[3,-2,0]],pit:1,rolls:[[-2,2]],bodies:2,blood:5,junk:[['crate',2,1],['pot',1,2]],line:'Both bedrolls on the far side are still rolled. They never got to them.'},
    sick:{tents:[[-3,-2,0],[3,-2,0]],pit:1,rolls:[[-3,1],[-2,2],[2,2]],bodies:2,blood:0,junk:[['bucket',-1,2],['bottles',1,1]],neat:1,line:'Two of them are in their blankets with their hands folded. Whoever did that is not here.'},
    row:{tents:[[-3,-1,0]],pit:1,rolls:[[2,2]],bodies:1,blood:3,junk:[['bottles',-1,1],['bottles',2,-1],['cards',0,2]],line:'There is a hand of cards laid out by the fire. Somebody had been winning.'},
    ran:{tents:[[-3,-2,0],[3,-1,0]],pit:2,rolls:[[-2,2],[2,2]],bodies:0,blood:0,junk:[['pot',0,1],['boots',-1,2],['plates',1,2]],line:'There is still food in the bowls. One pair of boots is standing by the tent, laced.'},
    men:{tents:[[-3,-1,2],[3,-2,1]],pit:1,rolls:[[-2,2]],bodies:2,blood:4,junk:[['crate',2,1],['crate',-1,2],['casings',1,1]],line:'Every bag has been turned out. The casings on the ground are all the same make.'}},
  wagon:{dead:{bodies:2,blood:5,junk:[['crate',2,1],['wheel',-3,1]],line:'The harness is chewed through.'},men:{bodies:1,blood:3,junk:[['crate',2,1],['crate',-2,2],['casings',1,2]],line:'One shot, from a long way off. They took the animals and not much else.'},broke:{bodies:0,blood:0,junk:[['wheel',-2,1],['crate',2,1],['crate',3,0]],line:'The axle is cracked right through. They stacked the load neatly, as if they were coming back for it.'},ran:{bodies:0,blood:0,junk:[['crate',2,1],['boots',-2,2],['hat',1,2]],line:'Somebody lost a shoe here and did not stop for it.'},sick:{bodies:1,blood:0,junk:[['bucket',-2,1],['crate',2,1]],rolls:[[1,2]],neat:1,line:'There is a blanket spread in the shade under the wagon.'}},
  cellar:{any:{bodies:0,blood:0,junk:[['grave',-3,1]],line:''}},guns:{any:{bodies:1,blood:2,junk:[['hat',1,1],['casings',-1,1]],rolls:[[2,1]],line:'He picked a good spot. You can see both ways from here.'}}};
function sceneOf(h){if(h.sc)return h.sc;const S=SCENES[h.kind];if(!S){return h.sc={b:[],d:[]}}const w=h.st?storyWhat(h.kind,h.st):'any',D=S[w]||S.any||Object.values(S)[0],o={b:[],d:[],line:D.line},ok=(x,y)=>tAt(h.tx+Math.round(x),h.ty+Math.round(y))===T.GROUND,put=(k,x,y,v)=>{if(ok(x,y))o.d.push([k,Math.round(x*TS),Math.round(y*TS),v||0])};
  const fx=h.id%2?1:-1;for(const [x,y,v] of D.tents||[])put('tent',x*fx,y,v);if(D.pit)put('pit',0,1.6,D.pit===2?1:0);for(const [x,y] of D.rolls||[])put('roll',x*fx,y,R(0,2));for(const [k,x,y] of D.junk||[])put(k,x*fx+(Math.random()-.5)*.5,y+(Math.random()-.5)*.4);
  for(let i=0;i<D.blood;i++)put('blood',(Math.random()-.5)*6,(Math.random()-.5)*4,R(5,11));const at=D.neat&&D.rolls?D.rolls.map(([x,y])=>[x*fx,y]):null;for(let i=0;i<D.bodies;i++){const [x,y]=at&&at[i]||[R(-30,30)/10||1,R(10,32)/10];if(ok(x,y))o.b.push({x:Math.round(x*TS),y:Math.round(y*TS),dir:i%2?1:-1,look:npcLook(Math.random()<.35?'f':'m',{pack:0}),id:8400+h.id*4+i})}
  return h.sc=o}
function drawProp(k,x,y,v){const R0=(a,b,c,d,col)=>rect(Math.round(x+a),Math.round(y+b),c,d,col);
  if(k==='tent'){if(v){R0(-34,-9,68,16,'#0e0b09');R0(-33,-8,66,14,v===2?'#4e4a3a':'#5a5240');for(let i=0;i<6;i++)R0(-30+i*11,-8+(i*5)%7,8,2,v===2?'#38352a':'#6e6450');R0(-6,-13,3,14,'#4a3424');R0(10,-4,14,2,'#2c281e');return}
    R0(-38,2,76,5,'rgba(0,0,0,.35)');for(let i=0;i<46;i++){const w=Math.round(4+i*1.45);R0(-w/2-1,-46+i,w+2,1,'#0e0b09');R0(-w/2,-46+i,w,1,i%9<1?'#59503c':'#6e6248');R0(-w/2,-46+i,Math.round(w*.34),1,i%9<1?'#6e6248':'#85775a')}for(let i=0;i<34;i++){const w=Math.round(1+i*.62);R0(-w/2,-34+i,w,1,'#120e0a')}R0(-1,-50,2,6,'#4a3424');return}
  if(k==='pit'){R0(-15,2,30,4,'rgba(0,0,0,.3)');for(let i=0;i<10;i++){const a=i/10*6.28;R0(Math.cos(a)*12-2,Math.sin(a)*6-2,5,4,'#4a4440');R0(Math.cos(a)*12-2,Math.sin(a)*6-2,5,1,'#6a6460')}R0(-8,-2,16,4,'#1a1512');R0(-6,-3,11,2,'#2a211a');if(v){R0(-4,-2,3,2,'#a8481e');R0(3,-1,2,1,'#c86a2a');if(Math.random()<.05)parts.push({x:x+cx,y:y+cy-8,vx:R(-3,3),vy:-R(6,12),l:.8,c:'#5a524a'})}return}
  if(k==='roll'){const c=['#5a3a34','#3e4a52','#4e4a34'][v%3];R0(-17,-5,34,11,'#0e0b09');R0(-16,-4,32,9,c);R0(-16,-4,32,2,hex2(c,18));R0(-15,-3,7,7,'#9a8c70');R0(6,0,9,1,hex2(c,-20));return}
  if(k==='crate'){R0(-11,-16,22,18,'#0e0b09');R0(-10,-15,20,16,'#6a4c2e');R0(-10,-15,20,3,'#86623c');R0(-8,-14,16,4,'#17100a');R0(-10,-6,20,1,'#4a3420');R0(8,-19,10,3,'#5a4026');return}
  if(k==='wheel'){for(let i=0;i<16;i++){const a=i/16*6.28;R0(Math.cos(a)*14-2,Math.sin(a)*8-2,4,3,'#4a3424')}R0(-13,-1,26,2,'#5e4430');R0(-1,-7,2,14,'#5e4430');R0(-3,-2,6,4,'#2c1e12');return}
  if(k==='pot'){R0(-6,-9,12,10,'#0e0b09');R0(-5,-8,10,8,'#34342f');R0(-5,-8,10,2,'#55554c');R0(-8,-7,2,2,'#55554c');return}
  if(k==='bucket'){R0(-6,-10,12,11,'#0e0b09');R0(-5,-9,10,9,'#5c5a52');R0(-5,-9,10,2,'#2a3236');return}
  if(k==='bottles'){R0(-7,-2,9,4,'#2a3a26');R0(2,-1,4,2,'#3e5236');R0(4,-9,4,9,'#3a2a18');R0(5,-12,2,3,'#5a4426');return}
  if(k==='cards'){for(let i=0;i<5;i++)R0(-10+i*4,-1+(i%2),4,5,'#c8bda0');R0(3,-5,4,5,'#a89a7c');return}
  if(k==='plates'){for(const [a,b] of [[-9,0],[3,-3],[8,3]]){R0(a,b,9,4,'#6a6860');R0(a+2,b+1,5,2,'#4a3a26')}return}
  if(k==='boots'){for(const a of [-7,1]){R0(a,-9,5,9,'#1c1410');R0(a,-3,8,4,'#2a1e16');R0(a,-9,5,1,'#4a3626')}return}
  if(k==='hat'){R0(-10,0,20,3,'#241a12');R0(-5,-5,10,5,'#34261a');R0(-5,-1,10,1,'#6a2a20');return}
  if(k==='casings'){for(let i=0;i<8;i++)R0(-12+(i*37)%24,-4+(i*23)%10,3,1,'#b08a3a');return}
  if(k==='grave'){R0(-12,-3,24,11,'#3a2e20');R0(-12,-3,24,2,'#54422e');R0(-2,-22,4,20,'#5a4430');R0(-8,-17,16,3,'#5a4430');return}
  if(k==='blood'){R0(-v,-v*.35,v*2,Math.max(3,v*.7|0),'rgba(58,12,8,.75)');R0(-v*.5,-v*.5,v,Math.max(3,v|0),'rgba(74,16,12,.6)')}}
const FLAT={blood:1,cards:1,casings:1,plates:1,roll:1};
function drawScene(h,addE){const c=sceneOf(h);for(const [k,dx,dy,v] of c.d){const wx=h.x+dx,wy=h.y+dy,d=()=>{const [x,y]=scr(wx,wy);drawProp(k,x,y,v)};addE((FLAT[k]?wy-40:wy)/TS|0,d,FLAT[k]?wy-40:wy)}
  for(const b of c.b)addE((h.y+b.y)/TS|0,()=>drawBody({...b,x:h.x+b.x,y:h.y+b.y,kind:'ground',meth:'shot'}),h.y+b.y)}
