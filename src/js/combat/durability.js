// ---------- Melee Combat Pass 5: weapon durability, wear profiles and condition feedback ----------
const DURABILITY_CFG=Object.freeze({wornAt:.45,lowAt:.2,blockWear:.35,improvisedInfected:1.1,improvisedEnv:1.35,
  hitWear:{blade:1.15,wood:1.25,metal:1,stone:1},
  envBase:{blade:2,wood:2.4,metal:1.8,stone:2.6},
  envSurface:{door:.65,tree:.8,palisade:.85,hard:1}});
const DUR_FLAGS={worn:new WeakSet(),low:new WeakSet()};
function meleeDurFrac(w){return isFinite(w.maxDur)&&w.maxDur>0?clamp((w.dur??w.maxDur)/w.maxDur,0,1):1}
function meleeBroken(w){return !!w&&w.type==='melee'&&isFinite(w.maxDur)&&w.maxDur>0&&(w.dur??w.maxDur)<=0}
function meleeWear(w){const frac=meleeDurFrac(w),k=DURABILITY_CFG.wornAt;return{frac,broken:frac<=0,worn:!w.improvised&&frac<k,dmg:frac>=k?1:.65+.35*(frac/k),poise:frac>=k?1:.82+.18*(frac/k)}}
function weaponMaterial(w){const id=w&&w.id,m=MELEE[id]||w||{};if(id==='brick')return 'stone';if(m.cls==='sharp')return 'blade';if(['bat','board','golf','axehandle','spoke','singletree','flail'].includes(id)||(m.improvised&&m.cls!=='sharp'))return 'wood';return 'metal'}
function weaponWearAmount(w,cause){if(!w||w.type!=='melee'||!isFinite(w.maxDur)||w.maxDur<=0)return 0;const mat=weaponMaterial(w),D=DURABILITY_CFG,imp=w.improvised;
  if(cause==='block')return D.hitWear[mat]*D.blockWear*(imp?D.improvisedInfected:1);
  if(cause==='infected')return D.hitWear[mat]*(imp?D.improvisedInfected:1);
  return D.envBase[mat]*(D.envSurface[cause]??D.envSurface.hard)*(imp?D.improvisedEnv:1)}
