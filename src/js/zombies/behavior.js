// ---------- grabs ----------
P.grabs=[];P.fuel=100;P.lampOn=true;
// one at a time, and once you are loose nothing gets hold of you again for a few seconds. They can still hit you all the while
const GRAB_CFG={max:1,free:6,warn:1.7,bite:2.5};
const grabOpen=()=>!P.climb&&P.grabs.length<GRAB_CFG.max&&!(P.grabImm>now&&P.grabImm<=now+GRAB_CFG.free);
function startGrab(z){if(P.dead||z.grabbing||!Z.includes(z)||CHEAT.god||!grabOpen())return;cancelMeleeAttack();P.blocking=false;sfx('grab');z.grabbing=true;z.atk=0;z.atkK=null;z.atkD=null;z.atkTarget=null;z.lunge=null;z.recT=0;z.gnaw=.6;z.grabT=0;z.bit=false;z.ga=Math.atan2(z.y-P.y,z.x-P.x);z.bites=Math.random()<.25;P.grabs.push(z);P.dodge=null;P.dirty=Math.min(1,(P.dirty||0)+.14);P.sick=Math.min(1.2,(P.sick||0)+.025);
  fl2(z,'GRABBED','#e0442c');shake=Math.max(shake,4);sfx('hurt');if(P.action&&['search','heal','reload'].includes(P.action.kind)){P.action=null;msg('Interrupted!')}
  if(P.grabs.length===1)msg(`It has you! ${kn('shove')} to shove free.`);refreshCombatState()}
function releaseGrab(z){if(z.grabbing)P.grabImm=now+GRAB_CFG.free;z.grabbing=false;z.warnBite=0;const i=P.grabs.indexOf(z);if(i>=0)P.grabs.splice(i,1);z.atkCd=Math.max(z.atkCd,.9);refreshCombatState()}
function alertNear(src){if(src.hp<=0)return;const t=src.tgt&&zTgtLive(src.tgt)?src.tgt:null;for(const z of Z){if(z===src||z.state==='chase'||z.state==='flee'||t===P&&src.hab&&z.hab&&z.post===src.post&&z.state==='wander')continue;   /* they turn round first: habitMind */
    if(t===P&&!z.dormant&&packMates(z,src)&&Math.hypot(z.x-src.x,z.y-src.y)<330){z.state='chase';z.tgt=P;z.prey=null;z.lastSeen=now;z.lk={x:P.x,y:P.y};z.path=[];z.mark=1;continue}   // the ones it goes about with come too
    if(t===P&&Math.hypot(z.x-src.x,z.y-src.y)<240){if(!z.dormant){z.aw=Math.max(z.aw||0,.55);zSuspect(z,src.x,src.y)}continue}if(Math.hypot(z.x-src.x,z.y-src.y)<300){z.state='chase';z.tgt=t;z.prey=t&&t!==P?t:null;z.lastSeen=now-1;z.lk=t?{x:t.x,y:t.y}:{x:src.x,y:src.y};z.path=[];z.repath=Math.random()*.3;z.mark=1;if(t&&G.includes(t))t.threatT=now+25}}}
function steer(z,tx,ty,speed,dt){const a=Math.atan2(ty-z.y,tx-z.x);z.dir+=angDiff(a,z.dir)*Math.min(1,dt*8);moveCircle(z,Math.cos(a)*speed*dt,Math.sin(a)*speed*dt,true)}
function followPath(z,speed,dt){
  if(z.open>0){z.open-=dt;if(z.open<=0){z.open=0;const i=z.openTile,br=BARS.get(i),w=WINS.get(i);if(w&&map[i]===T.WALL){if(!BROKE.has(i))deadHitsWindow(z,w)}else if(br)zHitBar(z,br);else if(!doorOpen[i])deadHitsDoor(z,i)}return true}
  while(z.path.length&&Math.hypot(z.path[0].x-z.x,z.path[0].y-z.y)<7)z.path.shift();
  if(!z.path.length)return false;
  const wp=z.path[0],ti=idx(wp.x/TS|0,wp.y/TS|0);
  if(map[ti]===T.WALL&&WINS.has(ti)&&Math.hypot(wp.x-z.x,wp.y-z.y)<36){deadAtWindow(z,WINS.get(ti));return true}
  if(map[ti]===T.DOOR&&!doorOpen[ti]&&Math.hypot(wp.x-z.x,wp.y-z.y)<32){if(BARS.has(ti)){if(z.state!=='chase'&&z.state!=='investigate'){z.path=[];z.idle=2;return false}waySet(z,ti,1);return true}deadAtDoor(z,ti);return true}
  steer(z,wp.x,wp.y,speed,dt);return true}
