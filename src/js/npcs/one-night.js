// ---------- one night ----------
// A single night built by hand, to find out whether an ordinary night on the road is worth playing. Rent is due in the morning.
// An event here is a thing that happens on a clock, whether or not anybody is there to see it. What you find depends on when you turn up:
//   house: he is still in there with it      road: he has just gone, and is out on the highway      gone: morning, and somebody has put up a notice
// Who it is comes from the people of Warwick, so it is not the same person each time. Nothing marks any of it, and the game never says who he was or why.
const NIGHT_CFG={start:18.3,day:3,leave:20.2,away:23.6,cash:6,pay:55,rent:30,envelope:30,word:15,hush:15,walk:78,hp:260,hit:[24,34]};
let NIGHT=null;const NIGHT_F=new Set(['Cora','Maud','Vera','Lena','Ada','Nora','Ida','Ruth','Clara','Edie','Mabel','Hattie','Opal','Pearl','Etta']);
const nHr=()=>NIGHT?worldHr()-NIGHT.day*24:0,nHouse=()=>NIGHT_HOUSE.b,nIn=e=>bAt(e.x,e.y)>=0&&buildings[bAt(e.x,e.y)]===nHouse();
const nDoor=()=>({x:nHouse().fdoor.x*TS+16,y:nHouse().fdoor.y*TS+16});
const nSpot=()=>({x:NIGHT_SAFE.x,y:NIGHT_SAFE.y+44});
const roadPt=x=>({x:x*TS+16,y:(roadRow(x)+1)*TS+16});
const NIGHT_X={trail:414,pack:397,stand:411};
// ---- setting it up
function nightLookOf(){const l=npcLook('m',{pack:0,lantern:0});return Object.assign(l,{top:'greatcoat',topC:'#26231f',head:'widebrim',headC:'#1a1715',shirtC:'#6a6250',scarf:null,eyewear:'none',bandolier:false,gloves:'work'})}
function nightCast(){const ok=n=>!n.dead&&!n.settlement&&!n.guard&&!n.scav&&['resident','labourer','laundress','clerk','carpenter','seamstress'].includes(n.role)&&inOutpost(n);
  const L=G.filter(ok).filter(n=>kinOf(n)),w=L.flatMap(n=>n.rentArrears?[n,n]:[n]);   /* anybody ordinary, and a little more often somebody behind on the rent */
  return w.length?pick(w):G.find(ok)}
