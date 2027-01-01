// ---------- Melee Combat Pass 4: infected attack behaviours, telegraphs and group timing ----------
const INF_CFG={
  startGap:.9,maxActive:2,activeGroupStep:1,hesitateMin:.04,hesitateMax:.1,
  reactionRecover:.28,headTurnMul:.5,lungeCd:3.4,flankRadius:82,flankTime:1.2,runnerWeave:32,
  profiles:{
    standard:{prep:1,rec:1,gap:1,turn:6,chase:1,hesitate:1},
    shambler:{prep:1.17,rec:1.1,gap:1.12,turn:5,chase:.95,hesitate:1.15},
    aggressive:{prep:.94,rec:.78,gap:.58,turn:7.2,chase:1.04,hesitate:.35},
    intelligent:{prep:1,rec:.86,gap:.78,turn:8,chase:1.02,hesitate:.65},
    brute:{prep:1,rec:1.08,gap:.95,turn:4.2,chase:.96,hesitate:.9},
    runner:{prep:.92,rec:.82,gap:.75,turn:9,chase:1.12,hesitate:.4}
  },
  attacks:{
    swipe:{prep:.68,rec:.5,gap:.4,reach:20,arc:1.15,dmg:13,impact:'normal'},
    heavy:{prep:.95,rec:1.02,gap:.48,reach:24,arc:1.35,dmg:10,heavy:true,impact:'heavy'},
    grab:{prep:.85,rec:.72,gap:.42,reach:10,arc:.9,dmg:0,impact:'normal'},
    lunge:{prep:.6,rec:.68,gap:.48,reach:0,arc:1.2,dmg:11,speed:380,dur:.3,impact:'normal'},
    armed_machete:{prep:.72,rec:.62,gap:.36,reach:22,arc:1.0,dmg:20,impact:'normal'},
    armed_pipe:{prep:.82,rec:.8,gap:.44,reach:26,arc:1.1,dmg:16,impact:'normal'}
  }
};
const infProfile=z=>INF_CFG.profiles[(z&&(z.profile||z.kind))]||INF_CFG.profiles.standard;
const infArmOk=z=>!(z.armT>now)&&!z.armBroken&&!(z.zx&&z.zx.oneArm)&&!z.crawler;
const MOVE_ATK=.7;
// plant: the share of a swing it spends with its feet still. set: the last share, when it can no longer turn to follow you. A grab ends in two quick steps
const COMMIT={plant:.5,set:.28,grabSlow:.35,grabQuick:1.5,overT:.5,overV:125,miss:.75};
function infAtkDef(z,kind){
  kind=kind||'swipe';const base=INF_CFG.attacks[kind]||INF_CFG.attacks.swipe,p=infProfile(z);
  const d={...base,kind,prep:base.prep*p.prep*PACE.prep,rec:base.rec*p.rec,gap:base.gap*p.gap*PACE.gap,turn:p.turn,chase:p.chase};
  if(kind==='heavy'&&z.weapon&&infArmOk(z))d.reach+=6;
  return d;
}
function infTelegraphSound(z,kind){cueWindup(z,kind)}
function infAttackBlocked(z,t){
  let active=0,others=0,recent=false;
  for(const o of Z){
    if(o===z||o.dormant||o.state==='flee'||o.tgt!==t)continue;
    if(Math.hypot(o.x-t.x,o.y-t.y)>380)continue;
    others++;
    if(o.atk>0||o.lunge)active++;
    if((o.atk>0||o.lunge)&&now-(o._atkStart||-99)<INF_CFG.startGap)recent=true;
  }
  const maxA=Math.min(INF_CFG.maxActive,1+Math.floor(others/INF_CFG.activeGroupStep));
  return active>=maxA||recent;
}
function infChooseAttack(z,t,d,isPlayer){
  const arm=infArmOk(z);
  if(z.kind==='brute')return arm?'heavy':'swipe';
  if(z.kind==='runner'){if(isPlayer&&d>60&&d<135&&(z.lungeCd||0)<now)return 'lunge';return 'swipe'}
  const armed=z.weapon&&arm;
  if(armed&&(z.weapon==='machete'||z.weapon==='pipe'||z.weapon==='hammer'))return z.weapon==='machete'?'armed_machete':'armed_pipe';
  if(arm&&!z.weapon&&isPlayer&&grabOpen()){
    const gc=z.style==='grabber'?.62:z.style==='flailer'?.12:z.profile==='aggressive'?.44:z.profile==='intelligent'?.38:.34;
    if(Math.random()<(playerOpen()?Math.min(.9,gc*2):gc))return 'grab';
  }
  if(arm&&z.profile==='aggressive'&&Math.random()<.14)return 'heavy';
  return 'swipe';
}
function infBaseDamage(z,cfg,kind){
  if(kind==='armed_machete')return INF_CFG.attacks.armed_machete.dmg;
  if(kind==='armed_pipe')return INF_CFG.attacks.armed_pipe.dmg;
  if(kind==='heavy'){const w=z.weapon&&infArmOk(z)?(z.weapon==='machete'?20:16):10;return w*1.6}
  return (cfg.dmg||10)*(z.style==='flailer'&&kind==='swipe'?.7:1);
}
function infAttackContact(z,t,cfg){
  const dx=t.x-z.x,dy=t.y-z.y,d=Math.hypot(dx,dy),tr=t.r||12;
  if(d>z.r+tr+cfg.reach||Math.abs(angDiff(Math.atan2(dy,dx),z.dir))>cfg.arc)return false;
  return los(z.x,z.y,t.x,t.y);
}
function infBeginAttack(z,t,kind){
  if(!z||!Z.includes(z)||!t||!zTgtLive(t))return false;
  if(t===P&&(P.dead||CHEAT.ghost))return false;
  if(z.climb||holeBetween(z.x,z.y,t.x,t.y))return false;
  if(z.dormant||z.atk>0||z.lunge||z.grabbing||z.stun>0||z.downT>0||z.daze>0)return false;
  if((z.atkCd||0)>0)return false;
  if(z.hesT>now)return false;
  if(infAttackBlocked(z,t)){
    const p=infProfile(z);if(!(z.hesT>now))z.hesT=now+R(INF_CFG.hesitateMin,INF_CFG.hesitateMax)*(p.hesitate||1);
    return false;
  }
  kind=kind||infChooseAttack(z,t,Math.hypot(t.x-z.x,t.y-z.y),t===P);
  const cfg=infAtkDef(z,kind);
  z.tgt=t;z.prey=t===P?null:t;z.atkTarget=t;
  z.atk=z.atk0=cfg.prep*(z.quickNext?.55:z.style==='stalker'&&t===P&&playerOpen()?.85:1);z.quickNext=false;z.atkK=kind;z.atkD=cfg;z.atkA=Math.atan2(t.y-z.y,t.x-z.x);
  if(t===P&&Math.abs(angDiff(z.atkA,P.aim))<Math.PI-PACK_CFG.backAngle){z.atk*=PACK_CFG.behindPrep;z.atk0=z.atk}   // from behind you it takes a little longer, so the snarl gives you time to turn
  z._atkStart=now;z.stalkT=0;z.patience=3+Math.random()*3;z.recT=0;z.recDur=0;z.flankT=0;
  if(kind==='lunge')z.lungeCd=now+INF_CFG.lungeCd;
  infTelegraphSound(z,kind);
  return true;
}
function infResolveAttack(z,t,cfg,kind){
  const isP=t===P;
  if(kind==='lunge'){
    const a=Math.atan2(t.y-z.y,t.x-z.x);z.dir=a;z.atkA=a;
    z.lunge={t:0,dur:cfg.dur||.3,vx:Math.cos(a)*cfg.speed,vy:Math.sin(a)*cfg.speed,dmg:cfg.dmg||8};
    z.lastK=kind;z.atkK=null;z.atkD=null;z.atkTarget=null;z.recT=z.recDur=cfg.rec;z.atkCd=cfg.rec+cfg.gap;packDone(z,t);
    sfx('whoosh',1,z.x,z.y);return;
  }
  const hit=infAttackContact(z,t,cfg);
  sfx(kind==='heavy'?'swingH':'swing',kind==='grab'?.7:1,z.x,z.y);
  const over=(!hit||isP&&kind==='grab'&&P.iframe>0)&&!z.crawler;   // it put everything into that and got air: a grab carries it past you, a swing leaves it open
  if(!hit){if(isP)fl2(z,'WHIFF','#958c7c')}
  else if(isP){
    if(kind==='grab'){
      if(P.iframe>0)floatAt(P.x,P.y-84,'DODGED','#d8cfbd');else startGrab(z);
    }else{
      const a=Math.atan2(t.y-z.y,t.x-z.x),base=infBaseDamage(z,cfg,kind);
      HITBY=z.weapon&&infArmOk(z)&&(kind==='heavy'||kind.startsWith('armed'))?'armed_'+z.weapon:kind;FLESHBY=deadHits(z,kind);hurtPlayer(zDmg(z,base)*(kind==='heavy'||kind.startsWith('armed')?1.35:1),a,false,cfg.impact);HITBY=null;FLESHBY=null;
      if(cfg.heavy){shake=Math.max(shake,z.kind==='brute'?8:7);hitStop=Math.max(hitStop,.05)}
    }
  }else if(kind!=='grab'){
    const dmg=zDmg(z,infBaseDamage(z,cfg,kind)),a=Math.atan2(t.y-z.y,t.x-z.x);flesh(deadHits(z,kind),t.x,t.y,kind==='heavy'?1:.3,kind==='heavy');
    if(OUTLAWS.includes(t))hitOutlaw(t,dmg,a,z);else if(HUNTERS.includes(t))hurtHunter(t,dmg,a);else if(VAGRANTS.includes(t))hurtVagrant(t,dmg,a);else if(ARRIVE.list.includes(t))hurtArrival(t,dmg,a);else{HITBY=z.weapon&&infArmOk(z)?'armed_'+z.weapon:kind;hurtNPC(t,dmg,a,true);HITBY=null}
  }
  z.lastK=kind;z.atkK=null;z.atkD=null;z.atkTarget=null;
  if(isP&&kind==='grab'&&z.grabbing){z.recT=0;z.recDur=0}else{z.recT=z.recDur=cfg.rec}
  z.atkCd=cfg.rec+cfg.gap;packDone(z,t);
  if(over&&z.kind!=='brute'){z.atkCd+=COMMIT.miss;if(kind==='grab'){z.overT=now+COMMIT.overT;z.overA=z.dir}}
  if(!over&&z.style==='flailer'&&kind==='swipe'){z.combo=(z.combo||0)+1;if(z.combo<=2&&Math.random()<.6){z.atkCd=.06;z.recT=z.recDur=.08;z.quickNext=true}else z.combo=0}
}
function infUpdatePrep(z,t,dt){
  if(!(z.atk>0))return false;
  if(!t||!zTgtLive(t)||!Z.includes(z)){z.atk=0;z.atkK=null;z.atkD=null;z.atkTarget=null;z.recT=0;return true}
  const cfg=z.atkD||infAtkDef(z,z.atkK||'swipe');
  z.atk=Math.max(0,z.atk-dt);
  const turn=(cfg.turn||6)*(z.headT>now?INF_CFG.headTurnMul:1)*(z.atk<z.atk0*COMMIT.set?.12:z.atk<z.atk0*.55?2:1);
  z.dir+=angDiff(Math.atan2(t.y-z.y,t.x-z.x),z.dir)*Math.min(1,dt*turn);
  {const gd=Math.hypot(t.x-z.x,t.y-z.y);if(z.atkK!=='lunge'&&gd>z.r+(t.r||12)+6){const ga=Math.atan2(t.y-z.y,t.x-z.x),left=z.atk/(z.atk0||1),go=z.atkK==='grab'?(left<.35?COMMIT.grabQuick:COMMIT.grabSlow):left>COMMIT.plant?1:0,mv=go*MOVE_ATK*114*(1+PACE.night*(1-daylight()))*z.spd*(infProfile(z).chase||1)*(z.crawler?.32:1)*(z.limp?.55:1);moveCircle(z,Math.cos(ga)*mv*dt,Math.sin(ga)*mv*dt,true)}}
  if(z.atk<=0){z.atk=0;const kind=z.atkK||cfg.kind||'swipe';z.atkA=Math.atan2(t.y-z.y,t.x-z.x);infResolveAttack(z,t,cfg,kind)}
  return true;
}
function makeDormant(z){if(!z)return;z.dormant=true;z.state='dormant';z.atk=0;z.atkK=null;z.atkD=null;z.atkTarget=null;z.lunge=null;z.recT=0;z.lieA=(Math.random()<.5?-1:1)*Math.PI/2;z.wakeRoll=Math.random()<.7;return z}
const activeZ=()=>{let n=0;for(const z of Z)if(!z.dormant)n++;return n};
