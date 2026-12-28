// ---------- how you fight, everywhere, and the house it was first tried in ----------
// HF.on: on in the world from the start. Off only in the old duel (F2, combat/new-fight.js). ARENA.house: the test house at the end of this file.
// The house (F2, "House fight"). Not a duel: a place with five of them in and around it, something in the back room, and a way in and out. Sneak, fight, throw, run, and start again when it goes wrong.
// The dead use the game's own ears, eyes, searching and paths (zombies/behavior.js, player/stealth.js). This file is only what happens up close, and the house itself.
//   One button hits. No winding up, no locking on. He steps in and swings at the one you point at; about three good ones and it is dead, and the last is always the finish
//   One of them comes at you at a time and the rest work round you. A light weapon only stops it once: hit, and hit, and get out of the way. A heavy one keeps it back, while it lasts
//   Something thrown in the face, or a hard shove into a wall, leaves it stupid, and then one blow ends it. From behind, unseen, a quiet one does
//   Wood breaks. Two bullets. Everything heavy you do is heard
const HF={on:true,mul:1,bricks:0,got:0,tap:0,take:null,who:null,turn:0,z0:0,f:1,last:0,punch:0,wear:0,stab:0,stabT:0,aim:null,kills:0,H:null};
const HF_CFG={walk:122,round:104,near:150,swipeAt:50,lungeMin:78,lungeMax:132,lungeP:.4,lungeCd:3.2,gap:[.12,.5],
  swipe:{warn:.66,lock:.16,fly:.17,go:130,reach:54,half:.85,dmg:27,rec:.85},grab:{warn:.72,lock:.15,fly:.36,go:335,reach:29,half:1.2,rec:1},
  daze:1.8,wall:1.2,shove:{v:430,t:.7},row:1.7,take:{d:54,dur:1},zoom:1.28,zoomTake:1.45,bricks:3};
// dmg: share of an ordinary one. last: hits before it breaks. push: how far it goes back. stag: how long it is out of it. noise: how far off a hit is heard
const HF_W={fists:{dmg:.15,durs:[.05,.05,.05,.06,.14],cost:6,push:130,stag:.4,noise:60,reach:44},knife:{dmg:.27,durs:[.06,.05,.05,.07,.15],cost:7,push:110,stag:.42,noise:60,reach:48},
  board:{dmg:.37,durs:[.11,.07,.05,.11,.2],cost:12,push:270,stag:.62,noise:170,reach:62,last:6,heavy:1},pipe:{dmg:.42,durs:[.13,.08,.05,.12,.24],cost:15,push:290,stag:.7,noise:190,reach:60,last:14,heavy:1}};
// every other weapon: from what it weighs and how hard it hits. Light ones are quick and stop one only once; from heavy (1.5) up they keep it back, cost more wind, are slower and louder
const HF_WC=new Map(),HF_LIGHT=[.06,.05,.05,.07,.15],HF_HEAVY=[.25,.12,.06,.2,.44];
function hfW(w){if(ARENA.house)return HF_W[w.id]||HF_W.board;let C=HF_WC.get(w.id);if(C)return C;const M=MELEE[w.id]||MELEE.fists,wt=M.weight||1,t=clamp((wt-.4)/5.8,0,1);let d=M.dmg*.0145+wt*.025+.04;if(d>.42&&wt<3)d=.42+(d-.42)*.35;
  C={dmg:d,durs:HF_LIGHT.map((v,i)=>v+(HF_HEAVY[i]-v)*t),cost:5+wt*3.2,push:Math.min(330,110+wt*55),stag:Math.min(.85,.4+wt*.09),noise:60+wt*34,reach:(M.range||44)+4,heavy:wt>=1.5?1:0,many:classOf(w.id)===WCLASS.sweep?3:wt>=3?2:1};HF_WC.set(w.id,C);return C}
