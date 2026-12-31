// ---------- waking up ----------
// Going down costs you the rest of the night, or the rest of the day if it was morning, not two days. Everything that was happening goes on happening without you, and first light, or last, finds you
// wherever somebody left you: on the doctor's table, by a scavenger's fire, in a barn, in the ditch, or where you fell.
// Who put you down decides what you still have. The dead take nothing. A person takes what that sort of person wants, so what is left says who it was.
const WOKE_CFG={dawn:6,dusk:18,least:3,road:9,reach:330,barn:[14,230],fee:{doctor:15,stop:8,camp:8},hush:15,
  road_w:{doctor:.5,barn:.2,camp:.2,fell:.1},wild_w:{fell:.8,camp:.12,barn:.08},
  // what a passer-by does to somebody lying near a road, or in a town, if it was not a person who put them there
  passer:{road:.24,town:.12,wild:0},hungry:{road:.22,town:.16,wild:.04}};
// all: the chance they leave nothing whatever. keeps: what they do not bother with
const TAKES={man:{all:.3,keeps:['bandages','water','food','brick']},bandit:{all:.45,keeps:['brick','scrap','water','oil']},passer:{all:.55,keeps:['bandages','brick','scrap']},
  hungry:{all:0,only:['food','water','bread','veg','pork','oil','cigs']}};
const WOKE={n:0,at:-99,camp:null,stolen:[],sold:null,last:''};
let HURTER=null;   // the person whose shot is landing right now, or nobody
const wokeReset=()=>{Object.assign(WOKE,{n:0,at:-99,camp:null,stolen:[],sold:null,last:''})};
const saveWoke=()=>JSON.parse(JSON.stringify(WOKE));
const loadWoke=d=>{wokeReset();if(d)Object.assign(WOKE,d)};
// ---- how it happened. Bleeding out a minute after being shot still counts as being shot
const whoDropped=()=>P.hitMan&&now-P.hitMan.t<75?P.hitMan:null;
// how many tiles to the nearest county road tile (ROADT), looking up to 12 tiles out
function roadDistAt(tx,ty){let d=99;for(let j=-12;j<=12;j++)for(let i=-12;i<=12;i++){const x=tx+i,y=ty+j;if(x<0||y<0||x>=MW||y>=MH_W||!ROADT[idx(x,y)])continue;d=Math.min(d,Math.hypot(i,j))}return d}
const inTownAt=(tx,ty)=>DISTRICTS.find(d=>!d.way&&d.tier>0&&tx>=d.x0-3&&tx<=d.x1+3&&ty>=d.y0-3&&ty<=d.y1+3);
const pickW=w=>{let s=0;for(const k in w)s+=w[k];let r=Math.random()*s;for(const k in w)if((r-=w[k])<=0)return k;return Object.keys(w).pop()};
// ---- the rest of the night
function restOfNight(){const from=worldHr();const day0=clock>=5&&clock<14;let hrs=((day0?WOKE_CFG.dusk:WOKE_CFG.dawn)-clock+24)%24;if(hrs<2)hrs=WOKE_CFG.least;
  clock+=hrs;if(clock>=24){clock-=24;day++;advanceBanditDays();checkTax();updPropertyDay()}
  npcSnap();updDuties(999);countySleep(Math.max(1,Math.round(hrs)));if(NIGHT)nightPass();return worldHr()-from}
