// ---------- the bread chain: farms grow grain -> the courier carts it to the Co-op Barn -> the miller grinds flour -> the baker bakes ----------
// Nothing appears from nowhere: every sack and loaf sits somewhere, and money changes hands at every step.
// Farms keep seed back for planting; hungry farms eat their seed and grow less after. When someone in the chain dies, the work
// stops until a successor turns up a few days later (or the player fills the gap by selling grain or flour themselves).
const SUP_CFG={farmPerHand:3,farmStore:60,seedKeep:10,cartCap:30,millPerDay:12,bakePerDay:12,loavesPerFlour:3,staleOver:10,stale:.15,
  basePrice:{grain:3,flour:8,bread:5},courierFee:18,guardFee:8,successorDays:[2,4],roadRisk:.05,roadDanger:.22,startCoop:40,startFlour:10,startBread:18};
const SUP={on:false,day:-1,farms:{},coop:{grain:0},mill:{grain:0,flourE:{k:'flour',n:0}},bakery:{flour:0,breadE:{k:'bread',n:0}},
  run:null,vac:{},log:[],owed:{},stats:{baked:0,sold:0,eaten:0,hungry:0,starved:0,runs:0,lost:0}};
const FARMS=['Haskell Farm','Sorrel Farm','Pruett Farm','Ames Farm','Doyle Farm'];
const supNPC=role=>G.find(n=>n.role===role&&!n.dead);
const farmFolk=name=>G.filter(n=>!n.dead&&n.settlement===name);
function farmAt(name){const h=HOMESTEADS.find(q=>q.name===name);if(h)return{x:h.x*TS+16,y:h.y*TS+16};const f=farmFolk(name)[0];return f?{x:f.x,y:f.y}:null}
const COOP_AT=()=>{const b=buildings.find(b=>b.propId==='coop_barn');return b?{x:(b.x+b.w/2)*TS,y:(b.y+b.h)*TS+20}:{x:(WX0+8)*TS,y:(WY0+10)*TS}};
const MILL_AT={x:(WX0+5)*TS+16,y:(WY0+13)*TS+16};
function supInit(fresh=true){if(SUP.on)return;SUP.on=true;if(fresh){for(const [r,b] of [['miller',160],['baker',120],['courier',30]]){const n=supNPC(r);if(n)n.bank=(n.bank|0)+b}}   /* working money to start the chain */
  
  for(const f of FARMS)SUP.farms[f]={name:f,grainE:{k:'grain',n:12},seed:SUP_CFG.seedKeep,hands0:Math.max(1,farmFolk(f).length),fed:true};
  SUP.coop.grain=SUP_CFG.startCoop;SUP.mill.flourE.n=SUP_CFG.startFlour;SUP.bakery.breadE.n=SUP_CFG.startBread;SUP.bakery.flour=6;SUP.day=tradeDay()}
// a chain node's stock is the very entry in that NPC's shop list, so selling to or buying from the player moves the real stock
function supEntries(n){if(!SUP.on)return[];if(n.role==='baker')return[SUP.bakery.breadE];if(n.role==='miller')return[SUP.mill.flourE];if(n.role==='homeFarmer'&&SUP.farms[n.settlement])return[SUP.farms[n.settlement].grainE];return[]}
const SUP_KEYS=new Set(['grain','flour','bread']);
// prices follow what's on hand: a thin shelf costs more
function supPrice(k){const b=SUP_CFG.basePrice[k];if(k==='bread'){const s=SUP.bakery.breadE.n;return Math.round(b*clamp(1.6-s/30,.8,2.6))}
  if(k==='flour'){const s=SUP.mill.flourE.n+SUP.bakery.flour;return Math.round(b*clamp(1.5-s/40,.8,2.4))}
  const s=SUP.coop.grain;return Math.max(1,Math.round(b*clamp(1.5-s/60,.7,2.4)))}
