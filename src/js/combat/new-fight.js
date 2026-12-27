// ---------- the new fight (a test): a few big moments instead of trading blows ----------
// Only used while NF.on is true: in the practice spot (F2), or everywhere with the switch beside it. The old rules in attacks.js and hit-reactions.js are untouched.
// What one of them does, in z.nf.s:
//   close   coming at you, arms down
//   wait    hanging back just out of reach, a beat of uneven length, so you cannot swing to a rhythm
//   tell    it commits. Both arms high = a swipe. Both arms out = a grab. It cannot be knocked out of a swipe
//   strike  the lunge itself. Its line is fixed when it starts
//   open    it missed, or was shoved out of a grab: bent over, nothing between you and it
//   ring    another has its turn; this one works round behind you
// The answers: step back from a swipe. Shove a grab (stepping straight back is not enough, it reaches). Then a full swing while it is open.
const NF={on:false,all:false,turn:null,free:0,kx:0,ky:0,settle:0};
const NF_CFG={speed:98,run:175,patience:3.2,reach:58,wait:[.12,.75],waitOdds:.55,
  swipe:{tell:.8,again:.75,twice:.16,lock:.24,fly:.2,go:235,hit:27,arc:.95,open:1.5,dmg:18},
  grab:{tell:.88,lock:.1,fly:.3,go:330,hit:25,arc:.8,open:1.35,shoved:1.75},
  guard:.34,ring:128,gap:.4,gapMany:.95,chargeMul:.62,wary:5,
  // footing: how fast you can move, facing one of them close to. Set back or sideways you shuffle; a swing plants you
  feet:{near:135,fwd:.8,side:.42,back:.34,hold:.3,swing:[.2,0,0,0,.18],settle:.15},step:{speed:400,dur:.18,iframe:.24,cost:14,cd:.6,settle:.2},heavy:{follow:1.35,recover:1.5,lunge:24}};
