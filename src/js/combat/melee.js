// ---------- melee combat state and attack sequence (Pass 1) ----------
// States: Idle, PreparingAttack, Attacking, FollowingThrough, Recovering, Blocking, Dodging, Shoving, Grappled, Exhausted.
// Each melee attack runs five stages: Preparation, Acceleration, Contact, FollowThrough, Recovery.
const STAM_CFG={max:100,regen:18,regenDelay:.7,sprintDrain:30,exhaustExit:30,exhaustStageMul:1.7,dodgeCost:22,dodgeMin:20,dodgeRecoverDelay:.6,shoveCost:12,shoveMin:10,shoveRecoverDelay:.6,shoveCooldown:.6,struggleChance:.35,struggleRecoverDelay:.6,struggleCooldown:.35};
const COMBAT_CFG={defaultSpeed:1,defaultWeight:2,windupRatio:.30,accelRatio:.10,contactTime:.035,followRatio:.22,minRecovery:.05,hitBaseReach:.25,sweepStep:.12,blockArcHalf:1.15,blockReduction:.55,blockStaminaFactor:.42,blockStaminaMinCost:2,blockStaminaHeavyMul:1.25,blockMinStamina:5,blockMoveMul:.55,blockRegenMul:.55,blockRecoverDelay:.55,heavyMoveWeight:1.8,heavyMoveFullWeight:5.5,heavyMoveMul:.8,exhaustMoveMul:.9,shoveTime:.22};
function blockStaminaCost(dmg,impact){const heavy=impact==='heavy'?COMBAT_CFG.blockStaminaHeavyMul:1;return Math.max(COMBAT_CFG.blockStaminaMinCost,Math.round(Math.max(0,dmg||0)*COMBAT_CFG.blockStaminaFactor*heavy))}
function combatMoveMul(){let m=1;if(P.atk&&(P.atk.stage===0||P.atk.stage===4)){const w=P.atk.weight||0;if(w>COMBAT_CFG.heavyMoveWeight){const t=clamp((w-COMBAT_CFG.heavyMoveWeight)/(COMBAT_CFG.heavyMoveFullWeight-COMBAT_CFG.heavyMoveWeight),0,1);m*=1-(1-COMBAT_CFG.heavyMoveMul)*t}}if(P.tired)m*=COMBAT_CFG.exhaustMoveMul;return m}
function tickStamina(dt,sprinting){if(!Number.isFinite(P.st))P.st=STAM_CFG.max;if(P.stDelay>0&&!P.atk)P.stDelay=Math.max(0,P.stDelay-dt);{const sm=smokeOn();if(sprinting)P.st=Math.max(0,P.st-STAM_CFG.sprintDrain*(sm?1-sm.drain:1)*dt)}if(!Number.isFinite(P.stMax))P.stMax=STAM_CFG.max;if(now-(P.fightT||-99)>15&&P.stMax<STAM_CFG.max)P.stMax=Math.min(STAM_CFG.max,P.stMax+5*dt);
  if(sprinting);else if(!P.atk&&(!P.charge||NF.on)&&P.stDelay<=0&&P.st<P.stMax){const guardMul=P.blocking?COMBAT_CFG.blockRegenMul:1;P.st=Math.min(P.stMax,P.st+(NF.on?26*(P.charge?NF_CFG.raisedWind:1):STAM_CFG.regen)*guardMul*survStam()*(smokeOn()?1+smokeOn().regen:1)*dt)}{const cap=P.stMax*needCap();if(P.st>cap)P.st=Math.max(cap,P.st-6*dt)}if(P.st<=0)P.tired=true;else if(P.tired&&P.st>STAM_CFG.exhaustExit)P.tired=false;return P.st}