const HF_HP=95;      // what the shares above are shares of. A tougher one simply takes more
const hfBig=z=>z.kind==='brute',hfBricks=()=>ARENA.house?HF.bricks:invCount('brick')||(W[0].id==='brick'?1:0);
const hfPace=z=>(ARENA.house?z.spd:(z.kind==='runner'?1.42:z.kind==='shambler'?.98:hfBig(z)?.95:1.13+(z.id%7)*.02))*(z.crawler?.34:1)*(z.limp?.6:1)*(z.slowT>now?.5:1)*(z.legT>now?.6:1);
const hfSet=(z,s,t,k)=>{const h=z.hf||(z.hf={px:0,py:0,row:0,rowT:-9});h.s=s;h.t=h.d=t||0;h.k=k;h.hit=false;h.clear=0;h.a=null;return h};
const hfAware=z=>z.state==='chase'&&(z.tgt===P||!z.tgt);
function hfAlert(z){if(z.dormant){z.dormant=false;z.riseT=0;z.riseAt=0}if(!hfAware(z)){z.mark=1.3;sfx('snarl',.9,z.x,z.y);z.hf&&(z.hf.cd=now+.9)}z.state='chase';z.tgt=P;z.prey=null;z.aw=1;z.lastSeen=now;z.lk={x:P.x,y:P.y};z.path=[]}
const hfFree=()=>{HF.who=null;HF.turn=now+HF_CFG.gap[0]+Math.random()*(HF_CFG.gap[1]-HF_CFG.gap[0])};
function hfThrow(z,a,v,t,s='reel'){const h=hfSet(z,s,t);h.px=Math.cos(a)*v;h.py=Math.sin(a)*v;h.ha=a;h.steady=0;h.rk=s==='daze'?'fold':'';z.stun=0;z.path=[];if(HF.who===z)hfFree()}

// ---- one of the dead, near you. False: the rest of its mind (searching, wandering, coming from far off) is the game's own
function hfMind(z,dt){const h=z.hf||hfSet(z,'close'),C=HF_CFG,dx=P.x-z.x,dy=P.y-z.y,d=Math.hypot(dx,dy)||1,face=k=>{z.dir+=angDiff(Math.atan2(P.y-z.y,P.x-z.x),z.dir)*Math.min(1,dt*k)};
  if(P.dead||CHEAT.ghost||ARENA.house&&ARENA.over){if(h.s!=='close')hfSet(z,'close');return !!ARENA.house}
  h.t-=dt;
  if(h.s==='held')return true;
  if(h.px||h.py){const v=Math.hypot(h.px,h.py)*(hfBig(z)?.45:1),x=z.x,y=z.y;moveCircle(z,h.px*dt,h.py*dt,true);
    if(v>210&&!h.wall&&Math.hypot(z.x-x,z.y-y)<v*dt*.35){h.wall=1;h.px=h.py=0;sfx('bash',1,z.x,z.y);sfx('crunch',.5,z.x,z.y);shake=Math.max(shake,3.5);makeNoise(z.x,z.y,190,false,P);const n=hfSet(z,'daze',C.wall);n.rk='fold';if(HF.who===z)hfFree();return true}
    const k=Math.pow(.86,dt*60);h.px*=k;h.py*=k;if(v<8)h.px=h.py=0}
  if(h.s==='reel'||h.s==='daze'||h.s==='open'){if(h.t<h.d*.35&&h.s!=='daze')face(5);if(h.t<=0){h.rk='';h.wall=0;hfSet(z,'close');hfAlert(z)}return true}
  if(h.s==='tell'){const K=hfAtk(z,h.k);if(h.t>K.lock)face(10);else if(h.a==null){const q=K.lock+K.fly*.5;h.a=Math.atan2(P.y+(P.vy||0)*q*.6-z.y,P.x+(P.vx||0)*q*.6-z.x)}
    if(h.k==='swipe'&&d>44&&!h.clear)moveCircle(z,dx/d*122*hfSlow(z)*dt,dy/d*122*hfSlow(z)*dt,true);
    if(h.t<=0){const a=h.a==null?z.dir:h.a,k=h.k,side=h.side;hfSet(z,'strike',K.fly,k);h.side=side;h.a=a;z.dir=a;sfx(k==='grab'?'swingH':'swing',1,z.x,z.y)}return true}
  if(h.s==='strike'){const K=hfAtk(z,h.k);moveCircle(z,Math.cos(h.a)*K.go*dt,Math.sin(h.a)*K.go*dt,true);const e=Math.hypot(P.x-z.x,P.y-z.y);
    if(!h.hit&&!(P.iframe>0)&&e<K.reach&&Math.abs(angDiff(Math.atan2(P.y-z.y,P.x-z.x),h.a))<K.half&&los(z.x,z.y,P.x,P.y)){h.hit=true;hfFree();if(h.k==='grab'){hfSet(z,'close');HF.stab=0;hfBroke();startGrab(z);return true}hfHurt(z,K.dmg,h.a)}
    if(h.t<=0){const hit=h.hit,K1=K;if(HF.who===z)hfFree();const n=hfSet(z,'open',hit?.35:K1.rec);n.rk='';sfx('zstep',.8,z.x,z.y)}return true}
  if(z.dormant)return false;
  if(!hfAware(z)){if(z.state==='wander'&&!z.path.length&&!(z.idle>0)&&z.beat){if(z.there){z.there=0;z.idle=2+Math.random()*4}else{z.leg=(z.leg+1)%z.beat.length;z.there=1;const q=z.beat[z.leg];z.path=findPath(z.x,z.y,q[0],q[1])||[]}}return false}
  if(d>C.near||!los(z.x,z.y,P.x,P.y)||!wayClear(z.x,z.y,P.x,P.y,2)){if(HF.who===z)hfFree();return false}
  z.lastSeen=now;z.lk={x:P.x,y:P.y};z.tgt=P;z.aw=1;z.path=[];z.open=0;z.atk=0;face(8);
  if(HF.who&&(!Z.includes(HF.who)||HF.who.hp<=0||!hfAware(HF.who)))HF.who=null;
  const slow=hfPace(z),far=infArmOk(z)&&!hfBig(z);
  if(!HF.who&&now>HF.turn&&!P.grabs.length&&now>(h.cd||0)&&!Z.some(o=>o!==z&&o.hf&&hfAware(o)&&o.hf.s==='close'&&now>(o.hf.cd||0)&&Math.hypot(o.x-P.x,o.y-P.y)<d-14&&los(o.x,o.y,P.x,P.y)))HF.who=z;
  if(HF.who===z||P.grabs.length){const mine=HF.who===z;
    if(mine&&far&&d>C.lungeMin&&d<C.lungeMax&&now>(h.lc||0)){h.lc=now+C.lungeCd;if(Math.random()<(P.tired||P.stumble>now?.95:z.kind==='runner'?.8:z.style==='grabber'?.6:C.lungeP)){hfTell(z,'grab');return true}}
    if(d<=(z.crawler?38:C.swipeAt)&&(mine||Math.random()<dt*2.2)){hfTell(z,'swipe');return true}
    if(d>(z.crawler?30:C.swipeAt-6))steer(z,P.x,P.y,C.walk*slow,dt);return true}
  // not its turn: round to the side you are not looking at
  {const side=z.id&1?1:-1,a0=Math.atan2(z.y-P.y,z.x-P.x),off=angDiff(a0,P.aim),turn=Math.abs(off)>2.5?0:side*.7,tx=P.x+Math.cos(a0+turn)*84,ty=P.y+Math.sin(a0+turn)*84;if(Math.hypot(tx-z.x,ty-z.y)>10&&los(z.x,z.y,tx,ty)){const ds=z.dir;steer(z,tx,ty,C.round*slow,dt);z.dir=ds}else if(d>96)steer(z,P.x,P.y,C.round*slow,dt)}
  return true}