function nightStart(){loadKnow();loadStand();day=NIGHT_CFG.day;clock=NIGHT_CFG.start;lastBanditDay=day;PROP_STATE.day=day;PROP_STATE.nextNpcRentDay=Math.max(PROP_STATE.nextNpcRentDay,day+5);npcSnap();updDuties(999);
  Object.assign(RENT,{weekly:NIGHT_CFG.rent,balance:NIGHT_CFG.rent,dueDay:day+1,nextChargeDay:day+8,overdueSince:null,evicted:false,warnStage:0,feeDay:0,history:[{day:day-6,type:'charge',amount:NIGHT_CFG.rent,note:'Weekly rent for Pine Street Cottage.'}]});
  P.x=P.lx=B_AT.x-30;P.y=P.ly=B_AT.y+58;P.cash=NIGHT_CFG.cash;BANK_BAL=0;P.hunger=.5;P.thirst=.52;P.firstGun=1;
  INV.slots.fill(null);for(const [k,n] of [['bandages',1],['food',1],['water',1],['brick',1]])invAdd(k,n);W[1]=makeAnyGun('rev',{...freshGunState({id:'rev'}),cond:55,loaded:3});P.rounds=0;invAdd('rounds',2);
  const v=nightCast(),kin=v?kinOf(v):null;NIGHT={day,stage:'house',ri:0,pack:4,dead:[],shots:0,safe:0,env:0,seed:R(1,1e6),man:nightLookOf()};
  // who it is
  if(v){const l=addLost({name:v.name,first:v.first,look:v.look,x:NIGHT_SAFE.x,y:NIGHT_SAFE.y,state:'taken',src:'night',risk:1,kin,was:'dead',what:pick(KEEPS.filter(k=>!/child/.test(k)))});l.night=1;NIGHT.who={name:v.name,first:v.first,sex:v.look&&v.look.sex||'m',kin,lid:l.id};removeQuiet(v);delete DEAD_NPCS[v.name]}
  // what you can see of it from the road
  const a=roadPt(NIGHT_X.trail),d=nDoor(),way=findPath(a.x,a.y,d.x,d.y+40,trOut,6000);if(way){const t={id:trSeq++,born:worldHr()-.6,end:'night',x:d.x,y:d.y+24,way:[a,...way].map(p=>[Math.round(p.x),Math.round(p.y)]),seed:NIGHT.seed};TRACES.push(t);layTrace(t,1);NIGHT.tr=t.id}
  // the work on the board
  const at=fallTile(['drug104','K'],1)||fallTile(['drug104','S'],1),[first,last]=freshName(),f=NIGHT_F.has(first),k=G.find(n=>n.name!==kin&&!n.dead&&!n.settlement&&!n.guard&&!n.scav&&n.role==='preacher')||pickKin(),x=at.x*TS+16,y=at.y*TS+16;
  const l=addLost({name:`${first} ${last}`,first,look:npcLook(f?'f':'m',{pack:0,lantern:0}),x,y,state:'dead',src:'missing',kin:k.name,risk:2}),j={id:jobSeq++,kind:'missing',night:1,site:{x,y},t:4000,title:`Find ${first} ${last}`,who:`${first} ${last}`,first,last,sex:f?'f':'m',kin:k.name,pay:NIGHT_CFG.pay,risk:2,lid:l.id,desc:`Last seen going into the drugstore in Hollow Creek, two days ago. ${k.name} put up the notice.`};
  JOBS.length=0;for(let i=0;i<JOB_KINDS.length;i++)JOBS.push(null);JOBS[JOB_KINDS.indexOf('missing')]=j;nightLook();nightPaint();
  [`Rent is due by seven in the morning. You owe Prudence Calloway $${NIGHT_CFG.rent}. You have $${P.cash}.`,'You spent the whole day on a story about a cellar in Rooke. There was no cellar.','There is one job on the board you could finish before morning. The gates shut at nine.'].forEach((t,i)=>msg(t,now+.4+i*6));jot('Chased a rumor to Rooke all day. Nothing there. Rent is due in the morning.')}
// ---- what the house looks like
const nightLit=()=>!!NIGHT&&(NIGHT.stage==='house'||NIGHT.stage==='road'&&nHr()<NIGHT_CFG.leave+1.1||NIGHT.stage==='road'&&!NIGHT.out);
function nightLook(){if(!NIGHT)return;NIGHT_SAFE.art=NIGHT.stage==='house'||NIGHT.stage==='dead'&&!NIGHT.out||NIGHT.safe?'SafeOpen':'Safe'}
function nightPaint(){if(!NIGHT)return;const rnd=seeded(NIGHT.seed+5),old=Math.random;Math.random=rnd;try{const a=roadPt(NIGHT_X.trail);for(let i=0;i<9;i++)trBlood(a.x+58-i*8+R(-4,4),a.y+16-i*4+R(-4,4),i<2?17:R(7,12));for(let k=0;k<3;k++)trBlood(a.x+R(-10,14),a.y-14-k*22,R(9,13));for(let k=0;k<13;k++)trBlood(a.x+R(-9,9)+k*2,a.y+78-k*10,R(11,20));for(let k=0;k<7;k++)trBlood(a.x+R(-8,8),a.y-60-k*20,R(9,15));   /* somebody was dragged over the road, both lanes of it, and up the bank */
    const d=nDoor(),p=findPath(d.x,d.y-TS,nSpot().x,nSpot().y,passN,3000)||[];for(let i=0;i<p.length;i++)trBlood(p[i].x+R(-5,5),p[i].y+R(-4,4),R(3,6));trBlood(nSpot().x,nSpot().y-6,15);trBlood(nSpot().x+18,nSpot().y+4,9)}finally{Math.random=old}}
