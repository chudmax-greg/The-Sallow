// ---------- townsfolk can die: zombies hunt anyone they can see, and a big enough horde can break into Warwick ----------
function zTgtLive(t){if(!t)return false;if(t===P)return !P.dead;if(Z.includes(t))return true;if(t.dead)return false;return G.includes(t)||OUTLAWS.includes(t)||HUNTERS.includes(t)||VAGRANTS.includes(t)||ARRIVE.list.includes(t)}
function zTargets(){const a=[];if(!P.dead)a.push(P);for(const n of G)if(!n.dead)a.push(n);for(const o of OUTLAWS)if(!o.dead)a.push(o);for(const h of HUNTERS)if(!h.dead)a.push(h);for(const v of VAGRANTS)a.push(v);for(const q of ARRIVE.list)a.push(q);return a}
function zSeesGeo(z,t,rP){if(!zTgtLive(t)||!t)return false;if(t===P&&CHEAT.ghost)return false;
  const dx=t.x-z.x,dy=t.y-z.y,d=Math.hypot(dx,dy);
  const nt=1-daylight(),sneak=t===P&&P.crouch&&!(P.lampOn&&nt>.5),range=t===P?rP:(BREACH.on||z.inside?330:220)*wxSight();
  if(d>=range)return false;
  if(inOutpost(t)&&!BREACH.on&&!z.inside)return false;
  if(d>=(t===P?STEALTH_CFG.touch:90)&&Math.abs(angDiff(Math.atan2(dy,dx),z.dir))>=1.25)return false;
  if(!los(z.x,z.y,t.x,t.y))return false;
  if(d>=70&&cropLine(z.x,z.y,t.x,t.y))return false;
  return true}
function zHears(z,t){const h=z.hear;if(!h||!zTgtLive(t)||h.src!==t||now>=h.until)return false;
  if(inOutpost(t)&&!BREACH.on&&!z.inside)return false;
  return Math.hypot(t.x-z.x,t.y-z.y)<=h.rad*1.35+40}
function zPickTarget(z){let best=null,bs=1e9;
  for(const t of zTargets()){const d=Math.hypot(t.x-z.x,t.y-z.y);let sc=null;
    if(zSees(z,t))sc=d;else if(zHears(z,t)&&(t!==P||(z.aw||0)>=1||z.hear.rad>=250))sc=d+140;else continue;
    if(t===z.tgt)sc-=45;if(sc<bs){bs=sc;best=t}}
  return best}
function huntTarget(z,dt){const t=z.tgt;if(!t||!zTgtLive(t)||t===P)return false;
  const tx=t.x,ty=t.y,dx=tx-z.x,dy=ty-z.y,d=Math.hypot(dx,dy),tr=t.r||12,prof=infProfile(z),spd=z.spd*(z.crawler?.32:1)*(z.limp?.55:1)*(z.slowT>now?.45:1)*(z.legT>now?.55:1);
  const sees=zSees(z,t);if(sees){if(z.lastSeen<now-4)z.mark=1.3;z.lastSeen=now;z.lk={x:tx,y:ty};z.hunt=null;huntSeen(z,t)}
  if(z.atk>0){const atkT=z.atkTarget||t;if(!atkT||!zTgtLive(atkT)){z.atk=0;z.atkK=null;z.atkD=null;z.atkTarget=null;z.recT=0;return true}if(infUpdatePrep(z,atkT,dt))return true}
  if(d<z.r+tr+10&&z.atkCd<=0&&packSlot(z,t)){const k=infChooseAttack(z,t,d,false);if(infBeginAttack(z,t,k))return true}
  const recMul=z.recT>0?Math.max(.55,1-.25*(z.recDur>0?z.recT/z.recDur:1)):1;
  if(sees&&!holeBetween(z.x,z.y,tx,ty)){if(d>z.r+tr+4){let ax=tx,ay=ty;if(d>110){const o=z.id*2.4;ax+=Math.cos(o)*60;ay+=Math.sin(o)*60;if(!los(z.x,z.y,ax,ay)){ax=tx;ay=ty}}const pv=86*spd*prof.chase*recMul*(z.kind==='runner'?PACE.runner:PACE.move),pk=packMove(z,t,d,pv);if(pk&&pk.role!=='press'){ax=pk.x;ay=pk.y}z.path=[];z.open=0;if(pk&&pk.role!=='press')packSteer(z,t,ax,ay,pv*pk.m,dt);else steer(z,ax,ay,pv*(pk?pk.m:1),dt)}}
  else{z.repath-=dt;if(z.repath<=0||!z.path.length){z.repath=.6;if(!(z.open>0))z.path=deadPath(z,z.lk.x,z.lk.y)||[]}
    const moving=followPath(z,84*spd*prof.chase*recMul,dt);
    if(now-z.lastSeen>.9&&!z.open&&Math.hypot(z.lk.x-z.x,z.lk.y-z.y)<28&&searchStart(z))return false;
    if(now-z.lastSeen>5&&(!moving||Math.hypot(z.lk.x-z.x,z.lk.y-z.y)<28)){z.tgt=null;z.prey=null;z.state='investigate';z.target={...z.lk};z.path=[];z.lookT=0;z.triedPath=false;return false}}
  return true}
