// ---------- the new fight (a test): one of them, a shovel, and three answers ----------
// Only used while NF.on is true, in the practice spot (F2). The old rules in attacks.js and hit-reactions.js are untouched.
// What it does, in z.nf.s:
//   close   coming at you, arms down
//   wait    a beat of uneven length just out of reach
//   tell    winding up. ALWAYS the same length for a given attack (NF_CFG.warn): vary the beats between, never this
//   strike  the blow. Its line is fixed before it starts
//   open    it missed and you are beside it: the opening. Head in the first moment kills, legs cripple, a shove buys room
//   reel    thrown by a blow, or getting its balance back. Not an opening: swinging again now is greed, and it grabs you
//   held    it has hold of you
// Attacks: slam = both arms up, a narrow line, go either side. sweep = ONE arm up, covers that whole side, go the other way.
//   low = the crawling one rears up and throws itself along the ground. grab = arms straight out: only ever an answer to your mistake.
// No roll makes you untouchable. A miss is a miss because you were not there.
const NF={on:false,want:null,wantF:0,lurch:null,kx:0,ky:0,settle:0,jab:-9};
const NF_CFG={speed:98,run:175,rush:155,patience:3,reach:62,warn:1.15,lock:.25,dodgeLock:.3,gap:[.15,.95],gapWild:[.05,1.35],wild:.35,twice:.45,wary:.45,
  slam:{fly:.2,go:230,front:44,half:21,open:1.5,dmg:36},
  sweep:{fly:.2,go:215,front:44,near:13,far:28,step:310,open:1.5,dmg:36},
  low:{fly:.28,go:330,front:32,half:19,open:1.6,dmg:30},
  grab:{fly:.26,go:235,front:30,half:26,open:.7,pounce:.7,leap:400},
  crawl:36,crawlReach:104,headAt:.34,far:.55,
  hurt:{body:.29,head:.36,leg:.2,first:.24,walk:.11,jab:.03,again:.2,down:.3},full:.6,reel:1.6,reelWalk:1,floor:1.9,shoved:1.5,
  chargeMul:.62,feet:{near:140,fwd:.8,side:.42,back:.55,hold:.3,swing:[.2,0,0,0,.18],settle:.15},
  dodge:{speed:440,dur:.2,cost:34,cd:.12,settle:.1,keep:.38},heavy:{follow:1.35,recover:1.5,landed:.45,lunge:24,quick:.55}};