const COMBAT_STATES=Object.freeze({IDLE:'Idle',PREPARE:'PreparingAttack',ATTACK:'Attacking',FOLLOW:'FollowingThrough',RECOVER:'Recovering',BLOCK:'Blocking',DODGE:'Dodging',SHOVE:'Shoving',GRAPPLE:'Grappled',EXHAUSTED:'Exhausted'});
const ATTACK_STAGES=Object.freeze(['Preparation','Acceleration','Contact','FollowThrough','Recovery']);
let atkSeq=0;
function meleeDef(w){
  const id=w&&w.id,m=(MELEE[id]||w||{}),baseCd=Number.isFinite(m.cd)&&m.cd>0?m.cd:.5,speed=Number.isFinite(m.attackSpeed)&&m.attackSpeed>0?m.attackSpeed:COMBAT_CFG.defaultSpeed;
  const contact=Number.isFinite(m.contact)&&m.contact>0?m.contact:COMBAT_CFG.contactTime;
  const wt=Number.isFinite(m.weight)?m.weight:COMBAT_CFG.defaultWeight,windup=Number.isFinite(m.windup)&&m.windup>0?m.windup:.08+wt*.045;
  const accel=Number.isFinite(m.accel)&&m.accel>0?m.accel:.04+wt*.01;
  const followThrough=Number.isFinite(m.followThrough)&&m.followThrough>0?m.followThrough:.07+wt*.025;
  const recovery=Number.isFinite(m.recovery)&&m.recovery>0?m.recovery:.1+wt*.05;
  const fallbackCost=Number.isFinite(SWING_COST[id])?SWING_COST[id]:Math.round(6+wt*4);
  const stage=n=>n/speed,sw=stage(windup),sa=stage(accel),sc=stage(contact),sf=stage(followThrough),sr=stage(recovery);
  return{id,dmg:Number.isFinite(m.dmg)?m.dmg:1,weight:Number.isFinite(m.weight)?m.weight:COMBAT_CFG.defaultWeight,reach:Number.isFinite(m.range)?m.range:40,attackSpeed:speed,windup:sw,accel:sa,contact:sc,followThrough:sf,recovery:sr,cycle:sw+sa+sc+sf+sr,stamina:Number.isFinite(m.stamina)?m.stamina:fallbackCost,stagger:Number.isFinite(m.stagger)?m.stagger:0,knockback:Number.isFinite(m.knockback)?m.knockback:(m.cls==='sharp'?85:150),durability:m.dur,arc:Number.isFinite(m.arc)?m.arc:1.3,handling:m.handling||(m.cls==='sharp'?'bladed':'blunt'),poise:Number.isFinite(m.poise)?m.poise:null,impact:m.impact||null,kbPower:Number.isFinite(m.kbPower)?m.kbPower:null,staggerPower:Number.isFinite(m.staggerPower)?m.staggerPower:null,focus:Number.isFinite(m.focus)?m.focus:null,unreliable:Number.isFinite(m.unreliable)?m.unreliable:null,knockdown:Number.isFinite(m.knockdown)?m.knockdown:0};
}
function distSeg2(px,py,ax,ay,bx,by){const dx=bx-ax,dy=by-ay,l2=dx*dx+dy*dy;let t=l2>1e-9?((px-ax)*dx+(py-ay)*dy)/l2:0;t=clamp(t,0,1);const qx=ax+dx*t,qy=ay+dy*t;return(px-qx)*(px-qx)+(py-qy)*(py-qy)}
// Swept blade check: sample the weapon's radial segment across the full attack arc.
function meleeContact(ox,oy,aim,range,arc,tx,ty,tr){
  const dx=tx-ox,dy=ty-oy,d=Math.hypot(dx,dy);if(d>range+tr)return false;
  const r0=Math.max(0,range*COMBAT_CFG.hitBaseReach);if(d+tr<r0)return false;
  const n=Math.max(3,Math.ceil(arc/COMBAT_CFG.sweepStep)+1),rad=tr+.5;
  for(let i=0;i<n;i++){const a=aim-arc/2+arc*(i/(n-1)),ca=Math.cos(a),sa=Math.sin(a);if(distSeg2(tx,ty,ox+ca*r0,oy+sa*r0,ox+ca*range,oy+sa*range)<=rad*rad)return true}
  return false;
}
function guardWeaponAngle(aim){return -1.05*Math.cos(aim)}
function playerWeaponAngle(w){
  if(!w)return P.aim;
  if(P.atk&&P.atk.weaponId===w.id)return P.atk.angle;
  if(P.charge&&P.charge.w===w){const f=clamp(P.charge.t/P.charge.full,0,1),e=1-(1-f)*(1-f);return P.aim-(w.arc/2)*(.5+.75*e)+(f>=1?Math.sin(now*40)*.04:0)}
  if(P.swing>0)return P.aim+(P.swing/.18-.5)*w.arc;
  if(w.type==='melee'&&(P.guard||0)>0)return P.aim+guardWeaponAngle(P.aim)*(P.guard||0);
  return P.aim;
}
function attackStageAngle(atk){
  const dur=Math.max(.0001,atk.durs[atk.stage]||.0001),u=clamp(atk.t/dur,0,1),span=atk.to-atk.from,smooth=u*u*(3-2*u),easeOut=1-(1-u)*(1-u),low=atk.aim-span*.14,high=atk.aim+span*.14;
  if(atk.stage===0){const s0=Number.isFinite(atk.startAngle)?atk.startAngle:atk.aim;return s0+(atk.from-s0)*easeOut}
  if(atk.stage===1)return atk.from+(low-atk.from)*smooth;
  if(atk.stage===2)return low+(high-low)*u;
  if(atk.stage===3)return high+(atk.to-high)*easeOut;
  return atk.to+(atk.aim-atk.to)*smooth;
}
// is the one in front of him open? Then quick ones run on from each other
const nfSoft=()=>{const l=NF.on&&NF.lock,n=l&&l.z.nf;return !!n&&(n.s==='open'||n.s==='reel'&&n.steady!==1)};
function startMeleeAttack(w,chg){
  if(meleeBroken(w))return null;chg=chg||{quick:false,frac:0};
  const d=meleeDef(w),worn=wornMelee(w),C=NF.on?classOf(w.id):null,cost=C?Math.round(100/C.swings*(chg.quick?.35:.35+.65*chg.frac)):Math.round(d.stamina*(worn?1.5:1)*(chg.quick?.75:1+.7*chg.frac)),weak=P.tired||P.st<(NF.on?cost*.5:cost),mul=weak?STAM_CFG.exhaustStageMul:1;
  P.st=Math.max(0,P.st-cost);P.stDelay=NF.on?.45:STAM_CFG.regenDelay;fatigue(cost*(NF.on?.08:.15));
  if(worn&&!DUR_FLAGS.worn.has(w)){DUR_FLAGS.worn.add(w);msg(`Your ${w.name.toLowerCase()} is worn. It hits softer and tires you faster. Use a repair kit.`)}
  if(weak&&now-(P.weakMsgT||-9)>4){P.weakMsgT=now;floatAt(P.x,P.y-84,'WINDED','#a89a80')}
  const startAngle=playerWeaponAngle(w),from=P.aim-d.arc/2,to=P.aim+d.arc/2;
  P.blocking=false;P.cd=Math.max(P.cd||0,d.cycle*mul);P.swing=0;
  P.atk={id:++atkSeq,weaponId:w.id,weapon:w,dmg:d.dmg,weight:d.weight,reach:d.reach,arc:C?C.arc:d.arc,cls:C,stamina:cost,stagger:d.stagger,knockback:d.knockback,handling:d.handling,aim:P.aim,startAngle,from,to,angle:startAngle,stage:0,stageName:ATTACK_STAGES[0],t:0,chg:chg.frac,quick:chg.quick,heavyW:d.weight>=4,durs:[d.windup*mul*(chg.quick?.7:.35),d.accel*mul,d.contact*mul,d.followThrough*mul,d.recovery*mul],cycle:d.cycle*mul,weak,hitZ:new Set(),hitOutlaws:new Set(),resolved:false};
  if(NF.on){P.atk.lock=chg.quick?null:nfLockPart(C);const q=chg.quick||chg.frac<.4;P.atk.durs=C.durs.map((t,i)=>t*mul*(chg.quick&&i===4?nfSoft()?.7:Math.max(1,.42/C.durs[4]):q&&i>2?.6:1));P.atk.from=P.aim-C.arc/2;P.atk.to=P.aim+C.arc/2}
  if(C)sfx(C===WCLASS.stab?'wc_swing_stab':C===WCLASS.blade?'wc_swing_blade':'wc_swing_club',(chg.quick?.7:1)*(weak?.6:1)*1.4);else sfx((SWING_COST[w.id]||0)>=18||w.cd>.75||chg.frac>.6?'swingH':'swing',weak?.6:1);makeNoise(P.x,P.y,(w.id==='fists'?50:90)*(P.crouch?.5:1),false);refreshCombatState();return P.atk;
}
// hold to wind up, release to swing. A tap is a quick, weak swing. Winding up slows you, stops you blocking, and any hit knocks it out of you.
const CHARGE_CFG={tap:.15,base:.35,perWeight:.17,moveMul:.4,overDrain:12,tapDmg:.7,tapPoise:.6,maxDmg:1,maxPoise:1.2,maxKnock:.5,step:14,whiffAt:.5,whiffTime:.6,whiffRec:.35,finishAt:.8};
const chargeFull=w=>NF.on?classOf(w.id).charge*(P.tired?1.8:1):(NF.on?NF_CFG.chargeMul:1)*(CHARGE_CFG.base+((MELEE[w.id]||w).weight||2)*CHARGE_CFG.perWeight);
const playerOpen=()=>!!(P.charge||(P.atk&&P.atk.stage>=3)||(P.stumble>now));
function canSwing(){return !(P.downT>now||P.cd>0||P.action||P.dead||P.dodge||P.atk||(P.grabs&&P.grabs.length)||(P.shoveT>0)||(P.stumble>now)||(P.stag>now)||(DICE&&DICE.phase!=='show'))}
function beginCharge(){const w=curW();if(!w||w.type!=='melee'||P.charge||!canSwing())return;if(meleeBroken(w)){if(mouse.fresh){sfx('dry');msg(`Your ${w.name.toLowerCase()} is broken. Repair it at a workbench or with a repair kit.`)}P.cd=.4;return}
  P.blocking=false;P.charge={w,t:0,full:chargeFull(w),rung:false};refreshCombatState()}
