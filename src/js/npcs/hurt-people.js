// ---------- hurting the living: your swings and shots can hit people. They fight, run or beg, and the ones you kill lie where they fell for a few hours, then get up ----------
// A swing only lands on someone if the cursor is on them, or they are already fighting you, so nobody is hit by accident while you swing at the dead. A shot hits whoever is in the way.
// n.pf is how someone is dealing with you: {mode:'fight'|'run'|'beg', seen, from:{x,y}}. It is not saved; their opinion and memory of you are.
const PF_CFG={calm:14,far:900,chase:760,runSp:178,fightSp:132,wind:.42,begHp:.4,begNear:130,lie:[3,7],heir:[2,4]};
let YOU_HIT=0;   // set while a blow of yours is landing, so hurtNPC knows whose it was
const cursorOnPerson=n=>Math.abs(mouse.wx-n.x)<17&&mouse.wy>n.y-68&&mouse.wy<n.y+10;
const canSwingAt=n=>!n.dead&&((n.pf&&n.pf.mode!=='beg')||cursorOnPerson(n));
function meleePeople(atk,w,wear){let hit=false;const x=P.x,y=P.y;
  for(const n of [...G]){if(n.dead||Math.abs(n.x-x)>150||Math.abs(n.y-y)>150||atk.hitPeople&&atk.hitPeople.has(n)||!canSwingAt(n))continue;
    if(!meleeContact(x,y,atk.aim,atk.reach,atk.arc,n.x,n.y,(n.r||11)+2)||!los(x,y-12,n.x,n.y-12))continue;
    (atk.hitPeople=atk.hitPeople||new Set()).add(n);const head=Math.hypot(mouse.wx-n.x,mouse.wy-(n.y-57))<9;
    const dmg=w.dmg*wear.dmg*(atk.weak?.5:atk.quick?CHARGE_CFG.tapDmg:1+CHARGE_CFG.maxDmg*(atk.chg||0))*(head?1.6:1),a=Math.atan2(n.y-y,n.x-x),wt=meleeDef(w).weight;
    sfx((MELEE[w.id]||w).cls==='sharp'?'slash':'hit',.9,n.x,n.y);if(wt>=4||atk.chg>.6)sfx('crunch',.6,n.x,n.y);hitStop=Math.max(hitStop,wt>=4?.06:.035);shake=Math.max(shake,wt>=4?4:2);
    hitPerson(n,dmg,a,4+Math.min(14,wt*2.2));hit=true}
  return hit}
function hitPerson(n,dmg,a,push){if(n.dead||!G.includes(n))return;YOU_HIT=1;try{hurtNPC(n,dmg,a)}finally{YOU_HIT=0}P.fightT=now;if(!n.dead&&G.includes(n))crimeSeen(n,false);
  if(n.dead||!G.includes(n)){peopleSaw(n);return}
  if(push)moveCircle(n,Math.cos(a)*push,Math.sin(a)*push,false);if(!n.pf||n.pf.mode!=='fight'||dmg>18){n.pfWind=0;n.aimT=0;n.aimTarget=null}n.pfStun=now+clamp(dmg/70,.15,.6);provoke(n)}
const peopleSaw=n=>crimeSeen(n,true);   // who saw it, and who they tell, is in standing.js
const pfArmed=n=>GUNS[n.gun]?'gun':MELEE[n.gun]?'melee':'';
function provoke(n){const first=!n.pf,c=n.soul?n.soul.courage:.5,arm=pfArmed(n),hp=n.hp/(n.maxHp||100),guard=n.guard||n.settlerGuard;
  if(TRADE&&TRADE.n===n)closeTrade();if(CIVIC&&CIVIC.n===n)closeCivic();n.talkT=0;
  if(first){n.opinion=Math.min(n.opinion||0,-60);remember(n,'player','You put your hands on me. I have not forgotten.');n.path=[];n.repath=0;n.pf={mode:'',seen:now,from:{x:n.x,y:n.y}}}
  const p=n.pf;p.seen=now;let m=p.mode;
  if(guard)m=hp<.2?'run':'fight';
  else if(arm&&hp>.28)m=c>.33||p.mode==='fight'?'fight':'run';
  else if(m==='beg')m=Math.random()<.6?'run':'beg';
  else m=hp<PF_CFG.begHp&&dist(n,P)<PF_CFG.begNear&&Math.random()<1.05-c||first&&!arm&&c<.36&&Math.random()<.4?'beg':'run';
  if(m!==p.mode){p.mode=m;p.at=now;n.path=[];n.repath=0;pfSay(n,m)}}