const nfFits=z=>NF.on&&z.arena&&z.tgt===P&&z.hp>0;
function nfSet(z,s,t,k){const n=z.nf||(z.nf={});n.s=s;n.t=n.d=t||0;if(k)n.k=k;n.hit=false;z.atk=0;z.atkK=null;z.lunge=null}
function nfFace(z,k){z.dir+=angDiff(Math.atan2(P.y-z.y,P.x-z.x),z.dir)*Math.min(1,k)}
const nfWild=z=>z.hp<z.maxHp*NF_CFG.wild;
// which way it is drawn. A raised arm is on the side the picture has it: right for 0-4, left for 5-7. The blow goes by the picture, not the other way round
function nfDir8(z,d){const n=z.nf;if(!NF.on||!n||n.k!=='sweep'||n.s!=='tell'&&n.s!=='strike'&&n.s!=='open')return d;return n.side>0?(d<5?d:d===5?4:d===7?0:4):(d>4?d:d===4||d===3?5:d===2?6:7)}
// true while this has charge of it
function nfMind(z,dt){
  if(!nfFits(z)||P.dead){z.nf=null;return false}
  if(!z.nf)nfSet(z,'close');const n=z.nf,C=NF_CFG,dx=P.x-z.x,dy=P.y-z.y,d=Math.hypot(dx,dy)||1,sp=z.crawler?C.crawl:C.speed*clamp(z.spd,.85,1.1),reach=z.crawler?C.crawlReach:C.reach;
  z.state='chase';z.lastSeen=now;z.lk={x:P.x,y:P.y};z.path=[];z.grabT=0;z.stun=0;n.t-=dt;
  if(n.px||n.py){moveCircle(z,n.px*dt,n.py*dt,true);const k=Math.pow(.86,dt*60);n.px*=k;n.py*=k;if(Math.abs(n.px)+Math.abs(n.py)<4)n.px=n.py=0}
  if(ARENA.over){nfFace(z,dt*4);n.s='wait';return true}
  if(n.s==='held'){const a=Math.atan2(-dy,-dx);nfThrow(z,a,520,1.9);n.steady=2;return true}
  if(n.s==='close'){n.far=(n.far||0)+dt;if(d>reach){steer(z,P.x,P.y,z.crawler?sp:n.far>C.patience?C.run:n.rush?C.rush:sp,dt);nfFace(z,dt*6);return true}
    const g=nfWild(z)?C.gapWild:C.gap;const hot=n.rush;n.held=n.rush=0;nfSet(z,'wait',hot?.08:g[0]+Math.random()*(g[1]-g[0]));return true}
  if(n.s==='wait'){nfFace(z,dt*7);if(d>reach+34){nfSet(z,'close');return true}
    // a raised shovel makes it think twice, for a while. Your arms tire first
    if(P.charge&&P.charge.t>=P.charge.full&&n.held<C.wary*(1+Math.min(3,n.shy||0))&&!z.crawler){n.held+=dt;n.t=Math.max(n.t,.12);if(d<78)moveCircle(z,-dx/d*52*dt,-dy/d*52*dt,true);else{const s=(z.id&1?1:-1)*26*dt;moveCircle(z,-dy/d*s,dx/d*s,true)}return true}
    if(d>reach)steer(z,P.x,P.y,z.crawler?sp:sp*1.2,dt);else if(d<38&&!z.crawler)moveCircle(z,-dx/d*40*dt,-dy/d*40*dt,true);
    if(n.t<=0&&d<=reach+4)nfTell(z);return true}
  const K=C[n.k];
  if(n.s==='tell'){const u=n.d-n.t;   // it follows you round until the last moment; but the moment you throw yourself clear, it is already going where you were
    if(n.a==null){nfFace(z,dt*9);if(n.t<=C.lock){const q=C.lock+K.fly*.6;n.a=Math.atan2(P.y+(P.vy||0)*q-z.y,P.x+(P.vx||0)*q-z.x);if(d>reach+30)n.a=Math.atan2(dy,dx)}}
    else z.dir+=angDiff(n.a,z.dir)*Math.min(1,dt*14);
    if(d>40&&n.a==null&&!z.crawler)moveCircle(z,dx/d*14*dt,dy/d*14*dt,true);
    if(!n.set&&u>n.d*.55){n.set=1;if(!z.crawler)sfx('zstep',.9,z.x,z.y)}
    if(n.t<=0){const a=n.a==null?z.dir:n.a;nfSet(z,'strike',K.fly);n.a=a;z.dir=a;sfx(n.k==='sweep'?'swing':'swingH',1.2,z.x,z.y);if(n.k==='low')nfRec('drag',{at:.1,len:.35,v:.5,rate:1.3},z)}return true}
  if(n.s==='strike'){const go=n.quick?K.leap:K.go;moveCircle(z,Math.cos(n.a)*go*dt,Math.sin(n.a)*go*dt,true);if(n.k==='sweep'&&!n.hit){const q=n.side,sd=(-(P.x-z.x)*Math.sin(n.a)+(P.y-z.y)*Math.cos(n.a))*q;if(sd>16)moveCircle(z,-Math.sin(n.a)*q*Math.min(K.step*dt,sd-16),Math.cos(n.a)*q*Math.min(K.step*dt,sd-16),true)}      // you went the side its arm is on: it steps into it and the arm really reaches you
    
    const ex=P.x-z.x,ey=P.y-z.y,f=ex*Math.cos(n.a)+ey*Math.sin(n.a),sd=(-ex*Math.sin(n.a)+ey*Math.cos(n.a))*(n.k==='sweep'?n.side:1);
    if(!n.hit&&f>-9&&f<K.front&&(n.k==='sweep'?sd>-K.near&&sd<K.far:Math.abs(sd)<K.half)&&los(z.x,z.y,P.x,P.y)){n.hit=true;nfLand(z,K);return true}
    if(n.t<=0)nfMissed(z,K);return true}
  if(n.s==='open'){const u=1-n.t/n.d;if(u<.16)moveCircle(z,Math.cos(z.dir)*50*dt,Math.sin(z.dir)*50*dt,true);if(n.t<=0)nfSet(z,'close'),n.far=0;return true}
  if(n.s==='reel'){if(n.t<n.d*.35)nfFace(z,dt*5);if(n.t<=0){const g=n.greed;n.greed=0;n.far=0;if(g&&d<125)nfPounce(z);else nfSet(z,'close')}return true}
  return true}