function updZ(z,dt){if(!Z.includes(z))return;z.inside=SAFE[idx(clamp(z.x/TS|0,0,MW-1),clamp(z.y/TS|0,0,MH-1))]===1&&!BREACH.on;
  if(z.downT>0)z.downT-=dt;zPoiseInit(z);
  if(z.poiseDelay>0)z.poiseDelay-=dt;else if(z.poise<z.poiseMax&&!(z.stun>0)&&!(z.downT>0)&&!(z.daze>0)&&!z.grabbing)z.poise=Math.min(z.poiseMax,z.poise+z.poiseRegen*dt);
  if(z.rxStacks&&now-z.rxLastT>RX_CFG.stackWindow)z.rxStacks=0;
  if(z.rx&&!(z.stun>0)&&!(z.downT>0))z.rx='';
  if(z.headT&&z.headT<=now)z.headT=0;
  if(z.armT&&z.armT<=now)z.armT=0;
  if(z.legT&&z.legT<=now)z.legT=0;
  if(z.mark>0)z.mark-=dt;if(z.atkCd>0)z.atkCd=Math.max(0,z.atkCd-dt);if(z.recT>0)z.recT=Math.max(0,z.recT-dt);
  if(z.bleed>0){z.hp-=z.bleed*dt*.9;z.bleed=Math.max(0,z.bleed-dt*(z.bleed*.28+.3));z.bleedT=(z.bleedT||0)-dt;if(z.bleedT<=0){z.bleedT=.3;paintBlood(z.x+R(-4,4),z.y+R(-2,4),Math.min(5,1+z.bleed/5))}if(z.hp<=0){fl2(z,'BLED OUT','#d0402a');killZ(z,0);return}}
  if(z.crawler&&Math.random()<dt*2)paintBlood(z.x,z.y+2,2);
  if(z.dormant){if(!z.pd&&!P.toldSleep&&started&&!P.crouch&&Math.hypot(P.x-z.x,P.y-z.y)<170&&los(z.x,z.y,P.x,P.y)){P.toldSleep=1;msg(`That one is lying still. Crouch (${kn('crouch')}) and give it room, and it may stay that way.`)}
    if(z.riseAt&&now>z.riseAt&&!z.riseT){z.riseAt=0;z.riseT=.7;sfx('rise',1,z.x,z.y)}if(!z.riseT&&z.wakeRoll&&!P.dead&&Math.hypot(P.x-z.x,P.y-z.y)<(P.crouch?26:75)&&los(z.x,z.y,P.x,P.y)){z.riseT=.7;sfx('rise',1,z.x,z.y)}
    if(z.riseT){z.riseT-=dt;if(z.riseT<=0){z.dormant=false;z.riseT=0;z.state='chase';z.lastSeen=now;z.lk={x:P.x,y:P.y};z.mark=1.3;z.atkCd=.2;if(z.turned&&Math.hypot(P.x-z.x,P.y-z.y)>380)z.state='wander'}}return}
  if(z.grabbing){if(z.stun>.3||P.dead){releaseGrab(z)}else{const a=z.ga,off=z.r+P.r-2;z.x=P.x;z.y=P.y;moveCircle(z,Math.cos(a)*off,Math.sin(a)*off,true);z.dir=a+Math.PI;
      z.grabT=(z.grabT||0)+dt;   // held too long, it gets its teeth in: one deep bite (shove free before it does)
      if(z.grabT>=GRAB_CFG.warn&&!z.warnBite){z.warnBite=1;sfx('snarl',1.1,z.x,z.y)}
      if(z.grabT>=GRAB_CFG.bite&&!z.bit){z.bit=true;sfx('bite',1.3);shake=Math.max(shake,9);hitStop=Math.max(hitStop,.08);hurtPlayer(zDmg(z,32),a+Math.PI,true,'heavy');if(!P.dead&&Math.random()<.6)addWound('bite');if(P.dead)return}
      z.gnaw-=dt;if(z.gnaw<=0){z.gnaw=.7;sfx('bite',1);hurtPlayer(zDmg(z,5),a+Math.PI,true);if(z.bites||Math.random()<.07){z.bites=false;if(!P.dead)addWound('bite')}if(Math.random()<.4)fl2(z,'gnaw','#c0503c')}return}}
  if(z.climb&&deadClimb(z,dt))return;
  if(z.lunge){
    if(z.stun>0||z.downT>0||z.daze>0||P.dead||CHEAT.ghost){z.lunge=null}
    else{
      z.lunge.t+=dt;moveCircle(z,z.lunge.vx*dt,z.lunge.vy*dt,true);const ld=Math.hypot(P.x-z.x,P.y-z.y);
      if(ld<z.r+P.r+6&&!P.dead&&los(z.x,z.y,P.x,P.y)){const a=Math.atan2(P.y-z.y,P.x-z.x),lg=z.lunge;z.lunge=null;if(P.iframe>0)floatAt(P.x,P.y-84,'DODGED','#d8cfbd');else{hurtPlayer(zDmg(z,lg.dmg||8),a);if(Math.random()<.6&&infArmOk(z))startGrab(z)}}
      else if(z.lunge.t>=(z.lunge.dur||.3))z.lunge=null;
      return;
    }
  }
  if(z.stun>0){z.stun=Math.max(0,z.stun-dt);moveCircle(z,z.kx*dt,z.ky*dt,true);z.kx*=.85;z.ky*=.85;return}
  if(z.daze>0){z.daze=Math.max(0,z.daze-dt);z.atk=0;z.atkK=null;z.atkD=null;z.atkTarget=null;z.recT=0;z.lunge=null;z.dir+=Math.sin(now*3+z.id)*dt*3;moveCircle(z,Math.cos(z.dir)*14*dt,Math.sin(z.dir)*14*dt,true);return}
  if(z.downT>0)return;   // flat on the ground is flat on the ground, whatever else has happened to it
  if(z.kneelT>now){z.atk=0;z.atkK=null;z.atkD=null;z.atkTarget=null;z.lunge=null;z.recT=0;z.pkGo=0;if(z.tgt&&zTgtLive(z.tgt))z.dir+=angDiff(Math.atan2(z.tgt.y-z.y,z.tgt.x-z.x),z.dir)*Math.min(1,dt*2.5);return}   // down on one knee: it can look at you, and that is all
  if(z.overT>now){const u=(z.overT-now)/COMMIT.overT;moveCircle(z,Math.cos(z.overA)*COMMIT.overV*u*dt,Math.sin(z.overA)*COMMIT.overV*u*dt,true);return}
  if(FOL.z===z&&shadowMind(z,dt))return;
  // pick whatever this zombie can see or hear: the player, any NPC, or a bandit, all by the same rules
  z.tscan=(z.tscan||0)-dt;
  if(z.tgt&&!zTgtLive(z.tgt)){z.tgt=null;z.prey=null}
  if(z.tscan<=0||!z.tgt){z.tscan=.32+Math.random()*.22;
    const nt=zPickTarget(z);
    if(nt&&nt!==z.tgt){const was=z.tgt;z.tgt=nt;z.path=[];z.repath=0;
      if(nt===P){if(z.state!=='chase'&&z.state!=='flee'){z.state='chase';z.mark=1.3;alertNear(z)}z.lastSeen=now;z.lk={x:P.x,y:P.y};
        if(z.lucid&&now>z.shoutT){z.shoutT=now+R(7,12);floatAt(z.x,z.y-96,`"${pick(LUCID_LINES)}"`,'#e8dcc4',2.8);sfx('shout',1,z.x,z.y)}}
      else if(G.includes(nt)){if(nt!==was){z.mark=1.3;nt.alarmT=now+25;if(!was)alertNear(z)}nt.threatT=now+4;z.lastSeen=now;z.lk={x:nt.x,y:nt.y};if(z.state!=='flee')z.state='chase'}
      else if(OUTLAWS.includes(nt)){if(nt!==was){z.mark=1.3;if(!was)alertNear(z)}nt.threat=z;nt.lastSeen=now;nt.lk={x:nt.x,y:nt.y};nt.alertT=now+6;z.lastSeen=now;z.lk={x:nt.x,y:nt.y};if(z.state!=='flee')z.state='chase'}}
  }
  z.prey=z.tgt&&z.tgt!==P?z.tgt:null;
  if(z.tgt&&z.tgt!==P&&z.state!=='flee'&&huntTarget(z,dt))return;
  const dx=P.x-z.x,dy=P.y-z.y,d=Math.hypot(dx,dy);
  let sees=false;
  if(z.tgt===P&&z.state!=='flee'){sees=zSees(z,P);
    if(sees){if(z.state!=='chase'){z.state='chase';z.mark=1.3;alertNear(z)}z.lastSeen=now;z.lk={x:P.x,y:P.y};z.hunt=null;huntSeen(z,P);
      if(z.lucid&&now>z.shoutT){z.shoutT=now+R(7,12);floatAt(z.x,z.y-96,`"${pick(LUCID_LINES)}"`,'#e8dcc4',2.8);sfx('shout',1,z.x,z.y)}}}
  if(z.state==='chase'&&!z.fled&&z.lucid&&z.hp<z.maxHp*.3){z.fled=true;if(Math.random()<.5){z.state='flee';z.flee=2.5}}
  if(z.atk>0){
    const atkT=z.atkTarget||z.tgt;
    if(!atkT||!zTgtLive(atkT)){z.atk=0;z.atkK=null;z.atkD=null;z.atkTarget=null;z.recT=0}
    else if(infUpdatePrep(z,atkT,dt))return;
  }
  const spd=z.spd*(z.crawler?.32:1)*(z.limp?.55:1)*(z.slowT>now?.45:1)*(z.legT>now?.55:1)*(tAt(z.x/TS|0,z.y/TS|0)===T.CROP?.75:1);
  if(z.state==='chase'){
    const prof=infProfile(z),nightV=1+PACE.night*(1-daylight()),recMul=z.recT>0?Math.max(.55,1-.25*(z.recDur>0?z.recT/z.recDur:1)):1;
    const lunger=z.kind==='runner'||z.style==='lunger',stalkWait=z.style==='stalker'&&z.pkT!==P&&!playerOpen()&&Math.abs(angDiff(Math.atan2(z.y-P.y,z.x-P.x),P.aim))<1.4&&d<140&&((z.stalkT=(z.stalkT||0)+dt)<(z.patience||(z.patience=3+Math.random()*3)));   // it waits, but not forever
    if(sees&&packDuck(z,d)){packDuckMove(z,dt);return}
    if(lunger&&sees&&d>55&&d<130&&(z.lungeCd||0)<now&&z.atkCd<=0&&!P.dead&&packMayLunge(z,P)){if(infBeginAttack(z,P,'lunge'))return}
    if(d<z.r+P.r+(stalkWait?14:wayClear(z.x,z.y,P.x,P.y,2)&&los(z.x,z.y,P.x,P.y)?40:18)&&z.atkCd<=0&&!P.dead&&!(stalkWait&&d>z.r+P.r+8)&&packWorth(z,P,d)&&!(now-(z.pkHold||-9)<.12&&d>44)){if(infBeginAttack(z,P)){z.pkRing=0;return}}
    if(sees){
      const lead=d<240?clamp(d/230,0,.55)*(z.kind==='runner'?1:[0,.25,.75,1][z.iq||2]):0;
      let tx=P.x+(P.vx||0)*lead,ty=P.y+(P.vy||0)*lead;if(lead&&!los(z.x,z.y,tx,ty)){tx=P.x;ty=P.y}
      const opening=!!((P.atk&&P.atk.stage>=3)||(P.action&&P.action.kind==='reload'))||playerOpen();
      if(z.style==='stalker'&&stalkWait&&d<130){const pa=Math.atan2(z.y-P.y,z.x-P.x)+((z.id&1)?.55:-.55)*dt*2;tx=P.x+Math.cos(pa)*78;ty=P.y+Math.sin(pa)*78;if(!los(z.x,z.y,tx,ty)){tx=z.x;ty=z.y}}
      if(z.profile==='intelligent'){
        const pa=Math.atan2(z.y-P.y,z.x-P.x),facing=Math.abs(angDiff(pa,P.aim))<.85,wantsFlank=z.pkT!==P&&!opening&&facing&&d>55&&d<150;
        if(opening)z.flankT=0;else if(wantsFlank)z.flankT=(z.flankT||0)+dt;else if(d>=150)z.flankT=0;
        if(wantsFlank&&z.flankT<INF_CFG.flankTime){
          const side=(z.id&1)?1:-1,a=pa+side*1.05;
          tx=P.x+Math.cos(a)*INF_CFG.flankRadius;ty=P.y+Math.sin(a)*INF_CFG.flankRadius;
          if(!los(z.x,z.y,tx,ty)){tx=P.x;ty=P.y}
        }else if(d>110){const o=z.id*2.4;tx+=Math.cos(o)*70;ty+=Math.sin(o)*70;if(!los(z.x,z.y,tx,ty)){tx=P.x;ty=P.y}}
      }else{
        if(d>110){const o=z.id*2.4;tx+=Math.cos(o)*70;ty+=Math.sin(o)*70;if(!los(z.x,z.y,tx,ty)){tx=P.x;ty=P.y}}
        if(z.style==='lunger'&&(z.lungeCd||0)>now&&d<100){const a0=Math.atan2(z.y-P.y,z.x-P.x)+Math.sin(now*.9+z.id)*.9;tx=P.x+Math.cos(a0)*92;ty=P.y+Math.sin(a0)*92;if(!los(z.x,z.y,tx,ty)){tx=P.x;ty=P.y}}
        if(z.kind==='runner'){const a0=Math.atan2(P.y-z.y,P.x-z.x),w=Math.sin(now*2.1+z.id*1.9)*INF_CFG.runnerWeave;tx+=Math.cos(a0+Math.PI/2)*w;ty+=Math.sin(a0+Math.PI/2)*w;if(!los(z.x,z.y,tx,ty)){tx=P.x;ty=P.y}}
      }
      const pv=114*nightV*spd*prof.chase*recMul*(z.kind==='runner'?PACE.runner:PACE.move),pk=packMove(z,P,d,pv),pm=pk?pk.m:1;
      const hole=holeBetween(z.x,z.y,P.x,P.y),pr=hole||!pk||pk.role==='press';   /* it can see you through a window, but it has to come round or climb in */
      if(!pr){tx=pk.x;ty=pk.y}
      if(!hole)z.open=0;if(pr&&(d>z.r+P.r+12||!wayClear(z.x,z.y,P.x,P.y,2))&&goAround(z,P.x,P.y,pv*pm,dt));else if(hole)z.dir+=angDiff(Math.atan2(P.y-z.y,P.x-z.x),z.dir)*Math.min(1,dt*6);else{z.path=[];if(!pr)packSteer(z,P,tx,ty,pv*pm,dt);else if(d>z.r+P.r+12)steer(z,tx,ty,pv*pm,dt)}
    }else{z.repath-=dt;if(z.repath<=0){z.repath=.5+Math.random()*.2;if(!z.open)z.path=deadPath(z,z.lk.x,z.lk.y)||[]}
      const moving=followPath(z,108*nightV*spd*prof.chase*recMul,dt);
      if(now-z.lastSeen>.7&&!z.open&&Math.hypot(z.lk.x-z.x,z.lk.y-z.y)<24&&searchStart(z))return;
      if(now-z.lastSeen>(z.profile==='intelligent'?5:z.kind==='runner'?4:z.profile==='shambler'||z.kind==='shambler'?2.5:3.5)&&(!moving||Math.hypot(z.lk.x-z.x,z.lk.y-z.y)<24)){z.state='investigate';z.target={...z.lk};z.path=[];z.lookT=0;z.triedPath=false;z.tgt=null;z.prey=null}}
  }else if(z.state==='flee'){z.flee-=dt;steer(z,z.x-dx,z.y-dy,110*spd,dt);if(z.flee<=0){z.state='chase';z.tgt=P;z.prey=null;z.lastSeen=now-1;z.lk={x:P.x,y:P.y}}}
  else if(z.state==='investigate'&&z.hearAt>now){z.dir+=angDiff(Math.atan2(z.target.y-z.y,z.target.x-z.x),z.dir)*Math.min(1,dt*5)}
  else if(z.state==='investigate'){
    if(!followPath(z,(z.hunt?SEARCH_CFG.speed:62)*spd,dt)){if(z.target&&Math.hypot(z.target.x-z.x,z.target.y-z.y)>40&&z.lookT===0&&!z.triedPath){z.triedPath=true;z.path=(z.loud>now-20||z.hunt?deadPath(z,z.target.x,z.target.y):findPath(z.x,z.y,z.target.x,z.target.y))||[]}
      else{z.lookT+=dt;z.dir+=Math.sin(now*2+z.id)*dt*2;if(z.hunt){if(!huntNext(z)){z.state='wander';z.idle=R(1,3);z.triedPath=false}}else if(z.lookT>(z.target&&!BREACH.on&&SAFE[idx(clamp(z.target.x/TS|0,0,MW-1),clamp(z.target.y/TS|0,0,MH-1))]?18:z.loud>now-60?26:6)){z.state='wander';z.idle=R(1,3);z.triedPath=false}}}
  }else if(z.pack&&PACKS.includes(z.pack)){const pk=z.pack,tx=pk.x+z.po.x,ty=pk.y+z.po.y,pd=Math.hypot(tx-z.x,ty-z.y);
    if(pd<12){z.dir+=angDiff(Math.atan2(pk.ty-pk.y,pk.tx-pk.x),z.dir)*Math.min(1,dt*2)}
    else if(pd<170&&los(z.x,z.y,tx,ty)){z.path=[];steer(z,tx,ty,Math.min(52,24+pd*.4)*spd,dt)}
    else{z.repath-=dt;if(z.repath<=0||!z.path.length){z.repath=1.5;z.path=findPath(z.x,z.y,tx,ty)||[]}followPath(z,48*spd,dt)}
  }else if(z.held&&heldMind(z,dt)){
  }else if(z.hab&&habitMind(z,dt)){
  }else{
    if(z.trek){if(!followPath(z,44*spd,dt)&&!(z.idle>0&&(z.idle-=dt)>0))trekOn(z)}
    else if(z.idle>0){z.idle-=dt;z.dir+=Math.sin(now+z.id)*dt*.6}
    else if(!followPath(z,36*spd,dt)&&!(z.post&&(z.idle=R(1.5,6),postMind(z)))){const ld=z.mob?Z.find(o=>o.id===z.mob&&Math.hypot(o.x-z.x,o.y-z.y)<700):null,by=ld&&Math.hypot(ld.x-z.x,ld.y-z.y)>70?ld:z,k=by===z?6:2,tx=(by.x/TS|0)+R(-k,k),ty=(by.y/TS|0)+R(-k,k);if(passZ(tx,ty)){const p=findPath(z.x,z.y,tx*TS+16,ty*TS+16);if(p&&p.length){z.path=p}else z.idle=1}if(!z.path.length)z.idle=R(1,4)}
  }
  z.stuckT+=dt;if(z.stuckT>1){if(Math.hypot(z.x-z.sx,z.y-z.sy)<4&&z.path.length&&z.open<=0){z.path=[];z.repath=0;moveCircle(z,R(-8,8),R(-8,8),true)}z.sx=z.x;z.sy=z.y;z.stuckT=0}
}
let NPC_SHOT=null;
function hitZ(z,dmg,a,kb,src){if(Math.random()<.6)sfx('zhurt',.9,z.x,z.y);if(z.dormant){z.dormant=false;z.riseT=0;z.riseAt=0}
  const att=src||NPC_SHOT||null;kb*=z.heavyRes||1;z.hp-=dmg;z.kx=Math.cos(a)*kb*6;z.ky=Math.sin(a)*kb*6;const through=(z.atk>0||z.grabbing)&&kb<30;z.snapT=now+.22;z.flinchA=a;if(!z.grabbing&&!(z.pushAt>now-.06)){z.pushAt=now;const push=clamp(3+kb*.09,3,16);moveCircle(z,Math.cos(a)*push,Math.sin(a)*push,true)}if(!through){z.stun=Math.max(z.stun||0,.12);z.atk=0;z.atkK=null;z.atkD=null;z.atkTarget=null;z.lunge=null;z.recT=0}z.hesT=0;z.open=0;blood(z.x,z.y,6,a);
  if(z.hp<=0){killZ(z,a);return}
  if(att){if(z.state!=='flee'){if(z.tgt!==att){z.tgt=att;z.prey=att===P?null:att;z.path=[];z.repath=0;z.mark=1.3}if(att!==P){z.state='chase';z.lastSeen=now;z.lk={x:att.x,y:att.y}}else{z.state='chase';z.lastSeen=now;z.lk={x:P.x,y:P.y}}}}
  else if(z.state!=='flee'){if(z.tgt!==P){z.tgt=P;z.prey=null;z.path=[]}if(z.state!=='chase'){z.mark=1.3;alertNear(z)}z.state='chase';z.lastSeen=now;z.lk={x:P.x,y:P.y}}}