const hfSlow=z=>z.crawler?.3:hfBig(z)?.8:z.limp?.6:1;
// one with something in its hand reaches further and cuts deeper. A big one takes longer over it and it is worth getting out of the way
const HF_BIG={warn:.9,lock:.18,fly:.2,go:140,reach:62,half:1,dmg:31,rec:1.1},HF_ARMED={warn:.7,lock:.16,fly:.17,go:130,reach:60,half:.9,dmg:31,rec:.85},HF_LOW={warn:.66,lock:.16,fly:.2,go:150,reach:38,half:1,dmg:17,rec:1};
const hfAtk=(z,k)=>k!=='swipe'?HF_CFG[k]:z.crawler?HF_LOW:hfBig(z)?HF_BIG:z.weapon&&infArmOk(z)?HF_ARMED:HF_CFG.swipe;
function hfTell(z,k){const h=hfSet(z,'tell',hfAtk(z,k).warn,k);h.side=Math.random()<.5?1:-1;h.arm=Math.random()<.5;sfx(k==='grab'?'nf_grab':h.arm?'nf_slam':'nf_sweep',k==='grab'?1:.8,z.x,z.y)}

// the same poses as the other test (combat/new-fight.js), by its names for them
function hfLook(z){const h=z.hf;if(!h)return null;const L=h.L||(h.L={});Object.assign(L,{t:h.t,d:h.d,a:h.a,fl:h.fl||0,fa:h.fa||0,ha:h.ha,side:h.side||1,tw:0,steady:h.steady,rk:h.rk||'',s:h.s==='daze'||h.s==='held'?'reel':h.s,k:h.k==='swipe'?h.arm?'slam':'sweep':h.k});if(h.s==='held')L.rk='';return L}