function nfTell(z,k){const n=z.nf;k=k||(z.crawler?'low':P.tired?'grab':Math.random()<.5?'slam':'sweep');if(!z.crawler&&k!=='grab'){if(n.lk===k&&n.same>=1)k=k==='slam'?'sweep':'slam';n.same=n.lk===k?(n.same||0)+1:0;n.lk=k}
  nfSet(z,'tell',NF_CFG.warn,k);n.a=null;n.far=0;n.set=0;n.quick=0;n.rolled=0;
  if(k==='sweep'){const d=dir8(z.dir);n.side=d===0||d===4?(Math.random()<.5?1:-1):d<4?1:-1}
  sfx('nf_'+k,1.9,z.x,z.y);if(k==='low')nfRec('drag',{at:1,len:.7,v:.45,rate:.8},z)}
// you gave it this one
function nfPounce(z){const n=z.nf;nfSet(z,'tell',NF_CFG.grab.pounce,'grab');n.quick=1;n.a=null;n.set=0;n.greed=0;sfx('nf_grab',2,z.x,z.y)}
function nfLand(z,K){const n=z.nf,a=Math.atan2(P.y-z.y,P.x-z.x);NF.want=null;
  if(n.k==='grab'){nfSet(z,'held');P.stumble=0;startGrab(z);ARENA.grabs++;return}
  HITBY='swipe';hurtPlayer(K.dmg,a,false,'normal');HITBY=null;hitStop=Math.max(hitStop,.1);shake=Math.max(shake,5);nfKick(a,15);nfThud(1,P);ARENA.hurt++;const mid=P.atk&&P.atk.chg>=NF_CFG.full&&P.atk.stage<3;if(!mid){cancelCharge();cancelMeleeAttack()}      /* already swinging: you take it, and so does it */
  if(!P.dead&&!ARENA.over){if(!mid)P.dodge={t:0,dur:.12,vx:Math.cos(a)*190,vy:Math.sin(a)*190};P.stag=now+(mid?0:.2)}nfSet(z,'reel',.85);n.steady=1;n.greed=0}
function nfMissed(z,K){const n=z.nf,d=Math.hypot(P.x-z.x,P.y-z.y),off=Math.abs(angDiff(Math.atan2(P.y-z.y,P.x-z.x),n.a));sfx('zstep',1,z.x,z.y);sfx('thud',n.k==='slam'||n.k==='low'?.6:.25,z.x,z.y);
  if(nfWild(z)&&!z.crawler&&n.k!=='grab'&&!n.again&&Math.random()<NF_CFG.twice){n.again=1;nfTell(z);return}n.again=0;
  if(d<104&&off>.55&&n.k!=='grab'||z.crawler&&d<110){nfSet(z,'open',K.open);return}
  nfSet(z,'reel',NF_CFG.far);n.steady=1;n.greed=0;n.rush=1}      // you backed off: it is on you again almost at once
const nfOpen=z=>!!(z.nf&&z.nf.s==='open'),nfHeadOn=z=>nfOpen(z)&&z.nf.d-z.nf.t<=NF_CFG.headAt;
// throw it: how far, and it goes over backwards as it goes
function nfThrow(z,a,v,t){const n=z.nf;nfSet(z,'reel',t);n.px=Math.cos(a)*v;n.py=Math.sin(a)*v;n.ha=a;n.steady=0;n.greed=0;n.again=0;z.dir=a+Math.PI}
function nfShove(z,a){const n=z.nf;if(!NF.on||!n)return false;
  if(n.s==='open'||n.s==='reel'&&!n.steady){nfThrow(z,a,z.crawler?420:760,NF_CFG.shoved);sfx('shove',1,z.x,z.y);sfx('zhurt',1,z.x,z.y);hitStop=Math.max(hitStop,.05);nfKick(a,6);return true}
  if(n.s==='tell'&&n.k==='grab'){nfThrow(z,a,430,.8);n.steady=1;sfx('shove',1,z.x,z.y);return true}
  if(n.s==='tell'||n.s==='strike'){sfx('thud',.4,z.x,z.y);return true}   // an arm already on its way is not stopped by it
  n.px=Math.cos(a)*240;n.py=Math.sin(a)*240;if(n.s!=='reel')nfSet(z,'wait',.1+Math.random()*.3);sfx('shove',.7,z.x,z.y);return true}