// a sleeve and a hand, over the lip of the door
function drawNightSafe(){if(!NIGHT||NIGHT_SAFE.art!=='SafeOpen'||!NIGHT.who)return;const [x,y]=scr(NIGHT_SAFE.x,NIGHT_SAFE.y);rect(x-14,y-28,24,13,'#1a1512');rect(x-13,y-27,14,10,'#4b4437');rect(x-13,y-27,14,2,'#5d5546');rect(x-3,y-19,6,11,'#3f392e');rect(x-3,y-9,6,5,'#8f8068');rect(x-3,y-5,2,3,'#8f8068');rect(x,y-5,2,4,'#8f8068');rect(x+4,y-24,7,8,'#4a100c');rect(x-10,y-14,20,2,'#5e1610')}
// ---- him
const nMan=()=>OUTLAWS.find(o=>o.mind&&!o.dead);
function nightSpawn(x,y){const o={id:oid++,group:'night',bounty:null,boss:false,name:'the man',x,y,lx:x,ly:y,home:{x,y},look:{...NIGHT.man,lantern:NIGHT.stage==='road'?1:0},hp:NIGHT.hp||NIGHT_CFG.hp,maxHp:NIGHT_CFG.hp,gun:'win94',aim:-Math.PI/2,aimA:0,aimT:0,aimDur:1,aimTarget:null,cd:1,clip:8,mag:8,ammo:24,reloadT:0,threat:null,path:[],repath:0,lastSeen:0,moveT:0,moveGoal:null,flankA:.7,walk:0,moving:0,hurtT:0,dead:false,scan:0,retreat:0,r:12,mind:1,angry:NIGHT.angry||0,sayT:2,sus:0};OUTLAWS.push(o);return o}
function nightAnger(o){if(!o||o.angry)return;o.angry=1;NIGHT.angry=1;o.threat=P;o.lastSeen=now;o.lk={x:P.x,y:P.y};o.alertT=now+12;o.aim=o.aimA=Math.atan2(P.y-o.y,P.x-o.x);o.cd=0;o.aimT=.32;o.aimDur=.32;o.aimTarget=P;bubble(o,pick(['Well, then.','You should have gone home.']))}
// true while he is only minding his own business. False hands him to the ordinary rules for armed people
function manMind(o,dt){NIGHT.hp=o.hp;if(o.angry)return false;
  let zn=null,zd=250;for(const z of Z){if(z.dormant)continue;const d=Math.hypot(z.x-o.x,z.y-o.y);if(d<zd&&(d<70||los(o.x,o.y,z.x,z.y))){zd=d;zn=z}}
  if(zn){o.home={x:o.x,y:o.y};return false}o.threat=null;o.aimT=0;
  const d=P.dead||P.lvl?9e9:Math.hypot(P.x-o.x,P.y-o.y),face=a=>{o.aim+=angDiff(a,o.aim)*Math.min(1,dt*6)},toP=Math.atan2(P.y-o.y,P.x-o.x);
  if(NIGHT.stage==='house'){const inside=nIn(P),loud=inside&&!P.crouch&&P.moving&&d<230,seen=inside&&d<300&&los(o.x,o.y,P.x,P.y-12)&&(P.lampOn||!P.crouch||d<62);
    o.sus=clamp(o.sus+(seen?dt*1.6:loud?dt*.7:-dt*.35),0,1.4);
    if(o.sus>.35&&!o.heard){o.heard=1;bubble(o,'Who\'s that?');o.quiet=now+3}
    if(NIGHT.met){face(inside&&d<320?toP:-Math.PI/2);if(inside&&d<300){NIGHT.linger=(NIGHT.linger||0)+dt;if(NIGHT.linger>9&&!NIGHT.warned){NIGHT.warned=1;bubble(o,'I said go home.')}if(NIGHT.linger>17)nightAnger(o)}}
    else{face(o.sus>.35?toP:-Math.PI/2);if(seen&&o.sus>=1){nightMeet(o);return true}
      if(!(o.quiet>now)&&(o.sayT-=dt)<=0&&d<900){o.sayT=R(4,8);const w=pick(['cloth','thunk','clink','thunk']);sfx(w,w==='thunk'?.9:.7,o.x,o.y);if(inside&&Math.random()<.55)bubble(o,pick(['Fold. Come on. Fold.','I asked you nice. I asked you twice.','There. That\'s all of you.','Thirty dollars. Thirty dollars.']))}}
    o.moving=false;o.lx=o.x;o.ly=o.y;return true}
  // out on the road
  const RT=nightRoute(),stand=NIGHT.ri>=RT.length-1,seesP=d<(P.lampOn?380:260)&&los(o.x,o.y,P.x,P.y-12)&&(P.lampOn||PVIS>.3||d<120);
  if(seesP&&!inOutpost(P)){face(toP);o.held=now+1.4;if(!NIGHT.hail&&d<300){NIGHT.hail=1;bubble(o,NIGHT.deal==='paid'?'You were paid to go home.':NIGHT.met?'You again. Keep walking.':'Evening.')}
    if(d<105){o.near=(o.near||0)+dt;if(o.near>.8&&!o.told){o.told=1;bubble(o,'That\'s close enough.')}if(o.near>4&&d<80)nightAnger(o)}else o.near=0}
  if(!(o.held>now)){if(!stand){const g=RT[Math.min(RT.length-1,(NIGHT.ri|0)+2)];if(Math.hypot(g.x-o.x,g.y-o.y)<44)NIGHT.ri=Math.min(RT.length-1,(NIGHT.ri|0)+1);outlawPathTo(o,g.x,g.y,NIGHT_CFG.walk,dt);if(o.path.length)face(Math.atan2(o.path[0].y-o.y,o.path[0].x-o.x))}else face(Math.PI+Math.sin(now*.2)*.8)}
  o.moving=Math.hypot(o.x-o.lx,o.y-o.ly)>.25;o.lx=o.x;o.ly=o.y;return true}
