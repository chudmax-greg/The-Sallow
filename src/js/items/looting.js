// ---------- searching: roll 1-3 dice. Every 1-2 makes noise. The best die decides the ONE find (3 low ... 6 best); each 6 also has a small shot at a prize instead ----------
const HORDE_BASE=1,RISK_MULT={1:1,2:2.5,3:5}; // zombies drawn per noisy die × multiplier for dice rolled
const EMPTY_HOUSE=.42;   // hand-drawn houses: few places to look, some of them empty, and they never refill
const EMPTY_CHANCE=.12,TIER_ODDS={low:.6075,medium:.35,good:.04,epic:.0025},GAMBLE_CHANCE=.20; // plain search; 20% of non-empty containers also offer a dice gamble
const JACKPOT=.03; // added up per six rolled: 1 six 3%, 2 sixes 6%, 3 sixes 9% (bank vaults double it)
const LOOT={HOUSE:{rifle:.6,oil:.5,powder:.15,scrap:3,bandages:2,rounds:1.2,shells:1.2,arrows:.6,tool:.5,tools:['knife','hammer','board']},
  BRICK:{rifle:.3,oil:.35,powder:.2,scrap:3,rounds:1,shells:1,bandages:1,tool:.6,tools:['hammer','pipe','board']},
  'GENERAL STORE':{food:0.48,rifle:.8,flares:.2,oil:.8,powder:.5,scrap:2,bandages:1.5,rounds:1.5,shells:1.5,arrows:1,tool:.7,tools:['knife','hammer','hatchet']},
  'DRY GOODS':{scrap:2,bandages:3.5,tool:.3,tools:['knife']},
  DRUGS:{powder:.3,bandages:7,scrap:1,tool:.2,tools:['knife']},
  HARDWARE:{rifle:.6,flares:.15,oil:.8,powder:1,scrap:5,shells:.5,tool:2.2,tools:['hammer','hatchet','rebar','pipe']},
  GARAGE:{flares:.25,oil:1.3,powder:.7,scrap:6,shells:.6,tool:1.6,tools:['pipe','rebar','hammer']},
  'FEED & SEED':{rifle:1.2,oil:.4,powder:1.2,scrap:3,arrows:2.5,tool:1.2,tools:['hatchet','knife']},
  BANK:{rifle:1,rounds:4,shells:1.2,scrap:1,tool:.2,tools:['bat']},
  SALOON:{rifle:.6,rounds:2.5,shells:2.5,bandages:1,tool:.6,tools:['bat','board']},
  HOTEL:{oil:.5,bandages:2,rounds:1.5,scrap:2,tool:.4,tools:['knife','bat']},
  'POST OFFICE':{scrap:3,rounds:1,bandages:1},
  CAFE:{scrap:2,bandages:1,tool:.5,tools:['knife']},BAKERY:{scrap:2,bandages:1,tool:.4,tools:['knife']},
  BARBER:{bandages:3,tool:1.2,tools:['knife']},
  'PICTURE SHOW':{scrap:3,rounds:1,shells:1,tool:.4,tools:['bat']},
  CAR:{rifle:.4,flares:.3,oil:.9,scrap:4,shells:1.5,rounds:1.5,tool:.6,tools:['rebar','pipe','hammer']}};
Object.assign(LOOT,{BARN:{oil:1,scrap:3,powder:.6,shells:.6,rifle:.6,tool:2.4},FARMHOUSE:{oil:.6,rifle:.9,shells:.9,bandages:1.5,scrap:2,tool:.8},UPSTAIRS:{food:0.48,bandages:1.6,oil:.6,scrap:1.6,rounds:.8,shells:.6,rifle:.5,powder:.2,tool:.45,tools:['knife','hammer','board']},
  PANTRY:{food:3.4,water:.35,scrap:1,oil:.4,tool:.15,tools:['knife']},WASHROOM:{bandages:3,scrap:1.2},
  CELLAR:{food:0.88,oil:.9,bandages:.7,scrap:1,powder:.4,rifle:.5,shells:.5,tool:.3},
  WAGON:{scrap:3,oil:.4,tool:1.2},OUTHOUSE:{scrap:1,bandages:.3,rounds:.3},CHURCH:{bandages:3,oil:1.2,scrap:1,tool:.3},SCHOOL:{scrap:2,bandages:1,oil:.5,tool:.3},DEPOT:{scrap:3,oil:.8,rifle:.6,rounds:.6,flares:.4,tool:.9}});