// a blow landing. true: it was dealt with here
function nfHit(z,w,a,weak,h){if(!NF.on||!z.arena)return false;if(z.grabbing)return true;if(!z.nf)nfSet(z,'close');const n=z.nf,H=NF_CFG.hurt,full=!weak&&!h.quick&&(h.chg||0)>=NF_CFG.full,down=z.downT>0,part=cursorPart(z)==='head'?'head':P.atk&&P.atk.parts&&P.atk.parts.get(z)||nfPart(z),was=n.s;let m,big=full,leg=false,hold=false,floor=false,soft=false;const cheap=full&&!down&&(was==='close'||was==='wait'||was==='reel'&&!!n.steady);if(down&&n.s!=='reel')nfSet(z,'reel',.3);
  if(was==='open'&&full&&!down){if(z.crawler||part==='head'&&nfHeadOn(z))m=9;else if(part==='legs'){m=H.leg;leg=true}else m=part==='head'?H.head:H.body}
  else if(down&&full){m=H.down;leg=part==='legs'}
  else if(full&&was==='reel'&&!n.steady){m=z.crawler?.6:H.again;floor=!z.crawler}      // rocked already: this one puts it on its back
  else if(full)m=z.crawler?.6:was==='tell'||was==='strike'?H.first:H.walk;      // a full swing that lands ALWAYS rocks it, whatever it was doing. What limits you is your wind
  else if(weak&&!h.quick&&(h.chg||0)>=NF_CFG.full&&!(was==='tell'&&n.k==='grab')){m=.03;big=true;soft=true}      // spent: it still rocks, only not for long
  else{m=(was==='open'?.09:H.jab)*(weak?.5:1);hold=true;big=false}
  const dmg=m*z.maxHp,kill=dmg>=z.hp,keep={...n};
  if(big){sfx('hit',.8,z.x,z.y);nfThud(kill?1.25:1,z);if(leg||part==='head')sfx('crunch',1,z.x,z.y);z.flashT=now+.05;hitStop=Math.max(hitStop,kill?.15:.11);shake=Math.max(shake,kill?5:3.5);nfKick(a,kill?17:12);
    for(let i=0;i<7;i++){const q=a+(Math.random()-.5)*1.2,v=R(40,130);parts.push({x:z.x+R(-5,5),y:z.y-R(4,30),vx:Math.cos(q)*v,vy:Math.sin(q)*v-15,l:R(.2,.4),c:'#8a8070'})}}
  else{sfx('thunk',.6,z.x,z.y);z.flashT=now+.04;hitStop=Math.max(hitStop,.03);shake=Math.max(shake,1.2)}
  if(big&&!soft&&P.atk){P.atk.durs[4]*=NF_CFG.heavy.landed}const dt0=z.downT;
  hitZ(z,dmg,a,0);if(!Z.includes(z))return true;z.stun=0;z.kx=z.ky=0;z.snapT=0;z.nf=keep;
  if(big){if(leg){z.crawler=true;z.v++;z.downT=0}if(down&&!leg){z.stun=z.downT=dt0;z.lieA=z.lieA||Math.PI/2}else{nfThrow(z,a,z.crawler?260:soft?330:540,soft?.8:cheap?NF_CFG.reelWalk:NF_CFG.reel);if(soft||cheap)z.nf.steady=2;if(cheap){z.nf.rush=1;z.nf.shy=(keep.shy||0)+1}else z.nf.shy=0;if(floor){moveCircle(z,Math.cos(a)*26,Math.sin(a)*26,true);nfSet(z,'reel',.45);z.nf.steady=1;knockDown(z,NF_CFG.floor);z.lieA=Math.cos(a)>=0?Math.PI/2:-Math.PI/2;nfThud(1.1,z);shake=Math.max(shake,5);hitStop=Math.max(hitStop,.14)}}}
  else if(hold){z.nf.px=(z.nf.px||0)+Math.cos(a)*(full?110:45);z.nf.py=(z.nf.py||0)+Math.sin(a)*(full?110:45);nfJab(z)}
  return true}
// a tap of the shovel, landed or not, in its face: it goes for you now. With the whole of its warning, as always
function nfJab(z){const n=z.nf;if(n&&n.s==='wait'&&Math.hypot(P.x-z.x,P.y-z.y)<NF_CFG.reach+24)n.t=Math.min(n.t,.04)}
// a big swing that met nothing. You go after it, and so does the shovel
function nfWhiff(atk){if(!NF.on)return;const big=atk.chg>=.4&&!atk.quick;for(const z of Z){if(!z.nf)continue;const d=Math.hypot(z.x-P.x,z.y-P.y);if(!big){nfJab(z);continue}
    if(d<130&&z.nf.s!=='open'&&z.nf.s!=='tell'&&z.nf.s!=='strike'){if(z.downT>0)continue;if(z.nf.s==='reel'){if(z.nf.steady)z.nf.greed=1}else nfPounce(z)}}
  if(!big)return;P.stumble=now+.5;atk.durs[4]=.5;NF.lurch={t:0,a:atk.aim};nfRec('drag',{at:.4,len:.8,v:.6,rate:1.25},P);sfx('scrape_nf',1.9,P.x,P.y);shake=Math.max(shake,2.5);nfKick(atk.aim,7)}