// ---- whoever goes through your pockets
function robbed(kind,o){const T0=TAKES[kind],pk=items.find(i=>i.kind==='pack'&&i.fell),ca=items.find(i=>i.kind==='cash'&&i.fell),clean=Math.random()<T0.all,got=[],r={kind,clean,cash:0,gun:0,n:0,left:0};
  if(!T0.only){for(let i=1;i<W.length;i++){const w=W[i];if(w&&w.owned&&(w.type==='gun'||w.type==='bow')){got.push({k:w.id,n:1,dur:gunState(w)});w.owned=false;r.gun=r.gun||w.id}}P.slot=0;if(ca){r.cash=ca.n;items.splice(items.indexOf(ca),1)}}
  if(pk){const left=[];for(const s of pk.stacks){const take=clean||(T0.only?T0.only.includes(s.k):!T0.keeps.includes(s.k));if(take){got.push(s);r.n++}else left.push(s)}
    r.left=left.length;if(left.length)pk.stacks=left;else items.splice(items.indexOf(pk),1)}
  clearPlayerSprites();if(kind!=='hungry'&&(got.length||r.cash))WOKE.stolen.push({by:kind,id:o?o.id:0,grp:o?o.group:'',cash:r.cash,stacks:got.map(s=>({k:s.k,n:s.n||1,dur:s.dur})),due:Math.max(worldHr()+3,(Math.floor((worldHr()-6)/24)+1)*24+R(9,11)+(kind==='man'?0:pick([0,24,48])))});
  return r}
// what was taken turns up: on him, if you find him first, or on the trader's shelf once he has sold it
function stolenOn(o){for(let i=WOKE.stolen.length-1;i>=0;i--){const s=WOKE.stolen[i];if(s.id!==o.id&&!(s.grp&&s.grp===o.group))continue;WOKE.stolen.splice(i,1);if(s.stacks.length)items.push({x:o.x+R(-12,12),y:o.y+12,kind:'pack',stacks:s.stacks,yours:1});if(s.cash)items.push({x:o.x+R(-14,14),y:o.y+8,kind:'cash',n:s.cash});msg(`He was still carrying your things.`)}}
let stT=0;
function stolenTick(dt){if((stT-=dt)>0||!WOKE.stolen.length)return;stT=2;for(let i=WOKE.stolen.length-1;i>=0;i--){const s=WOKE.stolen[i];if(worldHr()<s.due)continue;const n=G.find(n=>!n.dead&&!n.settlement&&n.role==='trader');if(!n)return;
  WOKE.stolen.splice(i,1);n.found=n.found||[];let g=0;for(const q of s.stacks)if(isG(q.k)||VALUE[q.k]&&q.n>0){n.found.push({k:q.k,n:q.n,dur:q.dur});g=g||isG(q.k)&&q.k}if(g)WOKE.sold={n:n.name,k:g,by:s.by}}}
function stolenLine(n){const s=WOKE.sold;if(!s||s.n!==n.name)return null;if(!(n.found||[]).some(f=>f.k===s.k&&f.n>0)){WOKE.sold=null;return null}const g=gunName(s.k).toLowerCase();
  return s.by==='man'?`The ${g}? Fellow in a wide hat sold me that. Polite. Did not ask what it was worth.`:s.by==='bandit'?`Some men came in off the road with that ${g}. I did not ask, and I would thank you not to.`:`That ${g} came in with a stranger. Said he found it lying next to somebody.`}
// ---- places to put you
function barnFor(tx,ty){const [a,b]=WOKE_CFG.barn,L=[];for(const q of buildings){if(q.upper||q.ww||!/BARN/i.test(q.kind||'')||inOutpost({x:(q.x+q.w/2)*TS,y:(q.y+q.h/2)*TS})||inTownAt(q.x,q.y))continue;const d=Math.hypot(q.x+q.w/2-tx,q.y+q.h/2-ty);if(d<a||d>b||DISTRICTS.some(z=>z.way&&q.x>z.x0-26&&q.x<z.x1+26&&q.y>z.y0-22&&q.y<z.y1+22)||G.some(n=>!n.dead&&Math.hypot(n.x/TS-q.x,n.y/TS-q.y)<26))continue;L.push([d,q])   /* nobody lives anywhere near it */}
  L.sort((x,y)=>x[0]-y[0]);for(const [,q] of L.slice(0,4).sort(()=>Math.random()-.5)){const c=[];for(let y=q.y+1;y<q.y+q.h-1;y++)for(let x=q.x+1;x<q.x+q.w-1;x++)if(map[idx(x,y)]===T.FLOOR&&passN(x,y))c.push([x,y]);if(c.length){const [x,y]=pick(c);return{x:x*TS+16,y:y*TS+16,b:q}}}return null}