const PF_LINES={fight:['You picked the wrong one.','Come on, then!','I\'ll put you in the ground!','Get back! Get back!','You want it? Here!'],run:['Help! Somebody help me!','Get away from me!','Don\'t! Don\'t!','He\'s killing me!','Oh God, oh God!'],
  beg:['Please. Please don\'t.','Take it. Take whatever I\'ve got.','I won\'t tell nobody. I swear to God.','I have people. Please.','Don\'t. Not like this.']};
function pfSay(n,m){if(m==='run'&&LOOK.sex==='f'){bubble(n,pickR(PF_LINES.run.filter(t=>!t.startsWith('He'))));return}bubble(n,pickR(PF_LINES[m]))}
// what someone you have hurt does this frame. True if it moved them, so their ordinary day waits
function pfStep(n,dt){const p=n.pf;if(!p)return false;if(n.lostId||n.following){n.pf=null;return false}
  n.moving=Math.hypot(n.x-n.lx,n.y-n.ly)>.25;
  const d=dist(n,P),vis=!P.dead&&!P.lvl&&d<620&&los(n.x,n.y-12,P.x,P.y-12);if(vis)p.seen=now;
  if(P.dead||now-p.seen>PF_CFG.calm||d>PF_CFG.far){pfEnd(n);return false}
  if(n.pfStun>now){n.path=[];return true}
  let nz=null;for(const z of Z)if(!z.dormant&&Math.hypot(z.x-n.x,z.y-n.y)<64){nz=z;break}if(nz)return false;   /* the dead come first */
  if(p.mode==='beg'){n.path=[];n.aim=Math.atan2(P.y-n.y,P.x-n.x);if(!(n.cryT>now)&&vis){n.cryT=now+R(4,6);bubble(n,pickR(PF_LINES.beg))}
    if(d>240||now-p.at>11){p.mode='run';p.at=now}return true}
  if(p.mode==='run')return pfRun(n,dt,d,vis);
  if(Math.hypot(n.x-p.from.x,n.y-p.from.y)>PF_CFG.chase&&d>200){pfEnd(n);return false}
  return pfFight(n,dt,d,vis)}
function pfEnd(n){n.pf=null;n.pfWind=0;n.aimT=0;n.aimTarget=null;n.path=[];n.needPath=true;n.retry=0;n.alarmT=Math.max(n.alarmT||0,now+45)}
function pfWalk(n,x,y,sp,dt){const ox=n.x,oy=n.y,wp=n.path&&n.path[0],ti=wp?idx(wp.x/TS|0,wp.y/TS|0):-1,shut=ti>=0&&map[ti]===T.DOOR&&!doorOpen[ti];
  outlawPathTo(n,x,y,sp*ailSlow(n),dt);if(shut&&doorOpen[ti]&&!n.opened.includes(ti))n.opened.push(ti);
  if(Math.hypot(n.x-ox,n.y-oy)>.05)n.aim=Math.atan2(n.y-oy,n.x-ox)}
function pfRun(n,dt,d,vis){const p=n.pf;if(!(p.goT>now)||!p.go){p.goT=now+1.6;let best=null,bs=1e9;
    for(const g of G){if(g===n||g.dead||g.away||!(g.guard||g.settlerGuard)||g.settlement!==n.settlement||g.pf&&g.pf.mode==='run')continue;const gd=dist(g,n);if(gd<1500&&gd<bs&&dist(g,P)>gd*.55){bs=gd;best=g}}
    if(best)p.go={x:best.x,y:best.y,g:1};
    else if(Math.hypot(n.home.x-P.x,n.home.y-P.y)>260&&Math.hypot(n.home.x-n.x,n.home.y-n.y)>90)p.go={x:n.home.x,y:n.home.y};
    else{let b=null,bd=0;for(let k=0;k<12;k++){const a=k*.5236,x=n.x+Math.cos(a)*300,y=n.y+Math.sin(a)*300,q=Math.hypot(x-P.x,y-P.y);if(q>bd&&passN(x/TS|0,y/TS|0)){bd=q;b={x,y}}}p.go=b||{x:n.x,y:n.y}}}
  const gd=Math.hypot(p.go.x-n.x,p.go.y-n.y);if(gd<54){n.path=[];n.aim=Math.atan2(P.y-n.y,P.x-n.x);if(vis&&d<150)p.goT=0}
  else pfWalk(n,p.go.x,p.go.y,PF_CFG.runSp,dt);
  if(vis&&!(n.cryT>now)){n.cryT=now+R(5,8);pfSay(n,'run')}return true}