const nfFits=z=>NF.on&&z.tgt===P&&z.state==='chase'&&!z.crawler&&!z.limp&&z.kind!=='brute'&&!z.weapon&&!z.up;
function nfSet(z,s,t,k){const n=z.nf||(z.nf={});n.s=s;n.t=n.d=t||0;if(k)n.k=k;n.hit=false;if(s!=='tell'&&s!=='strike'){z.atk=0;z.atkK=null}}
function nfFace(z,k){z.dir+=angDiff(Math.atan2(P.y-z.y,P.x-z.x),z.dir)*Math.min(1,k)}
// true while this has charge of it
function nfMind(z,dt){
  if(!nfFits(z)||P.dead){if(z.nf){z.nf=null;if(NF.turn===z)NF.turn=null}return false}
  const dx=P.x-z.x,dy=P.y-z.y,d=Math.hypot(dx,dy),clear=d<330&&los(z.x,z.y,P.x,P.y)&&wayClear(z.x,z.y,P.x,P.y,2);
  if(!clear&&!(z.nf&&(z.nf.s==='strike'||z.nf.s==='open'||z.nf.s==='tell'))){if(NF.turn===z)NF.turn=null;z.nf=null;return false}
  if(!z.nf)nfSet(z,'close');const n=z.nf,C=NF_CFG,sp=C.speed*clamp(z.spd,.72,1.25)*(1+.14*(1-daylight()));z.lastSeen=now;z.lk={x:P.x,y:P.y};z.path=[];z.grabT=0;n.t-=dt;
  if(NF.turn&&(!Z.includes(NF.turn)||!NF.turn.nf||NF.turn.grabbing))NF.turn=null;
  if(n.s==='close'||n.s==='wait'||n.s==='ring'){const side=Math.abs((P.vx||0)*dy-(P.vy||0)*dx)/Math.max(1,d);n.circ=clamp((n.circ||0)+(side>60&&d<150?dt:-dt*.8),0,2.5);
    // one at a time. Whoever is behind you when it is free takes it first
    if(!NF.turn&&now>NF.free&&!P.grabs.length&&d<150){const near=Z.filter(o=>o.nf&&['close','wait','ring'].includes(o.nf.s)&&!(o.stun>0)&&Math.hypot(o.x-P.x,o.y-P.y)<150);
      NF.turn=near.sort((a,b)=>(nfBehind(b)?1:0)-(nfBehind(a)?1:0)||(a.nf.last||0)-(b.nf.last||0))[0]||z;if(NF.turn.nf.s==='ring')nfSet(NF.turn,'close')}
    if(NF.turn!==z&&d<170){if(n.s!=='ring')nfSet(z,'ring');
      const back=P.aim+Math.PI,me=Math.atan2(-dy,-dx),a=me+clamp(angDiff(back+((z.id%3)-1)*.7,me),-.6,.6),tx=P.x+Math.cos(a)*C.ring,ty=P.y+Math.sin(a)*C.ring;if(Math.hypot(tx-z.x,ty-z.y)>8)steer(z,tx,ty,sp*.72,dt);nfFace(z,dt*8);return true}
    if(n.s==='ring')nfSet(z,'close');
    if(n.s==='wait'){nfFace(z,dt*7);if(d>C.reach+44){nfSet(z,'close');return true}
      if(d<z.r+P.r+16)moveCircle(z,-dx/d*46*dt,-dy/d*46*dt,true);else{const s=(z.id&1?1:-1)*24*dt;moveCircle(z,-dy/d*s,dx/d*s,true)}
      if(n.t<=0)nfTell(z);return true}
    if(d>C.reach){n.far=(n.far||0)+dt;   // you cannot walk backwards for ever: sooner or later it breaks into a run
      steer(z,P.x,P.y,n.far>C.patience&&d<200?C.run:sp,dt);nfFace(z,dt*6);return true}
    nfFace(z,dt*8);if(!n.waited&&Math.random()<C.waitOdds){n.waited=1;nfSet(z,'wait',C.wait[0]+Math.random()*(C.wait[1]-C.wait[0]))}else nfTell(z);return true}
  const K=C[n.k];
  if(n.s==='tell'){if(n.t>K.lock)nfFace(z,dt*(n.k==='grab'?9:7));else if(n.a==null){const q=(K.lock+K.fly*.7)*clamp((n.circ||0)/.8-.35,0,1);n.circ=0;n.a=z.dir=Math.atan2(P.y+(P.vy||0)*q-z.y,P.x+(P.vx||0)*q-z.x)}   /* it goes for where you will be: only if you have been walking circles round it. Stepping aside when it winds up is a fair answer */
    if(d>z.r+P.r+14)moveCircle(z,dx/d*(n.k==='grab'?46:12)*dt,dy/d*(n.k==='grab'?46:12)*dt,true);
    if(n.t<=0){const a=n.a==null?z.dir:n.a;nfSet(z,'strike',K.fly);n.a=a;z.dir=a;sfx(n.k==='grab'?'whoosh':'swing',1,z.x,z.y);sfx('zstep',.8,z.x,z.y)}return true}
  if(n.s==='strike'){moveCircle(z,Math.cos(n.a)*K.go*dt,Math.sin(n.a)*K.go*dt,true);const e=Math.hypot(P.x-z.x,P.y-z.y),off=Math.abs(angDiff(Math.atan2(P.y-z.y,P.x-z.x),n.a));
    if(!n.hit&&e<K.hit+4&&off<K.arc&&!(P.iframe>0)&&los(z.x,z.y,P.x,P.y)){n.hit=true;const a=Math.atan2(P.y-z.y,P.x-z.x);NF.free=now+(nfMany()?C.gapMany:C.gap);n.last=now;n.waited=0;
      if(n.k==='grab'){NF.turn=null;nfSet(z,'close');n.a=null;startGrab(z);return true}
      HITBY='swipe';hurtPlayer(zDmg(z,K.dmg),a,false,'normal');HITBY=null;hitStop=Math.max(hitStop,.11);shake=Math.max(shake,5);nfKick(a,17);sfx('bash',.6);sfx('thud',1);cancelCharge();P.dodge={t:0,dur:.17,vx:Math.cos(a)*215,vy:Math.sin(a)*215};P.stag=now+.34;if(ARENA.on)ARENA.hurt++;nfSet(z,'open',.42);n.solid=1;n.a=null;n.twice=0;return true}
    if(n.t<=0){if(n.twice){n.twice=0;const a=z.dir;nfSet(z,'tell',C.swipe.again,'swipe');n.a=null;z.dir=a;sfx('snarl',1.1,z.x,z.y)}else nfMissed(z,K.open)}return true}
  if(n.s==='open'){const u=n.t/n.d;if(u>.72&&!n.solid)moveCircle(z,Math.cos(z.dir)*62*dt,Math.sin(z.dir)*62*dt,true);   // it goes on past you
    if(n.t<=0){n.solid=0;n.last=now;n.waited=0;NF.turn=NF.turn===z?null:NF.turn;NF.free=now+(nfMany()?C.gapMany:C.gap);nfSet(z,'close')}return true}
  return true}
