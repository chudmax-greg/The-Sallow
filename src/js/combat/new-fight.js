// ---------- the new fight (a test): one of them, a shovel, and three answers ----------
// Only used while NF.on is true, in the practice spot (F2). The old rules in attacks.js and hit-reactions.js are untouched.
// What it does, in z.nf.s:
//   close   coming at you, arms down
//   wait    a beat of uneven length just out of reach
//   tell    winding up. ALWAYS the same length for a given attack (NF_CFG.warn): vary the beats between, never this
//   strike  the blow. Its line is fixed before it starts
//   open    it missed and you are beside it: the opening. Head in the first moment kills, legs cripple, a shove buys room
//   reel    thrown by a blow, or getting its balance back
//   held    it has hold of you
// Attacks: slam = both arms up, a narrow line, go either side. sweep = ONE arm up, covers that whole side, go the other way.
//   low = the crawling one rears up and throws itself along the ground. grab = arms straight out: only ever an answer to your mistake.
// No roll makes you untouchable. A miss is a miss because you were not there.
const NF={on:false,lock:null,tap:0,spent:false,want:null,wantF:0,lurch:null,kx:0,ky:0,settle:0,jab:-9};
const NF_CFG={speed:98,run:175,rush:155,patience:3,reach:62,warn:1.15,raisedWind:.5,jab:.8,follow:86,reachGo:345,lock:.4,crawlLock:.4,dodgeLock:.3,sharp:.36,gap:[.1,.65],gapWild:[.05,1.35],wild:.35,twice:0,wary:.45,
  slam:{fly:.2,go:230,front:44,half:21,open:2.1,dmg:28},
  sweep:{fly:.2,go:215,front:44,near:13,far:28,step:310,open:2.1,dmg:28},
  low:{fly:.28,go:330,front:32,half:19,open:2.1,dmg:24},
  grab:{fly:.26,go:235,front:30,half:26,open:.7,pounce:.7,leap:400},
  crawl:36,crawlReach:104,headAt:.34,far:.55,
  hurt:{body:.29,head:.36,leg:.2,first:.24,walk:.11,jab:.03,again:.2,down:.3},full:.6,reel:1.6,reelWalk:1,floor:1.9,shoved:1.5,
  chargeMul:.62,feet:{near:140,fwd:.8,side:.42,back:.48,raised:.75,swing:[.2,0,0,0,.18],settle:.15},
  dodge:{speed:440,dur:.2,cost:24,cd:.12,settle:.1,keep:.38},heavy:{follow:1.35,recover:1.5,landed:.45,lunge:24,quick:.55}};
const nfFits=z=>NF.on&&z.arena&&z.tgt===P&&z.hp>0;
function nfSet(z,s,t,k){const n=z.nf||(z.nf={});n.s=s;n.t=n.d=t||0;if(k)n.k=k;n.hit=false;z.atk=0;z.atkK=null;z.lunge=null}
function nfFace(z,k){z.dir+=angDiff(Math.atan2(P.y-z.y,P.x-z.x),z.dir)*Math.min(1,k)}
const nfWild=z=>z.hp<z.maxHp*NF_CFG.wild;
// which way it is drawn. A raised arm is on the side the picture has it: right for 0-4, left for 5-7. The blow goes by the picture, not the other way round
function nfDir8(z,d){const n=z.nf;if(NF.on&&n&&n.tw>now&&(n.s==='close'||n.s==='wait'||n.s==='open'))return(d+(n.ts>0?2:6))%8;if(!NF.on||!n||n.k!=='sweep'||z.zx.oneArm||n.s!=='tell'&&n.s!=='strike'&&n.s!=='open')return d;return n.side>0?(d<5?d:d===5?4:d===7?0:4):(d>4?d:d===4||d===3?5:d===2?6:7)}
// true while this has charge of it
function nfMind(z,dt){
  if(!nfFits(z)||P.dead){z.nf=null;return false}
  if(!z.nf)nfSet(z,'close');const n=z.nf,C=NF_CFG,T=nfSense(z,dt),dx=T.x-z.x,dy=T.y-z.y,d=Math.hypot(dx,dy)||1,hf=z.hp/z.maxHp,slow=(z.nfLimp?.58:1)*(hf<.3?.78:hf<.6?.9:1),mad=z.nfThroat>0,sp=z.crawler?C.crawl*(mad?1.5:1):mad?WHEAD.run*slow:C.speed*clamp(z.spd,.85,1.1)*slow*(z.nfLag>now?.45:1)*(z.nfBlind?.6:z.nfDaze>now?.75:1),reach=z.crawler?C.crawlReach:C.reach;
  if(mad&&(z.nfThroat-=dt)<=0){z.nfThroat=0;sfx('zhurt',1,z.x,z.y);killZ(z,z.dir);return true}
  if(z.nfLag>now&&(n.s==='close'||n.s==='wait')){n.t=Math.max(n.t,z.nfLag-now);n.rush=0}
  z.state='chase';z.lastSeen=now;z.lk={x:P.x,y:P.y};z.path=[];z.grabT=0;z.stun=0;n.t-=dt;
  if(n.px||n.py){moveCircle(z,n.px*dt,n.py*dt,true);const k=Math.pow(.86,dt*60);n.px*=k;n.py*=k;if(Math.abs(n.px)+Math.abs(n.py)<4)n.px=n.py=0}
  if(n.tw>now&&n.s==='close')dt*=.45;
  if(ARENA.over){nfFace(z,dt*4);n.s='wait';return true}
  if(n.s==='held'){const a=Math.atan2(-dy,-dx);nfThrow(z,a,520,1.9);n.steady=2;return true}
  if(n.s==='close'){n.far=(n.far||0)+dt;if(P.charge&&P.charge.t>=P.charge.full&&d<112&&!z.crawler&&(n.held||0)<nfWary(n)&&!P.tired){n.held=(n.held||0)+dt;nfFace(z,dt*6);const s=(z.id&1?1:-1)*26*dt;moveCircle(z,-dy/d*s,dx/d*s,true);return true}if(d>reach){{const w=z.nfDaze>now?Math.sin(now*2.3+z.id)*46:0;steer(z,T.x-dy/d*w,T.y+dx/d*w,z.crawler||mad||z.nfBlind?sp:n.far>C.patience?C.run*slow:n.rush?C.rush*slow:sp,dt)}nfFace(z,dt*6);return true}
    if(z.nfBlind&&!T.heard){nfFace(z,dt*2);z.dir+=Math.sin(now*1.7+z.id)*dt*1.6;return true}const g=mad?WHEAD.gap:nfWild(z)||z.nfWise?C.gapWild:C.gap;const hot=n.rush;n.rush=0;nfSet(z,'wait',hot?.08:g[0]+Math.random()*(g[1]-g[0]));return true}
  if(n.s==='wait'){nfFace(z,dt*(z.nfBlind?3:7));if(z.nfBlind&&!T.heard){nfSet(z,'close');return true}if(d>reach+(P.charge?52:34)){nfSet(z,'close');return true}
    // a raised shovel makes it think twice, for a while. Your arms tire first
    if(P.charge&&P.charge.t>=P.charge.full&&n.held<nfWary(n)&&!z.crawler&&!P.tired){n.held+=dt;n.t=Math.max(n.t,.12);if(d<100)moveCircle(z,-dx/d*62*dt,-dy/d*52*dt,true);else{const s=(z.id&1?1:-1)*26*dt;moveCircle(z,-dy/d*s,dx/d*s,true)}return true}
    if(d>reach)steer(z,T.x,T.y,z.crawler||mad?sp:sp*1.2,dt);else if(d<38&&!z.crawler)moveCircle(z,-dx/d*40*dt,-dy/d*40*dt,true);
    if(nfBusy(z)){n.t=Math.max(n.t,.35);if(d<92)moveCircle(z,-dx/d*46*dt,-dy/d*46*dt,true);return true}if(n.t<=0&&d<=reach+4)nfTell(z);return true}
  const K=C[n.k];
  if(n.s==='tell'){const u=n.d-n.t;   // it follows you round until the last moment; but the moment you throw yourself clear, it is already going where you were
    if(n.a==null){nfFace(z,dt*9);if(z.crawler&&u>=C.crawlLock){n.a=z.dir}else if(n.t<=C.lock){const q=z.nfBlind?0:C.lock+K.fly*.6;n.a=Math.atan2(T.y+(P.vy||0)*q-z.y,T.x+(P.vx||0)*q-z.x);if(d>reach+50)n.a=Math.atan2(dy,dx);if(z.nfDaze>now)n.a+=(n.dr||1)*WHEAD.drift}}
    else z.dir+=angDiff(n.a,z.dir)*Math.min(1,dt*14);
    if(d>40&&n.a==null&&!z.crawler){const v=d>66?C.follow*slow:14;moveCircle(z,dx/d*v*dt,dy/d*v*dt,true)}
    if(!n.set&&u>n.d*.55){n.set=1;if(!z.crawler)sfx('zstep',.9,z.x,z.y)}
    if(n.t<=0){const a=n.a==null?z.dir:n.a;nfSet(z,'strike',K.fly);n.go=z.crawler||n.k==='grab'?K.go:clamp((((P.x-z.x)*Math.cos(a)+(P.y-z.y)*Math.sin(a))-26)/K.fly,K.go,C.reachGo);n.a=a;z.dir=a;sfx(n.k==='sweep'?'swing':'swingH',1.2,z.x,z.y);if(n.k==='low')nfRec('drag',{at:.1,len:.35,v:.5,rate:1.3},z)}return true}
  if(n.s==='strike'){const go=n.go||K.go;moveCircle(z,Math.cos(n.a)*go*dt,Math.sin(n.a)*go*dt,true);if(n.k==='sweep'&&!n.hit&&!n.wide){const q=n.side,sd=(-(P.x-z.x)*Math.sin(n.a)+(P.y-z.y)*Math.cos(n.a))*q;if(sd>16)moveCircle(z,-Math.sin(n.a)*q*Math.min(K.step*dt,sd-16),Math.cos(n.a)*q*Math.min(K.step*dt,sd-16),true)}      // you went the side its arm is on: it steps into it and the arm really reaches you
    
    const ex=P.x-z.x,ey=P.y-z.y,f=ex*Math.cos(n.a)+ey*Math.sin(n.a),sd=(-ex*Math.sin(n.a)+ey*Math.cos(n.a))*(n.k==='sweep'?n.side:1);
    if(!n.hit&&f>-9&&f<K.front&&(n.k==='sweep'?sd>-K.near&&sd<K.far:Math.abs(sd)<K.half)&&los(z.x,z.y,P.x,P.y)){n.hit=true;nfLand(z,K);return true}
    if(n.t<=0)nfMissed(z,K);return true}
  if(n.s==='open'){const u=1-n.t/n.d;if(u<.16)moveCircle(z,Math.cos(z.dir)*50*dt,Math.sin(z.dir)*50*dt,true);if(n.t<=0)nfSet(z,'close'),n.far=0;return true}
  if(n.s==='reel'){if(n.t<n.d*.35)nfFace(z,dt*5);if(n.t<=0){n.far=0;nfSet(z,'close')}return true}
  return true}