// every death of a named person, with what did it (for the death log in the cheats and for tuning)
const NPC_DEATHS=[];
function hurtNPC(n,dmg,a,dead){n.hitA=a;n.lastHit={by:YOU_HIT?'you':HITBY?'zombie '+HITBY:NPC_SHOT?'shot by '+(NPC_SHOT.name||'someone'):'outlaw or other',t:now};n.hp-=dmg;npcHitWound(n,dmg,dead);n.threatT=now+8;n.alarmT=now+30;n.hurtT=now;blood(n.x,n.y,5,a);paintBlood(n.x+R(-4,4),n.y+R(-2,4),2);if(n.talkT>0)n.talkT=0;if(!(n.lastHitCry>now-5)){n.lastHitCry=now;witnessDanger(n.x,n.y,n)}if(n.hp<=0)npcDie(n,a)}
function npcDie(n,a,cause){const i=G.indexOf(n);if(i<0)return;if(n.cart)supDropCart(n);NPC_DEATHS.push({name:n.name,role:n.role||'',guard:!!(n.guard||n.settlerGuard),settler:n.settlement||'',armed:!!GUNS[n.gun],day,hour:Math.round(clock*10)/10,near:nearYou(n.x,n.y,1100),cause:cause||(n.lastHit&&now-n.lastHit.t<4?n.lastHit.by:'unknown')});if((n.lostId||n.following)&&lostDied(n)){npcFall(n,a);removeQuiet(n);n.onPost=false;paintBlood(n.x,n.y+2,6);blood(n.x,n.y,12,a||0);return}G.splice(i,1);n.dead=true;n.onPost=false;const FC=npcFall(n,a);for(const di of n.opened)doorOpen[di]=1;socialDeath(n);
  const byYou=!!(n.lastHit&&n.lastHit.by==='you'&&(YOU_HIT||now-n.lastHit.t<90)),burned=!byYou&&coroner(n.name,n.x,n.y,true);needHeir(n);n.pf=null;
  paintBlood(n.x,n.y+2,6);blood(n.x,n.y,12,a||0);if(n.cash>0)items.push({x:n.x+8,y:n.y+8,kind:'cash',n:n.cash});if(TRADE&&TRADE.n===n)closeTrade();if(typeof CIVIC!=='undefined'&&CIVIC&&CIVIC.n===n)closeCivic();if(n.role==='banker'){const w=n.work;stations.push({x:w.x,y:w.y,kind:'vault',label:'Open your box in the vault'})}if(GUNS[n.gun])dropAt({x:n.x,y:n.y-18},n.gun,1,{...freshGunState({id:n.gun}),cond:Math.round(n.gunCond??70)});
  if(byYou){layPerson(n,FC.s);FC.drop=true}else if(!burned){const z=spawnZombie(false);if(z){z.x=z.sx=z.lx=n.x;z.y=z.sy=z.ly=n.y;z.look={...n.look,lantern:0,pack:0};z.zx=zombieExtras(z.look);z.weapon=null;z.path=[];z.turned=n.name;makeDormant(z);z.x=z.sx=z.lx=n.x+FC.s*34;z.lieA=FC.s*Math.PI/2;z.hideUntil=now+FALL_CFG.dur;FC.drop=true;z.wakeRoll=false;z.riseAt=now+R(7,11)}}
  if(!n.lostMsg){witness(n.x,n.y,`${n.name} is dead.`,620);if(!n.settlement)addNews(`${n.name} is dead.`,`${n.name} is gone. Some say ${n.first} just walked off.`,null,TOWN.cx*TS,TOWN.cy*TS,700)}
  if(burned){}}