function resetWearFlags(w){if(w&&typeof w==='object'){DUR_FLAGS.worn.delete(w);DUR_FLAGS.low.delete(w);try{delete w.wornMsg}catch(e){}}}
function breakWeapon(w,cause){
  if(!w||meleeBroken(w)&&w.dur===0&&w._broke)return;w.dur=0;w._broke=true;const mat=weaponMaterial(w),metal=mat==='metal',imp=w.improvised,nm=w.name.toLowerCase();
  floatAt(P.x,P.y-84,'BROKE','#c0301c');sfx('crunch',.85);sfx(metal?'clink':'thunk',.7);shake=Math.max(shake,2.5);hitStop=Math.max(hitStop,.03);
  for(let i=0;i<10;i++){const aa=P.aim+(Math.random()-.5)*1.6,sp=R(30,95);parts.push({x:P.x+Math.cos(P.aim)*14,y:P.y-30+Math.sin(P.aim)*10,vx:Math.cos(aa)*sp,vy:Math.sin(aa)*sp-25,l:R(.25,.5),c:metal?fpick(['#d8d4c8','#a8a49a','#f0c27a']):fpick(['#8a6a44','#c0a070','#6a5236']),glow:metal&&Math.random()<.3?1:0})}
  let text=imp?`The ${nm} falls apart.`:`Your ${nm} broke.`,stowed=false;
  for(let i=0;i<W.length;i++)if(W[i]===w&&w.id!=='fists'){if(invAdd(w.id,1,0)===0){text+=' It is in your pack.'}else{items.push({x:P.x+R(-10,10),y:P.y+10,kind:w.id,dur:0});text+=' Your pack was full, so it lies at your feet.'}W[i]=i===0?makeMelee('fists'):emptyGunSlot(i);if(P.slot===i)P.slot=0;stowed=true;if(i===0)clearPlayerSprites();break}
  msg(text);if(stowed){invDirty=1;if(invOpen)renderInv()}
}
function applyWeaponWear(w,cause){
  if(!w||w.type!=='melee'||!isFinite(w.maxDur)||w.maxDur<=0||meleeBroken(w))return 0;
  const amt=weaponWearAmount(w,cause);if(amt<=0)return 0;const frac0=meleeDurFrac(w);w.dur=Math.max(0,+(w.dur-amt).toFixed(2));const frac=meleeDurFrac(w),mat=weaponMaterial(w),nm=w.name.toLowerCase();
  if(!w.improvised&&frac0>=DURABILITY_CFG.wornAt&&frac<DURABILITY_CFG.wornAt&&!DUR_FLAGS.worn.has(w)){DUR_FLAGS.worn.add(w);msg(`Your ${nm} is worn. It hits softer and tires you faster. Repair it at a workbench or with a repair kit.`);floatAt(P.x,P.y-84,'WORN','#d8b85a');sfx(mat==='metal'?'clink':'thunk',.35)}
  if(frac0>DURABILITY_CFG.lowAt&&frac<=DURABILITY_CFG.lowAt&&!DUR_FLAGS.low.has(w)){DUR_FLAGS.low.add(w);msg(w.improvised?`The ${nm} is close to breaking.`:`Your ${nm} is falling apart. Repair it at a workbench or with a repair kit.`);floatAt(P.x,P.y-84,'BADLY WORN','#c0604c');sfx(mat==='metal'?'clink':'thunk',.5)}
  if(frac<=0)breakWeapon(w,cause);return +(frac0-frac).toFixed(4);
}
function wornMelee(w){return w.type==='melee'&&!w.improvised&&isFinite(w.maxDur)&&w.maxDur>0&&w.dur/w.maxDur<DURABILITY_CFG.wornAt}
const weaponWorn=w=>w.type==='melee'?(wornMelee(w)||meleeBroken(w)):w.type==='gun'&&(w.cond??100)<45;
const WORN_TAG='<em style="font-style:normal;color:#e0603c;font-weight:700;font-size:10px;letter-spacing:.06em">WORN</em>';
const BROKEN_TAG='<em style="font-style:normal;color:#ff8a70;font-weight:700;font-size:10px;letter-spacing:.06em">BROKEN</em>';
function meleeImpactFeedback(w,z,hp0,dmg,crit,chg){chg=chg||0;
  const m=impactProfile(w),mat=weaponMaterial(w),metal=mat==='metal',wood=mat==='wood',heavy=m.weight>=4||['sledge','maul','posthole'].includes(w.id),kill=dmg>=hp0;
  let sh=heavy?6:mat==='blade'?2:3,stop=crit?.07:heavy?.06:.045;
  if(m.impact==='pierce'||w.id==='knife'||w.id==='razor'||w.id==='icepick'){sfx('slash',.85,z.x,z.y);if(heavy)sfx('hit',.5,z.x,z.y)}
  else if(m.impact==='cut'||mat==='blade'){sfx('slash',1,z.x,z.y);if(m.weight>=2.5||w.dmg>=30){sfx('thunk',.45,z.x,z.y);stop=Math.max(stop,.05)}}
  else if(heavy){sfx('hit',1,z.x,z.y);sfx('crunch',.5,z.x,z.y);sfx('bash',.5,z.x,z.y);stop=Math.max(stop,.07)}
  else if(metal){sfx('hit',.95,z.x,z.y);sfx('clink',.45,z.x,z.y);sh=3}
  else{sfx('hit',.85,z.x,z.y);sfx('thunk',.4,z.x,z.y);sh=2.5}
  if(crit||kill)sfx('crunch',kill?.9:.75,z.x,z.y);
  stop=Math.max(stop,.035+(m.weight||1.5)*.008)+chg*.06;sh+=chg*4+(m.weight||1.5)*.4;if(chg>.6){sfx('thud',.9,z.x,z.y);sfx('crunch',.6,z.x,z.y)}
  z.flashT=now+.08;hitStop=Math.max(hitStop,Math.min(.15,stop));shake=Math.max(shake,kill?Math.max(sh,4.5):sh);
  const pc=heavy?6:crit||kill?4:2;for(let i=0;i<pc;i++){const a=Math.atan2(z.y-P.y,z.x-P.x)+(Math.random()-.5)*1.3,sp=R(25,90);parts.push({x:z.x+R(-4,4),y:z.y-R(10,28),vx:Math.cos(a)*sp,vy:Math.sin(a)*sp-20,l:R(.18,.35),c:metal&&Math.random()<.5?'#f0c27a':wood?'#b09060':'#8a8578',glow:metal&&Math.random()<.35?1:0})}
}
function meleeHit(z,w,a,weak){const unaware=z.dormant||(z.state!=='chase'&&z.state!=='flee'),behind=Math.abs(angDiff(Math.atan2(P.y-z.y,P.x-z.x),z.dir))>1.45,sneak=z.dormant||(unaware&&behind&&!weak);const wear=meleeWear(w);if(wear.broken)return;
  let crit=!weak&&Math.random()<.12,dmg=w.dmg*(crit?1.5:1)*(weak?.5:1)*(sneak?(z.dormant?2:2.5):1)*wear.dmg;if(sneak)fl2(z,'SNEAK ATTACK','#e6c870');
  if(!weak&&w.low&&(z.crawler||isDown(z)))dmg*=w.low;
  if(!weak&&w.pierce&&z.kind==='brute')dmg*=1.6;
  if(!weak&&w.execute&&isDown(z)){dmg=z.hp+1;fl2(z,'EXECUTED','#e6c870')}
  if(!weak&&w.brand&&P.brandHot>now){z.bleed=Math.min(30,(z.bleed||0)+9);fl2(z,'BURNED','#f08a3a');for(let i=0;i<5;i++)parts.push({x:z.x+R(-6,6),y:z.y-R(10,40),vx:R(-20,20),vy:-R(20,60),l:.4,c:'#f0a040',glow:1})}
  const hc0=arguments[4]||{},chgF=weak?0:(hc0.chg||0);if(!weak)dmg*=hc0.quick?CHARGE_CFG.tapDmg:1+CHARGE_CFG.maxDmg*chgF;const finish=(chgF>=CHARGE_CFG.finishAt&&isDown(z)&&!z.dormant)||(sneak&&chgF>=.5&&z.kind!=='brute');
  const hp0=z.hp;meleeImpactFeedback(w,z,hp0,finish?hp0+1:dmg,crit,chgF);
  if(w.grabBreak&&z.grabbing){releaseGrab(z);z.stun=Math.max(z.stun,.8);fl2(z,'PULLED OFF','#e6c870')}
  if(w.snare){hitZ(z,dmg,a,10);if(!Z.includes(z))return;z.stun=Math.max(z.stun,3);z.atk=0;z.lunge=null;if(z.grabbing)releaseGrab(z);fl2(z,'SNARED','#e6c870');return}
  if(weak){hitZ(z,dmg,a,14);return}
  const kbM=w.pierce&&z.heavyRes?1/z.heavyRes:1;zPoiseInit(z);
  const p=impactProfile(w),hctx=arguments[4],px=hctx&&Number.isFinite(hctx.px)?hctx.px:P.x,py=hctx&&Number.isFinite(hctx.py)?hctx.py:P.y,aim=hctx&&Number.isFinite(hctx.aim)?hctx.aim:a;
  const side=meleeHitLocation(z,px,py,aim,a).loc,ap=aimedPart(z),locName=ap==='head'||ap==='legs'?ap:side==='head'?'torso':side,loc=HIT_LOCS[locName];/* you choose head or legs with the cursor; otherwise body or arms by where you stand */dmg*=loc.dmg;if(finish)dmg=Math.max(dmg,z.hp+1);if(locName==='head'&&!weak&&chgF>=.75&&(p.weight||0)>=3&&z.kind!=='brute'){dmg=Math.max(dmg,z.hp+1);sfx('crunch',.9,z.x,z.y)}   // a full swing of something heavy to the head ends it
  p.knockdown=(p.knockdown||0)+CHARGE_CFG.maxKnock*chgF;
  const strength=clamp((.75+p.weight*.12)*(weak?.65:1)*wear.poise*(crit?1.15:1),.5,1.9);
  const focusMul=p.focus!==1?(locName==='head'||locName==='arms'?p.focus:locName==='torso'?1+(p.focus-1)*.45:1):1;
  let poiseDmg=(hc0.quick?CHARGE_CFG.tapPoise:1+CHARGE_CFG.maxPoise*chgF)*p.poise*loc.poise*strength*focusMul*(1-RX_CFG.stackPoise*Math.min(RX_CFG.maxStacks,z.rxStacks||0));
  if(p.unreliable)poiseDmg*=1-p.unreliable+Math.random()*p.unreliable*2;
  const locked=now<(z.rxLockUntil||0)||now<(z.rxGraceUntil||0),preAtk=z.atk,wouldBreak=z.poise-poiseDmg<=0,lethal=dmg>=z.hp;
  let reaction=null,over=0;
  if(wouldBreak){over=Math.max(0,(poiseDmg-z.poise)/(z.poiseMax||60));if(!locked&&!(z.downT>0)&&!lethal)reaction=chooseImpactReaction(z,w,p,loc,over);if(reaction&&reaction.kind==='knockdown'&&locName==='head')reaction.dur*=1.15}
  if(wouldBreak)z.poise=locked?Math.max(0,z.poise-poiseDmg):1;else z.poise=Math.max(1,z.poise-poiseDmg);
  if(poiseDmg>0)z.poiseDelay=Math.max(z.poiseDelay||0,RX_CFG.regenDelay);
  const baseKb=Number.isFinite(w.knockback)?w.knockback:(w.cls==='sharp'?85:150);
  let hitKb=baseKb*(reaction?(reaction.kind==='knockdown'?.35:reaction.kind==='knockback'?1:.08):.06)*loc.kb*kbM;
  if(reaction&&reaction.kind==='knockback')hitKb=baseKb*(1+over*.5)*loc.kb*kbM;
  if(reaction&&reaction.kind==='knockdown')hitKb=baseKb*.35*loc.kb*kbM;
  if(w.cls==='sharp'&&w.decap&&z.hp-dmg<=0&&Math.random()<w.decap){z.decap=true;fl2(z,'DECAPITATED','#ff4a2a')}
  hitZ(z,dmg,a,hitKb*(1+chgF));if(z.hp<=0||!Z.includes(z))return;
  z.flinchA=a;if(locked&&preAtk>0&&!(z.downT>0))z.atk=preAtk;applyMeleeLocation(z,locName,dmg,poiseDmg,p,loc);
  if(reaction)applyMeleeReaction(z,locName,reaction,a,over);
  if(locName==='legs'&&(p.weight||0)>=3&&chgF>=.5&&!z.crawler&&Math.random()<.22){z.crawler=true;paintLimb(z,'leg');z.v++}   // a heavy blow to the legs can leave it crawling
  if(w.bleed){z.bleed=Math.min(24,(z.bleed||0)+w.bleed);fl2(z,'BLEEDING','#d0402a')}
  if(w.sever&&Math.random()<w.sever*(crit?2:1)){if(!z.zx.oneArm&&(z.hp>z.maxHp*.5||Math.random()<.5)){z.zx.oneArm=true;dropZWeapon(z);paintLimb(z,'arm');fl2(z,'ARM SEVERED','#ff4a2a');z.v++}else if(!z.crawler){z.crawler=true;paintLimb(z,'leg');fl2(z,'LEG SEVERED','#ff4a2a');z.v++}}
  if(Math.random()<(w.fracture||0)*(crit?2:1)){if(!z.limp&&Math.random()<.6){z.limp=1;fl2(z,'LEG BROKEN','#d8b85a')}else if(!z.armBroken){z.armBroken=1;dropZWeapon(z);fl2(z,'ARM BROKEN','#d8b85a')}}
  if(Math.random()<(w.concuss||0)*(crit?2:1)){z.daze=3.5;z.state='wander';z.path=[];fl2(z,'DAZED','#a8c0d8')}
  if(w.knockout&&unaware){knockDown(z,4.5);z.state='wander';fl2(z,'KNOCKED OUT','#e6c870')}
  else if(!reaction&&!p.explicit&&w.knockdown&&!z.crawler&&!(z.downT>0)&&Math.random()<w.knockdown*(z.kind==='brute'?.6:1)){knockDown(z,1.6);z.lieA=Math.cos(a)>=0?-Math.PI/2:Math.PI/2;z.rx='knockdown';z.rxDur=1.6;const st=zPoiseInit(z);st.rxStacks=Math.min(RX_CFG.maxStacks,(now-(st.rxLastT||-99)<RX_CFG.stackWindow)?(st.rxStacks||0)+1:1);st.rxLastT=now;meleeReactionLock(z,'knockdown',1.6)}
  if(w.pin&&Math.random()<w.pin){z.stun=Math.max(z.stun,.9);z.atk=0;fl2(z,'PINNED','#d8cfbd')}
  if(w.slowHit){z.slowT=now+2.5;fl2(z,'SNAGGED','#d8cfbd')}}