// bandages were everywhere; clean water is worth finding
for(const k in LOOT)if(LOOT[k].bandages)LOOT[k].bandages*=.27;Object.assign(LOOT.HOUSE,{water:.18});Object.assign(LOOT.FARMHOUSE,{water:.5});Object.assign(LOOT.CELLAR,{water:.55});Object.assign(LOOT['GENERAL STORE'],{water:.35});Object.assign(LOOT.HOTEL,{water:.4});Object.assign(LOOT.SALOON,{water:.4});Object.assign(LOOT.CAFE,{water:.4});Object.assign(LOOT.CHURCH,{water:.4});
LOOT.HARDWARE.cutters=.5;LOOT.GARAGE.cutters=.45;LOOT.BARN.cutters=.3;LOOT['FEED & SEED'].cutters=.25;LOOT.DEPOT.cutters=.25;
LOOT.SMITHY={scrap:6,oil:.7,rebar:0,powder:.3,tool:2.8,tools:['hammer','rebar','hatchet','pipe'],cutters:.5};LOOT['POOL HALL']=LOOT.SALOON;LOOT.MERCANTILE=LOOT['GENERAL STORE'];LOOT.STORE=LOOT.BRICK;
const PLACE={SMITHY:'Blacksmith','POOL HALL':'Pool hall',PANTRY:'Pantry',WASHROOM:'Washroom',BARN:'Barn',FARMHOUSE:'Farmhouse',CELLAR:'Root cellar',WAGON:'Farm wagon',OUTHOUSE:'Outhouse',CHURCH:'Church',SCHOOL:'Schoolhouse',DEPOT:'Railroad depot',HOUSE:'House',BRICK:'Brick building',CAR:'Wrecked car',DRUGS:'Drugstore',HARDWARE:'Hardware store',GARAGE:'Garage','FEED & SEED':'Feed & seed',BANK:'Bank',SALOON:'Saloon',HOTEL:'Hotel','POST OFFICE':'Post office',CAFE:'Café',BAKERY:'Bakery',BARBER:'Barber shop','PICTURE SHOW':'Picture show','GENERAL STORE':'General store',MERCANTILE:'Mercantile','DRY GOODS':'Dry goods',STORE:'Store'};
function placeOf(c){if(c.place)return c.place;if(c.car)return'CAR';const b=buildings[c.b];if(!b)return'HOUSE';return b.sign||b.kind||(b.brick?'BRICK':'HOUSE')}
const rollD=n=>Array.from({length:n},()=>1+(Math.random()*6|0));
const PLACE_TAG={SMITHY:'hardware','POOL HALL':'saloon',HOUSE:'house',BRICK:'house','POST OFFICE':'house','PICTURE SHOW':'house',HARDWARE:'hardware',GARAGE:'garage','FEED & SEED':'feed',SALOON:'saloon',HOTEL:'hotel',BANK:'bank',BARBER:'barber',CAFE:'cafe',BAKERY:'cafe',CAR:'car','GENERAL STORE':'store',MERCANTILE:'store','DRY GOODS':'store',DRUGS:'store',STORE:'store',BARN:'farm',FARMHOUSE:'farm',CELLAR:'farm',WAGON:'farm',OUTHOUSE:'farm',CHURCH:'house',SCHOOL:'house',DEPOT:'garage'};
function pickMelee(c,tier){const tag=PLACE_TAG[placeOf(c)]||'house',all=Object.keys(MTIER).filter(k=>MTIER[k]===tier),here=all.filter(k=>(MWHERE[k]||'').split(' ').includes(tag));return pick(here.length&&Math.random()<.6?here:all)}
// ---- the new buildings: what you find depends on where you look. Numbers are shares, before bullets are thinned out for guns you do not own
const HS_LOOT={
  GARAGE:{oil:46,scrap:18,tool:14,cutters:6,flares:6,repairkit:4,powder:3,cigs:2},
  SMITHY:{tool:44,scrap:28,cutters:8,repairkit:8,oil:8,powder:4},
  'GENERAL STORE':{food:24,oil:16,cigs:7,rounds:12,rifle:10,shells:12,scrap:7,water:7,tool:6,bandages:5,arrows:4,booze:3},
  DRUGS:{bandages:52,fever:9,drugs:22,booze:5,water:4,cigs:2,scrap:4},
  CAFE:{food:38,water:24,cigs:5,booze:7,scrap:9,oil:7,tool:6},
  PANTRY:{food:48,water:20,oil:10,booze:7,scrap:10,tool:5},
  HOUSE:{oil:20,scrap:18,cigs:8,tool:14,booze:9,shells:12,rifle:10,bandages:7,food:4,powder:4},
  UPSTAIRS:{cigs:10,bandages:16,rounds:20,shells:10,scrap:11,oil:9,tool:7,booze:6,drugs:6,cigar:3},
  WASHROOM:{bandages:48,drugs:18,scrap:16,water:6,cigs:3},
  BANK:{cigs:14,cigar:16,rounds:24,scrap:20,booze:10,tool:4},
  'POOL HALL':{booze:36,cigs:14,cigar:6,tool:12,rounds:12,shells:12,water:4,scrap:4},
  HOTEL:{cigs:10,booze:17,bandages:16,water:12,rounds:12,oil:9,drugs:6,cigar:5,scrap:8},
  CHURCH:{oil:44,bandages:20,booze:13,water:9,scrap:8,food:5},
  SCHOOL:{scrap:32,oil:26,bandages:18,tool:9,cigs:3,food:4},
  BARN:{tool:36,scrap:20,oil:18,cutters:8,rifle:10,shells:10,powder:7},
  OUTHOUSE:{scrap:40,cigs:12,booze:16,bandages:8}};