// money to a business: the town takes its sales tax on the way
function supSale(seller,amt){if(!seller||amt<=0)return;const t=Math.round(amt*(TAX.sales||0));seller.cash=(seller.cash||0)+amt-t;TAX.treasury+=t;TAX.collected+=t}
// ---- a Warwick townsperson's meal: bread from the bakery if there is any, then salt pork, then a tin; or they go hungry ----
function supMeal(n){if(!SUP.on)return npcPay(n,6);
  const baker=supNPC('baker'),B=SUP.bakery.breadE;if(baker&&B.n>0){const p=supPrice('bread');if(npcPay(n,p)){B.n--;supSale(baker,p);SUP.stats.eaten++;return true}}
  for(const [role,k,p] of [['butcher','pork',12],['grocer','food',22]]){const s=supNPC(role);if(!s)continue;const e=(s.stock||[]).find(e=>e.k===k&&e.n>0);if(e&&npcPay(n,p)){e.n--;supSale(s,p);SUP.stats.eaten++;return true}}
  return false}
// ---- the daily turn of the chain (at dawn) ----
function supDay(){const F=SUP_CFG;
  for(const f of FARMS){const fm=SUP.farms[f],folk=farmFolk(f),hands=folk.length;if(!hands){fm.dead=1;continue}if(fm.dead){fm.dead=0;fm.seed=Math.max(fm.seed,3)}   /* someone's taken the farm over: they brought a little seed */
    const seedF=clamp(fm.seed/F.seedKeep,.15,1),grown=Math.round(hands*F.farmPerHand*seedF*R(80,120)/100);fm.grainE.n+=grown;
    let need=hands;const eat=Math.min(fm.grainE.n,need);fm.grainE.n-=eat;need-=eat;                       // the family eats from its own grain
    if(need>0){const s=Math.min(fm.seed,need);fm.seed-=s;need-=s}                                        // ...and then from the seed
    if(fm.grainE.n>SUP_CFG.farmStore){const over=fm.grainE.n-SUP_CFG.farmStore;fm.grainE.n=SUP_CFG.farmStore;fm.over=(fm.over|0)+over}   /* the barn is full: the rest waits for the wagon trade */
    fm.fed=need<=0;for(const p of folk)if(fm.fed)p.hunger=0;
    const top=Math.min(F.seedKeep-fm.seed,Math.max(0,fm.grainE.n-2));if(top>0){fm.seed+=top;fm.grainE.n-=top}   // put seed back before selling
    if(folk.length&&fm.grainE.n<0)fm.grainE.n=0}
  const miller=supNPC('miller');if(miller){const m=Math.min(SUP.coop.grain,F.millPerDay);SUP.coop.grain-=m;SUP.mill.flourE.n+=m}
  const baker=supNPC('baker');if(baker){const f=Math.min(SUP.bakery.flour,F.bakePerDay);SUP.bakery.flour-=f;SUP.bakery.breadE.n+=f*F.loavesPerFlour;SUP.stats.baked+=f*F.loavesPerFlour}
  {const B=SUP.bakery.breadE;if(B.n>F.staleOver)B.n-=Math.floor((B.n-F.staleOver)*F.stale)}              // yesterday's bread goes stale
  if(SUP.day%3===0)supCaravan();supVacancies();supSpend();supCheckShort();
  SUP.log.push({day,coop:SUP.coop.grain,flour:SUP.mill.flourE.n,bflour:SUP.bakery.flour,bread:SUP.bakery.breadE.n,pb:supPrice('bread'),farms:FARMS.map(f=>SUP.farms[f].dead?'x':SUP.farms[f].grainE.n+'/'+SUP.farms[f].seed).join(' '),tre:Math.round(TAX.treasury),inf:BREACH.infest|0,levy:TAX.levy,sales:TAX.sales,
    hungry:G.filter(n=>!n.dead&&!n.settler&&inOutpost(n)&&n.hunger>=1).length,cash:Math.round(G.filter(n=>!n.dead&&!n.settler&&!n.settlement).reduce((a,n)=>a+(n.cash|0)+(n.bank|0),0)),fcash:Math.round(G.filter(n=>!n.dead&&SUP.farms[n.settlement]).reduce((a,n)=>a+(n.cash|0)+(n.bank|0),0)),ocash:Math.round(G.filter(n=>!n.dead&&n.settlement&&!SUP.farms[n.settlement]).reduce((a,n)=>a+(n.cash|0)+(n.bank|0),0)),pc:P.cash|0});if(SUP.log.length>120)SUP.log.shift()}
