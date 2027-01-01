// ---------- Melee Combat Pass 2: health vs poise, hit locations, physical reactions ----------
const HIT_LOCS=Object.freeze({
  head:{name:'head',dmg:2,poise:1.35,kb:.85,kd:1.15,stagger:1.3},
  torso:{name:'torso',dmg:1,poise:1,kb:1,kd:1,stagger:1},
  arms:{name:'arms',dmg:.65,poise:.75,kb:.8,kd:.65,stagger:1.05},
  legs:{name:'legs',dmg:.9,poise:.85,kb:.9,kd:2.3,stagger:.9}
});
const RX_CFG={staggerBase:.55,knockbackStun:.42,knockdownBase:1.7,lockGrace:.7,getupGrace:.7,stackWindow:4,maxStacks:3,stackStagger:.15,stackPoise:.12,regenDelay:.65};
function zPoiseInit(z){
  if(z.poiseMax!=null)return z;
  z.poiseMax=z.kind==='brute'?100:z.kind==='runner'?34:z.kind==='shambler'?50:56;
  z.poise=z.poiseMax;z.poiseRegen=z.kind==='brute'?14:z.kind==='shambler'?10:12;z.poiseDelay=0;
  z.rxStacks=0;z.rxLastT=-99;z.rxLockUntil=0;z.rxGraceUntil=0;z.rx='';z.rxDur=0;
  return z;
}
function impactProfile(w){
  const id=w&&w.id,m=(MELEE[id]||w||{}),sharp=m.cls==='sharp',explicit=Number.isFinite(m.poise);
  const wt=Number.isFinite(m.weight)?m.weight:1.5,poise=explicit?m.poise:(sharp?6:10)+wt*7+(m.stagger||0)*20;
  const kbRaw=Number.isFinite(m.knockback)?m.knockback:(sharp?85:150);
  return{poise,impact:m.impact||(sharp?'cut':'blunt'),kbPower:Number.isFinite(m.kbPower)?m.kbPower:explicit?clamp((kbRaw-100)/300,0,.5):clamp(wt*.06+(sharp?0:.05),0,.5),
    staggerPower:Number.isFinite(m.staggerPower)?m.staggerPower:(sharp?.8:1),focus:Number.isFinite(m.focus)?m.focus:1,
    unreliable:Number.isFinite(m.unreliable)?m.unreliable:0,knockdown:Number.isFinite(m.knockdown)?m.knockdown:0,kb:kbRaw,weight:Number.isFinite(m.weight)?m.weight:1.5,explicit};
}
// Hit location from the actual strike line and the infected's position/facing (never random).
// Approximation for the 3/4 sprite: body sectors around the infected's facing; head = front cone,
// arms = front sides, legs = rear sides, torso = back/centre. The strike line's lateral offset on the body shifts the contact.
function meleeHitLocation(z,px,py,aim,a){
  const dx=z.x-px,dy=z.y-py,d=Math.hypot(dx,dy)||1;let latOff=0;
  if(Number.isFinite(aim)){const off=angDiff(Math.atan2(dy,dx),aim);latOff=clamp(Math.sin(off)*d/(z.r||12),-.85,.85)}
  const nx=dx/d,ny=dy/d,pxv=-ny,pyv=nx,c=Math.sqrt(Math.max(0,1-latOff*latOff));
  const ox=-nx*c+pxv*latOff,oy=-ny*c+pyv*latOff;
  const fx=Math.cos(z.dir),fy=Math.sin(z.dir),fwd=ox*fx+oy*fy,lat=ox*(-fy)+oy*fx,rel=Math.abs(Math.atan2(lat,fwd));
  const loc=rel<=1.05?'head':rel<=1.83?'arms':rel<=2.62?'legs':'torso';
  return{loc,fwd,lat,rel};
}
function chooseImpactReaction(z,w,p,loc,over){
  const st=zPoiseInit(z),stacks=st.rxStacks||0,dim=Math.max(.5,1-RX_CFG.stackPoise*stacks),brute=z.kind==='brute'?.55:1;
  const kdScore=(p.knockdown||0)*loc.kd*(1+Math.max(0,over)*.9)*brute*dim;
  if(!z.crawler&&!(z.downT>0)&&kdScore>=.5)return{kind:'knockdown',dur:RX_CFG.knockdownBase*(z.kind==='brute'?.75:1)*Math.max(.75,1-.08*stacks)};
  const kbScore=p.kbPower*loc.kb*(1+Math.max(0,over)*.8)*brute*dim;
  if(!(z.downT>0)&&kbScore>=.3)return{kind:'knockback',dur:RX_CFG.knockbackStun*Math.max(.7,1-.08*stacks)};
  return{kind:'stagger',dur:RX_CFG.staggerBase*p.staggerPower*loc.stagger*(z.kind==='brute'?.75:1)*Math.max(.45,1-RX_CFG.stackStagger*stacks)};
}
function meleeReactionLock(z,kind,dur){
  z.poise=0;z.poiseDelay=dur+RX_CFG.regenDelay;
  z.rxLockUntil=now+dur+(kind==='knockdown'?RX_CFG.getupGrace:RX_CFG.lockGrace);
  z.rxGraceUntil=z.rxLockUntil;
}
function applyMeleeReaction(z,locName,reaction,a,over){
  const st=zPoiseInit(z),kind=reaction.kind,dur=Math.max(.12,reaction.dur);
  z.atk=0;z.lunge=null;z.atkK=null;z.atkD=null;z.atkTarget=null;z.recT=0;z.atkCd=Math.max(z.atkCd||0,INF_CFG.reactionRecover);if(z.grabbing)releaseGrab(z);
  if(kind==='knockdown'){
    knockDown(z,dur);z.lieA=Math.cos(a)>=0?-Math.PI/2:Math.PI/2;z.rx='knockdown';z.rxDur=dur;
    for(let i=0;i<5;i++)parts.push({x:z.x+R(-8,8),y:z.y+R(-2,2),vx:Math.cos(a)*R(10,40)+R(-20,20),vy:Math.sin(a)*R(10,40)+R(-20,20),l:.35,c:'#6a5e4c'});
    sfx('thud',1,z.x,z.y);hitStop=Math.max(hitStop,.06);shake=Math.max(shake,5);
  }else if(kind==='knockback'){
    z.stun=Math.max(z.stun,dur);z.rx='knockback';z.rxDur=dur;fl2(z,'KNOCKED BACK','#d8cfbd');sfx('shove',.9,z.x,z.y);shake=Math.max(shake,4);
    for(let i=0;i<3;i++)parts.push({x:z.x+R(-5,5),y:z.y+R(-2,2),vx:Math.cos(a)*R(20,60),vy:Math.sin(a)*R(20,60),l:.3,c:'#6a5e4c'});
  }else{
    z.stun=Math.max(z.stun,dur);z.rx='stagger';z.rxDur=dur;fl2(z,'STAGGERED','#d8cfbd');sfx('thud',.45,z.x,z.y);
    if(locName==='head')z.daze=Math.max(z.daze||0,.45);else if(locName==='legs')kneel(z,1.2);
  }
  const stacks=(now-(st.rxLastT||-99)<RX_CFG.stackWindow)?Math.min(RX_CFG.maxStacks,(st.rxStacks||0)+1):1;
  st.rxStacks=stacks;st.rxLastT=now;meleeReactionLock(z,kind,dur);
}
function applyMeleeLocation(z,locName,dmg,poiseDmg,p,loc){
  const st=zPoiseInit(z);
  if(locName==='head')z.headT=now+2.2;
  else if(locName==='arms'){
    z.armT=now+3.2;z.atkCd=Math.max(z.atkCd||0,.45);
    if(z.atk>0&&z.atkK&&z.atkK!=='swipe'){z.atk=0;z.atkK=null;z.atkD=null;z.atkTarget=null;z.recT=0}
    if(z.grabbing)releaseGrab(z);
    if(z.weapon&&Math.random()<clamp(.07+poiseDmg/(st.poiseMax||60)*.12+(p.weight>=3?.05:0),0,.28)){dropZWeapon(z);fl2(z,'DISARMED','#d8cfbd')}
  }else if(locName==='legs'){z.legT=now+5}
}