// ---- you
function hfBroke(){cancelMeleeAttack();P.charge=null;HF.tap=0;if(HF.take){const z=HF.take.z;HF.take=null;if(Z.includes(z)){hfThrow(z,Math.atan2(z.y-P.y,z.x-P.x),200,.5);hfAlert(z)}}}
function hfHurt(z,n,a){const held=P.blocking&&Math.abs(angDiff(a+Math.PI,P.aim))<=COMBAT_CFG.blockArcHalf&&P.st>10&&!P.tired,arm=z.weapon&&infArmOk(z);if(!held)hfBroke();HITBY=arm?'armed_'+z.weapon:'swipe';hurtPlayer(ARENA.house?n*(z.dmgM||1):zDmg(z,n*(hfBig(z)?.72:.9)),a,false,hfBig(z)?'heavy':'normal');HITBY=null;if(held){shake=Math.max(shake,4);return}ARENA.hurt++;if(P.dead||ARENA.house&&ARENA.over)return;P.stag=Math.max(P.stag||0,now+.28);P.crouch=false;nfThud(1,P);hitStop=Math.max(hitStop,.09);shake=Math.max(shake,7);nfKick(a,20);HF.punch=.7}
// the one you mean: near, and where you point
function hfPick(max){let b=null,bs=1e9;const ca=Math.atan2(mouse.wy-(P.y-26),mouse.wx-P.x);for(const z of Z){if(z.hp<=0||z.grabbing)continue;const d=Math.hypot(z.x-P.x,z.y-P.y);if(d>max||!los(P.x,P.y,z.x,z.y))continue;const o=Math.abs(angDiff(Math.atan2(z.y-P.y,z.x-P.x),ca)),c=Math.hypot(mouse.wx-z.x,mouse.wy-(z.y-28));if(o>1.05&&c>46)continue;const s=d+o*55;if(s<bs){bs=s;b=z}}return b}
const hfBehind=z=>!hfAware(z)&&(z.dormant||Math.abs(angDiff(Math.atan2(P.y-z.y,P.x-z.x),z.dir))>1.25);
function hfHands(){if(mouse.fresh)HF.tap=now+.28;HF.aim=null;
  if(HF.take||ARENA.house&&ARENA.over||P.dead)return;
  if(P.grabs.length){if(HF.tap>now&&now>HF.stabT){HF.tap=0;HF.stabT=now+.36;hfStab(P.grabs[0])}return}
  if(mouse.aim&&hfBricks()>0){HF.aim=hfArc();if(HF.tap>now&&canSwing()){HF.tap=0;hfToss(HF.aim)}return}
  if(HF.tap<=now||!canSwing()||P.stowed||handsEmpty())return;HF.tap=0;
  if(meleeBroken(curW())){sfx('dry');msg(`Your ${curW().name.toLowerCase()} is broken. Repair it at a workbench or with a repair kit.`);P.cd=.4;return}
  const q=K.ShiftLeft||K.ShiftRight?null:hfPick(HF_CFG.take.d);if(q&&!hfBig(q)&&hfBehind(q))return hfTake(q);
  const w=curW(),C=hfW(w),z=hfPick(C.reach+58),a=z?Math.atan2(z.y-P.y,z.x-P.x):Math.atan2(mouse.wy-(P.y-22),mouse.wx-P.x),fin=z&&(z.hf&&z.hf.s==='daze'||z.hp<=C.dmg*(ARENA.house?100:HF_HP)*1.02),s0=P.st;P.aim=a;
  const k=startMeleeAttack(w,{quick:!C.heavy&&!fin,frac:fin?1:C.heavy?.5:.2});if(!k)return;P.st=Math.max(0,s0-C.cost);P.stDelay=.5;const tired=s0<C.cost?1.45:1;
  Object.assign(k,{aim:a,durs:C.durs.map((t,i)=>t*tired*(fin&&i<2?1.25:fin&&i===4?1.5:1)),reach:Math.max(k.reach||0,C.reach),arc:1.7,hf:1,want:z,weak:false,step:z?clamp((Math.hypot(z.x-P.x,z.y-P.y)-38)/((C.durs[0]+C.durs[1])*tired),0,300):ARENA.house?60:24})}