// ---- the cart: out to the farm with the most to sell, back to the Co-op, then flour from the mill to the bakery ----
function supStartRun(){const c=supNPC('courier');if(!c||SUP.run||c.away)return;if(WX.kind==='storm'){SUP.ranDay=-1;return}   /* he waits a storm out and goes when it clears */let best=null,bs=0;
  const co=COOP_AT();for(const f of FARMS){const fm=SUP.farms[f],at=farmAt(f);if(fm.dead||!at)continue;const sell=fm.grainE.n-2,sc=Math.min(sell,SUP_CFG.cartCap)-Math.hypot(at.x-co.x,at.y-co.y)/TS/40;if(sell>=6&&sc>bs){bs=sc;best=f}}
  if(!best){SUP.run={legs:[{to:'mill'},{to:'bakery'}],i:0};}else SUP.run={legs:[{to:'farm',farm:best},{to:'coop'},{to:'mill'},{to:'bakery'}],i:0};
  SUP.run.cart={grain:0,flour:0};c.cart=SUP.run.cart;supGoLeg()}
function supLegAt(l){if(l.to==='farm')return farmAt(l.farm);if(l.to==='coop')return COOP_AT();if(l.to==='mill')return MILL_AT;const b=supNPC('baker');return b?b.work:MILL_AT}
function supGoLeg(){const c=supNPC('courier'),r=SUP.run;if(!c||!r)return;const l=r.legs[r.i];if(!l){supEndRun(true);return}const g=supLegAt(l);if(!g){r.i++;supGoLeg();return}
  c.haulGoal={x:g.x,y:g.y};c.goal=c.haulGoal;c.needPath=true;c.retry=0;r.legT=0;r.from={x:c.x,y:c.y}}
function supArrive(){const c=supNPC('courier'),r=SUP.run,l=r.legs[r.i],F=SUP_CFG,miller=supNPC('miller'),baker=supNPC('baker');
  if(!nearYou(c.x,c.y,900)&&r.from&&supRoadRisk(c,r))return;                                               // off-screen: the road takes its chances
  if(l.to==='farm'){const fm=SUP.farms[l.farm],take=Math.max(0,Math.min(F.cartCap,fm.grainE.n-2)),p=supPrice('grain');let can=take;
    if(miller){const afford=Math.floor(((miller.cash|0)+(miller.bank|0))/Math.max(1,p));can=Math.min(take,afford)}else can=0;    // the miller pays the farmer, through the courier
    if(can>0){npcPay(miller,can*p);const fmr=G.find(n=>!n.dead&&n.settlement===l.farm&&n.role==='homeFarmer')||farmFolk(l.farm)[0];if(fmr)supSale(fmr,can*p);fm.grainE.n-=can;r.cart.grain+=can}}
  else if(l.to==='coop'){SUP.coop.grain+=r.cart.grain;r.cart.grain=0}
  else if(l.to==='mill'){const want=Math.max(0,Math.min(F.bakePerDay*2-SUP.bakery.flour,SUP.mill.flourE.n)),p=supPrice('flour');let can=want;if(baker){can=Math.min(want,Math.floor(((baker.cash|0)+(baker.bank|0))/Math.max(1,p)))}else can=0;
    if(can>0&&miller){npcPay(baker,can*p);supSale(miller,can*p);SUP.mill.flourE.n-=can;r.cart.flour+=can}}
  else if(l.to==='bakery'){SUP.bakery.flour+=r.cart.flour;r.cart.flour=0}
  r.i++;supGoLeg()}
function supEndRun(ok){const c=supNPC('courier'),r=SUP.run;SUP.run=null;if(!c)return;c.haulGoal=null;c.cart=null;if(!ok)return;SUP.stats.runs++;
  const miller=supNPC('miller'),g=supNPC('escort');if(miller&&npcPay(miller,SUP_CFG.courierFee))supSale(c,SUP_CFG.courierFee);if(g&&npcPay(c,SUP_CFG.guardFee))g.cash=(g.cash|0)+SUP_CFG.guardFee}