// it does not walk under a raised weapon. The heavier it is the longer it hangs back, and each time you do it, longer. Your arms tire first
const nfWary=n=>0;
const nfBusy=z=>Z.some(o=>o!==z&&o.nf&&(o.nf.s==='tell'||o.nf.s==='strike'));
// where it takes you to be. A blinded one has only its ears: a step, a swing, a roll. Stand still, or creep, and it has lost you
function nfSense(z,dt){if(!z.nfBlind)return P;const e=z.nfEar||(z.nfEar={x:P.x,y:P.y,t:now,h:z.hear});if(z.hear&&z.hear!==e.h&&z.hear.src===P){e.h=z.hear;e.x=P.x;e.y=P.y;e.t=now}if(Math.hypot(P.x-z.x,P.y-z.y)<WHEAD.feel){e.x=P.x;e.y=P.y;e.t=now}e.heard=now-e.t<WHEAD.hearing;return e}
const nfLow=z=>z.dormant||z.downT>0||z.crawler,nfArmsUp=z=>!!z.nf&&(z.nf.s==='tell'||z.nf.s==='strike');
const nfLocked=()=>{const l=NF.lock;return l&&Z.includes(l.z)?l:null};
// the limb a swing let go of now will find: the next one, if it gets there before the blow does
const nfLockPart=C=>{const l=nfLocked();return l&&{z:l.z,part:l.t>=l.need-(C.durs[0]+C.durs[1])?l.part:l.old||l.part}};
// where a limb is on the picture, from its feet. The brackets go there, not to the cursor
function nfLimbAt(z,part,side){const sc=z.sc||1;if(nfLow(z))return[0,-7,30*sc,14];if(part==='head'){const [x,y]=nfHead(z);return[x*sc,y*sc,14*sc,14*sc]}if(part==='legs')return[0,-11*sc,22*sc,26*sc];if(part==='torso')return[0,-37*sc,22*sc,26*sc];
  const f=Math.cos(z.dir)>0?1:-1;if(nfArmsUp(z)&&!z.crawler)return z.nf.k==='slam'?[0,-74*sc,20*sc,16*sc]:[f*16*sc,-46*sc,16*sc,16*sc];return[(dir8(z.dir)%4===2?(side||1)*11:f*9)*sc,-40*sc,14*sc,20*sc]}
// the limb the cursor is pointing at: how high it is says which. What you have is easier to keep than to get
function nfPointed(z,cur,at){if(nfLow(z))return'torso';const sc=z.sc||1,k=WLOCK.slack,x=Math.abs(at?at.ax:mouse.wx-z.x)/sc,y=(at?at.ay:mouse.wy-z.y)/sc,hy=nfHead(z)[1],up=nfArmsUp(z),top=hy+7,low=-23;
  if(up&&z.nf.k==='slam'&&y<(cur==='arms'?-58:cur==='head'?-74:-66)&&x<30)return'arms';
  if(y<top+(cur==='head'?k:cur?-2:0))return'head';if(y>low+(cur==='legs'?-k:cur?4:0))return'legs';
  return cur==='arms'?(x>11&&x<52?'arms':'torso'):x>17&&x<46?'arms':'torso'}
function nfNear(l){const cx=mouse.wx,cy=mouse.wy,ca=Math.atan2(cy-(P.y-30),cx-P.x);let b=null,bs=1e9;for(const z of Z){if(z.hideUntil>now||z.hp<=0)continue;const mine=l&&l.z===z,d=Math.hypot(z.x-P.x,z.y-P.y);if(d>(mine?WLOCK.lose:WLOCK.keep))continue;
  const m=nfLow(z)?8:Math.min(66,Math.max(0,z.y-cy)),c=Math.hypot(cx-z.x,cy-(z.y-m)),o=Math.abs(angDiff(Math.atan2(z.y-P.y,z.x-P.x),ca));if(!mine&&c>WLOCK.grab&&o>WLOCK.cone)continue;
  const s=Math.min(c,WLOCK.grab+o*60+d*.1)-(mine?WLOCK.stay:0);if(s<bs){bs=s;b=z}}return b}