// ---- your side of it. A key pressed a little early is kept and done as soon as it can be
function nfDodge(){if(P.dead||P.grabs.length||ARENA.over)return;const mx=(K.KeyD?1:0)-(K.KeyA?1:0),my=(K.KeyS?1:0)-(K.KeyW?1:0),a=mx||my?Math.atan2(my,mx):P.aim+Math.PI;
  if(P.tired||P.st<=0){sfx('cloth',.5);return}
  if(P.dodge||P.shoveT>0||P.stumble>now||P.stag>now||(P.dodgeCd||0)>now||P.atk&&P.atk.stage>0){NF.want={a,by:now+NF_CFG.dodge.keep};return}
  nfRoll(a)}
function nfRoll(a){const S=NF_CFG.dodge;NF.want=null;if(P.atk)cancelMeleeAttack();cancelCharge();P.blocking=false;P.crouch=false;P.st=Math.max(0,P.st-S.cost);P.stDelay=STAM_CFG.dodgeRecoverDelay;fatigue(1.5);
  for(const z of Z){const n=z.nf;if(n&&n.s==='tell'&&n.a==null&&n.d-n.t>=NF_CFG.dodgeLock)n.a=Math.atan2(P.y-z.y,P.x-z.x)}
  P.dodge={t:0,dur:S.dur,vx:Math.cos(a)*S.speed,vy:Math.sin(a)*S.speed};P.iframe=0;P.dodgeCd=now+S.dur+S.cd;NF.settle=now+S.dur+S.settle;sfx('whoosh');sfx(surfOf(P.x,P.y),.8);sfx('cloth',.6);
  for(let i=0;i<8;i++)parts.push({x:P.x+R(-6,6),y:P.y,vx:-Math.cos(a)*R(20,70)+R(-20,20),vy:-Math.sin(a)*R(20,70)+R(-20,20),l:.3,c:'#6a5e4c'});refreshCombatState()}
function nfMine(dt){if(!NF.on)return;const w=NF.want;if(w){if(w.by<now)NF.want=null;else if(!(P.dodge||P.shoveT>0||P.stumble>now||P.stag>now||(P.dodgeCd||0)>now||P.atk&&P.atk.stage>0||P.tired||P.grabs.length)){const mx=(K.KeyD?1:0)-(K.KeyA?1:0),my=(K.KeyS?1:0)-(K.KeyW?1:0);nfRoll(mx||my?Math.atan2(my,mx):w.a)}}
  if(NF.lurch){const l=NF.lurch;l.t+=dt;if(l.t>.5||!(P.stumble>now))NF.lurch=null;else{const v=150*Math.max(0,1-l.t/.3);if(v)moveCircle(P,Math.cos(l.a)*v*dt,Math.sin(l.a)*v*dt,false);if(Math.random()<dt*26)parts.push({x:P.x+Math.cos(l.a)*26+R(-4,4),y:P.y+Math.sin(l.a)*20+R(-2,2),vx:R(-20,20),vy:R(-22,-4),l:R(.2,.4),c:'#6a5e4c'})}}
  // it is solid. You go round it, not through
  for(const z of Z){if(!z.nf||z.grabbing||z.downT>0)continue;const dx=P.x-z.x,dy=P.y-z.y,d=Math.hypot(dx,dy),m=z.r+P.r-1;if(d<m){const q=d||1;moveCircle(P,(d?dx/q:1)*(m-d),(dy/q)*(m-d),false)}}}
// ---- weight
function nfFeet(mx,my,sprint){if(!NF.on)return 1;const F=NF_CFG.feet;if(P.atk)return F.swing[P.atk.stage];if(NF.settle>now)return F.settle;if(P.charge)return F.hold;if(sprint)return 1;
  if(!(mx||my)||!Z.some(z=>z.nf&&Math.hypot(z.x-P.x,z.y-P.y)<F.near))return 1;const c=(mx*Math.cos(P.aim)+my*Math.sin(P.aim))/Math.hypot(mx,my);return c>0?F.side+(F.fwd-F.side)*c:F.side+(F.back-F.side)*-c}