// what your swing does
function hfHit(z){const k=P.atk;if(HF.take||!k)return true;if(k.done>=(C0=>C0.many||1)(hfW(k.weapon))||k.want&&!k.done&&k.want!==z&&Z.includes(k.want)&&Math.hypot(k.want.x-P.x,k.want.y-P.y)<k.reach+14)return true;k.done=(k.done||0)+1;if(ARENA.house)k.met=true;
  const w=k.weapon,C=hfW(w),h=z.hf||hfSet(z,'close'),a=Math.atan2(z.y-P.y,z.x-P.x),daze=h.s==='daze',cold=!hfAware(z),n=now-h.rowT<HF_CFG.row?h.row+1:1;h.row=n;h.rowT=now;
  makeNoise(z.x,z.y,C.noise,false,P);const big=hfBig(z);z.hp-=(ARENA.house?100:HF_HP)*C.dmg*(cold?big?2.2:1.8:1)*(P.tired?.6:1)*(daze&&big?1.8:big&&!C.heavy?.5:1)*(1-.35*(k.done-1))*(ARENA.house?1:meleeWear(w).dmg);const kill=daze&&!big||z.downT>0&&!big||z.hp<=0;if(!ARENA.house&&w.bleed)z.bleed=Math.min(24,(z.bleed||0)+w.bleed*.6);
  blood(z.x,z.y,4,a);z.flashT=now+.05;hfDent(w,C);
  if(kill){z.hp=0;HF.kills++;HF.punch=1;hitStop=Math.max(hitStop,.17);shake=Math.max(shake,C.heavy?6.5:4);nfThud(C.heavy?1.3:.8,z);sfx('crunch',1.1,z.x,z.y);if(!C.heavy)sfx('wc_stab',1.2,z.x,z.y);nfKick(a,C.heavy?20:11);if(HF.who===z)hfFree();z.snapT=now+.3;if(w.decap&&Math.random()<w.decap)z.decap=true;killZ(z,a);return true}
  hfAlert(z);if(C.heavy){nfThud(.95,z);sfx('hit',.9,z.x,z.y)}else{sfx('wc_stab',1.2,z.x,z.y);sfx('zhurt',.7,z.x,z.y)}hitStop=Math.max(hitStop,C.heavy?.1:.055);shake=Math.max(shake,C.heavy?4:2);nfKick(a,C.heavy?13:6);
  if(big&&(!C.heavy||h.s==='tell')){h.fl=now+.15;h.fa=a;return true}      // it does not care
  if(h.s==='strike'){h.fl=now+.15;h.fa=a;return true}      // too late: it is already on its way
  // something light does not stop an arm that is already up; something heavy does, if it gets there in time
  if(h.s==='tell'&&(!C.heavy||h.t<.17)){h.fl=now+.15;h.fa=a;return true}
  if(n>(C.heavy?2:1)&&h.s!=='open'){h.fl=now+.15;h.fa=a;h.px=Math.cos(a)*60;h.py=Math.sin(a)*60;h.row=0;{HF.who=z;hfTell(z,Math.random()<.4?'grab':'swipe')}return true}      // it comes through that one
  hfThrow(z,a,C.push,C.stag*(n>1?.72:1)*(big?.55:1));return true}
function hfDent(w,C){if(!C.last)return;HF.wear++;if(HF.wear<C.last)return;HF.wear=0;sfx(w.id==='board'?'rip':'clink',1.2);sfx('thunk',1.2);for(let i=0;i<9;i++)parts.push({x:P.x+Math.cos(P.aim)*26,y:P.y-34,vx:Math.cos(P.aim)*R(20,150)+R(-60,60),vy:R(-90,20),l:R(.3,.7),c:w.id==='board'?'#7a5c3e':'#8a8a86'});HF.drop=1}
function hfStab(z){HF.stab++;P.st=Math.max(0,P.st-5);P.stDelay=.4;P.swing=.16;sfx('wc_stab',1.3,z.x,z.y);sfx('zhurt',.8,z.x,z.y);z.flashT=now+.05;hitStop=Math.max(hitStop,.05);shake=Math.max(shake,3);const a=Math.atan2(z.y-P.y,z.x-P.x);blood(z.x,z.y,3,a);z.hp-=16;
  if(z.hp<=0){HF.kills++;HF.punch=1;nfThud(1,z);sfx('crunch',1,z.x,z.y);hitStop=Math.max(hitStop,.16);releaseGrab(z);killZ(z,a);return}if(HF.stab>=3){HF.stab=0;releaseGrab(z);hfThrow(z,a,300,.8)}}