const nfOn=()=>mouse.aim;      // with the weapon down it only shows which one it would take
function nfLockTick(dt){const w=curW(),l=NF.lock;if(!w||w.type!=='melee'||P.dead||P.grabs.length||handsEmpty()||ARENA.over){NF.lock=null;return}
  const C=classOf(w.id),fix=p=>C.head===null&&p==='head'?'torso':p,side=z=>mouse.wx<z.x?-1:1;if(l)l.t+=dt;
  let z=nfNear(l);if(l&&z!==l.z&&Z.includes(l.z)&&l.z.hp>0&&Math.hypot(l.z.x-P.x,l.z.y-P.y)<WLOCK.lose&&nfOn()){if((l.zw=z?(l.zw||0)+dt:0)<WLOCK.zDwell)z=l.z}else if(l)l.zw=0;
  if(!z){NF.lock=null;return}
  if(!l||l.z!==z||nfOn()&&!l.on){NF.lock={z,part:fix(nfPointed(z)),ax:mouse.wx-z.x,ay:mouse.wy-z.y,old:null,side:side(z),t:1,need:0,on:nfOn(),w:0};if(nfOn())sfx('nf_lock',1);return}
  l.on=nfOn();if(nfLow(z)){l.part='torso';l.old=null;return}
  const ks=1-Math.exp(-dt/WLOCK.steady);l.ax+=(mouse.wx-z.x-l.ax)*ks;l.ay+=(mouse.wy-z.y-l.ay)*ks;   // the shake of a hand taken out
  const part=fix(nfPointed(z,l.part,l)),moved=l.sx==null?9:Math.hypot(mouse.sx-l.sx,mouse.sy-l.sy)/KS;
  if(part===l.part){l.w=0;l.sx=mouse.sx;l.sy=mouse.sy;if(part==='arms'&&Math.abs(mouse.wx-z.x)>9)l.side=side(z);return}
  if(moved<WLOCK.still)return;      // it moved, not you: the limb you had is still the one you have
  if(l.next!==part){l.next=part;l.w=0}if((l.w+=dt)<(part==='arms'||l.part==='arms'?WLOCK.armDwell:WLOCK.dwell))return;l.w=0;
  if(part===l.old&&l.t<l.need){l.old=l.part;l.oldSide=l.side;l.part=part;l.side=side(z);l.t=Math.max(0,l.need-l.t);return}   // changed your mind: back the way it came
  l.old=l.t>=l.need?l.part:l.old;l.oldSide=l.side;l.part=part;l.side=side(z);l.t=0;l.need=C.lock*(part==='head'?WLOCK.head:1);if(l.on)sfx('nf_lock',.6)}
// the crosshair jumps to the limb and rides on it, leaning a little the way your hand goes. The mouse itself is never moved
function nfCross(){const n=performance.now(),dt=Math.min(.05,(n-(NF.crT||n))/1000);NF.crT=n;const l=NF.on&&mouse.aim?nfLocked():null;let x=mouse.sx,y=mouse.sy;
  if(l){const q=nfLimbAt(l.z,l.part,l.side),lx=(l.z.x+q[0]-vX)*KS,ly=(l.z.y+q[1]-vY)*KS,c=WLOCK.cling,m=9*KS;x=lx+clamp((x-lx)*c,-m,m);y=ly+clamp((y-ly)*c,-m,m)}
  const r=NF.cr;if(!r||!l&&!r.on){NF.cr={dx:x-mouse.sx,dy:y-mouse.sy,on:!!l};return[x,y]}
  const k=1-Math.exp(-dt*(l?26:34));r.dx+=(x-mouse.sx-r.dx)*k;r.dy+=(y-mouse.sy-r.dy)*k;r.on=!!l||Math.abs(r.dx)+Math.abs(r.dy)>1.5;return[mouse.sx+r.dx,mouse.sy+r.dy]}
function nfTell(z,k){const n=z.nf;z.nfPushed=z.nfFolded=0;n.held=0;const arm=z.nfArm>0||z.zx.oneArm;k=k||(z.crawler?'low':arm?'sweep':P.tired?'grab':Math.random()<.5?'slam':'sweep');if(!z.crawler&&!arm&&k!=='grab'){if(n.lk===k&&n.same>=1)k=k==='slam'?'sweep':'slam';n.same=n.lk===k?(n.same||0)+1:0;n.lk=k}
  nfSet(z,'tell',NF_CFG.warn,k);n.a=null;n.far=0;n.set=0;n.quick=0;n.wide=0;n.rk='';n.sharp=0;n.brace=0;n.go=0;n.dr=Math.random()<.5?1:-1;
  if(k==='sweep'&&z.zx.oneArm)n.side=1;else if(k==='sweep'){const d=dir8(z.dir);n.side=d===0||d===4?(Math.random()<.5?1:-1):d<4?1:-1}
  sfx('nf_'+k,1.9,z.x,z.y);if(k==='low')nfRec('drag',{at:1,len:.7,v:.45,rate:.8},z)}
function nfLand(z,K){const n=z.nf,a=Math.atan2(P.y-z.y,P.x-z.x);NF.want=null;
  if(n.k==='grab'){nfSet(z,'held');P.stumble=0;startGrab(z);ARENA.grabs++;return}
  HITBY='swipe';hurtPlayer(K.dmg*(z.nfArm>0||z.zx.oneArm?.65:1)*(z.kind==='brute'?1.4:1),a,false,'normal');HITBY=null;hitStop=Math.max(hitStop,.1);shake=Math.max(shake,5);nfKick(a,15);nfThud(1,P);ARENA.hurt++;const mid=P.atk&&P.atk.chg>=NF_CFG.full&&P.atk.stage<3;if(!mid){cancelCharge();cancelMeleeAttack()}      /* already swinging: you take it, and so does it */
  if(!P.dead&&!ARENA.over){if(!mid)P.dodge={t:0,dur:.12,vx:Math.cos(a)*190,vy:Math.sin(a)*190};P.stag=now+(mid?0:.2)}nfSet(z,'reel',.65);n.steady=1}
function nfMissed(z,K){const n=z.nf,d=Math.hypot(P.x-z.x,P.y-z.y),off=Math.abs(angDiff(Math.atan2(P.y-z.y,P.x-z.x),n.a));sfx('zstep',1,z.x,z.y);sfx('thud',n.k==='slam'||n.k==='low'?.6:.25,z.x,z.y);
  if(nfWild(z)&&!z.crawler&&n.k!=='grab'&&!n.again&&Math.random()<NF_CFG.twice){n.again=1;nfTell(z);return}n.again=0;
  if(!n.wide&&d<104&&off>.55&&n.k!=='grab'||z.crawler&&d<110){const s=n.sharp;nfSet(z,'open',K.open+(s?.9:0));if(s){n.sharp=0;P.st=Math.min(P.stMax,P.st+NF_CFG.dodge.cost);P.stDelay=0;sfx('nf_sharp',1,z.x,z.y);nfKick(n.a||z.dir,7);shake=Math.max(shake,1.5)}return}
  nfSet(z,'reel',NF_CFG.far);n.steady=1;n.rush=1}      // you backed off: it is on you again almost at once