const HS_CASH={BANK:[1.1,8,28],HOUSE:[.2,1,8],UPSTAIRS:[.3,1,12],PANTRY:[.05,1,4],WASHROOM:[.05,1,4],SMITHY:[.1,1,5],GARAGE:[.25,1,9],BARN:[.05,1,4],OUTHOUSE:[.1,1,5],CHURCH:[.3,1,8],SCHOOL:[.05,1,3]};
function hsDraw(c,q,noTool){const t=HS_LOOT[placeOf(c)],own=(a,y,n)=>W.some(w=>w.owned&&w.ammo===a)?y:n,cut={rounds:own('rounds',1,.3),rifle:own('rifle',1,.3),shells:own('shells',1,.3),flares:own('flares',1,.4),arrows:W.some(w=>w.owned&&w.type==='bow')?1:.2,tool:noTool?0:q>=3?1:.4,cutters:invCount('cutters')?0:q>=2?1:0,cigar:q>=3?1:0,repairkit:q>=2?1:0};
  let sum=0;const wt={};for(const k in t){wt[k]=t[k]*(cut[k]==null?1:cut[k]);sum+=wt[k]}let r=Math.random()*sum,k='scrap';for(const kk in wt){r-=wt[kk];if(r<=0){k=kk;break}}
  if(k==='tool')return{t:'tool',k:pickMelee(c,q>=3&&Math.random()<.25?'uncommon':'common')};
  const n=k==='scrap'?1+(Math.random()*q|0):k==='cigs'||k==='powder'?(q>=5?3:q>=3?2:1):k==='arrows'?3:k==='rounds'||k==='rifle'||k==='shells'?(q>=5?4:q>=3?3:1+(Math.random()*2|0)):k==='oil'||k==='food'||k==='bandages'?(q>=5?2:1):1;return{t:'stack',k,n}}