const nfKick=(a,k)=>{NF.kx+=Math.cos(a)*k;NF.ky+=Math.sin(a)*k*.7};
function nfCam(){const x=NF.kx,y=NF.ky,t=performance.now(),k=Math.pow(.8,Math.min(6,(t-(NF.ct||t))/16.7));NF.ct=t;NF.kx*=k;NF.ky*=k;if(Math.abs(NF.kx)+Math.abs(NF.ky)<.2)NF.kx=NF.ky=0;return[x,y]}
// how you stand after a miss: bent forward over the end of it, shovel on the ground
function nfHeroOff(){const l=NF.lurch;if(!NF.on||!l)return[0,0];const k=Math.sin(Math.min(1,l.t/.5)*Math.PI);return[Math.round(Math.cos(l.a)*9*k+Math.sin(l.t*24)*1.5),Math.round(4*k)]}
// how it stands
function nfPose(z){const n=z.nf;if(!NF.on||!n||z.grabbing||z.downT>0||z.hp<=0)return null;const e=n.d-n.t,cr=z.crawler?{crawl:1}:{},walk=z.moving?1+Math.floor(z.walk/ZED_CFG.run)%8:0;
  if(z.crawler){if(n.s==='tell')return n.k==='grab'?{id:'fists',up:'pj',o:{crawl:1,shout:1}}:{id:'hoe',up:'ah',o:{crawl:1,shout:1}};if(n.s==='strike')return{id:'fists',up:'pj',o:{crawl:1,shout:1}};return{id:'hoe',up:'af',o:{crawl:1,hy:z.moving?Math.floor(z.walk/7)%2:n.s==='open'?1:0}}}
  if(n.s==='tell')return n.k==='slam'?{id:'hoe',up:'ah',o:{shout:1,ang:-6}}:n.k==='sweep'?{id:'hammer',up:'hh',o:{shout:1,sink:2}}:{id:'fists',up:'pj',o:{shout:1,sink:3,ang:6}};
  if(n.s==='strike')return n.k==='slam'?{id:'hoe',up:'as',leg:4,o:{shout:1,ang:8,sink:3}}:n.k==='sweep'?{id:'hammer',up:'hs',leg:4,o:{shout:1}}:{id:'fists',up:'pj',leg:4,o:{shout:1,ang:8}};
  if(n.s==='open')return e<=NF_CFG.headAt?{id:'hoe',up:'af',o:{sink:7,stoop:1,ang:14}}:n.k==='sweep'?{id:'hammer',up:'hf',o:{sink:1,hy:e*8%2<1?1:0}}:{id:'hoe',up:'af',o:{sink:1,hy:e*8%2<1?1:0}};
  if(n.s==='reel')return n.steady===1?{id:'fists',up:null,o:{stoop:1}}:{id:'fists',up:'pg',o:{sink:2,hy:1}};
  return{id:'fists',up:null,leg:walk,o:{hy:1,stoop:1}}}
// where its head is from where it stands: bent over, it hangs low and out in front. Aiming goes by this, so what you see is what you hit
function nfHead(z){if(NF.on&&nfOpen(z)&&!z.crawler){const c=Math.cos(z.dir),s=Math.sin(z.dir);return nfHeadOn(z)?[c*25,-37+s*10,14]:[c*15,-49+s*6,12]}return[0,-57,NF.on?11:9]}
// the part you were pointing at when you let go. Only a moment's grace for the head: passing over it on the way to a leg is not aiming at it
function nfPart(z){const m=AIM_MEM.get(z);return m&&m.part==='head'&&now-m.t<=.12?'head':cursorPart(z)}
// [x, y, how far over, which way]
function nfLean(z){const n=z.nf;if(!NF.on||!n||z.grabbing)return null;const e=n.d-n.t,u=n.d>0?clamp(e/n.d,0,1):1,c=Math.cos(z.dir),s=Math.sin(z.dir);
  if(n.s==='tell'){const b=n.k==='grab'?5*u:-(n.k==='low'?5:8)*Math.sin(Math.min(1,u*1.9)*Math.PI/2),j=u>.62?Math.round(Math.sin(now*60)):0;
    if(n.k==='sweep')return[c*b*.5-s*n.side*6*Math.min(1,u*2)+j,s*b*.3+c*n.side*3*Math.min(1,u*2)];return[c*b+j,s*b*.5+(n.k==='slam'?-3*u:0)]}
  if(n.s==='strike')return[c*8,s*4];if(n.s==='open')return e<=NF_CFG.headAt?[c*9,s*5+3]:[c*4+Math.sin(now*9)*2,s*2];
  if(n.s==='reel'&&n.steady!==1&&n.ha!=null&&!z.crawler){const o=e<.12?e/.12:Math.max(0,1-(e-.12)/(n.d*.62));return[Math.cos(n.ha)*7*o,Math.sin(n.ha)*4*o-3*o,.6*o,Math.cos(n.ha)>=0?1:-1]}return null}