// down the path he came up, along to where the dead were standing, and back to where he can watch the turning
let nRt=null;function nightRoute(){if(nRt&&nRt.k===NIGHT.seed)return nRt;const t=TRACES.find(t=>t.id===NIGHT.tr),L=t?t.way.map(p=>({x:p[0],y:p[1]})).reverse():[nDoor()];for(let x=NIGHT_X.trail;x>=NIGHT_X.pack+7;x--)L.push(roadPt(x));L.kill=L.length-1;for(let x=NIGHT_X.pack+8;x<=NIGHT_X.stand;x++)L.push(roadPt(x));L.k=NIGHT.seed;return nRt=L}
function nightMeet(o){NIGHT.met=1;o.sus=0;NIGHT.linger=0;P.crouch=false;jot('There is a man in the house north of the highway. He is not alone in there.');const go=()=>{bubble(o,'Shut the door behind you.')};
  popup('The man at the safe','He does not reach for anything. There is a lamp by his boot, and a saw, and an open safe with somebody\'s sleeve hanging out of it.<br><br>"You\'re letting the cold in."',[['"Who is that?"',()=>popup('The man at the safe',`"Somebody who owed." He counts $${NIGHT_CFG.hush} onto the floorboards without looking at you. "That\'s for your walk home. You never saw a light up here."`,[[`Take the $${NIGHT_CFG.hush}`,()=>{NIGHT.deal='paid';P.cash+=NIGHT_CFG.hush;sfx('coins');go();jot(`Took $${NIGHT_CFG.hush} from him to forget it.`)}],['Go for him',()=>nightAnger(o)],['Leave it, and go',()=>{NIGHT.deal='quiet';go()}]])],['Go for him',()=>nightAnger(o)],['Back out',()=>{NIGHT.deal='quiet';go()}]])}