function lootDraw(c,q,noTool){if(c.hs&&HS_LOOT[placeOf(c)])return hsDraw(c,q,noTool);const t=LOOT[placeOf(c)]||LOOT.HOUSE,usesR=W.some(w=>w.owned&&w.ammo==='rounds'),usesS=W.some(w=>w.owned&&w.ammo==='shells'),bow=W.some(w=>w.owned&&w.type==='bow');
  const usesRf=W.some(w=>w.owned&&w.ammo==='rifle'),usesF=W.some(w=>w.owned&&w.ammo==='flares'),am=q>=3?1:0,wt={scrap:t.scrap||0,bandages:t.bandages||0,powder:(t.powder||0)*(q>=2?1:.4),oil:t.oil||0,food:(t.food!=null?t.food:.24)*.5,water:t.water||0,cutters:q>=2&&!invCount('cutters')?t.cutters||0:0,cigs:(t.cigs!=null?t.cigs:.18)*(q>=2?1:.3),cigar:(t.cigar!=null?t.cigar:.05)*(q>=4?1:0),rounds:(t.rounds||0)*(usesR?.4:.1)*am,rifle:(t.rifle||0)*(usesRf?.4:.1)*am,shells:(t.shells||0)*(usesS?.4:.1)*am,arrows:(t.arrows||0)*(bow?.6:.1)*am,flares:(t.flares||0)*(usesF?.5:.15)*am,tool:q>=3&&!noTool?t.tool||0:0};
  let sum=0;for(const k in wt)sum+=wt[k];let r=Math.random()*sum,k='scrap';for(const kk in wt){r-=wt[kk];if(r<=0){k=kk;break}}
  if(k==='tool')return{t:'tool',k:pickMelee(c,Math.random()<.25?'uncommon':'common')};
  const h=Math.ceil(q/2),n=k==='cigar'?1:k==='cigs'?(q>=5?3:q>=3?2:1):k==='water'||k==='cutters'?1:k==='food'?(q>=5?2:1):k==='scrap'?h+(Math.random()*(h+1)|0):k==='oil'?(q>=4?2:1):k==='flares'?1:k==='powder'?(q<=2?1:q===3?1+(Math.random()<.5?1:0):2+(Math.random()<.5?1:0)):k==='bandages'?(q>=5?2:1):k==='arrows'?Math.ceil(q/2)+1:q<=2?1:q===3?1+(Math.random()<.4?1:0):2+(Math.random()*2|0);
  return{t:'stack',k,n}}
// every find is an OFFER: shown in a pop-up, then taken (into the pack) or left (on the floor)
function jackpot(c){const bank=placeOf(c)==='BANK';if(Math.random()<(bank?.25:.1)){return Math.random()<.5?{t:'gun',id:pick(GUN_TIER_LIST('legendary')),epic:1}:{t:'tool',k:pickMelee(c,'legendary'),epic:1}}
  const r=Math.random();if(r<.4)return{t:'gun',id:pick(GUN_TIER_LIST('epic')),epic:1};if(r<.72)return{t:'tool',k:pickMelee(c,'epic'),epic:1};
  const gun=W.find(w=>w.owned&&w.ammo);if(gun){const a=gun.ammo;return{t:'multi',epic:1,name:'Ammo cache',stacks:[[a,a==='arrows'?12:a==='shells'?6:7]]}}
  return{t:'multi',epic:1,name:'Ammo cache',stacks:[['rounds',3],['shells',3],['powder',2]]}}
const GOOD_TOOLS=['hatchet','pipe','rebar','hammer','bat'];
const gunName=id=>GUNS[id]?GUNS[id].name:'Short bow';
const ownsGun=id=>W[gunSlot(id)].owned;
function freshGunState(o){if(o.id==='bow')return{};const g=GUNS[o.id];return{cond:Math.round(g.cond*R(.75,1.05)),loaded:o.loaded||(g.mag>1?Math.max(1,Math.round(g.mag*R(.15,.7))):(Math.random()<.6?1:0)),mods:rollMods()}}
function giveTier(c,tier){ // returns the one find as an offer
  if(tier==='epic')return jackpot(c);
  if(tier==='good'){if(Math.random()<.14){const g=pick([...GUN_TIER_LIST('good'),'bow']);return{t:'gun',id:g}}
    if(Math.random()<.45)return{t:'tool',k:pickMelee(c,Math.random()<.3?'rare':'uncommon')};
    return lootDraw(c,5,true)}
  return lootDraw(c,tier==='medium'?3:1+(Math.random()<.5?1:0))}
// sometimes the find is money, and then it is the only find
function cashFind(c,tier){if(tier!=='low'&&tier!=='medium')return null;const pl=c.car?'CAR':placeOf(c),[ch,a,b]=c.hs&&HS_CASH[pl]||CASH_AT[pl]||(c.car?[.3,1,6]:[.12,1,5]);if(Math.random()>=ch*.6)return null;
  return{t:'cash',n:Math.max(1,Math.round(R(a,b)*(.9+1.4*lootDanger(c)))),why:pick(['Tucked in a tobacco tin.','Folded in a coat pocket.','Rolled up under the lining.','Loose in a drawer.','In an envelope nobody mailed.'])}}