// ---- sound. Recordings already in the game, cut and slowed, and made ones for its voice: each attack has its own
function nfRec(k,o,at){const b=sndBuf(k);if(!b||!AC||MUTED)return;const t=AC.currentTime,s=AC.createBufferSource(),g=AC.createGain(),f=AC.createBiquadFilter(),p=AC.createStereoPanner(),len=Math.min(o.len,b.duration-o.at)/(o.rate||1);s.buffer=b;s.playbackRate.value=o.rate||1;f.type='lowpass';f.frequency.value=o.lp||9000;p.pan.value=clamp((at.x-P.x)/420,-1,1)*.7;
  g.gain.setValueAtTime(o.v,t);g.gain.setValueAtTime(o.v,t+len*.6);g.gain.linearRampToValueAtTime(0,t+len);s.connect(f);f.connect(g);g.connect(p);p.connect(MASTER);s.start(t,o.at);s.stop(t+len+.02)}
function nfThud(v,at){sfx('thud_nf',v,at.x,at.y);nfRec('gate_thud',{at:NF_GATE,len:.4,v:.55*v,rate:.72,lp:420},at)}
const NF_GATE=0;
Object.assign(SFX,{
  thud_nf:(t,v,p)=>{tn(t,.26,{f:86,f2:30,v:.62*v,pan:p});tn(t,.4,{f:44,f2:26,v:.4*v,pan:p});nz(t,.09,{f:240,v:.6*v,pan:p});tn(t,.13,{w:'triangle',f:190,f2:70,v:.4*v,pan:p});nz(t,.05,{type:'bandpass',f:700,v:.25*v,pan:p})},
  scrape_nf:(t,v,p)=>{nz(t+.12,.55,{type:'bandpass',f:2300,f2:1100,q:3,v:.13*v,a:.05,pan:p});tn(t+.1,.05,{w:'triangle',f:1500,f2:900,v:.05*v,pan:p})},
  nf_slam:(t,v,p)=>{tn(t,1,{w:'sawtooth',f:66,f2:150,v:.12*v,lp:620,a:.1,pan:p});tn(t,1,{w:'sawtooth',f:69,f2:158,v:.07*v,lp:520,a:.12,pan:p});nz(t,.95,{buf:'p',type:'bandpass',f:420,f2:900,q:2,v:.1*v,a:.2,pan:p})},
  nf_sweep:(t,v,p)=>{for(let i=0;i<4;i++){tn(t+i*.17,.12,{w:'sawtooth',f:235-i*14,f2:165,v:.085*v,lp:1500,a:.015,pan:p});nz(t+i*.17,.11,{type:'bandpass',f:1500,q:2,v:.09*v,a:.015,pan:p})}},
  nf_low:(t,v,p)=>{nz(t,.9,{buf:'p',type:'bandpass',f:260,q:4,v:.2*v,a:.1,pan:p});tn(t,.85,{w:'sawtooth',f:92,f2:58,v:.09*v,lp:380,a:.08,pan:p})},
  nf_grab:(t,v,p)=>{tn(t,.7,{w:'sawtooth',f:190,f2:330,v:.09*v,lp:1700,a:.04,pan:p});tn(t,.7,{w:'sawtooth',f:197,f2:318,v:.06*v,lp:1500,a:.05,pan:p});nz(t,.65,{type:'bandpass',f:1900,f2:2600,q:2,v:.08*v,a:.06,pan:p})}});

// ---------- the practice spot: one fight, over and over ----------
// Your game is put aside when you go in and handed back exactly as it was when you leave. Nothing is saved while you are here.
const ARENA={on:false,grabs:0,snap:null,over:0,won:0,lost:0,hurt:0,at:null,txt:'',old:false};
function arenaSpot(){const ok=(x,y)=>{for(let j=-11;j<=11;j++)for(let i=-15;i<=15;i++){const k=idx(x+i,y+j);if(!passZ(x+i,y+j)||bIdx[k]>=0||TALL[k]||map[k]!==T.GROUND)return false}return true};for(let y=1100;y<1430;y+=5)for(let x=720;x<1600;x+=7)if(ok(x,y))return[x,y];return[988,1249]}
function arenaGo(){if(P.dead)return;if(!ARENA.on){if(P.lvl)return msg('Come downstairs first.');ARENA.snap=JSON.stringify(buildSave());ARENA.on=true;ARENA.won=ARENA.lost=0;ARENA.at=ARENA.at||arenaSpot();ARENA.god=CHEAT.god;ARENA.frz=CHEAT.freeze}
  NF.on=!ARENA.old;CHEAT.god=CHEAT.freeze=CHEAT.ghost=false;folkReady('hoe');folkReady('hammer');arenaRound()}