function nightManDead(o){if(!NIGHT)return;NIGHT.stage='dead';NIGHT.body={x:o.x,y:o.y,look:o.look,dir:Math.random()<.5?1:-1,s:0};nightLook();jot('Killed the man from the house.')}
// ---- the clock
let nT=0;
function nightTick(dt){if(!NIGHT||!started)return;const h=nHr(),S=NIGHT;
  if(S.shots>0&&(S.shotT=(S.shotT||0)-dt)<=0){S.shotT=R(1.1,2.2);S.shots--;const d=Math.hypot(P.x-roadPt(NIGHT_X.pack).x,P.y-roadPt(NIGHT_X.pack).y);if(!P.lvl||1)sfx('rifle',clamp(.42-d/16000,.1,.42))}
  if((nT-=dt)>0)return;const el=.25-nT;nT=.25;const o=nMan(),dh=Math.hypot(P.x-nSpot().x,P.y-nSpot().y);
  if(S.stage==='house'){if(!o&&dh<1250&&!P.lvl)nightSpawn(nSpot().x,nSpot().y);else if(o&&dh>1700)OUTLAWS.splice(OUTLAWS.indexOf(o),1);
    if(h>=NIGHT_CFG.leave&&!(o&&o.angry)&&!(nIn(P)&&o)){S.stage='road';S.ri=0;nightLook();if(o&&dh<900)sfx('thunk',1.2,o.x,o.y)}}
  else if(S.stage==='road'){const RT=nightRoute(),at=RT[Math.min(RT.length-1,S.ri|0)],dm=o?Math.hypot(P.x-o.x,P.y-o.y):Math.hypot(P.x-at.x,P.y-at.y);S.out=1;
    if(o){if(dm>1300&&!o.angry)OUTLAWS.splice(OUTLAWS.indexOf(o),1)}
    else{if(dm<1000&&!P.lvl)nightSpawn(at.x,at.y);else S.ri=Math.min(RT.length-1,S.ri+NIGHT_CFG.walk*el/TS)}
    // whatever is standing on the road when he gets to it. If you are close enough to watch, he does it for real
    if(S.ri>=RT.kill&&!S.swept){const p=roadPt(NIGHT_X.pack);if(Math.hypot(P.x-p.x,P.y-p.y)>900){S.swept=1;const n=S.pack;for(const z of Z.filter(z=>z.nightP))Z.splice(Z.indexOf(z),1);for(let i=0;i<n;i++){const q={x:p.x+R(-150,150),y:p.y+R(-34,40),s:Math.random()<.5?1:-1};S.dead.push(q);nightCorpse(q)}S.pack=0;S.shots=n}else if(!S.pack)S.swept=1}
    if(h>=NIGHT_CFG.away&&dm>1000&&!(o&&o.angry)){S.stage='gone';if(o)OUTLAWS.splice(OUTLAWS.indexOf(o),1)}}
  // the ones on the road
  if(S.pack>0&&!P.lvl){const p=roadPt(NIGHT_X.pack),d=Math.hypot(P.x-p.x,P.y-p.y),L=Z.filter(z=>z.nightP);if(S.up){if(L.length<S.pack&&d<1500)S.pack=L.length;if(d>1900){for(const z of L)Z.splice(Z.indexOf(z),1);S.up=0}}
    else if(d<1100&&d>430){S.up=1;for(let i=0;i<S.pack;i++){const z=newZombie(p.x+(i-1.5)*52+R(-14,14),p.y+R(-30,34));z.nightP=1;z.state='wander'}}}
  // morning
  if(S.who&&!S.notice&&h>=30){S.notice=1;const w=S.who,kin=G.find(n=>n.name===w.kin&&!n.dead);if(kin)kin.rentArrears=(kin.rentArrears||0)+(propById('finch_house')?.npcRent||8);
    if(!S.handed)JOBS.push({id:jobSeq++,kind:'missing',night:2,t:9000,title:`Find ${w.name}`,who:w.name,first:w.first,sex:w.sex,kin:w.kin,pay:NIGHT_CFG.word,risk:1,lid:w.lid,desc:`Went out last evening to settle a debt and did not come home. Last seen on foot, going west on the highway toward the Haskell farm. ${w.kin||'Somebody'} put up the notice, and what money there is.`});if(BOUNTY.open)renderBounty()}
  if(S.notice&&!S.handed&&S.who.kin&&!(S.askT>now)){const k=G.find(n=>n.name===S.who.kin&&!n.dead);if(k&&dist(P,k)<170&&!(k.talkT>0)){S.askT=now+45;bubble(k,pick([`Have you seen ${S.who.first}?`,`${S.who.first} had the rent on ${S.who.sex==='f'?'her':'him'}.`,`${S.who.first} said an hour. An hour.`]))}}}