function offerTier(o){return o.t==='tool'?MTIER[o.k]:o.t==='gun'?(o.id==='bow'?'good':GUNS[o.id].tier):o.t==='multi'?'epic':null}
function offerTitle(o){if(o.t==='cash')return`$${o.n}`;if(o.t==='gun')return gunLabel(o.id,(o.st||(o.st=freshGunState(o))).mods);if(o.t==='stack')return ITEMS[o.k].name+(o.n>1?` ×${o.n}`:'');if(o.t==='tool')return MELEE[o.k].name;if(o.t==='gun')return gunName(o.id);return o.name}
function offerSub(o){if(o.t==='cash')return o.why||'Nobody is coming back for it.';if(o.t==='stack')return factOf(o.k);if(o.t==='tool')return(WDESC[o.k]||(MELEE[o.k].cls==='sharp'?'Sharp':'Blunt'))+(o.dur!=null?` · ${Math.round(o.dur/MELEE[o.k].dur*100)}% condition`:'');
  if(o.t==='gun'){const st=o.st||(o.st=freshGunState(o));return(WDESC[o.id]||'A ranged weapon.')+(o.id==='bow'?' Comes with 4 arrows.':` · ${st.cond}% condition, ${st.loaded} loaded<br>${modsHTML(st.mods)}`)+(ownsGun(o.id)?'<br>You already carry one: this goes in your pack.':'')}return o.stacks.map(([k,n])=>itemName({kind:k,n})).join(', ')}
function offerIcon(o){try{if(o.t==='cash')return iconURL('cash');if(o.t==='gun')return eqIcon(o.id);return itemIcon(o.t==='multi'?o.stacks[0][0]:o.k).toDataURL()}catch(e){return''}}
function offerText(o){return o.t==='cash'?`$${o.n}`:o.t==='stack'?itemName({kind:o.k,n:o.n}):o.t==='tool'?`a ${MELEE[o.k].name.toLowerCase()}`:o.t==='gun'?`a ${gunName(o.id).toLowerCase()}`:'an ammo cache'}
function dropAt(c,k,n,dur){items.push({x:c.x+R(-12,12),y:c.y+18,kind:k,n,dur})}
function takeOffer(o,c){
  if(o.t==='cash'){P.cash+=o.n;sfx('coins');msg(`You take the $${o.n}.`);return}
  if(o.t==='gun'){const st=o.st||(o.st=freshGunState(o)),i=gunSlot(o.id),nm=gunName(o.id);if(o.id==='bow'){const l=invAdd('arrows',4);if(l)dropAt(c,'arrows',l)}
    if(!W[i].owned){W[i]=makeAnyGun(o.id,st);P.slot=i;clearPlayerSprites();msg(`${nm} ready.${o.id==='bow'?' Four arrows in your pack.':''}`)}
    else if(invAdd(o.id,1,st)===0)msg(`The ${nm.toLowerCase()} goes in your pack.`);else{dropAt(c,o.id,1,st);msg('Your pack is full. It\'s on the floor.')}return}
  if(o.t==='tool'){if(W[0].id==='fists'){W[0]=makeMelee(o.k,o.dur);P.slot=0;clearPlayerSprites();msg(`${MELEE[o.k].name} in hand.`)}
    else if(invAdd(o.k,1,o.dur)===0)msg(`${MELEE[o.k].name} goes in your pack.`);else{dropAt(c,o.k,1,o.dur);msg('Your pack is full. It\'s on the floor.')}return}
  const st=o.t==='multi'?o.stacks:[[o.k,o.n]];let spill=false;for(const [k,n] of st){const left=invAdd(k,n);if(left>0){dropAt(c,k,left);spill=true}}
  msg(`Took ${o.t==='multi'?st.map(([k,n])=>itemName({kind:k,n})).join(', '):itemName({kind:o.k,n:o.n})}.${spill?' Pack is full; the rest is on the floor.':''}`)}