function cancelCharge(){if(!P.charge)return;P.charge=null;refreshCombatState()}
function tickCharge(dt){const c=P.charge;if(!c)return;if(curW()!==c.w||P.dead||P.grabs.length||P.dodge){cancelCharge();return}
  c.t+=dt;if(!c.rung&&c.t>=c.full){c.rung=true;sfx('thud',.3);sfx('swing',.25)}
  if(c.t>c.full&&!NF.on){P.st=Math.max(0,P.st-CHARGE_CFG.overDrain*dt);P.stDelay=Math.max(P.stDelay||0,.3);if(P.st<=0)releaseCharge()}}
function releaseCharge(){const c=P.charge;if(!c)return;P.charge=null;const quick=c.t<CHARGE_CFG.tap,frac=quick?0:clamp((c.t-CHARGE_CFG.tap)/Math.max(.05,c.full-CHARGE_CFG.tap),0,1);startMeleeAttack(c.w,{quick,frac})}
// fight fatigue: every swing, block, shove and dodge wears down how much wind you have; it only comes back once you are clear of the fight
function fatigue(n){P.stMax=Math.max(50,(P.stMax||100)-n);if(P.st>P.stMax)P.st=P.stMax;P.fightT=now}
function cancelMeleeAttack(){if(!P.atk)return;P.atk=null;P.swing=0;P.cd=0;refreshCombatState()}
// Pass 5: one environmental impact per swing. Closed doors count as wood; walls, trees, palisades and solid props stop the weapon.
function meleeEnvContact(ox,oy,aim,range,arc){
  const r0=Math.max(1,range*COMBAT_CFG.hitBaseReach),pad=2,n=Math.max(5,Math.ceil(arc/COMBAT_CFG.sweepStep)+1);let best=null;
  for(let i=0;i<n;i++){const a=aim-arc/2+arc*(i/(n-1)),ca=Math.cos(a),sa=Math.sin(a);
    for(let r=r0;r<=range+pad;r+=4){const x=ox+ca*r,y=oy+sa*r;if(!solidPt(x,y))continue;const t=tAt(Math.floor(x/TS),Math.floor(y/TS));if(t===T.FENCE||t===T.OUT)continue;
      const cause=t===T.DOOR?'door':t===T.TREE?'tree':t===T.PAL?'palisade':'hard';if(!best||r<best.r)best={x,y,r,d:r,a,cause,t};break}}
  return best}