// the hours you were not there for. He finishes, walks down to the road, shoots whatever is standing on it, and is gone before it is light
function nightPass(){const S=NIGHT,h=nHr();const o=nMan();if(S.stage==='house'&&h>=NIGHT_CFG.leave||S.stage==='road'){S.out=1;if(o)OUTLAWS.splice(OUTLAWS.indexOf(o),1);
    if(!S.swept){S.swept=1;for(const z of Z.filter(z=>z.nightP))Z.splice(Z.indexOf(z),1);const p=roadPt(NIGHT_X.pack);for(let i=0;i<S.pack;i++){const q={x:p.x+R(-150,150),y:p.y+R(-34,40),s:Math.random()<.5?1:-1};S.dead.push(q);nightCorpse(q)}S.pack=0;S.shots=0}
    S.stage='gone';S.angry=0;nightLook()}}
function nightCorpse(q){const n0=Z.length,z=newZombie(q.x,q.y);if(Z.length>n0)Z.splice(Z.indexOf(z),1);z.x=q.x;z.y=q.y;ZFALL.push({z,s:q.s,t0:now-99,d:dir4(z.dir),done:true})}
// ---- the safe, and him if he is lying there
function nightThings(consider){if(!NIGHT||P.lvl)return;const S=NIGHT;
  if(S.who&&(S.stage!=='house')&&nIn(P)&&!(S.safe&&S.env&&S.kept))consider({k:'safe'},Math.hypot(P.x-NIGHT_SAFE.x,P.y-NIGHT_SAFE.y-24),78,'night',S.safe?'Look in the safe again':S.stage==='dead'&&!S.out?'Look in the safe':'Try the safe');
  if(S.body&&!S.body.s)consider({k:'body'},Math.hypot(P.x-S.body.x,P.y-S.body.y)+4,52,'night','Search him')}
function nightUse(q){const S=NIGHT;if(q.k==='body'){startAction('search',1.8,'Searching',()=>{S.body.s=1;P.cash+=11;sfx('coins');for(const [k,n] of [['rifle',6],['oil',1]]){const l=invAdd(k,n);if(l>0)items.push({x:P.x,y:P.y+8,kind:k,n:l})}popup('His coat','Eleven dollars, six rifle rounds, a tin of lamp oil, and a list of names in pencil. The first two are crossed out. You know some of the others.');jot('He had a list of names on him.')});return}
  if(S.safe){nightInside();return}startAction('search',S.stage==='dead'&&!S.out?1:3,'Working the handle',()=>{S.safe=1;nightLook();sfx('door',.8);makeNoise(P.x,P.y,90,false);nightInside()})}