function leaveOffer(o,c){if(o.t==='cash'){dropAt(c,'cash',o.n);return}if(o.t==='gun'){dropAt(c,o.id,1,o.st||(o.st=freshGunState(o)));msg(`You leave the ${gunName(o.id).toLowerCase()} on the floor.`);return}
  if(o.t==='tool')dropAt(c,o.k,1,o.dur);else for(const [k,n] of (o.t==='multi'?o.stacks:[[o.k,o.n]]))dropAt(c,k,n);msg(`You leave ${offerText(o)} on the floor.`)}
// the pop-up
let OFFER=null;
function showOffers(list,c,after){if(!list.length){if(after)after();return}OFFER={list,c,i:0,after};renderOffer()}
function renderOffer(){const o=OFFER.list[OFFER.i],el=document.getElementById('offer');document.getElementById('oIc').src=offerIcon(o);
  document.getElementById('oN').textContent=o.t==='stack'?ITEMS[o.k].name:offerTitle(o);{const c=document.getElementById('oC'),m=o.t==='stack'&&o.n>1;c.hidden=!m;c.textContent=m?o.n:''}const tr=offerTier(o);document.getElementById('oN').className='';document.getElementById('oN').style.color=tr?TIER_COL[tr]:'';document.getElementById('oS').innerHTML=(tr?`<span style="color:${TIER_COL[tr]}">${TIER_NAME[tr]}</span> · `:'')+offerSub(o);const us=o.t==='stack'&&USABLE(o.k);document.getElementById('oUse').hidden=!us;if(us)document.getElementById('oUseT').textContent=EATS[o.k]?'Eat one':o.k==='water'?'Drink':'Use one';el.hidden=false;sfx('loot',.7)}
// use it where you found it, without it ever touching the pack
function useOffer(){if(!OFFER)return;const o=OFFER.list[OFFER.i];if(o.t!=='stack'||!USABLE(o.k))return;if(!useNow(o.k)){renderOffer();return}o.n--;if(o.n>0)renderOffer();else nextOffer()}
function resolveOffer(take){if(!OFFER)return;const o=OFFER.list[OFFER.i],c=OFFER.c;take?takeOffer(o,c):leaveOffer(o,c);if(take&&o.t!=='cash')sfx('loot');nextOffer()}
function nextOffer(){OFFER.i++;
  if(OFFER.i>=OFFER.list.length){const after=OFFER.after;OFFER=null;document.getElementById('offer').hidden=true;if(after)after()}else renderOffer()}
const PICKED={empty:.10,emptyMax:.6,medium:.8,good:.6,epic:.6}; // per refill: +10% empty (cap 60%), medium ×0.8, good ×0.6, epic ×0.6
// the further out you are, the better the find: near Warwick about half the usual luck, in Calder three to five times as much
function lootDanger(c){let b=c&&buildings[c.b];if(b&&b.upper)b=b.base;return b?dangerAt(b.x,b.y):c&&c.ty<MH_W?dangerAt(c.tx,c.ty):.1}
// a place you have cleared out takes the best part of a week to be worth another look
function refillLoot(){const g=gpos();for(let i=0;i<containers.length;i++){const c=containers[i];if(!c.searched||c.hs)continue;if(c.sd==null){c.sd=day;continue}if(day-c.sd<6+i%4||Math.hypot(c.x-g.x,c.y-g.y)<1500)continue;c.searched=false;c.gamble=false;c.picks=(c.picks||0)+1;c.sd=null}}
function rollTier(c){const n=c&&c.picks||0,d=lootDanger(c),o={medium:TIER_ODDS.medium*(.8+.5*d)*PICKED.medium**n,good:TIER_ODDS.good*(.6+2.6*d)*PICKED.good**n,epic:TIER_ODDS.epic*(.4+5*d)*PICKED.epic**n};
  let r=Math.random();for(const k of ['epic','good','medium']){r-=o[k];if(r<=0)return k}return'low'}