const nfOpen=z=>!!(z.nf&&z.nf.s==='open'),nfHeadOn=z=>nfOpen(z)&&z.nf.d-z.nf.t<=.9;
// throw it: how far, and it goes over backwards as it goes
function nfThrow(z,a,v,t){const n=z.nf;nfSet(z,'reel',t);n.rk='';n.px=Math.cos(a)*v;n.py=Math.sin(a)*v;n.ha=a;n.steady=0;n.again=0;z.dir=a+Math.PI}
function nfShove(z,a){const n=z.nf;if(!NF.on||!n)return false;
  if(n.s==='open'||n.s==='reel'&&!n.steady){nfThrow(z,a,z.crawler?420:760,NF_CFG.shoved);sfx('shove',1,z.x,z.y);sfx('zhurt',1,z.x,z.y);hitStop=Math.max(hitStop,.05);nfKick(a,6);return true}
  if(n.s==='tell'&&n.k==='grab'){nfThrow(z,a,430,.8);n.steady=1;sfx('shove',1,z.x,z.y);return true}
  if(n.s==='tell'||n.s==='strike'){sfx('thud',.4,z.x,z.y);return true}   // an arm already on its way is not stopped by it
  n.px=Math.cos(a)*240;n.py=Math.sin(a)*240;if(n.s!=='reel')nfSet(z,'wait',.1+Math.random()*.3);sfx('shove',.7,z.x,z.y);return true}
// a blow landing. true: it was dealt with here. What it does to the zombie is the weapon's CLASS (weapon-classes.js)
function nfHit(z,w,a,weak,h){if(!NF.on||!z.arena)return false;if(z.grabbing)return true;if(!z.nf)nfSet(z,'close');
  const C=classOf(w.id),D=C.dmg,n=z.nf,was=n.s,full=!h.quick&&(h.chg||0)>=NF_CFG.full,down=z.downT>0,brute=z.kind==='brute',L=P.atk&&P.atk.lock&&P.atk.lock.z===z?P.atk.lock.part:null,part=full&&L?L:'torso',good=(MELEE[w.id].dmg||1)/(MELEE[C.ref].dmg||1);let m,leg=false,head=null;
  // the beat: its blow is on its way and has not landed
  const beat=full&&!down&&!n.brace&&(was==='tell'&&n.t<=WBEAT[part]||was==='strike'&&!n.hit),kneel=n.rk==='buckle'&&was==='reel',fold=n.rk==='fold'&&was==='reel',open=was==='open'||kneel||fold,win=beat||open,soft=open||was==='reel'&&n.steady!==1;
  if(was==='tell'&&!beat)n.brace=1;      // too soon: it has set itself, and there is no catching this one. Or you could stab away until you hit the beat by luck
  const some=clamp((h.chg||0)/NF_CFG.full,0,1);if(!full)m=h.quick?soft?D.flow:D.quick:D.quick+(D.walk-D.quick)*some;
  else if(down||z.crawler)m=L?brute?.6:9:down?D.down:open?.75:.5;                // on the ground, and you took your time over it: that is the end of it
  else if(part==='head'&&C.head){head=C.head;m=kneel||head==='crush'&&win?brute?.6:9:win?D.head:D.head*WPART.glance;if(!win)head=null}
  else if(part==='legs'){m=D.leg;leg=true}else if(part==='arms')m=D.arm;else m=soft?D.open:was==='tell'||was==='strike'?D.tell:D.walk*WPART.body;
  if(beat&&m<9)m*=WBEAT.mul;
  const share=z.kind==='brute'?95:z.maxHp,dmg=m>=9?z.hp+1:m*good*share*(C.several&&P.atk&&P.atk.hitZ.size>1?C.several:1)*(weak?.5:1)*(z.kind==='brute'&&C.react==='floored'?1.5:1),kill=dmg>=z.hp,heavy=C.react!=='flinch'&&C.react!=='turned',dir=nfSend(C,h.aim==null?a:h.aim);
  if(!full){sfx('thunk',.5,z.x,z.y);z.flashT=now+.04;hitStop=Math.max(hitStop,.02);shake=Math.max(shake,.8)}
  else if(heavy){sfx('hit',.8,z.x,z.y);nfThud(kill?1.25:1,z);if(leg||part==='head')sfx('crunch',1,z.x,z.y);z.flashT=now+.05;hitStop=Math.max(hitStop,kill?.16:.13);shake=Math.max(shake,kill?5.5:4.5);nfKick(dir,kill?18:15)}
  else if(C.react==='turned'){sfx('wc_blade',1.2,z.x,z.y);z.flashT=now+.05;hitStop=Math.max(hitStop,kill?.1:.06);shake=Math.max(shake,2);nfKick(dir,8)}
  else{sfx('wc_stab',1.2,z.x,z.y);if(m>=9)sfx('crunch',.7,z.x,z.y);z.flashT=now+.04;hitStop=Math.max(hitStop,kill?.08:.03);shake=Math.max(shake,1);nfKick(dir,3)}
  if(full&&heavy)for(let i=0;i<7;i++){const q=dir+(Math.random()-.5)*1.2,v=R(40,130);parts.push({x:z.x+R(-5,5),y:z.y-R(4,30),vx:Math.cos(q)*v,vy:Math.sin(q)*v-15,l:R(.2,.4),c:'#8a8070'})}
  const keep={...n},dt0=z.downT,la=z.lieA;hitZ(z,dmg,dir,0);if(!Z.includes(z)){z.lastRx='killed';return true}z.stun=0;z.kx=z.ky=0;z.snapT=0;z.nf=keep;if(dt0>0){z.downT=z.stun=dt0;z.lieA=la}
  z.lastBeat=beat;if(P.atk){P.atk.beat=P.atk.beat||beat;if(full&&!win&&!down&&!z.crawler&&part==='head')P.atk.glance=1}if(beat){if(P.atk&&!P.atk.paid){P.atk.paid=1;P.st=Math.min(P.stMax,P.st+P.atk.stamina*WBEAT.back);P.stDelay=0}sfx('nf_beat',1,z.x,z.y);hitStop=Math.max(hitStop,.1);shake=Math.max(shake,3);nfKick(dir,9)}
  if(!full){nfReact(z,'flinch',dir,part,weak);if(h.quick&&C.butt&&!down&&!z.crawler)nfPush(z,dir,1.25,.25);else if(!soft)nfJab(z);return true}
  if(C.bleed)z.bleed=Math.min(14,(z.bleed||0)+C.bleed*(weak?.5:1));
  let kind=C.react;// out of time it only knocks it back a step, and it falls for that once. Time one and it can be caught cold again
  if(win)z.nfWise=0;else if(!down){z.nfWise=(z.nfWise||0)+1;if(kind==='floored'||kind==='buckle')kind='stumble';if(z.nfWise>1)kind=kind==='stumble'&&was!=='tell'&&was!=='strike'?'turned':'flinch'}
  // a limb: the first good one spoils it for the rest of the fight, the next takes it. Something heavy does it in one
  if(leg&&!down){z.nfLeg=(z.nfLeg||0)+(beat?2:(weak?.5:heavy?2:1)*(win?1:.5));if(z.nfLeg>=1&&!z.nfLimp){z.nfLimp=1;sfx('crunch',.6,z.x,z.y)}if(z.nfLeg>=2&&!z.crawler&&z.kind!=='brute'){z.crawler=true;z.v++;kind=heavy?kind:'stumble';sfx('crunch',1,z.x,z.y)}}
  if(part==='arms'&&!down&&!z.crawler){z.nfArm=(z.nfArm||0)+(beat?2:(weak?.5:heavy?2:1)*(win?1:.5));sfx('crunch',.7,z.x,z.y);if(z.nfArm>=2&&C.react==='turned'&&!z.zx.oneArm){z.zx.oneArm=true;z.v++}}
  if(head&&!z.crawler)nfHeadHit(z,head,C,weak);
  if(part==='torso'&&!down&&!z.crawler){if(!win)nfPush(z,dir,1);else if(!z.nfFolded&&kind!=='floored'&&kind!=='buckle'){nfFold(z,dir);return true}}
  if(beat&&!WREACT[kind].stops)kind='stumble';
  nfReact(z,kind,dir,part,weak&&!beat);if(beat&&z.nf&&(z.nf.s==='tell'||z.nf.s==='strike'))nfThrow(z,dir,200,.6);if(!WREACT[z.lastRx]||!WREACT[z.lastRx].stops)if(part!=='torso')nfJab(z,1);return true}