// out of sight, a trip can go wrong: the further out and the more dead about, the likelier; a living bodyguard halves it
function supRoadRisk(c,r){const l=r.legs[r.i];if(l.to!=='farm'&&l.to!=='coop')return false;const g=supNPC('escort'),mid={x:(r.from.x+c.x)/2,y:(r.from.y+c.y)/2};
  let p=SUP_CFG.roadRisk+dangerAt(mid.x/TS,Math.min(MH_W-1,mid.y/TS))*SUP_CFG.roadDanger;for(const pk of PACKS||[])if(pk.n>0&&Math.hypot(pk.x-mid.x,pk.y-mid.y)<2400)p+=.12;if(g&&!g.dead)p*=.5;
  if(Math.random()>=p)return false;const roll=Math.random();
  if(roll<.55){c.hp=Math.max(12,c.hp-R(15,40));if(g&&!g.dead)g.hp=Math.max(12,g.hp-R(10,35));addNews(`The grain cart came back with blood on the wheels.`,`Something went at the grain cart on the road.`,c,null,null,0);return false}
  if(roll<.85){const lost=Math.ceil(r.cart.grain/2);r.cart.grain-=lost;SUP.stats.lost+=lost;addNews(`The grain cart lost half its load on the road.`,`They say the grain cart got turned over.`,c,null,null,0);return false}
  if(g&&!g.dead&&Math.random()<.5){npcDie(g,0,'killed guarding the grain cart');addNews(`${g.name} died guarding the grain cart.`,`The cart's guard didn't come back.`,null,null,null,0);return false}
  supDropCart(c);npcDie(c,0,'killed on the grain road');return true}
function supDropCart(c){const cart=c.cart;if(!cart)return;for(const k of ['grain','flour'])if(cart[k]>0){items.push({x:c.x+R(-10,10),y:c.y+R(4,12),kind:k,n:cart[k]});SUP.stats.lost+=cart[k];cart[k]=0}}
// the courier's day: start at 7, arrive by walking; if a leg drags on for 6 hours (stuck, lost), skip it
function supTick(dt){if(!started)return;if(!SUP.on)supInit();if(BREACH.on)TAX.hadBreach=1;supWatchSweep(dt);const td=tradeDay();if(td!==SUP.day){const miss=Math.min(5,Math.max(1,td-SUP.day));SUP.day=td;for(let i=0;i<miss;i++){if(i>0)supQuickRun();supDay()}}
  const c=supNPC('courier');if(c&&!SUP.run&&clock>=7&&clock<12&&(SUP.ranDay!==td)){SUP.ranDay=td;supStartRun()}
  const r=SUP.run;if(r&&c){r.legT=(r.legT||0)+dt;const l=r.legs[r.i],g=c.haulGoal;if(!g){supGoLeg();return}
    if(Math.hypot(c.x-g.x,c.y-g.y)<56&&!c.path.length)supArrive();else if(r.legT>HOUR*6){c.x=g.x;c.y=g.y;c.path=[];supArrive()}}
  if(r&&!c)SUP.run=null;
  const g=supNPC('escort');if(g&&c&&SUP.run&&g.act==='escortc'){g.escT=(g.escT||0)-dt;if(g.escT<=0){g.escT=1.5;if(Math.hypot(g.x-c.x,g.y-c.y)>70){g.goal={x:c.x+R(-30,30),y:c.y+R(-30,30)};g.needPath=true;g.retry=0}}}}
// plans for the cart and its guard: on the road while a run is on, otherwise their ordinary day
const courierPlan=(n,h)=>SUP.run?'haul':within(h,16,19)?'tavern':within(h,19,7)?'home':'square';
const escortPlan=(n,h)=>SUP.run&&supNPC('courier')?'escortc':within(h,16,21)?'tavern':within(h,21,7)?'home':'square';
// ---- vacancies: a dead miller, baker, courier or guard is replaced after a few days by someone new ----
const SUP_ROLES={miller:['Miller',m=>({x:MILL_AT.x+20,y:MILL_AT.y})],baker:['Baker',()=>bakeryWork()],courier:['Courier · the grain cart',null],escort:['Hired gun · the grain cart',null]};
const SUP_NAMES={m:['Ezra Holt','Walt Brenner','Clem Duvall','Amos Lark','Seth Pickard','Otto Brandt','Lyle Ketch'],f:['Ada Holt','Ruth Brenner','Ivy Duvall','Hazel Lark','Edna Pickard','Mae Sutter','Iris Vane']};
function bakeryWork(){const st=buildings.find(b=>b.propId==='bakery');return st?{x:(st.x+4)*TS+16,y:(st.y+3)*TS+16}:MILL_AT}
function supVacancies(){for(const role of Object.keys(SUP_ROLES)){if(supNPC(role)){delete SUP.vac[role];continue}const v=SUP.vac[role];
    if(!v){SUP.vac[role]={since:day,at:day+R(SUP_CFG.successorDays[0],SUP_CFG.successorDays[1])};addNews(role==='courier'?'Nobody is driving the grain cart.':role==='miller'?'The mill has stopped.':role==='baker'?'The bakery is shut.':'The grain cart has no guard.',null,null,null,null,0);continue}
    if(day>=v.at){supHire(role);delete SUP.vac[role]}}}