const nfMany=()=>Z.filter(o=>o.nf).length>1;
const nfBehind=z=>Math.abs(angDiff(Math.atan2(z.y-P.y,z.x-P.x),P.aim))>1.7;
function nfTell(z){const n=z.nf;let k=Math.random()<.55?'swipe':'grab';if(n.k===k&&n.same>=2)k=k==='swipe'?'grab':'swipe';n.same=n.k===k?(n.same||0)+1:1;nfSet(z,'tell',NF_CFG[k].tell,k);n.a=null;n.twice=k==='swipe'&&Math.random()<NF_CFG.swipe.twice?1:0;n.far=0;z.atkTarget=P;
  if(k==='swipe')sfx('snarl',1.1,z.x,z.y);else{sfx('groan',1,z.x,z.y);sfx('zstep',.8,z.x,z.y)}}
function nfMissed(z,t){const n=z.nf;nfSet(z,'open',t);n.solid=0;n.a=null;sfx('zstep',1,z.x,z.y);sfx('thud',.35,z.x,z.y)}
const nfOpen=z=>!!(z.nf&&z.nf.s==='open'&&!z.nf.solid);
// F. A grab is thrown wide open. An arm already coming down is not stopped by it. Otherwise it only buys a step
function nfShove(z,a){const n=z.nf;if(!n)return false;
  if(n.k==='grab'&&(n.s==='tell'||n.s==='strike')){nfMissed(z,NF_CFG.grab.shoved);z.dir=a+Math.PI;moveCircle(z,Math.cos(a)*22,Math.sin(a)*22,true);z.flinchA=a;z.snapT=now+.22;hitStop=Math.max(hitStop,.08);shake=Math.max(shake,4);sfx('shove',1,z.x,z.y);sfx('zhurt',1,z.x,z.y);return true}
  if(n.s==='tell'||n.s==='strike'){sfx('thud',.4,z.x,z.y);return true}
  moveCircle(z,Math.cos(a)*(n.s==='open'?10:26),Math.sin(a)*(n.s==='open'?10:26),true);if(n.s==='close'||n.s==='wait')nfSet(z,'wait',.35+Math.random()*.3);sfx('shove',.6,z.x,z.y);return true}