// the body, out of time: back a step, and its next blow comes later. Once between one blow and the next, or it could be held there for good. The warning is as long as ever
function nfPush(z,a,k,hold=1){const n=z.nf;if(z.nfPushed)return;z.nfPushed=1;if(z.kind==='brute')k*=.5;const on=n.s==='tell'||n.s==='strike';if(!on){n.px=Math.cos(a)*WPART.push*k;n.py=Math.sin(a)*WPART.push*k}z.nfLag=now+(on?n.t+.5:0)+WPART.lag*k*hold;sfx('nf_oof',1,z.x,z.y)}
// the body, in time: bent double, head down in front of you
function nfFold(z,a){z.nfFolded=1;nfThrow(z,a,70,WPART.fold*(z.kind==='brute'?.6:1));z.nf.rk='fold';z.nf.ha=null;z.lastRx='fold';sfx('nf_oof',1.5,z.x,z.y)}
// what is left of it after a blow to the head
function nfHeadHit(z,kind,C,weak){if(kind==='throat'){if(z.nfThroat>0)z.nfThroat=Math.max(.3,z.nfThroat-2);else z.nfThroat=WHEAD.throat*(z.kind==='brute'?1.6:1);sfx('nf_throat',1,z.x,z.y)}
  else if(kind==='blind'){z.nfBlind=1;z.nfEar=null;nfSense(z,0);sfx('nf_grab',1.2,z.x,z.y)}
  else if(kind==='daze')z.nfDaze=now+C.dazeT*(weak?.5:1)*(z.nfWise?.5:1)*(z.kind==='brute'?.6:1)}
// a tap of the shovel, landed or not, in its face: it goes for you now. With the whole of its warning, as always
function nfJab(z,big){const n=z.nf;if(z.nfBlind)return;if(n&&n.s==='wait'&&Math.hypot(P.x-z.x,P.y-z.y)<NF_CFG.reach+24)n.t=big?Math.random()*NF_CFG.jab:Math.min(n.t,.04)}   // after a real swing you cannot count it off
// a big swing that met nothing. You go after it, and so does the shovel
function nfWhiff(atk){if(!NF.on)return;const C=atk.cls||classOf(atk.weaponId),big=!atk.quick&&atk.chg>=.4,heavy=C.react!=='flinch'&&C.react!=='turned';
  if(big&&C.miss)P.st=Math.max(0,P.st-C.miss);if(big&&C.react==='turned')atk.durs[4]*=1.5;
  if(!big||!heavy){for(const z of Z)if(z.nf&&!(z.downT>0))nfJab(z);return}
  P.stumble=now+.62;atk.durs[4]=Math.max(atk.durs[4],.62);NF.lurch={t:0,a:atk.aim};nfRec('drag',{at:.4,len:.8,v:.6,rate:1.25},P);sfx('scrape_nf',1.9,P.x,P.y);shake=Math.max(shake,2.5);nfKick(atk.aim,7)}
// ---- your side of it. A key pressed a little early is kept and done as soon as it can be
// right button raises it and holds it there; left swings. Let go of the right and it comes down again, nothing spent. Left alone is a jab
function nfHands(dt){nfLockTick(dt);const w=curW(),run=(K.ShiftLeft||K.ShiftRight)&&(K.KeyW||K.KeyA||K.KeyS||K.KeyD)&&!P.tired;if(run)NF.lock=null;if(mouse.fresh)NF.tap=now+.22;
  if(P.charge){if(mouse.fresh){NF.tap=0;releaseCharge()}else if(mouse.aim&&!run)tickCharge(dt);else cancelCharge();return}
  if(NF.tap>now&&canSwing()&&!meleeBroken(w)){NF.tap=0;const l=NF.lock;if(l&&Z.includes(l.z)&&Math.hypot(l.z.x-P.x,l.z.y-P.y)<w.range+l.z.r+26)P.aim=Math.atan2(l.z.y-P.y,l.z.x-P.x);startMeleeAttack(w,{quick:true,frac:0});return}
  if(mouse.aim&&!run)beginCharge()}
function nfDodge(){if(P.dead||P.grabs.length||ARENA.over)return;const mx=(K.KeyD?1:0)-(K.KeyA?1:0),my=(K.KeyS?1:0)-(K.KeyW?1:0),a=mx||my?Math.atan2(my,mx):P.aim+Math.PI;
  if(P.tired||P.st<=0){sfx('cloth',.5);return}
  if(P.dodge||P.shoveT>0||P.stumble>now||P.stag>now||(P.dodgeCd||0)>now||P.atk&&!P.atk.quick&&P.atk.stage>P.atk.cls.cancel){NF.want={a,by:now+NF_CFG.dodge.keep};return}
  nfRoll(a)}
function nfRoll(a){const S=NF_CFG.dodge;NF.want=null;makeNoise(P.x,P.y,90,false);if(P.atk)cancelMeleeAttack();cancelCharge();P.blocking=false;P.crouch=false;P.st=Math.max(0,P.st-S.cost);P.stDelay=STAM_CFG.dodgeRecoverDelay;fatigue(1.5);
  for(const z of Z){const n=z.nf;if(n&&n.s==='tell'&&n.a==null&&n.d-n.t>=NF_CFG.dodgeLock)n.a=Math.atan2(P.y-z.y,P.x-z.x);if(n&&(n.s==='tell'&&n.t<=NF_CFG.sharp||n.s==='strike'))n.sharp=1}
  P.dodge={t:0,dur:S.dur,vx:Math.cos(a)*S.speed,vy:Math.sin(a)*S.speed};P.iframe=0;P.dodgeCd=now+S.dur+S.cd;NF.settle=now+S.dur+S.settle;sfx('whoosh');sfx(surfOf(P.x,P.y),.8);sfx('cloth',.6);
  for(let i=0;i<8;i++)parts.push({x:P.x+R(-6,6),y:P.y,vx:-Math.cos(a)*R(20,70)+R(-20,20),vy:-Math.sin(a)*R(20,70)+R(-20,20),l:.3,c:'#6a5e4c'});refreshCombatState()}
function nfMine(dt){if(!NF.on)return;const w=NF.want;if(w){if(w.by<now)NF.want=null;else if(!(P.dodge||P.shoveT>0||P.stumble>now||P.stag>now||(P.dodgeCd||0)>now||P.atk&&P.atk.stage>P.atk.cls.cancel||P.tired||P.grabs.length)){const mx=(K.KeyD?1:0)-(K.KeyA?1:0),my=(K.KeyS?1:0)-(K.KeyW?1:0);nfRoll(mx||my?Math.atan2(my,mx):w.a)}}
  if(NF.lurch){const l=NF.lurch;l.t+=dt;if(l.t>.62||!(P.stumble>now))NF.lurch=null;else{const v=150*Math.max(0,1-l.t/.3);if(v)moveCircle(P,Math.cos(l.a)*v*dt,Math.sin(l.a)*v*dt,false);if(Math.random()<dt*26)parts.push({x:P.x+Math.cos(l.a)*26+R(-4,4),y:P.y+Math.sin(l.a)*20+R(-2,2),vx:R(-20,20),vy:R(-22,-4),l:R(.2,.4),c:'#6a5e4c'})}}
  // it is solid. You go round it, not through
  for(const z of Z){if(!z.nf||z.grabbing||z.downT>0)continue;const dx=P.x-z.x,dy=P.y-z.y,d=Math.hypot(dx,dy),m=z.r+P.r-1;if(d<m){const q=d||1;moveCircle(P,(d?dx/q:1)*(m-d),(dy/q)*(m-d),false)}}}