// down on one knee: helpless for a moment, and lower, so its head is lower too
const KNEEL={drop:15};
const zDrop=z=>z.kneelT>now||z.climb?KNEEL.drop:0;
function kneel(z,t){if(z.crawler||z.downT>0||z.dormant)return;z.kneelT=Math.max(z.kneelT||0,now+t);z.atk=0;z.lunge=null;z.atkK=null;z.atkD=null;z.atkTarget=null;z.recT=0;z.atkCd=Math.max(z.atkCd||0,t+.3);fl2(z,'ON ITS KNEE','#d8cfbd');sfx('thud',.5,z.x,z.y)}

// ---- aimed melee: where the cursor sits on a zombie picks the part you swing at. The head counts if the cursor was on it at any
// moment in the last 0.8 s (a moving head is hard to hold), so a swing that started on the head still lands there ----
const AIM_MEM=new Map();
function cursorPart(z){const sc=z.sc||1,mx=mouse.wx,my=mouse.wy;if(z.dormant||z.downT>0||z.crawler)return Math.hypot(mx-z.x,my-(z.y-6))<16*sc?'torso':null;
  const dr=zDrop(z);if(Math.hypot(mx-z.x,my-(z.y-(57-dr)*sc))<9*sc)return'head';if(Math.abs(mx-z.x)>12*sc)return null;if(my>z.y-(24-dr)*sc&&my<z.y+6)return'legs';if(my>=z.y-(50-dr)*sc&&my<=z.y-(24-dr)*sc)return'torso';return null}
function trackMeleeAim(){const w=curW();if(!w||w.type!=='melee'||handsEmpty())return;for(const z of Z){if(Math.abs(z.x-P.x)>170||Math.abs(z.y-P.y)>170)continue;const p=cursorPart(z);if(!p)continue;const m=AIM_MEM.get(z);
  if(p==='head'||!m||now-m.t>.8||m.part!=='head')AIM_MEM.set(z,{part:p,t:now});else m.t2=now}
  if(AIM_MEM.size>40)for(const [z,m] of AIM_MEM)if(now-m.t>2||!Z.includes(z))AIM_MEM.delete(z)}
function aimedPart(z){const m=AIM_MEM.get(z);return m&&now-m.t<=.8?m.part:null}