function searchContainer(c){if(c.story){storySearch(c);return{got:[],tier:'gamble'}}c.searched=true;c.sd=day;const got=[];let tier='empty';
  if(c.keyFor&&!P['k_'+c.keyFor]){P['k_'+c.keyFor]=1;sfx('clink');msg(c.keyText);if(c.keyOnly)return{got,tier}}
  if(c.shotgun&&!c.picks){got.push({t:'gun',id:'rev',loaded:3})}
  else if(c.prize){tier=Math.random()<.4?'good':'medium';got.push(giveTier(c,tier))}   // what somebody thought worth barring a door for
  else if(c.sure){tier=Math.random()<.12?'good':'medium';got.push(cashFind(c,tier)||giveTier(c,tier))}   // the good find in a building: see H.sure
  else if(Math.random()>=Math.min(PICKED.emptyMax,(c.hs?EMPTY_HOUSE:EMPTY_CHANCE)+PICKED.empty*(c.picks||0))){if(Math.random()<GAMBLE_CHANCE){c.gamble=true;tier='gamble'}else{tier=rollTier(c);got.push(cashFind(c,tier)||giveTier(c,tier))}} // one or the other: a find, or a forced roll
  const name=c.car?'Car':c.kind;if(!got.length&&!c.gamble)msg(c.picks?`${name}: nothing. Somebody got here first.`:`${name}: nothing. Picked clean.`);
  stat('searches');if(tier!=='gamble')stat(tier);const after=c.gamble?()=>{stat('gambles');msg('Something is jammed in the back of it. You have to work it loose.');openDice(c)}:null;
  showOffers(got,c,after);return{got,tier}}
// applies a finished dice gamble; returns {got, noise, prize}
// pulls the nearest n zombies to the spot
function callHorde(n,x,y){if(y<MH_W*TS)n=Math.max(1,Math.round(n*(.45+.55*urb(x/TS|0,y/TS|0))));const send=z=>{z.state='investigate';z.target={x:x+R(-30,30),y:y+R(-30,30)};z.path=findPath(z.x,z.y,z.target.x,z.target.y)||[];z.lookT=0;z.triedPath=false};
  const cand=Z.filter(z=>!z.dormant&&z.state!=='chase'&&z.state!=='flee'&&Math.hypot(z.x-x,z.y-y)<1100).sort((a,b)=>Math.hypot(a.x-x,a.y-y)-Math.hypot(b.x-x,b.y-y));
  let got=0;for(const z of cand){if(got>=n)break;send(z);got++}
  if(y>=MH_W*TS){const u=buildings[bIdx[idx(x/TS|0,y/TS|0)]],dn=STAIRS.find(s=>s.dir==='down'&&s.lvl===u);if(dn){const g=gpos();for(const z of Z.filter(z=>!z.dormant&&z.state==='wander'&&z.up==null&&!z.held&&Math.hypot(z.x-g.x,z.y-g.y)<620).sort((a,b)=>Math.hypot(a.x-g.x,a.y-g.y)-Math.hypot(b.x-g.x,b.y-g.y))){if(got>=n)break;STAIRQ.push({z,t:dn,at:now+3+Math.hypot(z.x-g.x,z.y-g.y)/70});got++}}return got}
  return got}   // only the ones that are really there. In a place you have cleared nobody comes
function lootContainer(c,faces){if(!faces)faces=rollD(2);if(c.story)return pantryLoot(c,faces);c.searched=true;c.sd=day;c.gamble=false;const got=[];let prize=0;
  const bad=faces.filter(f=>f<=2).length,odds=JACKPOT*(placeOf(c)==='BANK'?2:1)*(.6+1.4*lootDanger(c));
  const best=Math.max(0,...faces.filter(f=>f>2)),sixes=faces.filter(f=>f===6).length;
  if(best){const hit=Math.random()<odds*sixes; // additive: 3% per six, so three sixes = 9%
    const tr=hit?'epic':best===6?'good':best===5?'medium':'low';got.push(cashFind(c,tr)||giveTier(c,tr));if(hit)prize=1;stat(tr)}
  let horde=0;if(bad){const want=bad*HORDE_BASE*(RISK_MULT[faces.length]||1),n=Math.floor(want)+(Math.random()<want%1?1:0);rings.push({x:c.x,y:c.y,r:0,max:[0,220,340,470][bad],l:1});horde=callHorde(n,c.x,c.y);stat('zombies',horde);floatAt(c.x,c.y-26,n>=5?'CRASH':'clatter','#d0705c');sfx('crash',n>=5?1:.6)}
  if(!got.length)msg('It won\'t come loose.');if(bad)msg(horde>=5?`Something came down hard. ${horde} of them are coming.`:horde>1?`You knocked something over. ${horde} of them heard it.`:horde?'You knocked something over. One of them heard it.':'You knocked something over. You wait. Nothing comes.');
  return{got,bad,prize,best,horde}}
