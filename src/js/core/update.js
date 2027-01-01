// ---------- update ----------
function update(dt){now+=dt;
  if(P.dead){if(!HC_OVER){P.deadT-=dt;if(P.deadT<=0)respawn()}}
  else{let mx=(K.KeyD?1:0)-(K.KeyA?1:0),my=(K.KeyS?1:0)-(K.KeyW?1:0);if(DICE&&DICE.phase!=='show')mx=my=0;if(P.downT>now)mx=my=0;const moving=mx||my;if(moving){const l=Math.hypot(mx,my);mx/=l;my/=l}
    const spr=sprained();P.aiming=aimingNow();const loading=!!(P.action&&P.action.kind==='reload'),wantRun=(K.ShiftLeft||K.ShiftRight)&&moving&&!P.tired;if(loading&&wantRun){P.dropT=(P.dropT||0)+dt;if(P.dropT>.35){P.action=null;P.dropT=0;msg('You stop loading and run.')}}else P.dropT=0;   /* running means giving up on the reload, and it takes a moment to let go of it */
    let sprint=!P.aiming&&!loading&&(K.ShiftLeft||K.ShiftRight)&&moving&&!P.tired&&!(spr&&!spr.on)&&!P.blocking&&!P.atk&&!P.charge&&!(P.shoveT>0)&&!(P.stag>now);
    tickStamina(dt,sprint);if(P.tired)sprint=false;if(sprint||(P.grabs&&P.grabs.length))P.crouch=false;
    // a window or a piece of furniture: you can go on leaning into it. Only really walking off stops it
    const hold=P.action&&P.action.hold;if(moving&&hold){mx*=.3;my*=.3}
    if(moving&&P.action&&(hold?Math.hypot(P.x-hold.x,P.y-hold.y)>34:P.action.kind==='search'||P.action.kind==='heal')){P.action=null;msg('Interrupted.')}
    if(P.iframe>0)P.iframe-=dt;if(P.climb)mx=my=0;if(P.dodge){P.dodge.t+=dt;const u=1-P.dodge.t/P.dodge.dur;moveCircle(P,P.dodge.vx*dt*(.4+u),P.dodge.vy*dt*(.4+u),false);if(P.dodge.t>=P.dodge.dur)P.dodge=null;mx=my=0}
    const sp=(CHEAT.fast?2.4:1)*(sprint&&P.draw<=0&&!P.grabs.length?232:(P.action&&P.action.kind==='reload'?AIM_CFG.reloadSpeed:P.draw>0?80:145))*(P.grabs.length?Math.max(.06,.3-.12*P.grabs.length):1)*(P.hp>=70?1:.5+.5*Math.max(0,P.hp)/70)*(curW().heavy?.8:1)*(P.stowed?STOW_CFG.speed:1)*(P.aiming?(curW().type==='bow'?AIM_CFG.bowMul:AIM_CFG.moveMul):1)*(tAt(P.x/TS|0,P.y/TS|0)===T.CROP?.7:tAt(P.x/TS|0,P.y/TS|0)===T.FORD?.55:1)*(P.blocking?COMBAT_CFG.blockMoveMul:1)*(P.crouch&&!sprint?.5:1)*(spr?(spr.on?.9:.72):1)*(P.charge?CHARGE_CFG.moveMul:1)*(P.stag>now?.15:P.stumble>now?.45:1)*combatMoveMul()*(sprint?1:packBackpedal(mx,my));{const ox=P.x,oy=P.y;moveCircle(P,mx*sp*dt,my*sp*dt,false);const k=Math.min(1,dt*10);P.vx=(P.vx||0)+(((P.x-ox)/Math.max(dt,1e-4))-(P.vx||0))*k;P.vy=(P.vy||0)+(((P.y-oy)/Math.max(dt,1e-4))-(P.vy||0))*k}stealthTick(dt);P.focus=P.aiming?(moving?(P.focus>AIM_CFG.holdMoving?Math.max(AIM_CFG.holdMoving,P.focus-dt*AIM_CFG.settle):Math.min(AIM_CFG.holdMoving,P.focus+dt*AIM_CFG.focusRate)):Math.min(1,P.focus+dt*AIM_CFG.focusRate)):moving?Math.max(0,P.focus-dt*3):Math.min(1,P.focus+dt*1.4);   // aiming: steadies fast, and holds some steadiness on the move
    if(sprint){P.stepT-=dt;if(P.stepT<=0){P.stepT=.4;makeNoise(P.x,P.y,125,false)}}else if(moving&&!P.crouch&&!inOutpost(P)){P.stepT-=dt;if(P.stepT<=0){P.stepT=.55;makeNoise(P.x,P.y,75,false)}}
    climbTick(dt);shoveTick();P.aim=Math.atan2(mouse.wy-(P.y-22),mouse.wx-P.x);
    if(P.cd>0)P.cd-=dt;if(P.swing>0)P.swing-=dt;if(P.hurt>0)P.hurt-=dt;if(P.shoveT>0)P.shoveT=Math.max(0,P.shoveT-dt);stowTick(dt);if(P.smokeT>now){P.puffT=(P.puffT||0)-dt;if(P.puffT<=0){P.puffT=R(.9,1.6);const fx=dir4(P.aim)===1?-6:dir4(P.aim)===2?6:0;parts.push({x:P.x+fx,y:P.y-56,vx:R(-8,8),vy:-R(14,24),l:R(.9,1.4),c:'rgba(200,196,186,.35)'})}}updateMeleeAttack(dt);updateBlocking();
    {const gT=P.blocking?1:0;if((P.guard||0)!==gT){P.guard=clamp((P.guard||0)+(gT-(P.guard||0))*(1-Math.exp(-dt*(gT?18:10))),0,1);if(Math.abs(P.guard-gT)<.002)P.guard=gT}if(P.blockT>0)P.blockT=Math.max(0,P.blockT-dt*5.5)}
    refreshCombatState();if(!inOutpost(P))P.grime=Math.min(1,P.grime+dt/420);P.vinj=Math.max(1-P.hp/100,P.vinj-dt*.006);
    tickDice(dt);tickStats(dt);if(started)tickSurvival(dt);if(OFFER&&dist(P,OFFER.c)>75){while(OFFER)resolveOffer(false)}if(benchOpen&&!stations.some(s=>s.kind==='bench'&&dist(P,s)<=70))closeBench();if(CHEST&&(P.dead||dist(P,CHEST)>75))closeChest();if(TRADE&&(dist(P,TRADE.n)>95||!G.includes(TRADE.n)||P.dead))closeTrade();if(CIVIC&&(P.dead||P.lvl||!G.includes(CIVIC.n)||Math.hypot(P.x-CIVIC.n.x,P.y-CIVIC.n.y)>110))closeCivic();if(BOUNTY.open&&(Math.hypot(P.x-B_AT.x,P.y-B_AT.y)>150||P.dead))closeBounty();if(P.action){P.action.t+=dt;if(P.action.t>=P.action.dur){const a=P.action;P.action=null;a.done()}}
    arrTick();if(handsEmpty()||ARR.on){if(P.charge)cancelCharge();P.draw=0;if(P.stowed&&mouse.fresh){drawWeapon(P.slot);mouse.down=false}}else{const cw=curW();if(cw.type==='bow'){if(mouse.down&&P.arrows>0&&!P.action&&P.cd<=0)P.draw=Math.min(1,P.draw+dt/.9);else if(P.draw>0){if(P.draw>.12)fireArrow();P.draw=0}if(mouse.fresh&&P.arrows<=0)msg('No arrows left.')}else P.draw=0;
    if(cw.type==='melee'){if(P.charge){if(mouse.down)tickCharge(dt);else releaseCharge()}else if(mouse.down)beginCharge()}else{if(P.charge)cancelCharge();if((mouse.down||mouse.fresh)&&cw.type!=='bow'&&(cw.auto||mouse.fresh))tryAttack()}}mouse.fresh=false;refreshCombatState()}
  updProjectiles(dt);
  audioTick(dt);if(CHEAT.stam){P.st=100;P.stMax=100;P.tired=false;P.fuel=100}if(CHEAT.open){chT-=dt;if(chT<=0){chT=.5;chDrawMap();chInfo()}}
  if(!CHEAT.freeze)for(const z of [...Z])updZ(z,dt);updCounty(dt);updGrass(dt);updFollower(dt);
  // nobody burns oil in daylight on purpose
  if(started&&!P.dead&&P.lampOn&&!P.lvl&&daylight()>.5&&!(bIdx[idx(clamp(P.x/TS|0,0,MW-1),clamp(P.y/TS|0,0,MH-1))]>=0)){P.dayLamp=(P.dayLamp||0)+dt;if(P.dayLamp>2.5){P.dayLamp=0;P.lampOn=false;sfx('lamp_off');clearPlayerSprites();msg('It is light out. You put the lantern out.')}}else P.dayLamp=0;
  if(started&&!P.dead&&P.lampOn){const f0=P.fuel;P.fuel=Math.max(0,P.fuel-dt*.25);if(f0>20&&P.fuel<=20)msg('The lantern is running low.');
    if(P.fuel<=0){P.lampOn=false;clearPlayerSprites();msg(P.oil>0?'The lantern gutters out. Press L to refill it.':'The lantern gutters out. You need lamp oil.')}}
  if(!P.dead&&started){
    // moans: closer and more of them means louder and more often
    P.moanT=(P.moanT||0)-dt;if(P.moanT<=0){let dn=1e9,ch=0;for(const z of Z){if(z.dormant)continue;const dd=Math.hypot(z.x-P.x,z.y-P.y);if(dd<dn)dn=dd;if(z.state==='chase')ch++}
      P.moanT=Math.max(.5,R(1.4,2.6)-ch*.25);if(dn<620&&Math.random()<Math.min(1,.4+ch*.15))sfx('groan',clamp(1-dn/620,.15,1))}}
  for(let i=0;i<Z.length;i++){const a=Z[i];for(let j=i+1;j<Z.length;j++){const b=Z[j],dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy),m=a.r+b.r;if(d>0&&d<m){const p=(m-d)/2;a.x-=dx/d*p;a.y-=dy/d*p;b.x+=dx/d*p;b.y+=dy/d*p}}
    if(!P.dead){const dx=a.x-P.x,dy=a.y-P.y,d=Math.hypot(dx,dy),m=a.r+P.r;if(d>0&&d<m){a.x+=dx/d*(m-d);a.y+=dy/d*(m-d)}}resolve(a,true)}
  clock+=gameH(dt);if(clock>=24){clock-=24;day++;checkTax();updPropertyDay()}pathBudget=2;for(const n of [...G])updNPC(n,dt);npcLaterTick();pfTick(dt);standTick(dt);supTick(dt);wxTick(dt);updRumors(dt);updBanditSystem(dt);updSiege(dt);updGates();updBites();updMarket(dt);updOutlaws(dt);updHunters(dt);updArrivals(dt);updVagrants(dt);updExecution(dt);updJobs(dt);updLost(dt);updDuties(dt);nightTick(dt);stolenTick(dt);if(started)rentLate();
  for(const g of G){const armed=GUNS[g.gun]&&((g.bodyguard&&!inOutpost(g))||g.onPost||g.act==='defend'||g.threatT>now||(g.scav&&!inOutpost(g)&&g.talkT<=0));if(!armed)continue;g.cd-=dt;if(g.cd>0)continue;let tgt=null,td=g.scav?250:(g.act==='defend'||g.threatT>now)?255:200;for(const z of Z){if(z.dormant)continue;const d=dist(g,z);if(d<td&&los(g.x,g.y,z.x,z.y)){td=d;tgt=z}}
    if(tgt){g.gunCond=Math.max(0,(g.gunCond==null?100:g.gunCond)-.8);const wn=Math.max(0,(55-g.gunCond)/55);g.aim=Math.atan2(tgt.y-g.y,tgt.x-g.x);g.shotT=now;g.cd=(g.scav?1.3:1.6)*(.85+Math.random()*.3)*(1+wn*.8);sfx(GUNS[g.gun]&&GUNS[g.gun].falloff?'shotgun':'rifle',.9,g.x,g.y);{const m=folkMuzzle(g,g.aim);flashes.push({x:m[0],y:m[1],l:.08})}NPC_SHOT=g;try{hitscan(g.x,g.y,g.aim+(Math.random()-.5)*(td/900)*(1+wn*1.5),260,npcDmg(g),false,g)}finally{NPC_SHOT=null}}else g.cd=.3}
  updStairs();keptTick(dt);
  for(const e of [P,...Z,...G]){const m=Math.hypot(e.x-e.lx,e.y-e.ly);e.walk+=m;e.moving=m>.2;e.lx=e.x;e.ly=e.y;e.rs=(e.rs||0)*.8+m/Math.max(dt,1e-4)*.2;e.running=e.rs>185}
  for(let i=parts.length-1;i>=0;i--){const p=parts[i];p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=.9;p.vy*=.9;if((p.l-=dt)<=0)parts.splice(i,1)}
  for(const arr of [tracers,flashes])for(let i=arr.length-1;i>=0;i--)if((arr[i].l-=dt)<=0)arr.splice(i,1);
  for(let i=floats.length-1;i>=0;i--){floats[i].y-=18*dt;if((floats[i].l-=dt)<=0)floats.splice(i,1)}
  for(let i=rings.length-1;i>=0;i--){const r=rings[i];r.r+=r.max*dt*1.6;r.l-=dt*1.6;if(r.l<=0)rings.splice(i,1)}
  shake*=.86;if(dayFade>0)dayFade-=dt}