// ---- weight
function nfFeet(mx,my,sprint){if(!NF.on)return 1;const F=NF_CFG.feet;const C=myClass();if(P.atk)return P.atk.cls.move[P.atk.stage];if(NF.settle>now)return F.settle;if(sprint&&!P.charge)return 1;const top=P.charge?C.hold:1;
  if(!(mx||my)||!Z.some(z=>z.nf&&Math.hypot(z.x-P.x,z.y-P.y)<(P.charge?F.near*2:F.near)))return top;const c=(mx*Math.cos(P.aim)+my*Math.sin(P.aim))/Math.hypot(mx,my);return Math.min(top,(P.charge?F.raised:1)*(c>0?F.side+(F.fwd-F.side)*c:F.side+(F.back-F.side)*-c))}
const nfKick=(a,k)=>{NF.kx+=Math.cos(a)*k;NF.ky+=Math.sin(a)*k*.7};
function nfCam(){if(OH.on)return ohCam();const x=NF.kx,y=NF.ky,t=performance.now(),k=Math.pow(.8,Math.min(6,(t-(NF.ct||t))/16.7));NF.ct=t;NF.kx*=k;NF.ky*=k;if(Math.abs(NF.kx)+Math.abs(NF.ky)<.2)NF.kx=NF.ky=0;return[x,y]}
// how you stand after a miss: bent forward over the end of it, shovel on the ground
function nfHeroOff(){const l=NF.lurch;if(!NF.on||!l)return[0,0];const k=Math.sin(Math.min(1,l.t/.62)*Math.PI);return[Math.round(Math.cos(l.a)*9*k+Math.sin(l.t*24)*1.5),Math.round(4*k)]}
// how it stands
function nfPose(z){const n=HF.on?hfLook(z):z.nf;if(!(NF.on||HF.on)||!n||z.grabbing||z.downT>0||z.hp<=0)return null;const e=n.d-n.t,cr=z.crawler?{crawl:1}:{},walk=z.moving?1+Math.floor(z.walk/ZED_CFG.run)%8:0;
  if(z.crawler){if(n.s==='tell')return n.k==='grab'?{id:'fists',up:'pj',o:{crawl:1,shout:1}}:{id:'hoe',up:'ah',o:{crawl:1,shout:1}};if(n.s==='strike')return{id:'fists',up:'pj',o:{crawl:1,shout:1}};return{id:'hoe',up:'af',o:{crawl:1,hy:z.moving?Math.floor(z.walk/7)%2:n.s==='open'?1:0}}}
  if(n.tw>now&&n.s!=='strike')return n.s==='tell'?{id:'hammer',up:'hs',o:{shout:1,ang:12}}:{id:'hammer',up:'hf',o:{ang:16,sink:1}};
  if(n.s==='tell')return n.k==='slam'?{id:'hoe',up:'ah',o:{shout:1,ang:-6}}:n.k==='sweep'?z.nfArm>0||z.zx.oneArm?{id:'hammer',up:'hq',o:{shout:1,sink:2,arm1:z.zx.oneArm?1:0}}:{id:'hammer',up:'hh',o:{shout:1,sink:2}}:{id:'fists',up:'pj',o:{shout:1,sink:3,ang:6}};
  if(n.s==='strike')return n.k==='slam'?{id:'hoe',up:'as',leg:4,o:{shout:1,ang:8,sink:3}}:n.k==='sweep'?{id:'hammer',up:'hs',leg:4,o:{shout:1,arm1:z.zx.oneArm?1:0}}:{id:'fists',up:'pj',leg:4,o:{shout:1,ang:8}};
  if(n.s==='open')return nfHeadOn(z)?{id:'hoe',up:'af',o:{sink:7,stoop:1,ang:14}}:n.k==='sweep'?{id:'hammer',up:'hf',o:{sink:1,hy:e*8%2<1?1:0}}:{id:'hoe',up:'af',o:{sink:1,hy:e*8%2<1?1:0}};
  if(n.s==='reel'&&n.rk==='fold')return{id:'hoe',up:'af',o:{sink:7,stoop:1,ang:16}};
  if(n.s==='reel'&&n.rk==='buckle')return{id:'hoe',up:'af',o:{kneel:1,stoop:1,ang:12}};
  if(n.s==='reel')return n.steady===1?{id:'fists',up:null,o:{stoop:1}}:{id:'fists',up:'pg',o:{sink:2,hy:1}};
  const hf=z.hp/z.maxHp,a1=z.zx.oneArm?{arm1:1}:{};if(z.nfThroat>0)return{id:'hoe',up:null,leg:walk,o:{hy:1,stoop:2,ang:-7+Math.round(Math.sin(now*11))*3,shout:1}};if(z.nfBlind)return{id:'hammer',up:'hf',leg:walk,o:{...a1,ang:Math.round(Math.sin(now*1.6+z.id)*2)*7,sink:1}};if(z.nfDaze>now)return{id:'fists',up:null,leg:walk,o:{...a1,stoop:5,ang:18,hy:2,sink:2}};if(hf<.3)return{id:a1.arm1?'fists':'hoe',up:null,leg:walk,o:{...a1,hy:2,stoop:6,ang:15,sink:4}};if(hf<.6)return{id:'fists',up:null,leg:walk,o:{...a1,hy:2,stoop:4,ang:9,sink:2}};
  return{id:'fists',up:null,leg:walk,o:{...a1,hy:1,stoop:1}}}