// a blow landing. true: it was dealt with here
function nfHit(z,w,a,weak,h){if(!NF.on||!(z.nf||isDown(z)&&z.nfWas))return false;const wt=(MELEE[w.id]||w).weight||1.5,heavy=wt>=2,chg=weak?0:h.chg||0,full=chg>=.75,head=aimedPart(z)==='head',down=isDown(z),open=down||nfOpen(z),held=z.grabbing,wear=meleeWear(w);if(wear.broken)return true;
  let dmg,fell=false,big=false,rock=false;
  if(down){dmg=full||!heavy&&chg>.3?z.hp+1:w.dmg*1.3}
  else if(open){big=true;if(heavy){if(full&&head)dmg=z.hp+1;else if(full){dmg=z.maxHp*.72;fell=true}else dmg=w.dmg*(h.quick?.8:1.3)}
    else dmg=z.maxHp*(full?.4:h.quick?.13:.22)*(head?1.3:1)*clamp(w.dmg/15,.6,1.5)}
  else if(full&&heavy&&z.nf&&['close','wait','ring'].includes(z.nf.s)&&!(z.wary>now)){big=true;dmg=z.maxHp*.3;rock=true}   // a full swing as it walks in: that lands. It is warier after
  else dmg=w.dmg*(h.quick?.45:1+chg*.6)*NF_CFG.guard;                       // on its guard: it hardly notices, and it does not stop
  dmg*=(weak?.5:1)*wear.dmg;const kill=dmg>=z.hp,n=z.nf,keep=n&&{...n},st=z.stun;
  if(big||down)meleeImpactFeedback(w,z,z.hp,dmg,false,Math.max(chg,.4));else{sfx('thunk',.45,z.x,z.y);z.flashT=now+.05;hitStop=Math.max(hitStop,.025);shake=Math.max(shake,1.5)}
  if(big&&kill)hitStop=Math.max(hitStop,.13);if(held)releaseGrab(z);
  if(w.bleed&&big)z.bleed=Math.min(12,(z.bleed||0)+w.bleed*.5);
  {const m=down?.5:big?(heavy?1:.45):.28,fr2=heavy?(big?.1+.07*chg:.05):big?.06:.035;hitStop=Math.max(hitStop,kill?fr2+.05:fr2);nfKick(a,(heavy?17:8)*m*(kill?1.3:1));if(heavy&&(big||down)){sfx('bash',.8,z.x,z.y);sfx('thud',1,z.x,z.y);sfx('crunch',.7,z.x,z.y)}}
  hitZ(z,dmg,a,big&&heavy?8:0);if(!Z.includes(z))return true;z.stun=held?.5:st;z.nf=keep||null;z.nfWas=1;if(z.nf)z.nf.t=n?n.t:0;
  if(!big&&!down){z.snapT=0}else z.flinchA=a;
  if(!down){const k=big?(heavy?270:110):heavy?85:30;z.kx=Math.cos(a)*k;z.ky=Math.sin(a)*k}
  if(rock&&z.nf){z.wary=now+NF_CFG.wary;nfSet(z,'open',.75);z.nf.k='grab';z.nf.solid=1}
  if(fell){if(NF.turn===z)NF.turn=null;NF.free=now+.5;z.nf=null;knockDown(z,2.7);z.lieA=Math.cos(a)>=0?-Math.PI/2:Math.PI/2;sfx('thud',1,z.x,z.y);hitStop=Math.max(hitStop,.17);shake=Math.max(shake,5)}
  return true}
// ---- weight. What makes it a fight and not a dance: your feet are set, a step is one step, and a blow moves whoever it lands on, and the picture with it
function nfFeet(mx,my,sprint){if(!NF.on)return 1;const F=NF_CFG.feet;if(P.atk)return F.swing[P.atk.stage];if(NF.settle>now)return F.settle;if(P.charge)return F.hold;if(sprint)return 1;
  if(!(mx||my)||!Z.some(z=>z.nf&&Math.hypot(z.x-P.x,z.y-P.y)<F.near))return 1;const c=(mx*Math.cos(P.aim)+my*Math.sin(P.aim))/Math.hypot(mx,my);return c>0?F.side+(F.fwd-F.side)*c:F.side+(F.back-F.side)*-c}
const nfKick=(a,k)=>{NF.kx+=Math.cos(a)*k;NF.ky+=Math.sin(a)*k*.7};
function nfCam(){const x=NF.kx,y=NF.ky,t=performance.now(),k=Math.pow(.8,Math.min(6,(t-(NF.ct||t))/16.7));NF.ct=t;NF.kx*=k;NF.ky*=k;if(Math.abs(NF.kx)+Math.abs(NF.ky)<.2)NF.kx=NF.ky=0;return[x,y]}
// how it stands. Arms up is a swipe, arms out is a grab, and coming at you is neither
function nfPose(z){const n=z.nf;if(!NF.on||!n||z.grabbing||z.stun>0||z.downT>0)return null;const u=n.d>0?1-clamp(n.t/n.d,0,1):1;
  if(n.s==='tell')return n.k==='swipe'?{id:'hoe',up:'ah',o:{shout:1,ang:-5}}:{id:'fists',up:'pj',o:{shout:1,sink:3}};
  if(n.s==='strike')return n.k==='swipe'?{id:'hammer',up:'hs',o:{shout:1}}:{id:'fists',up:'pj',leg:4,o:{shout:1,ang:8}};
  if(n.s==='open')return n.k==='swipe'?{id:'hammer',up:'hf',o:{sink:2,hy:u*8%2<1?1:0}}:{id:'hoe',up:'af',o:{sink:2,hy:u*8%2<1?1:0}};
  return{id:'fists',up:null,leg:z.moving?1+Math.floor(z.walk/ZED_CFG.run)%8:0,o:{hy:1,stoop:1}}}