// from behind: slow, close, and nearly quiet. You are not going anywhere until it is done
function hfTake(z){const a=Math.atan2(z.y-P.y,z.x-P.x);if(z.dormant){z.dormant=false;z.riseT=0;z.riseAt=0}hfSet(z,'held',9);z.path=[];z.dir=a;P.aim=a;P.crouch=false;HF.take={z,t:0,a,n:0};const k=startMeleeAttack(curW(),{quick:true,frac:0});if(k){k.durs=[.42,.1,.08,.22,.2];k.aim=a;k.done=1}sfx('cloth',1);sfx('nf_oof',.5,z.x,z.y)}
function hfTakeTick(dt){const T=HF.take,z=T.z;if(!Z.includes(z)){HF.take=null;return}T.t+=dt;P.stag=now+.05;P.aim=T.a;const tx=P.x+Math.cos(T.a)*17,ty=P.y+Math.sin(T.a)*13+1;z.x+=(tx-z.x)*Math.min(1,dt*14);z.y+=(ty-z.y)*Math.min(1,dt*14);z.dir=T.a;
  if(T.t>.45&&!T.n){T.n=1;sfx('wc_stab',.8,z.x,z.y);sfx('nf_throat',.55,z.x,z.y);hitStop=Math.max(hitStop,.05);shake=Math.max(shake,1.5)}
  if(T.t>=HF_CFG.take.dur){HF.take=null;HF.kills++;makeNoise(z.x,z.y,55,false,P);sfx('thud',.5,z.x,z.y);z.hp=0;killZ(z,T.a)}}
function hfShove(z,a){if(!HF.on)return false;const S=HF_CFG.shove,h=z.hf||hfSet(z,'close');if(h.s==='strike'&&h.k==='grab')return true;hfAlert(z);if(hfBig(z)&&h.s==='tell')return true;hfThrow(z,a,S.v,S.t*(hfBig(z)?.6:1));sfx('shove',1,z.x,z.y);return true}
// you threw yourself clear: it is already going where you were
function hfDodged(x,y){if(HF.on)for(const z of Z)if(z.hf&&z.hf.s==='tell'){z.hf.clear=1;if(z.hf.a==null)z.hf.a=Math.atan2(y-z.y,x-z.x)}}
// ---- bricks
function hfArc(){let tx=mouse.wx,ty=mouse.wy+8;{let b=null,bd=26;for(const z of Z){const c=Math.hypot(tx-z.x,Math.max(0,Math.abs(mouse.wy-(z.y-30))-32));if(c<bd){bd=c;b=z}}if(b){tx=b.x+(b.x-b.lx)*8;ty=b.y+(b.y-b.ly)*8}}   // pointing at one of them, anywhere on it, is throwing it at that one
  const d=Math.hypot(tx-P.x,ty-P.y),m=Math.min(1,360/Math.max(1,d));return[P.x+(tx-P.x)*m,P.y+(ty-P.y)*m]}
function hfToss([tx,ty]){if(ARENA.house)HF.bricks--;else{const i=INV.slots.findIndex(s=>s&&s.k==='brick');if(i>=0){const s=INV.slots[i];if(s.n>1)s.n--;else INV.slots[i]=null;invDirty=1}else if(W[0].id==='brick'){W[0]=makeMelee('fists');clearPlayerSprites()}else return}P.aim=Math.atan2(ty-P.y,tx-P.x);projectiles.push({k:'brick',sx:P.x,sy:P.y,tx,ty,x:P.x,y:P.y,t:0,T:Math.max(.2,Math.hypot(tx-P.x,ty-P.y)/540),hit:false});P.cd=.3;P.swing=.18;P.st=Math.max(0,P.st-6);sfx('swing')}
function hfBrick(z,a){if(!HF.on)return false;hfAlert(z);hfThrow(z,a,150,HF_CFG.daze*(hfBig(z)?.45:1),'daze');z.hp-=22;nfThud(.8,z);sfx('crunch',.7,z.x,z.y);sfx('hit',1,z.x,z.y);hitStop=Math.max(hitStop,.08);shake=Math.max(shake,3);if(z.hp<=0){HF.kills++;killZ(z,a)}return true}

// ---- the place
function hfGo(){if(P.dead)return;if(!ARENA.on){if(P.lvl)return msg('Come downstairs first.');ARENA.snap=JSON.stringify(buildSave());ARENA.on=true;ARENA.won=ARENA.lost=0;ARENA.god=CHEAT.god;ARENA.frz=CHEAT.freeze}
  ARENA.house=true;NF.on=false;HF.on=true;CHEAT.god=CHEAT.freeze=CHEAT.ghost=false;folkReady('hoe');folkReady('hammer');arenaRound()}