// where its head is from where it stands: bent over, it hangs low and out in front. Aiming goes by this, so what you see is what you hit
function nfHead(z){if(NF.on&&z.nf&&z.nf.rk==='buckle'&&z.nf.s==='reel'){const c=Math.cos(z.dir);return[c*17,-39+Math.sin(z.dir)*3,17]}if(NF.on&&z.nf&&z.nf.tw>now&&!z.crawler&&(z.nf.s==='open'||z.nf.s==='wait'||z.nf.s==='close')){const q=z.dir+(z.nf.ts>0?1:-1)*Math.PI/2;return[Math.cos(q)*15,-47+Math.sin(q)*6,16]}if(NF.on&&z.nf&&z.nf.rk==='fold'&&z.nf.s==='reel'&&!z.crawler)return[Math.cos(z.dir)*24,-36+Math.sin(z.dir)*9,17];if(NF.on&&nfOpen(z)&&!z.crawler){const c=Math.cos(z.dir),s=Math.sin(z.dir);return nfHeadOn(z)?[c*25,-37+s*10,17]:[c*15,-49+s*6,16]}if(!NF.on)return[0,-57,9];const hf=z.hp/z.maxHp,c=Math.cos(z.dir);if(z.nf&&(z.nf.s==='close'||z.nf.s==='wait')&&!z.crawler){if(z.nfThroat>0)return[c*3,-56,16];if(z.nfBlind)return[c*14,-49+Math.sin(z.dir)*6,17];if(z.nfDaze>now)return[c*6,-52,17]}return z.nf&&(z.nf.s==='close'||z.nf.s==='wait')&&hf<.6?[c*(hf<.3?7:4),hf<.3?-51:-54,15]:[0,-57,15]}
// the part you were pointing at when you let go. Only a moment's grace for the head: passing over it on the way to a leg is not aiming at it
function nfPart(z){const m=AIM_MEM.get(z);return m&&m.part==='head'&&now-m.t<=.12?'head':cursorPart(z)}
// [x, y, how far over, which way]
function nfLean(z){if(z.oh)return ohLean(z);const n=HF.on?hfLook(z):z.nf;if(!(NF.on||HF.on)||!n||z.grabbing)return null;if(n.fl>now&&n.s!=='reel'){const k=(n.fl-now)/.15;return[Math.cos(n.fa)*7*k,Math.sin(n.fa)*4*k-2*k]}if(n.s==='reel'&&n.rk==='buckle')return[Math.sin(now*7)*1,0];if(n.s==='reel'&&n.rk==='fold')return[Math.cos(z.dir)*6,Math.sin(z.dir)*4+3+Math.sin(now*9)];if(n.tw>now&&n.s!=='strike'){const k=Math.min(1,(n.tw-now)/.25);return[Math.cos(n.fa)*7*k,Math.sin(n.fa)*4*k]}const e=n.d-n.t,u=n.d>0?clamp(e/n.d,0,1):1,c=Math.cos(z.dir),s=Math.sin(z.dir);
  if(n.s==='tell'){const b=n.k==='grab'?5*u:-(n.k==='low'?5:8)*Math.sin(Math.min(1,u*1.9)*Math.PI/2),j=u>.62?Math.round(Math.sin(now*60)):0;
    if(n.k==='sweep')return[c*b*.5-s*n.side*6*Math.min(1,u*2)+j,s*b*.3+c*n.side*3*Math.min(1,u*2)];return[c*b+j,s*b*.5+(n.k==='slam'?-3*u:0)]}
  if(n.s==='strike')return[c*8,s*4];if(n.s==='open')return nfHeadOn(z)?[c*9,s*5+3]:[c*4+Math.sin(now*9)*2,s*2];
  if(n.s==='reel'&&n.steady!==1&&n.ha!=null&&!z.crawler){const o=e<.12?e/.12:Math.max(0,1-(e-.12)/(n.d*.62));return[Math.cos(n.ha)*7*o,Math.sin(n.ha)*4*o-3*o,.6*o,Math.cos(n.ha)>=0?1:-1]}
  if(z.nfDaze>now&&!z.crawler&&(n.s==='close'||n.s==='wait'))return[Math.sin(now*2.3+z.id)*5,Math.abs(Math.sin(now*4.6))*2];if(z.nfThroat>0&&!z.crawler&&(n.s==='close'||n.s==='wait'))return[Math.sin(now*17)*2,Math.sin(now*23)];
  if((n.s==='close'||n.s==='wait')&&!z.crawler){const hf=z.hp/z.maxHp,w=z.walk/ZED_CFG.run*Math.PI/4;if(z.nfLimp)return[Math.sin(w)*2,Math.max(0,Math.sin(w))*4];if(hf<.3)return[Math.sin(now*3)*3,0]}return null}
// ---- sound. Recordings already in the game, cut and slowed, and made ones for its voice: each attack has its own
function nfRec(k,o,at){const b=sndBuf(k);if(!b||!AC||MUTED)return;const t=AC.currentTime,s=AC.createBufferSource(),g=AC.createGain(),f=AC.createBiquadFilter(),p=AC.createStereoPanner(),len=Math.min(o.len,b.duration-o.at)/(o.rate||1);s.buffer=b;s.playbackRate.value=o.rate||1;f.type='lowpass';f.frequency.value=o.lp||9000;p.pan.value=clamp((at.x-P.x)/420,-1,1)*.7;
  g.gain.setValueAtTime(o.v,t);g.gain.setValueAtTime(o.v,t+len*.6);g.gain.linearRampToValueAtTime(0,t+len);s.connect(f);f.connect(g);g.connect(p);p.connect(MASTER);s.start(t,o.at);s.stop(t+len+.02)}
function nfThud(v,at){sfx('thud_nf',v,at.x,at.y);nfRec('gate_thud',{at:NF_GATE,len:.4,v:.55*v,rate:.72,lp:420},at)}
const NF_GATE=0;
Object.assign(SFX,{
  nf_lock:(t,v,p)=>{tn(t,.03,{w:'triangle',f:1250,f2:900,v:.06*v,pan:p});nz(t,.02,{type:'highpass',f:3000,v:.03*v,pan:p})},
  nf_beat:(t,v,p)=>{tn(t,.32,{w:'sine',f:150,f2:42,v:.95*v,pan:p});nz(t,.05,{type:'highpass',f:2200,v:.5*v,pan:p});nz(t+.01,.16,{type:'bandpass',f:700,q:1.2,v:.6*v,pan:p});for(const [f,q] of [[1180,.2],[1770,.13],[2650,.07]])tn(t+.012,.6,{w:'triangle',f,f2:f*.985,v:q*v,pan:p})},
  nf_oof:(t,v,p)=>{nz(t,.22,{type:'bandpass',f:520,f2:240,q:1.4,v:.42*v,a:.03,pan:p});tn(t+.01,.2,{w:'sawtooth',f:120,f2:70,v:.1*v,lp:380,pan:p})},
  nf_throat:(t,v,p)=>{for(let i=0;i<7;i++){nz(t+i*.13,.09,{type:'bandpass',f:420+i%3*130,q:5,v:.2*v,a:.02,pan:p});tn(t+i*.13,.08,{w:'sawtooth',f:78+i%2*14,v:.05*v,lp:420,pan:p})}},
  nf_sharp:(t,v,p)=>{nz(t,.22,{type:'bandpass',f:500,f2:1500,q:1.4,v:.3*v,a:.05,pan:p});tn(t+.05,.2,{f:120,f2:55,v:.4*v,pan:p})},
  thud_nf:(t,v,p)=>{tn(t,.26,{f:86,f2:30,v:.62*v,pan:p});tn(t,.4,{f:44,f2:26,v:.4*v,pan:p});nz(t,.09,{f:240,v:.6*v,pan:p});tn(t,.13,{w:'triangle',f:190,f2:70,v:.4*v,pan:p});nz(t,.05,{type:'bandpass',f:700,v:.25*v,pan:p})},
  scrape_nf:(t,v,p)=>{nz(t+.12,.55,{type:'bandpass',f:2300,f2:1100,q:3,v:.13*v,a:.05,pan:p});tn(t+.1,.05,{w:'triangle',f:1500,f2:900,v:.05*v,pan:p})},
  nf_slam:(t,v,p)=>{tn(t,1,{w:'sawtooth',f:66,f2:150,v:.12*v,lp:620,a:.1,pan:p});tn(t,1,{w:'sawtooth',f:69,f2:158,v:.07*v,lp:520,a:.12,pan:p});nz(t,.95,{buf:'p',type:'bandpass',f:420,f2:900,q:2,v:.1*v,a:.2,pan:p})},
  nf_sweep:(t,v,p)=>{for(let i=0;i<4;i++){tn(t+i*.17,.12,{w:'sawtooth',f:235-i*14,f2:165,v:.085*v,lp:1500,a:.015,pan:p});nz(t+i*.17,.11,{type:'bandpass',f:1500,q:2,v:.09*v,a:.015,pan:p})}},
  nf_low:(t,v,p)=>{nz(t,.9,{buf:'p',type:'bandpass',f:260,q:4,v:.2*v,a:.1,pan:p});tn(t,.85,{w:'sawtooth',f:92,f2:58,v:.09*v,lp:380,a:.08,pan:p})},
  nf_grab:(t,v,p)=>{tn(t,.7,{w:'sawtooth',f:190,f2:330,v:.09*v,lp:1700,a:.04,pan:p});tn(t,.7,{w:'sawtooth',f:197,f2:318,v:.06*v,lp:1500,a:.05,pan:p});nz(t,.65,{type:'bandpass',f:1900,f2:2600,q:2,v:.08*v,a:.06,pan:p})}});