const inTownOr=(x,y,t)=>{if(started&&!P.dead&&(inOutpost(P)||nearYou(x,y,900)))msg(t)};
const WEAK=[...WALL_REPAIRS.filter(r=>r.tiles.length).map(r=>{const ts=r.tiles.map(i=>({x:(i%MW)*TS+16,y:(i/MW|0)*TS+16})),cx=ts.reduce((a,t)=>a+t.x,0)/ts.length,cy=ts.reduce((a,t)=>a+t.y,0)/ts.length,up=ts[0].x===ts[1].x;   // up: this stretch runs north to south
    return{name:r.name.toLowerCase(),rep:r,tiles:ts,need:8,hp:100,inside:{x:up?cx+Math.sign(TOWN.cx*TS-cx)*96:cx,y:up?cy:cy+Math.sign(TOWN.cy*TS-cy)*96}}}),
  ...[['north',[0,1],0,4],['east',[2,3],-4,0]].map(([name,gate,dx,dy])=>{const t=NW.gates[name].map(([x,y])=>({x:x*TS+16,y:y*TS+16}));return{name:name+' gate',gate,tiles:t,need:14,hp:100,inside:{x:t[1].x+dx*TS,y:t[1].y+dy*TS}}})];
let siegeT=0;
function updSiege(dt){siegeT-=dt;if(siegeT>0)return;siegeT=.5;const inf=Z.filter(z=>!z.dormant&&SAFE[idx(z.x/TS|0,z.y/TS|0)]&&!GATE_AT.has(idx(z.x/TS|0,z.y/TS|0))).length;if(inf&&!BREACH.infest&&!BREACH.on){inTownOr(0,0,'One of the dead is loose inside Warwick!');for(const n of G)n.alarmT=now+20}BREACH.infest=inf;
  if(BREACH.on){const inside=Z.some(z=>!z.dormant&&SAFE[idx(z.x/TS|0,z.y/TS|0)]);if(inside){BREACH.clearT=0;return}BREACH.clearT+=.5;if(BREACH.clearT>=12)endBreach();return}
  for(const w of WEAK){if(w.rep&&w.rep.fixed)continue;let mult=1;if(w.gate){const on=G.filter(n=>n.onPost&&w.gate.includes(n.postIdx));if(on.some(n=>!n.hold)){w.hp=Math.min(100,w.hp+5);continue}if(on.length)mult=.45}
    let c=0;for(const z of Z){if(z.dormant||(z.state==='wander'&&!z.prey))continue;for(const t of w.tiles)if(Math.abs(z.x-t.x)<120&&Math.abs(z.y-t.y)<120){c++;break}}w.press=c;
    if(c>=w.need){w.hp-=c*.5*mult;if(!w.warned&&w.hp<75){w.warned=1;inTownOr(w.tiles[0].x,w.tiles[0].y,`Something is beating on the ${w.name}.`);sfx('bash',1,w.tiles[0].x,w.tiles[0].y)}if(w.hp<=0){startBreach(w);return}}else{w.hp=Math.min(100,w.hp+1);if(w.hp>=100)w.warned=0}}}
function startBreach(w){BREACH.on=true;BREACH.pt=w;BREACH.clearT=0;BREACH.at=w.inside;
  if(w.rep){for(const i of w.rep.tiles){map[i]=T.GROUND;BROKEN.delete(i);wallCache.delete(i)}w.rep.breached=true}
  inTownOr(w.inside.x,w.inside.y,`The ${w.name} has given way! The dead are inside Warwick!`);shake=Math.max(shake,12);sfx('crash',1,w.inside.x,w.inside.y);const ch=wwB('CHURCH')[0];sfx('bell',1.2,(ch.x+ch.w/2)*TS,(ch.y+ch.h/2)*TS);for(const n of G)n.alarmT=now+40;
  for(const z of Z)if(!z.dormant&&Math.hypot(z.x-w.inside.x,z.y-w.inside.y)<650){z.state='investigate';z.target={x:w.inside.x+R(-60,60),y:w.inside.y+R(-60,60)};z.path=findPath(z.x,z.y,z.target.x,z.target.y)||[];z.lookT=0;z.triedPath=false}}
function endBreach(){const w=BREACH.pt;if(w.rep&&w.rep.breached){if([P,...G,...Z].some(e=>w.rep.tiles.some(i=>Math.abs(e.x-((i%MW)*TS+16))<30&&Math.abs(e.y-((i/MW|0)*TS+16))<30)))return;for(const i of w.rep.tiles){map[i]=T.PAL;BROKEN.add(i);wallCache.delete(i)}w.rep.breached=false}
  BREACH.on=false;w.hp=60;w.warned=0;inTownOr(w.inside.x,w.inside.y,`Warwick drags carts and timber across the ${w.name}. Plugged, for now.`)}