function campFor(tx,ty){const bi=bAt(tx*TS+16,ty*TS+16),B=bi>=0?buildings[bi]:null,town=!!inTownAt(tx,ty);if(B&&B.doors&&B.doors[0]){tx=B.doors[0].x;ty=B.doors[0].y+2}for(let t=0;t<(town?400:160);t++){const a=Math.random()*6.283,d=R(24,town?110:58),x=Math.round(tx+Math.cos(a)*d),y=Math.round(ty+Math.sin(a)*d);if(x<8||y<8||x>MW-9||y>MH_W-9||roadNear(x,y)<11||nearW(x-14,y-14,28,28)||inTownAt(x,y))continue;
  let ok=1;for(let j=-3;j<=3&&ok;j++)for(let i=-4;i<=4;i++)if(tAt(x+i,y+j)!==T.GROUND||bIdx[idx(x+i,y+j)]>=0||!passN(x+i,y+j)){ok=0;break}if(ok&&(findPath(x*TS+16,y*TS+16,tx*TS+16,ty*TS+16,town?passN:trOut,town?26000:9000)||[]).length)return{x:x*TS+16,y:y*TS+16}}return null}
function helpNear(tx,ty){const doc=G.find(n=>n.role==='doctor'&&!n.dead);if(doc&&doc.work&&Math.hypot(tx-TOWN.cx,ty-TOWN.cy)<WOKE_CFG.reach)return{x:doc.work.x,y:doc.work.y,who:doc,way:'doctor'};
  let b=null,bd=WOKE_CFG.reach;for(const n of G){if(n.dead||n.role!=='wayKeeper'||!n.work)continue;const d=Math.hypot(n.work.x/TS-tx,n.work.y/TS-ty);if(d<bd){bd=d;b=n}}return b?{x:b.work.x,y:b.work.y,who:b,way:'stop'}:null}
// ---- which of them it is this time
function wakeWay(f,man){const tx=f.x/TS|0,ty=f.y/TS|0,home=inOutpost(f),rd=roadDistAt(tx,ty),place=home?'home':rd<=WOKE_CFG.road?'road':inTownAt(tx,ty)?'town':'wild',again=worldHr()-WOKE.at<30,help=helpNear(tx,ty);
  if(home&&help)return{...help,place};
  if(man&&man.mind&&f.house)return{...roadPt(NIGHT_X.trail+2),way:'ditch',place};
  // down among the dead on the highway, on the night he walks that road: he shoots them off you and keeps going
  if(!man&&NIGHT&&(NIGHT.stage==='house'||NIGHT.stage==='road')&&!NIGHT.angry&&!NIGHT.swept&&NIGHT.pack>0&&Math.hypot(f.x-roadPt(NIGHT_X.pack).x,f.y-roadPt(NIGHT_X.pack).y)<14*TS&&nHr0(f.hr)<NIGHT_CFG.away)return{x:f.x,y:f.y,way:'shot',place};
  const w={...(place==='road'?WOKE_CFG.road_w:WOKE_CFG.wild_w)};if(again){w.doctor=1;w.fell=0}   /* never twice running in the same bad spot */
  for(let t=0;t<6;t++){const k=pickW(w);if(k==='fell')return{x:f.x,y:f.y,way:'fell',place};if(k==='doctor'&&help)return{...help,place};
    if(k==='barn'){const b=barnFor(tx,ty);if(b)return{...b,way:'barn',place}}if(k==='camp'){const who=pick(G.filter(n=>n.scav&&!n.dead&&!n.settlement)),c=who&&campFor(tx,ty);if(c)return{...c,who,way:'camp',place}}delete w[k];if(!Object.keys(w).length)break}
  return help?{...help,place}:{x:f.x,y:f.y,way:'fell',place}}