function hfLeave(){ARENA.house=false;HF.on=true;HF.take=HF.who=HF.aim=null;HF.tap=0}
const HF_DEAD=[   // where it starts (tiles from the corner of the house), its rounds, whether it is lying down
  {at:[8.5,6.4],beat:[[8.5,6.4],[11.5,9.5]],dir:-Math.PI/2},{at:[8.4,15],beat:[[8.4,14.5],[8.4,19.5]],dir:Math.PI/2},{at:[12.5,18.5],lie:1},{at:[4,25],beat:[[1,25],[14,25.5]],dir:0},{at:[16,8],beat:[[16,5],[16,11]],dir:Math.PI/2}];
const HF_THINGS=[['brick',10.5,26.5],['brick',3.2,15.5],['brick',11.6,10.6],['board',9.2,24],['pipe',14.5,19.5]];
function hfRound(){const H=HF.H=HOUSES[0],[hx,hy]=H.at.ground,px=(x,y)=>[(hx+x)*TS,(hy+y)*TS];ARENA.at=[hx+8,hy+16];for(const z of [...P.grabs])releaseGrab(z);Z.length=0;ZFALL.length=0;if(FOL.z)folReset();parts.length=floats.length=msgs.length=projectiles.length=0;
  for(let i=items.length-1;i>=0;i--)if(Math.hypot(items[i].x/TS-ARENA.at[0],items[i].y/TS-ARENA.at[1])<34)items.splice(i,1);
  for(let y=Math.max(0,Math.floor((hy-6)*TS/FCS));y<=Math.floor((hy+36)*TS/FCS);y++)for(let x=0;x<=Math.floor((hx+30)*TS/FCS);x++){const h=FCH[y*FCX+x];if(h&&(h.log.length||h.pend&&h.pend.length)){h.g=h.c=null;h.job=null;h.log=[];h.pend=[]}}
  for(const b of BAR_ALL)if(b.H===H)barOff(b);for(const c of H.loot)c.off=true;for(const [a,b] of H.doors)doorOpen[idx(a,b)]=0;rebuildSolid();
  let s=null;for(let r=0;r<12&&!s;r++)for(let i=-r;i<=r&&!s;i++){const x=hx+8+i,y=hy+32+(r>>2);if(passZ(x,y)&&map[idx(x,y)]!==T.TREE)s=[x*TS+16,y*TS+16]}s=s||px(8.5,30);HF.exit=(hy+30)*TS;
  Object.assign(P,{x:s[0],y:s[1],lx:s[0],ly:s[1],hp:100,st:100,stMax:100,stDelay:0,tired:false,wounds:[],fev:null,atk:null,charge:null,dodge:null,downT:0,stumble:0,stag:0,shoveT:0,shoveCd:0,cd:0,action:null,hunger:0,thirst:0,crouch:false,stowed:false,drawT:0,slot:0,iframe:0,kdImm:0,hurt:0,lampOn:false,grime:.1,dirty:0,sick:0,cold:0,vinj:0,fightT:-99,blocking:false,rounds:0});
  W[0]=makeMelee('knife');W[0].owned=true;W[2]=makeAnyGun('rev',{loaded:2});W[2].owned=true;clock=HF_CLOCK;wxSet('clear',9999);FOL.next=now+9999;
  Object.assign(HF,{bricks:1,got:0,tap:0,take:null,who:null,turn:0,punch:0,wear:0,stab:0,drop:0,kills:0,t0:now});Object.assign(ARENA,{over:0,hurt:0,grabs:0,txt:''});
  for(const Q of HF_DEAD){const [x,y]=px(...Q.at),L=Z.length;newZombie(x,y);const z=Z[L];if(!z)continue;Object.assign(z,{x,y,lx:x,ly:y,kind:'walker',profile:'standard',weapon:null,hp:100,maxHp:100,spd:1.16+Math.random()*.14,dmgM:1,r:12,sc:1,style:'',iq:1,lucid:false,arena:1,state:'wander',tgt:null,aw:0,path:[],idle:1+Math.random()*3,beat:Q.beat?Q.beat.map(q=>px(...q)):null,leg:Math.random()*2|0,there:0,heavyRes:1,crawler:false});z.zx.oneArm=false;z.dir=Q.dir||0;hfSet(z,'close');if(Q.lie)makeDormant(z)}
  for(const [k,x,y] of HF_THINGS){const q=px(x,y);items.push({x:q[0],y:q[1],kind:k,hf:1,dur:99})}{const q=px(6.6,2.6);items.push({x:q[0],y:q[1],kind:'powder',n:1,hf:2})}
  refreshCombatState()}