function nfLean(z){const n=z.nf;if(!NF.on||!n||z.grabbing||z.stun>0)return null;const u=n.d>0?1-clamp(n.t/n.d,0,1):1,c=Math.cos(z.dir),s=Math.sin(z.dir);
  if(n.s==='tell'){const b=-(n.k==='swipe'?7:9)*Math.sin(Math.min(1,u*2.2)*Math.PI/2),j=n.k==='grab'?Math.round(Math.sin(now*46+z.id)):u>.6?Math.round(Math.sin(now*60)):0;return[c*b+j,s*b*.5]}
  if(n.s==='strike')return[c*8,s*4];if(n.s==='open'&&!n.solid)return[c*4+Math.sin(now*9)*2,s*2];return null}

// ---------- the practice spot: one fight, over and over ----------
// Your game is put aside when you go in and handed back exactly as it was when you leave. Nothing is saved while you are here.
const ARENA={on:false,n:1,w:'shovel',snap:null,over:0,won:0,lost:0,hurt:0,at:null,txt:'',old:false};
function arenaSpot(){const ok=(x,y)=>{for(let j=-11;j<=11;j++)for(let i=-15;i<=15;i++){const k=idx(x+i,y+j);if(!passZ(x+i,y+j)||bIdx[k]>=0||TALL[k]||map[k]!==T.GROUND)return false}return true};for(let y=1100;y<1430;y+=5)for(let x=720;x<1600;x+=7)if(ok(x,y))return[x,y];return[988,1249]}
function arenaGo(){if(P.dead)return;if(!ARENA.on){if(P.lvl)return msg('Come downstairs first.');ARENA.snap=JSON.stringify(buildSave());ARENA.on=true;ARENA.won=ARENA.lost=0;ARENA.at=ARENA.at||arenaSpot();ARENA.god=CHEAT.god;ARENA.frz=CHEAT.freeze}
  NF.on=!ARENA.old;CHEAT.god=CHEAT.freeze=CHEAT.ghost=false;folkReady('hoe');folkReady('hammer');arenaRound()}
function arenaRound(){const [ax,ay]=ARENA.at;for(const z of [...P.grabs])releaseGrab(z);Z.length=0;ZFALL.length=0;if(FOL.z)folReset();parts.length=floats.length=msgs.length=0;NF.turn=null;NF.free=now+.3;
  for(let i=items.length-1;i>=0;i--)if(Math.hypot(items[i].x/TS-ax,items[i].y/TS-ay)<26)items.splice(i,1);
  for(let y=Math.floor((ay-22)*TS/FCS);y<=Math.floor((ay+22)*TS/FCS);y++)for(let x=Math.floor((ax-26)*TS/FCS);x<=Math.floor((ax+26)*TS/FCS);x++){const h=FCH[y*FCX+x];if(h&&(h.log.length||h.pend&&h.pend.length)){h.g=h.c=null;h.job=null;h.log=[];h.pend=[]}}   // clean ground each time
  Object.assign(P,{x:ax*TS+16,y:ay*TS+16,lx:ax*TS+16,ly:ay*TS+16,hp:100,st:100,stMax:100,stDelay:0,tired:false,wounds:[],fev:null,atk:null,charge:null,dodge:null,downT:0,stumble:0,stag:0,shoveT:0,shoveCd:0,cd:0,action:null,hunger:0,thirst:0,crouch:false,stowed:false,drawT:0,slot:0,iframe:0,kdImm:0,hurt:0,lampOn:false,grime:.1,dirty:0,sick:0,cold:0,vinj:0,fightT:-99,blocking:false});
  W[0]=makeMelee(ARENA.w);W[0].owned=true;clock=13;wxSet('clear',9999);FOL.next=now+999;ARENA.over=0;ARENA.hurt=0;ARENA.txt='';
  for(let i=0;i<ARENA.n;i++){const a=(Math.random()-.5)*1.4+(i?Math.PI*.55*i:0),L=Z.length;newZombie(P.x+Math.cos(a)*230,P.y+Math.sin(a)*150);const z=Z[L];if(!z)continue;Object.assign(z,{kind:'walker',profile:'standard',weapon:null,hp:80,maxHp:80,spd:.92+Math.random()*.14,dmgM:.95,r:12,sc:1,style:'',lucid:false,arena:1,state:'chase',tgt:P,lastSeen:now,lk:{x:P.x,y:P.y},heavyRes:1});z.zx.oneArm=false;z.dir=Math.PI}refreshCombatState()}