function fireArrow(){P.arrows--;const dr=P.draw,clean=dr>.97&&P.focus>.9,spr=(1-P.focus)*.16+(1-dr)*.14,a=P.aim+(Math.random()-.5)*spr*2,v=520+560*dr;
  projectiles.push({k:'arrow',x:P.x+Math.cos(a)*14,y:P.y+Math.sin(a)*14,vx:Math.cos(a)*v,vy:Math.sin(a)*v,a,dmg:(16+46*dr*dr)*(clean?1.6:1),life:.85});
  P.cd=.25;sfx('bow');makeNoise(P.x,P.y,40,false);if(clean)floatAt(P.x,P.y-82,'CLEAN SHOT','#d8cfbd')}
function throwBrick(){const w=W[0];let fromPack=-1;if(w.id!=='brick'){fromPack=INV.slots.findIndex(s=>s&&s.k==='brick');if(fromPack<0)return}if(P.cd>0||P.action||P.dead||P.atk||P.dodge||P.blocking||P.grabs.length||(P.shoveT>0))return;let tx=mouse.wx,ty=mouse.wy+10;const d=Math.hypot(tx-P.x,ty-P.y),m=Math.min(1,330/Math.max(1,d));tx=P.x+(tx-P.x)*m;ty=P.y+(ty-P.y)*m;
  projectiles.push({k:'brick',sx:P.x,sy:P.y,tx,ty,x:P.x,y:P.y,t:0,T:Math.max(.25,Math.hypot(tx-P.x,ty-P.y)/430),hit:false});if(fromPack>=0){INV.slots[fromPack]=null;invDirty=1}else{W[0]=makeMelee('fists');clearPlayerSprites()}P.cd=.4;P.swing=.18;sfx('swing')}