function applyEnvImpact(w,atk,env){
  const mat=weaponMaterial(w),m=impactProfile(w),metal=mat==='metal',heavy=m.weight>=4||['sledge','maul','posthole'].includes(w.id),door=env.cause==='door',softSurf=door||env.cause==='tree'||env.cause==='palisade';
  floatAt(env.x,env.y-16,door?'DOOR':softSurf?'THUD':'CLANG',heavy?'#e6c870':door?'#d8cfbd':'#c8bca0');
  if(softSurf){sfx('thunk',heavy?.75:.55,env.x,env.y);if(metal)sfx('clink',.25,env.x,env.y)}
  else{sfx('bash',heavy?.8:.5,env.x,env.y);sfx('hit',heavy?.55:.35,env.x,env.y);if(metal)sfx('clink',heavy?.5:.3,env.x,env.y)}
  hitStop=Math.max(hitStop,heavy?.045:.02);shake=Math.max(shake,heavy?3.5:1.5);
  const pc=heavy?7:door?3:4;for(let i=0;i<pc;i++){const a=env.a+Math.PI+(Math.random()-.5)*1.6,sp=R(20,heavy?90:60);parts.push({x:env.x,y:env.y-10,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp-10,l:R(.18,.4),c:metal&&!softSurf&&Math.random()<.45?'#f0c27a':'#8a8070',glow:metal&&!softSurf&&Math.random()<.3?1:0})}
  if(door){makeNoise(env.x,env.y,heavy?75:45,false);smashBar(env,w)}
  applyWeaponWear(w,env.cause);
}
// checked for as long as the blow is coming through, not at one instant. Only once it is over, and met nothing, is it a miss (meleeOver)
function resolveMeleeContact(atk){
  if(!atk)return;atk.resolved=true;atk.live=true;const w=atk.weapon;if(!w||meleeBroken(w))return;
  const x=P.x,y=P.y,wear=meleeWear(w);let hit=false;
  if(NF.on&&!atk.met&&!atk.envHit&&!atk.quick&&atk.chg>=.4){const env=swingCaught(atk,atk.cls);if(env){atk.envHit=env;atk.caught=1;applyEnvImpact(w,atk,env)}}if(atk.caught)return;
  for(const z of atk.cls&&atk.cls.one?[...Z].sort((a,b)=>dist(P,a)-dist(P,b)):[...Z]){if(atk.cls&&atk.cls.one&&atk.met||hit&&atk.cls&&atk.cls.one)break;if(!Z.includes(z)||atk.hitZ.has(z))continue;if(!swingTouches(z,x,y,atk))continue;if(!los(x,y,z.x,z.y))continue;atk.hitZ.add(z);meleeHit(z,w,Math.atan2(z.y-y,z.x-x),atk.weak,{px:x,py:y,aim:atk.aim,chg:atk.chg,quick:atk.quick});hit=true}
  for(const o of [...OUTLAWS]){if(o.dead||atk.hitOutlaws.has(o))continue;const oy=o.y-24;if(!meleeContact(x,y,atk.aim,atk.reach,atk.arc,o.x,oy,13))continue;if(!los(x,y,o.x,oy))continue;atk.hitOutlaws.add(o);hitOutlaw(o,w.dmg*wear.dmg*(atk.weak?.5:1),Math.atan2(oy-y,o.x-x));hit=true}
  if(hit&&!atk.met){atk.met=true;if(!atk.beat)applyWeaponWear(w,'infected');if(atk.glance&&!meleeBroken(w))applyWeaponWear(w,'infected');if(!atk.beat&&atk.chg>.5&&Math.random()<.5&&!meleeBroken(w))applyWeaponWear(w,'infected')}
  if(!atk.met&&!atk.envHit){const env=meleeEnvContact(x,y,atk.aim,atk.reach,atk.arc);if(env){atk.envHit=env;applyEnvImpact(w,atk,env)}}
}
function meleeOver(atk){if(!atk.live)return;atk.live=false;if(!atk.met&&(!atk.envHit||atk.caught)){
    if(NF.on)nfWhiff(atk);
    else if(atk.chg>=CHARGE_CFG.whiffAt||(atk.heavyW&&!atk.quick)){P.stumble=now+CHARGE_CFG.whiffTime;atk.durs[4]+=CHARGE_CFG.whiffRec;sfx(surfOf(P.x,P.y),.9);sfx('zstep',.5);shake=Math.max(shake,2)}}
}
function updateMeleeAttack(dt){
  trackMeleeAim();
  let guard=0;
  while(P.atk&&dt>0&&guard++<8){
    const atk=P.atk,dur=Math.max(.0001,atk.durs[atk.stage]),step=Math.min(dt,Math.max(0,dur-atk.t));
    atk.t=Math.min(dur,atk.t+step);dt-=step;atk.angle=attackStageAngle(atk);
    if(atk.live&&(atk.stage===2||atk.stage===3)){resolveMeleeContact(atk);if(P.atk!==atk)break;if(atk.stage===3&&atk.t>=dur*.3)meleeOver(atk)}
    if(atk.t+1e-7<dur)break;
    if(atk.stage===3)meleeOver(atk);
    if(atk.stage>=4){P.atk=null;P.cd=0;P.swing=0;refreshCombatState();break}
    atk.stage++;atk.stageName=ATTACK_STAGES[atk.stage];atk.t=0;
    if(atk.stage===1&&atk.chg>.5){const q=(atk.cls?atk.cls.lunge:CHARGE_CFG.step)*atk.chg;moveCircle(P,Math.cos(atk.aim)*q,Math.sin(atk.aim)*q,false)};
    if(atk.stage===2)resolveMeleeContact(atk);
    atk.angle=attackStageAngle(atk);refreshCombatState();
  }
}
function deriveCombatState(){
  if(P.dead)return COMBAT_STATES.IDLE;
  if(P.grabs&&P.grabs.length)return COMBAT_STATES.GRAPPLE;
  if(P.dodge)return COMBAT_STATES.DODGE;
  if(P.atk){const s=P.atk.stage;if(s===0)return COMBAT_STATES.PREPARE;if(s<=2)return COMBAT_STATES.ATTACK;if(s===3)return COMBAT_STATES.FOLLOW;return COMBAT_STATES.RECOVER}
  if(P.shoveT>0)return COMBAT_STATES.SHOVE;
  if(P.blocking)return COMBAT_STATES.BLOCK;
  if(P.tired)return COMBAT_STATES.EXHAUSTED;
  return COMBAT_STATES.IDLE;
}
function refreshCombatState(){P.combatState=deriveCombatState();return P.combatState}
function updateBlocking(){
  const w=curW(),ok=!!K.KeyQ&&!NF.on&&!handsEmpty()&&!P.dead&&!P.action&&!P.dodge&&!P.atk&&!P.charge&&!(P.stumble>now)&&!(P.stag>now)&&!(P.grabs&&P.grabs.length)&&!(P.shoveT>0)&&!P.tired&&!!w&&w.type==='melee'&&!meleeBroken(w)&&P.st>=COMBAT_CFG.blockMinStamina;
  if(!!P.blocking!==ok){P.blocking=ok;refreshCombatState()}
}
function tryAttack(){if(P.downT>now)return;const w=curW();if(P.action&&P.action.kind==='reload'&&w.perRound&&w.loaded>0&&mouse.fresh)P.action=null;if(P.cd>0||P.action||P.dead||P.dodge||P.atk||(P.grabs&&P.grabs.length)||(P.shoveT>0)||(P.stag>now))return;
  if(w.type==='melee'){if(meleeBroken(w)){sfx('dry');msg(`Your ${w.name.toLowerCase()} is broken. Repair it at a workbench or with a repair kit.`);P.cd=.4;return}P.blocking=false;startMeleeAttack(w);return}
  P.blocking=false;
  if(w.type==='bow')return;
  if(w.jammed){sfx('dry');msg(`Still jammed. Press ${kn('reload')} to clear it.`);P.cd=.3;return}
  if(w.cond<=0){sfx('dry');msg(`The ${w.name.toLowerCase()} is busted. Fix it at the workbench.`);P.cd=.4;return}
  if(w.loaded<=0){sfx('dry');if(mouse.fresh)msg(P[w.ammo]>0?`Empty. Press ${kn('reload')} to reload.`:`Out of ${AMMO_NAME[w.ammo]}. Switch to your ${W[0].name.toLowerCase()}.`);P.cd=.3;return}
  if(w.flare){w.loaded--;w.cond=Math.max(0,w.cond-w.wear);P.cd=w.rate;sfx('flare');const tx=mouse.wx,ty=mouse.wy,d=Math.min(w.range,Math.hypot(tx-P.x,ty-P.y)),a=P.aim;projectiles.push({k:'flare',sx:P.x,sy:P.y,tx:P.x+Math.cos(a)*d,ty:P.y+Math.sin(a)*d,x:P.x,y:P.y,t:0,T:Math.max(.25,d/520)});gunNoise(w.noise);{const mz=heroMuzzle(w);flashes.push({x:mz[0],y:mz[1],l:.12})}return}
  const wornness=Math.max(0,(85-w.cond)/85);
  const relM=1-((w.mods&&w.mods.rel)||0);
  if(w.strike){if(Math.random()>(.34+P.focus*.14-wornness*.1)*(1+((w.mods&&w.mods.rel)||0)*.4)){sfx('dry',.8);P.cd=.17;makeNoise(P.x,P.y,50,false);const hx=P.x+Math.cos(P.aim)*12,hy=P.y-24+Math.sin(P.aim)*12;for(let i=0;i<4;i++)parts.push({x:hx,y:hy+16,vx:(Math.random()-.5)*90,vy:-Math.random()*90,l:.15,c:'#ffd27a',glow:1});flashes.push({x:hx,y:hy,l:.03});if(Math.random()<.4)floatAt(P.x,P.y-84,'spark','#d8b85a');return}}
  else if(canJam(w)&&Math.random()<(.01+wornness*.28)*relM*(w.jamM||1)*(w.auto?.35:1)){w.jammed=true;sfx('jam');floatAt(P.x,P.y-44,'JAM','#d08a3a');msg(`The ${w.name.toLowerCase()} jammed! Press ${kn('reload')}.`);P.cd=.3;return}
  const clean=P.focus>.92&&['rev','piperifle','stevens','win94','spring03','saa'].includes(w.id);if(clean)floatAt(P.x,P.y-84,'CLEAN SHOT','#d8cfbd');w.loaded--;w.cond=Math.max(0,+(w.cond-w.wear).toFixed(1));P.cd=w.rate;{const mz=heroMuzzle(w);flashes.push({x:mz[0],y:mz[1],l:.09})}shake=Math.max(shake,w.falloff?7:w.id==='piperifle'?6:4);sfx(w.falloff?'shotgun':w.auto?'smg':w.pistol?(w.action==='revolver'?'revolver':'pistol'):'rifle');gunNoise(w.noise);
  const spr=w.spread*(1.6-1.2*P.focus)*(1+wornness*1.1)*(P.aiming?AIM_CFG.spreadMul:1);for(let i=0;i<w.pellets;i++)playerShot(P.aim+(Math.random()-.5)*spr*2,w.range||650,w.dmg*(clean?1.4:1)*(1-wornness*.15),!!w.falloff,w.pellets)}