function killZ(z,a){if(!Z.includes(z))return;if(z.keep)lostPutDown(z);countyKill(z);if(z.horde&&WATCH.horde)WATCH.kills++;sfx('zdie',1,z.x,z.y);if(z.grabbing)releaseGrab(z);if(z.lucid&&Math.random()<.5)floatAt(z.x,z.y-70,'"...thank you."','#e8dcc4',2.6);Z.splice(Z.indexOf(z),1);blood(z.x,z.y,12,a);zFall(z,a);if(z.arrows)items.push({x:z.x+4,y:z.y+6,kind:'arrows',n:z.arrows});if(Math.random()<.07)items.push({x:z.x-6,y:z.y+6,kind:'cash',n:R(1,4)});
  if(z.weapon&&Math.random()<(z.weapon==='machete'?.08:.25))items.push({x:z.x,y:z.y+6,kind:z.weapon,dur:wornDur(z.weapon)});
  else if(Math.random()<.12){const r=Math.random();items.push(r<.75?{x:z.x,y:z.y+6,kind:'scrap',n:1+(Math.random()<.4?1:0)}:r<.9?{x:z.x,y:z.y+6,kind:'bandages',n:1}:r<.96?{x:z.x,y:z.y+6,kind:'powder',n:1}:{x:z.x,y:z.y+6,kind:pick(['rounds','shells','rifle']),n:1})}}