function arenaRound(){const [ax,ay]=ARENA.at;for(const z of [...P.grabs])releaseGrab(z);Z.length=0;ZFALL.length=0;if(FOL.z)folReset();parts.length=floats.length=msgs.length=0;NF.want=NF.lurch=null;NF.settle=0;
  for(let i=items.length-1;i>=0;i--)if(Math.hypot(items[i].x/TS-ax,items[i].y/TS-ay)<26)items.splice(i,1);
  for(let y=Math.floor((ay-22)*TS/FCS);y<=Math.floor((ay+22)*TS/FCS);y++)for(let x=Math.floor((ax-26)*TS/FCS);x<=Math.floor((ax+26)*TS/FCS);x++){const h=FCH[y*FCX+x];if(h&&(h.log.length||h.pend&&h.pend.length)){h.g=h.c=null;h.job=null;h.log=[];h.pend=[]}}   // clean ground each time
  Object.assign(P,{x:ax*TS+16,y:ay*TS+16,lx:ax*TS+16,ly:ay*TS+16,hp:100,st:100,stMax:100,stDelay:0,tired:false,wounds:[],fev:null,atk:null,charge:null,dodge:null,downT:0,stumble:0,stag:0,shoveT:0,shoveCd:0,cd:0,action:null,hunger:0,thirst:0,crouch:false,stowed:false,drawT:0,slot:0,iframe:0,kdImm:0,hurt:0,lampOn:false,grime:.1,dirty:0,sick:0,cold:0,vinj:0,fightT:-99,blocking:false});
  W[0]=makeMelee('shovel');W[0].owned=true;clock=13;wxSet('clear',9999);FOL.next=now+999;ARENA.over=0;ARENA.hurt=0;ARENA.grabs=0;ARENA.txt='';
  {const a=(Math.random()-.5)*1.4,L=Z.length;newZombie(P.x+Math.cos(a)*230,P.y+Math.sin(a)*150);const z=Z[L];if(z)Object.assign(z,{kind:'walker',profile:'standard',weapon:null,hp:80,maxHp:80,spd:.92+Math.random()*.14,dmgM:.95,r:12,sc:1,style:'',lucid:false,arena:1,state:'chase',tgt:P,lastSeen:now,lk:{x:P.x,y:P.y},heavyRes:1});if(z){z.zx.oneArm=false;z.dir=Math.PI}}refreshCombatState()}
function arenaLeave(){if(!ARENA.on)return;const s=JSON.parse(ARENA.snap);ARENA.on=false;ARENA.snap=null;NF.on=false;for(const z of [...P.grabs])releaseGrab(z);Z.length=0;ZFALL.length=0;CHEAT.god=ARENA.god;CHEAT.freeze=ARENA.frz;applySave(s)}
function arenaEnd(won){if(ARENA.over)return;ARENA.over=now+(won?1.7:1.5);ARENA[won?'won':'lost']++;ARENA.txt=won?(P.hp<99.5?`Won, with ${Math.round(P.hp)} health left.`:'Won. Not a scratch.'):'It got you.'}
function arenaTick(dt){if(!ARENA.on)return;for(let i=Z.length-1;i>=0;i--)if(!Z[i].arena)Z.splice(i,1);clock=13;P.hunger=P.thirst=0;nfMine(dt);if(!ARENA.over&&!Z.length)arenaEnd(true);if(ARENA.over&&now>ARENA.over)arenaRound();
  if(Math.hypot(P.x/TS-ARENA.at[0],P.y/TS-ARENA.at[1])>24)arenaRound()}
function arenaDied(){if(!ARENA.on)return false;P.hp=1;for(const z of [...P.grabs])releaseGrab(z);for(const z of Z){z.nf=null;z.stun=9}cancelMeleeAttack();P.charge=null;P.downT=now+3;P.downAt=now;sfx('die');arenaEnd(false);return true}
addEventListener('keydown',e=>{if(!ARENA.on||!running||tableOpen()||e.repeat)return;if(e.code==='KeyT')arenaRound();else if(e.code==='KeyO'){ARENA.old=!ARENA.old;NF.on=!ARENA.old;arenaRound()}});
function arenaHUD(){if(ARENA.on)text(ARENA.old?'OLD FIGHT      T  restart      O  new fight':'T  restart      O  old fight',VW/2,40,'#958c7c',400,14,'center')}