const FLARES=[];
function updFlares(dt){for(let i=FLARES.length-1;i>=0;i--){const f=FLARES[i];f.t-=dt;f.pull-=dt;if(Math.random()<dt*30)parts.push({x:f.x+R(-2,2),y:f.y-4,vx:R(-15,15),vy:-R(30,70),l:.5,c:Math.random()<.5?'#ff6a3a':'#ffd070',glow:1});
    if(f.pull<=0){f.pull=1.5;for(const z of Z){if(z.dormant||z.state==='chase'||Math.hypot(z.x-f.x,z.y-f.y)>650)continue;z.state='investigate';z.target={x:f.x+R(-30,30),y:f.y+R(-30,30)};z.path=findPath(z.x,z.y,z.target.x,z.target.y)||[];z.lookT=0;z.triedPath=false}}
    for(const z of Z)if(Math.hypot(z.x-f.x,z.y-f.y)<20&&Math.random()<dt*2){z.bleed=Math.min(30,(z.bleed||0)+6);fl2(z,'BURNING','#f08a3a')}
    if(f.t<=0)FLARES.splice(i,1)}}
function updProjectiles(dt){updFlares(dt);for(let i=projectiles.length-1;i>=0;i--){const p=projectiles[i];
  if(p.k==='arrow'){const steps=4;let done=false;for(let s=0;s<steps&&!done;s++){p.x+=p.vx*dt/steps;p.y+=p.vy*dt/steps;
      if(solidPt(p.x,p.y)){if(Math.random()<.75)items.push({x:p.x-Math.cos(p.a)*10,y:p.y-Math.sin(p.a)*10,kind:'arrows',n:1});floatAt(p.x,p.y-24,'thk','#a89a80');sfx('thunk',.6,p.x,p.y);done=true;break}
      for(const z of Z)if(Math.hypot(z.x-p.x,z.y-p.y)<z.r+3){z.arrows=(z.arrows||0)+(Math.random()<.65?1:0);sfx('arrowhit',1,z.x,z.y);hitZ(z,p.dmg,p.a,40);if(Z.includes(z))z.bleed=Math.min(24,(z.bleed||0)+3);done=true;break}
      if(!done)for(const n of G)if(!n.dead&&Math.hypot(n.x-p.x,n.y-p.y)<(n.r||11)+3){sfx('arrowhit',1,n.x,n.y);hitPerson(n,p.dmg,p.a,6);done=true;break}}
    p.life-=dt;if(done||p.life<=0){if(!done&&Math.random()<.6)items.push({x:p.x,y:p.y,kind:'arrows',n:1});projectiles.splice(i,1)}}
  else if(p.k==='flare'){p.t+=dt;const u=Math.min(1,p.t/p.T);p.x=p.sx+(p.tx-p.sx)*u;p.y=p.sy+(p.ty-p.sy)*u;p.h=Math.sin(Math.PI*u)*Math.min(60,p.T*90);
    if(!p.hit)for(const z of Z)if(Math.hypot(z.x-p.x,z.y-p.y)<z.r+6&&p.h<44){p.hit=true;hitZ(z,15,Math.atan2(z.y-p.sy,z.x-p.sx),60);if(Z.includes(z)){z.bleed=Math.min(30,(z.bleed||0)+12);fl2(z,'BURNING','#f08a3a')}break}
    if(u>=1||solidPt(p.x,p.y)){FLARES.push({x:p.x,y:p.y,t:14,pull:0});makeNoise(p.x,p.y,260,true);projectiles.splice(i,1)}}
  else if(p.k==='brick'){p.t+=dt;const u=Math.min(1,p.t/p.T);p.x=p.sx+(p.tx-p.sx)*u;p.y=p.sy+(p.ty-p.sy)*u;p.h=Math.sin(Math.PI*u)*Math.min(70,p.T*120);
    if(!p.hit)for(const z of Z)if(Math.hypot(z.x-p.x,z.y-p.y)<z.r+6&&p.h<44){p.hit=true;hitZ(z,14,Math.atan2(z.y-p.sy,z.x-p.sx),80);if(Z.includes(z)){z.stun=Math.max(z.stun,.6);fl2(z,'STAGGERED','#d8cfbd')}break}
    if(!p.hit)for(const n of G)if(!n.dead&&Math.hypot(n.x-p.x,n.y-p.y)<(n.r||11)+6&&p.h<44){p.hit=true;sfx('hit',.8,n.x,n.y);hitPerson(n,14,Math.atan2(n.y-p.sy,n.x-p.sx),10);break}
    if(u>=1){makeNoise(p.x,p.y,340,true);floatAt(p.x,p.y-20,'thunk','#cfc6b4');sfx('thunk',1.3,p.x,p.y);if(Math.random()<.5)items.push({x:p.x,y:p.y,kind:'brick'});projectiles.splice(i,1)}}}}

let invDirty=1,invSel=null,invOpen=false;