function supHire(role){const sx=Math.random()<.5?'m':'f',nm=pick(SUP_NAMES[sx].filter(x=>!G.some(n=>n.name===x)))||('Stranger '+R(10,99)),home=buildings.find(b=>b.propId==='boarding')||buildings.find(b=>b.ww);
  const t=inner(home)[R(0,inner(home).length-1)],homeP={x:t[0]*TS+16,y:t[1]*TS+16},work=role==='miller'?{x:MILL_AT.x+20,y:MILL_AT.y}:role==='baker'?bakeryWork():homeP;
  const n={id:NPC_ID++,name:nm,first:nm.split(' ')[0],title:SUP_ROLES[role][0],role,look:npcLook(sx,{bandolier:role==='escort'}),x:(WX0+26)*TS,y:(WY1-2)*TS,r:11,aim:-Math.PI/2,walk:0,lx:0,ly:0,home:homeP,homeB:home,
    path:[],act:null,goal:null,idleT:0,wait:0,cd:1,hp:110,maxHp:110,threatT:0,alarmT:0,gun:role==='escort'?'win94':role==='courier'?'hammer':null,gunCond:85,jit:Math.random()*.3,opened:[],talkT:0,li:0,
    plan:role==='courier'?courierPlan:role==='escort'?escortPlan:role==='baker'?sched([[4,14,'work'],[14,17,'square'],[17,20,'tavern']]):sched([[6,16,'work'],[16,19,'tavern']]),work,inv:{},cash:R(10,30),bank:R(20,60),hunger:0,bodyguard:role==='escort'?1:0};
  n.last=nm.split(' ').slice(1).join(' ');n.lx=n.x;n.ly=n.y;G.push(n);socialJoin(n);addNews(`${nm} has taken up the ${role==='escort'?'guard work on the grain cart':role==='courier'?'grain cart':role==='miller'?'mill':'bakery'}.`,null,n,null,null,0)}
// ---- household spending: people with money to spare spend some of it around town, so money moves between Warwick's businesses ----
const SPEND_AT={barkeep:3,grocer:1.5,clothier:1,seamstress:.7,laundress:.7,blacksmith:.8,tinker:.8,carpenter:.5,butcher:.5,printer:.4,baker:.6,landlord:.3,preacher:.4,produce:.5};
function supSpend(){const shops=G.filter(n=>!n.dead&&SPEND_AT[n.role]&&!n.settlement);if(!shops.length)return;const tot=shops.reduce((a,s)=>a+SPEND_AT[s.role],0);
  const pickShop=()=>{let r=Math.random()*tot;for(const s of shops){r-=SPEND_AT[s.role];if(r<=0)return s}return shops[0]};
  for(const n of G){if(n.dead||n.away)continue;const farm=SUP.farms[n.settlement];if(n.settlement&&!farm)continue;const keep=farm?30:(n.role==='miller'||n.role==='baker')?150:40,c=(n.cash|0)+((n.role==='miller'||n.role==='baker')?(n.bank|0):0);if(c<=keep)continue;
    const amt=Math.floor((c-keep)*(farm?.2:.15));if(amt<1)continue;const s=pickShop();if(s===n)continue;if(npcPay(n,amt))supSale(s,amt)}}
// ---- shortages show: news and gossip when the shelves run low ----
function supCheckShort(){const b=SUP.bakery.breadE.n;if(b<=0&&!SUP.shortB){SUP.shortB=1;addNews('The bakery is out of bread.','They say the baker is hoarding flour.',supNPC('baker'),null,null,0)}else if(b>12)SUP.shortB=0;
  if(SUP.coop.grain<=0&&!SUP.shortG){SUP.shortG=1;addNews('The Co-op barn is empty. No grain came in.',null,null,null,null,0)}else if(SUP.coop.grain>20)SUP.shortG=0}