const HF_CLOCK=18.75;
function hfTick(dt){clock=HF_CLOCK;P.hunger=P.thirst=0;
  if(HF.drop&&!P.atk){HF.drop=0;W[0]=makeMelee('knife');W[0].owned=true;clearPlayerSprites()}
  if(!P.dead&&!ARENA.over)for(let i=items.length-1;i>=0;i--){const it=items[i];if(Math.hypot(it.x-P.x,it.y-P.y)>25)continue;
    if(it.hf===2){HF.got=1;items.splice(i,1);sfx('loot')}else if(it.kind==='brick'){if(HF.bricks>=HF_CFG.bricks||projectiles.length)continue;HF.bricks++;items.splice(i,1);sfx('loot',.6)}
    else if(HF_W[it.kind]&&W[0].id==='knife'&&!P.atk&&!HF.take){W[0]=makeMelee(it.kind);W[0].owned=true;HF.wear=0;items.splice(i,1);sfx('thunk',.5);clearPlayerSprites()}}
  if(HF.got&&!ARENA.over&&P.y>HF.exit){ARENA.over=now+2.6;ARENA.won++;ARENA.txt=`Out, in ${Math.round(now-HF.t0)} seconds. ${HF.kills?HF.kills+' of them dead':'Nobody knew you were there'}.`;if(!HF.kills&&Z.some(hfAware))ARENA.txt=ARENA.txt.replace('Nobody knew you were there','They are still looking')}
  if(ARENA.over&&now>ARENA.over)arenaRound();else if(Math.hypot(P.x/TS-ARENA.at[0],P.y/TS-ARENA.at[1])>44)arenaRound();
}
// every step, wherever you are: a kill from behind, the step into a swing, and the view, which closes in when they do
function hfStep(dt){if(!HF.on||P.dead){if(HF.take)HF.take=null;return}if(HF.take)hfTakeTick(dt);const k=P.atk;if(k&&k.hf&&k.stage<=1&&k.step)moveCircle(P,Math.cos(k.aim)*k.step*dt,Math.sin(k.aim)*k.step*dt,false);if(!HF.last)HF.z0=HF.last=VIEW.to;
  const near=Z.some(z=>hfAware(z)&&Math.hypot(z.x-P.x,z.y-P.y)<175)||P.grabs.length,want=HF.take?HF_CFG.zoomTake:near?HF_CFG.zoom:1;HF.punch=Math.max(0,HF.punch-dt*3.2);
  if(Math.abs(VIEW.to-HF.last)>.0005)HF.z0*=VIEW.to/HF.last;HF.f+=(want-HF.f)*(1-Math.exp(-dt*(want>HF.f?4:1.1)));const to=clamp(HF.z0*(HF.f+HF.punch*.06),VIEW.min,VIEW.max);if(Math.abs(to-VIEW.to)>.002){VIEW.to=to;VIEW.rest=1}HF.last=VIEW.to;HF.mul=VIEW.to/HF.z0}
function hfAimDots(){if(!HF.on||!HF.aim||P.dead)return;
  {const x=(HF.aim[0]-vX)*KS,y=(HF.aim[1]-vY)*KS,x0=(P.x-vX)*KS,y0=(P.y-40-vY)*KS;ctx.save();ctx.fillStyle='rgba(232,220,196,.5)';for(let i=1;i<12;i++){const u=i/12;ctx.fillRect(Math.round(x0+(x-x0)*u)-1,Math.round(y0+(y-y0)*u-Math.sin(u*Math.PI)*38*KS*.6)-1,3,3)}ctx.strokeStyle='rgba(232,220,196,.75)';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(x,y,13*KS*.7,7*KS*.7,0,0,7);ctx.stroke();ctx.restore()}}

function hfHUD(){const w=W[0],C=hfW(w);text(`T restart    right mouse + click throw    F shove    V crouch    3 revolver    test 6`,VW/2+110,VH-26,'#958c7c',400,14,'center');
  text(ARENA.txt||(HF.got?'You have it. Get back the way you came.':'There is fever powder in the pantry, behind the kitchen. Get it and get out.'),VW/2+70,40,'#c9bda4',400,16,'center');
  text(`${HF.bricks} brick${HF.bricks===1?'':'s'}     ${w.name.toLowerCase()}${C.last&&HF.wear>=C.last-2?', about to break':''}     ${W[2].loaded} bullet${W[2].loaded===1?'':'s'}`,VW/2+70,62,'#958c7c',400,14,'center');}