// ---------- the practice spot: one fight, over and over ----------
// Your game is put aside when you go in and handed back exactly as it was when you leave. Nothing is saved while you are here.
const ARENA={on:false,grabs:0,w:0,n:1,brute:false,room:false,snap:null,over:0,won:0,lost:0,hurt:0,at:null,txt:'',old:false};
function arenaSpot(){const ok=(x,y)=>{for(let j=-11;j<=11;j++)for(let i=-15;i<=15;i++){const k=idx(x+i,y+j);if(!passZ(x+i,y+j)||bIdx[k]>=0||TALL[k]||map[k]!==T.GROUND)return false}return true};for(let y=1100;y<1430;y+=5)for(let x=720;x<1600;x+=7)if(ok(x,y))return[x,y];return[988,1249]}
const ARENA_W=['knife','machete','sledge'];
function arenaGo(){if(P.dead)return;if(!ARENA.on){if(P.lvl)return msg('Come downstairs first.');ARENA.snap=JSON.stringify(buildSave());ARENA.on=true;ARENA.won=ARENA.lost=0;ARENA.at=ARENA.at||arenaSpot();ARENA.god=CHEAT.god;ARENA.frz=CHEAT.freeze}
  NF.on=!ARENA.old;CHEAT.god=CHEAT.freeze=CHEAT.ghost=false;folkReady('hoe');folkReady('hammer');arenaRound()}
function arenaRound(){if(ARENA.house)return hfRound();ARENA.yard=ARENA.yard||ARENA.at;ARENA.at=ARENA.room?[HOUSES[0].b.x+2,HOUSES[0].b.y+3]:ARENA.yard;const [ax,ay]=ARENA.at;for(const z of [...P.grabs])releaseGrab(z);Z.length=0;ZFALL.length=0;if(FOL.z)folReset();parts.length=floats.length=msgs.length=0;NF.want=NF.lurch=NF.lock=null;NF.settle=NF.tap=0;NF.spent=false;
  for(let i=items.length-1;i>=0;i--)if(Math.hypot(items[i].x/TS-ax,items[i].y/TS-ay)<26)items.splice(i,1);
  for(let y=Math.floor((ay-22)*TS/FCS);y<=Math.floor((ay+22)*TS/FCS);y++)for(let x=Math.floor((ax-26)*TS/FCS);x<=Math.floor((ax+26)*TS/FCS);x++){const h=FCH[y*FCX+x];if(h&&(h.log.length||h.pend&&h.pend.length)){h.g=h.c=null;h.job=null;h.log=[];h.pend=[]}}   // clean ground each time
  Object.assign(P,{x:ax*TS+16,y:ay*TS+16,lx:ax*TS+16,ly:ay*TS+16,hp:100,st:100,stMax:100,stDelay:0,tired:false,wounds:[],fev:null,atk:null,charge:null,dodge:null,downT:0,stumble:0,stag:0,shoveT:0,shoveCd:0,cd:0,action:null,hunger:0,thirst:0,crouch:false,stowed:false,drawT:0,slot:0,iframe:0,kdImm:0,hurt:0,lampOn:false,grime:.1,dirty:0,sick:0,cold:0,vinj:0,fightT:-99,blocking:false});
  W[0]=makeMelee(ARENA_W[ARENA.w]);W[0].owned=true;clock=13;wxSet('clear',9999);FOL.next=now+999;ARENA.over=0;ARENA.hurt=0;ARENA.grabs=0;ARENA.txt='';
  for(let i=0;i<ARENA.n;i++){const a=(Math.random()-.5)*1.4+i*2.4,L=Z.length;if(ARENA.room)newZombie((ax+3)*TS+16,(ay-(i?1:0))*TS+16);else newZombie(P.x+Math.cos(a)*230,P.y+Math.sin(a)*150);const z=Z[L],B=ARENA.brute&&!i;if(!z)continue;
    Object.assign(z,{kind:B?'brute':'walker',profile:'standard',weapon:null,hp:B?145:80,maxHp:B?145:80,spd:B?.86:.92+Math.random()*.14,dmgM:.95,r:B?14:12,sc:B?1.12:1,style:'',lucid:false,arena:1,state:'chase',tgt:P,lastSeen:now,lk:{x:P.x,y:P.y},heavyRes:1});z.zx.oneArm=false;z.dir=Math.PI}refreshCombatState()}
function arenaLeave(){if(!ARENA.on)return;const s=JSON.parse(ARENA.snap);ARENA.on=false;ARENA.snap=null;NF.on=false;hfLeave();for(const z of [...P.grabs])releaseGrab(z);Z.length=0;ZFALL.length=0;CHEAT.god=ARENA.god;CHEAT.freeze=ARENA.frz;applySave(s)}
function arenaEnd(won){if(ARENA.over)return;ARENA.over=now+(won?1.7:1.5);ARENA[won?'won':'lost']++;ARENA.txt=won?(P.hp<99.5?`Won, with ${Math.round(P.hp)} health left.`:'Won. Not a scratch.'):'It got you.'}
function arenaTick(dt){if(!ARENA.on)return;for(let i=Z.length-1;i>=0;i--)if(!Z[i].arena)Z.splice(i,1);if(ARENA.house)return hfTick(dt);clock=13;P.hunger=P.thirst=0;nfMine(dt);if(!ARENA.over&&!Z.length)arenaEnd(true);if(ARENA.over&&now>ARENA.over)arenaRound();
  if(Math.hypot(P.x/TS-ARENA.at[0],P.y/TS-ARENA.at[1])>24)arenaRound()}
function arenaDied(){if(!ARENA.on)return false;P.hp=1;for(const z of [...P.grabs])releaseGrab(z);for(const z of Z){z.nf=null;z.stun=9}cancelMeleeAttack();P.charge=null;P.downT=now+3;P.downAt=now;sfx('die');arenaEnd(false);return true}
addEventListener('keydown',e=>{if(!ARENA.on||!running||tableOpen()||e.repeat)return;if(e.code==='KeyT')arenaRound();else if(ARENA.house)return;else if(e.code==='KeyO'){ARENA.old=!ARENA.old;NF.on=!ARENA.old;arenaRound()}else if(e.code==='KeyY'){ARENA.w=(ARENA.w+1)%ARENA_W.length;arenaRound()}else if(e.code==='KeyU'){ARENA.n=3-ARENA.n;arenaRound()}else if(e.code==='KeyI'){ARENA.brute=!ARENA.brute;arenaRound()}else if(e.code==='KeyN'){ARENA.room=!ARENA.room;arenaRound()}});
function arenaHUD(){if(ARENA.house)return hfHUD();if(ARENA.on)text(`T  restart     O  ${ARENA.old?'new':'old'} fight     Y  ${MELEE[ARENA_W[ARENA.w]].name.toLowerCase()}     U  ${ARENA.n>1?'two':'one'}     I  ${ARENA.brute?'brute':'walker'}     N  ${ARENA.room?'room':'open ground'}     test 5`,VW/2+80,40,'#958c7c',400,14,'center')}