function hitscan(x,y,a,range,dmg,falloff,from){const cx=Math.cos(a),cy=Math.sin(a);let wd=range;
  for(let t=10;t<range;t+=5)if(solidPt(x+cx*t,y+cy*t)){wd=t;break}
  let best=null,bt=wd;
  for(const z of Z){const ox=z.x-x,oy=z.y-y,t=ox*cx+oy*cy;if(t<0||t>bt)continue;const pd=Math.abs(ox*cy-oy*cx),rr=z.r+2;if(pd<rr){const tt=t-Math.sqrt(rr*rr-pd*pd);if(tt<bt){bt=tt;best=z}}}
  let bestO=null;
  for(const o of OUTLAWS){if(o.dead)continue;const ox=o.x-x,oy=o.y-24-y,t=ox*cx+oy*cy;if(t<0||t>bt)continue;const pd=Math.abs(ox*cy-oy*cx),rr=12;if(pd<rr){const tt=t-Math.sqrt(rr*rr-pd*pd);if(tt<bt){bt=tt;best=o;bestO=o}}}
  tracers.push({x1:x+cx*28,y1:y-22+cy*28,x2:x+cx*bt,y2:y-22+cy*bt,l:.07,g:!!from});
  if(bestO){hitOutlaw(bestO,dmg*1.4,Math.atan2(bestO.y-24-y,bestO.x-x),from||P)}
  else if(best){let d=dmg;if(falloff&&bt>160)d*=Math.max(.3,1-(bt-160)/280);hitZ(best,d,a,falloff?50:40)}
  else for(let i=0;i<3;i++)parts.push({x:x+cx*bt,y:y+cy*bt-14,vx:(Math.random()-.5)*120,vy:(Math.random()-.5)*120,l:.2,c:'#f0c27a',glow:1})}
function reload(){const w=curW();if(handsEmpty()||w.type!=='gun'||P.action||P.dead||P.atk||P.dodge||P.blocking||P.grabs.length)return;const rl=w.reload*(1+Math.max(0,(85-w.cond)/85)*1.2);
  if(w.jammed){startAction('clear',.9,'Clearing jam',()=>{w.jammed=false;sfx('rack');msg('Jam cleared.')});return}
  if(w.loaded>=w.mag)return;if(P[w.ammo]<=0){msg(`No ${AMMO_NAME[w.ammo]} left.`);return}
  sfx('shell',.7);if(w.perRound){startAction('reload',rl,'Loading',()=>{if(P[w.ammo]>0&&w.loaded<w.mag){w.loaded++;P[w.ammo]--;sfx('shell')}if(w.loaded<w.mag&&P[w.ammo]>0&&!mouse.down)reload()});return}
  startAction('reload',rl,'Reloading',()=>{const n=Math.min(w.mag-w.loaded,P[w.ammo]);w.loaded+=n;P[w.ammo]-=n;sfx('rack')})}