function nightInside(){const S=NIGHT,w=S.who,l=lostById(w.lid),what=l?l.what:'a house key',him=w.sex==='f'?'her':'him',his=w.sex==='f'?'her':'his',next=()=>{if(!S.kept)popup('Inside the safe',`There is ${what} in ${his} breast pocket. Town Hall would know what to do with it.`,[[`Take ${what}`,()=>{S.kept=1;P.keep.push({who:w.name,first:w.first,what,lid:w.lid,was:'dead',kin:w.kin,src:'night',risk:2});sfx('cloth',.6);jot(`Took ${what}, so somebody will know about ${w.first}.`);const a=JOB.active;if(a&&a.lid===w.lid){a.found='dead';workDone(a,`It is ${w.first}.`)}}],['Shut the door',()=>{sfx('thunk',.8)}]])};
  if(!S.env)popup('Inside the safe',`It is ${w.name}, from Warwick. It takes a while to be sure, because of what had to be done to make ${him} fit.<br><br>On top, clean and square, somebody has left an envelope. RENT, in pencil. There is $${NIGHT_CFG.envelope} in it.`,[['Take the envelope',()=>{S.env=1;P.cash+=NIGHT_CFG.envelope;sfx('coins');jot(`Took the $${NIGHT_CFG.envelope} that was in there with ${w.first}.`);next()}],['Leave it there',next]]);else next()}
// ---- handing it in. Whoever is behind the counter wants to know one or two things first
function nightAsks(k){if(!NIGHT||!NIGHT.who||k.lid!==NIGHT.who.lid||k.asked)return false;const S=NIGHT,w=S.who,kin=G.find(n=>n.name===w.kin&&!n.dead),done=()=>{k.asked=1;S.handed=1;if(!JOB.active||JOB.active.lid!==k.lid){const i=JOBS.findIndex(j=>j&&j.night===2);if(i>=0&&JOBS[i]!==JOB.active)JOBS[i]=null}closeTrade();handIn(k)};
  const money=()=>{if(!S.env){done();return}popup('Town Hall',`"${w.kin||'The family'} says ${w.first} was carrying the rent. $${NIGHT_CFG.envelope}, in an envelope."`,[['Put it on the counter',()=>{takeMoney(NIGHT_CFG.envelope);S.env=2;if(kin){kin.rentArrears=0;kin.opinion=clamp((kin.opinion||0)+20,-100,100);remember(kin,'player',`Player brought back the money ${w.first} was carrying.`)}done()},P.cash+BANK_BAL<NIGHT_CFG.envelope],['"There was no envelope."',()=>{S.lied=1;if(kin){kin.opinion=clamp((kin.opinion||0)-18,-100,100);remember(kin,'player','Player says there was no money. There was money.')}addNews(`${w.name} had the rent money when it happened. Whoever found the body says it was gone.`,`Whoever found ${w.name} is spending money they didn't have yesterday.`,null,B_AT.x,B_AT.y,500);done()}],['"There was. I spent it."',()=>{S.owned=1;if(kin){kin.opinion=clamp((kin.opinion||0)-6,-100,100);remember(kin,'player',`Player spent the money ${w.first} was carrying, and said so.`)}done()}]])};
  closeTrade();popup('Town Hall',`The clerk turns ${k.what} over, and over again. "Where?"`,[['Tell them about the house',()=>{S.told='house';addNews('The watch rode out to an empty house north of the highway. They came back and did not want to talk about it.','There is a house north of the highway you should stay out of.',null,B_AT.x,B_AT.y,700);money()}],['"By the road."',()=>{S.told='road';money()}]]);return true}
// ---- the family, once there is a notice up. They know which way, and no more than that
function nightKinLine(n){const S=NIGHT;if(!S||!S.notice||S.handed||!S.who||n.name!==S.who.kin)return'';const him=S.who.sex==='f'?'her':'him',he=S.who.sex==='f'?'She':'He';
  return pick([`${S.who.first} went west on the highway. ${he} said it was a house this side of the Haskell farm, and an hour, no more.`,`The gate man saw ${him} go west, toward Haskell's. That was the last anybody did.`])}
// ---- kept in the save
const saveNight=()=>NIGHT?JSON.parse(JSON.stringify(NIGHT)):null;
function loadNight(d){for(let i=OUTLAWS.length-1;i>=0;i--)if(OUTLAWS[i].mind)OUTLAWS.splice(i,1);NIGHT=d||null;nRt=null;NIGHT_SAFE.art='Safe';if(!NIGHT)return;NIGHT.up=0;for(const q of NIGHT.dead)nightCorpse(q);nightLook();nightPaint()}