function arenaLeave(){if(!ARENA.on)return;const s=JSON.parse(ARENA.snap);ARENA.on=false;ARENA.snap=null;NF.on=NF.all;for(const z of [...P.grabs])releaseGrab(z);Z.length=0;ZFALL.length=0;CHEAT.god=ARENA.god;CHEAT.freeze=ARENA.frz;applySave(s)}
function arenaEnd(won){if(ARENA.over)return;ARENA.over=now+(won?1.7:1.5);ARENA[won?'won':'lost']++;ARENA.txt=won?(P.hp<99.5?`Won, with ${Math.round(P.hp)} health left.`:'Won. Not a scratch.'):'It got you.'}
function arenaTick(){if(!ARENA.on)return;for(let i=Z.length-1;i>=0;i--)if(!Z[i].arena)Z.splice(i,1);clock=13;P.hunger=P.thirst=0;if(!ARENA.over&&!Z.length)arenaEnd(true);if(ARENA.over&&now>ARENA.over)arenaRound();
  if(Math.hypot(P.x/TS-ARENA.at[0],P.y/TS-ARENA.at[1])>24)arenaRound()}
function arenaDied(){if(!ARENA.on)return false;P.hp=1;for(const z of [...P.grabs])releaseGrab(z);for(const z of Z){z.nf=null;z.stun=9}cancelMeleeAttack();P.charge=null;P.downT=now+3;P.downAt=now;sfx('die');arenaEnd(false);return true}
addEventListener('keydown',e=>{if(!ARENA.on||!running||tableOpen()||e.repeat)return;if(e.code==='KeyT')arenaRound();else if(e.code==='KeyY'){ARENA.w=ARENA.w==='shovel'?'knife':'shovel';arenaRound()}else if(e.code==='KeyU'){ARENA.n=ARENA.n===1?2:1;arenaRound()}else if(e.code==='KeyO'){ARENA.old=!ARENA.old;NF.on=!ARENA.old;arenaRound()}});
function arenaHUD(){if(!ARENA.on)return;const L=ARENA.old?'OLD FIGHT, to compare':'Arms up: '+kn('dodge')+' to step.   Arms out: shove ('+kn('shove')+').   When it misses: hold, then swing.',k='T again   ·   Y '+(ARENA.w==='shovel'?'knife':'shovel')+'   ·   U '+(ARENA.n===1?'two of them':'just one')+'   ·   O '+(ARENA.old?'new':'old')+' fight   ·   F2 leave';
  ctx.font=F(600,16);const w=Math.max(ctx.measureText(L).width,ctx.measureText(k).width)+44;panel(VW/2-w/2,128,w,66);text(L,VW/2,154,'#d8cfbd',600,16,'center');text(k,VW/2,179,'#958c7c',400,14,'center');text(`Won ${ARENA.won}   Lost ${ARENA.lost}`,VW/2,216,'#958c7c',400,14,'center');if(ARENA.txt)text(ARENA.txt,VW/2,VH/2-110,'#e6c870',700,24,'center')}