// ---- saving ----
function saveSupply(){if(!SUP.on)return null;return{farms:Object.fromEntries(FARMS.map(f=>[f,{g:SUP.farms[f].grainE.n,s:SUP.farms[f].seed,d:SUP.farms[f].dead?1:0}])),coop:SUP.coop.grain,flour:SUP.mill.flourE.n,bflour:SUP.bakery.flour,bread:SUP.bakery.breadE.n,vac:SUP.vac,day:SUP.day,ran:SUP.ranDay}}
function loadSupply(d){SUP.on=false;SUP.run=null;SUP.log=[];if(!d)return;supInit(false);for(const f of FARMS){const s=d.farms&&d.farms[f];if(s){SUP.farms[f].grainE.n=s.g;SUP.farms[f].seed=s.s;SUP.farms[f].dead=s.d}}
  SUP.coop.grain=d.coop||0;SUP.mill.flourE.n=d.flour||0;SUP.bakery.flour=d.bflour||0;SUP.bakery.breadE.n=d.bread||0;SUP.vac=d.vac||{};SUP.day=d.day??tradeDay();SUP.ranDay=d.ran}

// water isn't free: inside Warwick it's drawn from the town well (the fee goes to the treasury); at a settlement, from the leader's barrels
function wellFee(n){if(n.settler){const boss=G.find(g=>g.settlement===n.settlement&&g.leader&&!g.dead);if(boss&&boss!==n)boss.cash=(boss.cash||0)+1}else if(inOutpost(n)){TAX.treasury+=1;TAX.collected+=1}}

// ---- the wagon trade: every few days a wagon from down the line buys what Warwick and the farms can spare. This is the money that comes in from outside ----
const EXPORT_AT={blacksmith:[10,24],tinker:[7,18],carpenter:[7,20],clothier:[5,15],seamstress:[4,11],printer:[4,10],gunsmith:[7,20],laundress:[3,7],farmer:[8,18],produce:[6,14]};
function supCaravan(){if(BREACH.on)return;let tot=0;
  const miller=supNPC('miller'),spare=SUP.mill.flourE.n-20;if(miller&&spare>0){const p=Math.round(SUP_CFG.basePrice.flour*.75);SUP.mill.flourE.n-=spare;supSale(miller,spare*p);tot+=spare*p}
  for(const f of FARMS){const fm=SUP.farms[f];if(!fm.over)continue;const fmr=G.find(n=>!n.dead&&n.settlement===f);if(fmr){fmr.cash=(fmr.cash|0)+fm.over*2;tot+=fm.over*2}fm.over=0}
  for(const n of G){const r=EXPORT_AT[n.role];if(!r||n.dead||n.settlement)continue;const amt=R(r[0],r[1]);supSale(n,amt);tot+=amt}
  SUP.stats.exports=(SUP.stats.exports|0)+tot}

// a whole grain run done in one go, for a day that passed while you were asleep or out cold
function supQuickRun(){const c=supNPC('courier');if(!c||SUP.run)return;supStartRun();const r=SUP.run;if(!r)return;let guard=0;
  while(SUP.run&&guard++<8){const l=r.legs[r.i],g=supLegAt(l);if(g&&(l.to==='farm'||l.to==='coop')){r.from={x:c.x,y:c.y};c.x=g.x;c.y=g.y}else if(g){c.x=g.x;c.y=g.y}r.from=r.from||{x:c.x,y:c.y};c.path=[];supArrive();if(c.dead)break}
  const h=supNPC('courier');if(h&&!h.dead){h.x=h.home.x;h.y=h.home.y;h.path=[]}}

// one of the dead left inside the walls (someone died in their house and rose) gets put down by the watch within a couple of hours,
// unless you're right there to see to it yourself. Before this, such a body could stand in a back room for weeks.
let SWEEP_T=0;
function supWatchSweep(dt){SWEEP_T-=dt;if(SWEEP_T>0)return;SWEEP_T=5;if(BREACH.on)return;const watch=G.filter(n=>n.guard&&!n.dead&&!n.settlement&&inOutpost(n));
  for(const z of [...Z]){if(z.dormant||!SAFE[idx(z.x/TS|0,z.y/TS|0)]){z.inT=0;continue}z.inT=(z.inT||0)+5;
    if(z.inT>HOUR*2&&watch.length&&!nearYou(z.x,z.y,700)){const g=pick(watch);killZ(z,0);addNews(`${g.name} of the watch put down one of the dead inside the walls.`,null,g,null,null,0)}}}