function pfFight(n,dt,d,vis){const p=n.pf,ta=Math.atan2(P.y-n.y,P.x-n.x);n.threatT=now+4;n.pfCd=Math.max(0,(n.pfCd||0)-dt);
  if(vis){p.lx=P.x;p.ly=P.y}const lx=p.lx??P.x,ly=p.ly??P.y;
  if(pfArmed(n)==='gun'){
    if(n.aimT>0){n.aim=n.aimA=ta;if(!vis){n.aimT=0;n.aimTarget=null;return true}n.aimT-=dt;if(n.aimT<=0){n.aimT=0;n.aimTarget=null;n.clip=2;n.ammo=0;n.r=n.r||11;outlawShoot(n,P);n.gunCond=Math.max(0,(n.gunCond??100)-.8);n.pfCd=1+Math.random()*.7}return true}
    if(vis&&d<330&&n.pfCd<=0){n.aimT=n.aimDur=.55+Math.random()*.25;n.aimA=ta;n.aimTarget=P;n.path=[];return true}
    if(!vis||d>250)pfWalk(n,lx,ly,PF_CFG.fightSp*.85,dt);
    else if(d<95){const o=pfAway(n);if(o)pfWalk(n,o.x,o.y,PF_CFG.fightSp*.8,dt);n.aim=ta}else n.aim=ta;return true}
  const m=MELEE[n.gun],rg=(m.range||46)+4;
  if(n.pfWind>0){n.aim=n.swingA=ta;n.pfWind-=dt;if(n.pfWind<=0){n.pfWind=0;n.swingT=now;n.swingA=ta;sfx(m.cls==='sharp'?'swing':'swingH',.8,n.x,n.y);n.pfCd=(m.cd||.5)*1.5+.35+Math.random()*.5;
      setTimeout0(()=>{if(n.dead||n.pfStun>now||P.dead||dist(n,P)>rg+16||Math.abs(angDiff(Math.atan2(P.y-n.y,P.x-n.x),n.swingA))>.8||!los(n.x,n.y-12,P.x,P.y-12))return;hurtPlayer(Math.round(clamp((m.dmg||16)*.34,6,17)),n.swingA,false,(m.weight||2)>=4?'heavy':null)},NPC_FIGHT.swing*.55)}return true}
  if(n.swingT&&now-n.swingT<NPC_FIGHT.swing*1.25){return true}
  if(vis&&d<=rg){n.path=[];n.aim=ta;if(n.pfCd<=0){n.pfWind=PF_CFG.wind;n.swingA=ta}return true}
  if(vis&&d<rg+70&&n.pfCd>.35){n.aim=ta;return true}   /* hangs back until ready to swing again */
  pfWalk(n,lx,ly,PF_CFG.fightSp,dt);return true}