const GSHUT_AT=h=>{const c=h%24;return c>=21||c<6};   /* was the gate barred when you went down */
const nHr0=h=>NIGHT?h-NIGHT.day*24:0;
// ---- and what you see when you open your eyes
function cameRound(){const f={x:P.fx??P.x,y:P.fy??P.y,house:P.fhouse,hr:P.fhr??worldHr()},man=whoDropped(),w=wakeWay(f,man),bk=man&&man.mind&&f.house?'up in that house':P.fellAt||'on the road';
  let rob=null;if(man)rob=robbed(man.mind?'man':'bandit',man);
  else if(w.way!=='shot'&&w.place!=='home'){const r=Math.random(),a=WOKE_CFG.passer[w.place]||0,b=WOKE_CFG.hungry[w.place]||0;if(r<a)rob=robbed('passer');else if(r<a+b){const pk=items.find(i=>i.kind==='pack'&&i.fell);if(pk&&pk.stacks.some(s=>TAKES.hungry.only.includes(s.k)))rob=robbed('hungry')}}
  for(const it of items)if(it.fell&&Math.hypot(it.x-f.x,it.y-f.y)>300){it.x=f.x+R(-12,12);it.y=f.y+R(4,14)}   /* upstairs: it is waiting at the front door */
  const hrs=restOfNight();wearGear();P.hitMan=null;
  for(const it of items)if((it.kind==='pack'||it.kind==='cash')&&it.fell){it.lost=worldHr();delete it.fell}
  const near=w.way==='fell'||w.way==='shot',pk=items.some(i=>(i.kind==='pack'||i.kind==='cash')&&i.lost===worldHr()),fee=WOKE_CFG.fee[w.way]||0;if(w.who&&fee)P.owe[w.who.name]=owedTo(w.who)+fee;
  P.x=P.lx=w.x;P.y=P.ly=w.y;for(let i=Z.length-1;i>=0;i--){const z=Z[i];if(!z.dormant&&Math.hypot(z.x-P.x,z.y-P.y)<(near?560:420))Z.splice(i,1)}
  WOKE.n++;WOKE.at=worldHr();WOKE.last=w.way;if(w.way==='camp'){WOKE.camp={x:w.x,y:w.y+30};for(let dy=-50;dy<=40;dy+=14)for(let dx=-70;dx<=80;dx+=14)trample(w.x+dx,w.y+30+dy,dx*.1,13)}
  // how you are
  const bad={doctor:[58,0,0],stop:[52,0,0],camp:[46,0,.1],barn:[40,0,.25],ditch:[30,1,.6],shot:[30,1,.6],fell:[30,1,.6]}[w.way];P.hp=bad[0];P.cold=bad[2];P.wounds=[{k:'cut',on:bad[1]?0:1,h:bad[1]?0:14,clot:bad[1]?26:0}];
  // something that is still wrong with you tomorrow. Only the doctor sees to it; otherwise it wants a bandage and time, and a night on the ground is cold
  const hurt=pick(['ribs','ribs','sprain','sprain','concussion']),seen=w.way==='doctor'||w.way==='stop';P.wounds.push({k:hurt,on:seen||hurt==='concussion'?1:0,h:WOUND[hurt].hrs*(seen?.5:.8),clot:0});
  P.grime=bad[1]?.5:.2;P.dirty=bad[1]?.35:0;P.band=bad[1]?0:1;
  P.hunger=clamp((P.hunger||0)+hrs*SURV.hunger*.6,.4,.68);P.thirst=clamp((P.thirst||0)+hrs*SURV.thirst*.6,.4,.7);if(w.way==='camp'||w.way==='barn')P.hunger=Math.min(P.hunger,.5);
  const gun=rob&&rob.gun?gunName(rob.gun).toLowerCase():'',who=w.who;let t='',j='';
  if(w.way==='doctor'){learnPerson('ivy_rooms',w.who||G.find(n=>n.role==='doctor'&&!n.settlement)||{name:'Dr. Lena Voss'});t=`You are on Dr. Voss's table, at Ivy House on North Street. Somebody found you ${bk} ${GSHUT_AT(f.hr)?'and dragged you to the gate, and the watch opened it for once':'and dragged you in'}.`;j='Woke on the doctor\'s table.'}
  else if(w.way==='stop'){t=`You are on a cot at ${who.settlement}. Somebody found you ${bk} and could not get you any farther.`;j=`Woke at ${who.settlement}.`}
  else if(w.way==='camp'){t=`There is a fire burned down beside you, and somebody's blanket. You did not walk here.<br><br>A note is weighted under a can. <i>"You weigh more than you look. Eight dollars. ${who.name}."</i>`;j=`${who.name} pulled me out and left me by a fire.`}
  else if(w.way==='barn'){t='Straw. A roof with daylight in it. Somebody has put a coat over you and shut the door from the outside, and there is a heel of bread on an upturned pail.<br><br>You do not know whose barn this is.';j='Woke up in a barn. No idea whose, or how.'}
  else if(w.way==='ditch'){const pay=NIGHT&&!NIGHT.deal;t='You are lying beside the highway with your boots together and your hands folded. Somebody laid you out neatly.';if(pay)t+=`<br><br>There is $${WOKE_CFG.hush} buttoned into your breast pocket. It was not there before.`;j='He carried me down to the road and left me there. He could have finished it.'}
  else if(w.way==='shot'){t='You come to on the highway, stiff with cold.<br><br>They are all around you, and every one of them has been shot. You did not do that.';j='Somebody shot them off me and kept walking.'}
  else{t=f.house||bAt(f.x,f.y)>=0?'You come to on the floor where you fell. Nobody came.':'You come to where you fell. '+(clock<9?'It is just getting light, and you cannot feel your hands.':'The light is going, and there are flies on you.')+' Nobody came.';j=`Went down ${bk} and woke in the same place.`}
  t+=`<br><br>${{ribs:'It hurts to breathe.',sprain:seen?'Your ankle is strapped.':'Your ankle will not take your weight.',concussion:'Everything swims.'}[hurt]}`;
  // what is missing
  let m='';if(rob&&rob.kind==='hungry'){if(near)m='Somebody has been through your pack. They took the food and did not touch the money.'}
  else if(rob){m=near||w.way==='ditch'||gun?`${rob.clean&&!rob.left?'You have been picked clean':'Your pockets are inside out'}.${gun?` The ${gun} is gone.`:''}${rob.cash?` So is the $${rob.cash}.`:''}`:'';if(!near&&pk)m+=` Whatever they did not want is still lying ${bk}.`}
  else if(near&&pk)m='Your pack is beside you.';if(!m&&!near&&pk)m=`Your pack is still lying ${bk}. It will not lie there for long.`;
  popup(w.way==='doctor'||w.way==='stop'?'You came round':clock<9?'Dawn':'Dusk',`<p>${t}</p>`+(m?`<p>${m}</p>`:'')+(who&&fee&&w.way!=='camp'?`<p>You owe <b>${who.name}</b> $${fee}.</p>`:''));
  if(w.way==='ditch'&&NIGHT&&!NIGHT.deal){NIGHT.deal='paid';P.cash+=WOKE_CFG.hush}if(w.way==='barn')invAdd('bread',1);
  jot(`${j}${rob&&rob.kind!=='hungry'&&(gun||rob.cash)?` ${gun?`The ${gun} is gone`:'The money is gone'}.`:''}`);w.rob=rob;w.hrs=hrs;WOKE.dbg=null;return w}
// the camp stays there, cold, for as long as you remember where it was
function drawWokeCamp(addE){const c=WOKE.camp;if(!c||Math.hypot(c.x-P.x,c.y-P.y)>1100)return;const put=(k,dx,dy,v,flat)=>{const wy=c.y+dy;addE((flat?wy-40:wy)/TS|0,()=>{const [x,y]=scr(c.x+dx,wy);drawProp(k,x,y,v)},flat?wy-40:wy)};put('tent',-62,-34,0);put('roll',4,-30,1,1);put('pit',30,14,worldHr()-WOKE.at<3?1:0);put('pot',58,4,0);put('crate',-28,18,0)}