function pfAway(n){let b=null,bd=0;for(let k=0;k<8;k++){const a=k*.7854,x=n.x+Math.cos(a)*90,y=n.y+Math.sin(a)*90,q=Math.hypot(x-P.x,y-P.y);if(q>bd&&passN(x/TS|0,y/TS|0)){bd=q;b={x,y}}}return b}
// ---- the body: it lies there looking like who it was, for hours. It is one of the dead already, so it can be put down for good before it gets up ----
function layPerson(n,s){const z=newZombie(n.x+s*34,n.y);z.look={...n.look,lantern:0,pack:0};z.zx=zombieExtras(z.look);z.weapon=null;z.turned=n.name;makeDormant(z);z.lieA=s*Math.PI/2;z.wakeRoll=false;z.riseAt=0;z.riseHr=worldHr()+RF(PF_CFG.lie[0],PF_CFG.lie[1]);z.fresh=1;z.hideUntil=now+FALL_CFG.dur;return z}
let PF_T=0;
function pfTick(dt){PF_T-=dt;if(PF_T>0||!started)return;PF_T=1;const h=worldHr();for(const z of Z)if(z.riseHr&&z.dormant&&!z.riseT&&h>=z.riseHr){z.riseHr=0;z.riseAt=now}heirTick()}
// ---- somebody takes over the work: anyone in Warwick with a trade or a post is replaced a few days after they die ----
const HEIRS=[],HEIR_NAMES={m:['Virgil Stroud','Emmett Lyle','Orrin Tate','Clyde Beecham','Harvey Nance','Lester Quade','Homer Pell','Rufus Dyer','Alvin Croft','Milo Sands'],f:['Nettie Stroud','Vera Lyle','Maude Tate','Cora Beecham','Bessie Nance','Hester Quade','Fern Pell','Lula Dyer','Agnes Croft','Pearl Sands']};
const HEIR_JOB={mayor:'the mayor\'s chair',guard:'a place on the watch',banker:'the bank',doctor:'the doctor\'s rooms',barkeep:'the tavern',landlord:'the rentals',registrar:'the land office'};
const heirRoot=n=>n.heir||n.name;
function needHeir(n){if(n.settlement||SUP_ROLES[n.role]||!(n.work||n.stall||n.guard)||n.newcomer&&!n.heir||HEIRS.some(h=>h.root===heirRoot(n)))return;HEIRS.push({root:heirRoot(n),at:day+R(PF_CFG.heir[0],PF_CFG.heir[1]),t:n})}
function heirTick(){for(let i=HEIRS.length-1;i>=0;i--)if(day>=HEIRS[i].at&&!BREACH.on){const h=HEIRS.splice(i,1)[0];if(h.t)addHeir(h.t,null)}}
function addHeir(t,rec){const sx=rec?rec.sex:Math.random()<.5?'m':'f',free=HEIR_NAMES[sx].filter(x=>!G.some(n=>n.name===x)&&!DEAD_NPCS[x]),nm=rec?rec.name:free.length?pickR(free):'';if(!nm)return null;
  const n={id:NPC_ID++,name:nm,first:nm.split(' ')[0],last:nm.split(' ').slice(1).join(' '),title:t.title,role:t.role,look:rec&&rec.look||(t.guard?guardLook(sx):npcLook(sx,{bandolier:false})),x:NW.in.x,y:NW.in.y,r:11,aim:Math.PI/2,walk:0,lx:NW.in.x,ly:NW.in.y,home:{...t.home},homeB:t.homeB,
    path:[],act:null,goal:null,idleT:0,wait:0,cd:1,hp:t.guard?230:110,maxHp:t.guard?230:110,threatT:0,alarmT:0,gun:t.guard||t.role==='arms'||t.role==='gunsmith'?'piperifle':null,gunCond:80,jit:Math.random()*.3,opened:[],talkT:0,li:0,plan:t.plan,heir:heirRoot(t),newcomer:1};
  if(t.work)n.work={...t.work};if(t.stall)n.stall={...t.stall};if(t.guard){Object.assign(n,{guard:1,post:t.post,postIdx:t.postIdx,shift:t.shift,partner:t.partner});for(const g of G)if(g.partner===t)g.partner=n}
  n.inv={};n.cash=R(10,30);n.bank=R(10,40);n.hunger=0;G.push(n);socialJoin(n);if(!rec)addNews(`${nm} has taken on ${HEIR_JOB[t.role]||'the work '+t.first+' left'}.`,null,n,null,null,0);return n}
const saveHeirs=()=>HEIRS.map(h=>({root:h.root,at:h.at}));
// called while a game loads, once everybody Warwick started with has been made and before the dead are taken out
function loadHeirs(d,names){HEIRS.length=0;for(const h of d||[]){const t=names.get(h.root);if(t)HEIRS.push({root:h.root,at:h.at,t})}}
