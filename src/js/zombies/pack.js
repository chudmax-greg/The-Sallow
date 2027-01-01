// ---------- the dead work together: one presses, the rest go wide, one cuts across a circle. Same rules whether they hunt the player or anyone else ----------
// Running away in a straight line always works on anything that isn't a runner: no burst, no cutting off, no extra speed
// pace: how fast a fight runs. 1 is what it was; lower is slower. prep is how long they take to swing, gap how long until the same one tries again
const PACE={move:.86,runner:.92,prep:1.18,gap:1.35,night:.06};   // night: how much quicker they are in the dark (never shorter warnings)
// near, far: they hurry while they are a way off and drop to a walk for the last stretch. slow and fast are those two speeds, as a share of their own pace
const WALK_IN={near:125,far:230,slow:.56,fast:1.08};
const walkIn=d=>WALK_IN.slow+(WALK_IN.fast-WALK_IN.slow)*clamp((d-WALK_IN.near)/(WALK_IN.far-WALK_IN.near),0,1);
// flank: how hard they work for an angle on you (1 is the tuned default; lower softens every flanking number at once)
// atOnce: how many may be swinging, lunging or holding on at the same time (one more when there are `many` of them, or while one has hold of you); the rest crowd and wait. breath: seconds of nothing after each attack before the next one starts. stagger: in px, how far behind the one ahead the next keeps while they come in. deep: how far round the one in a big group that goes for your back
const PACK_CFG={flank:1,resetMax:2,atOnce:1,many:5,breath:.95,breathMany:.5,stagger:70,deep:2.7,range:340,wideR:105,wideMul:1.04,pressDist:60,pairArc:0,bait:2.4,backMul:1.12,roleHold:1.1,burstMul:1.4,burstDur:.8,burstCd:3.6,backAngle:1.9,behindPrep:1.25,sampleGap:.12,sampleSpan:2.6,ring:98,tooNear:66,roundMul:.72,rush:1.9,rushMul:1.12,wait:{1:1.4,2:2.6,3:3.6},
  // by z.iq: how far round it goes, how long it dithers first, how long it keeps trying before it just comes at you
  skill:{1:{turn:.45,arc:1.4,delay:.6,give:6},2:{turn:.65,arc:1.7,delay:.25,give:7},3:{turn:.85,arc:1.9,delay:.05,give:8}}};   // arc: about 80, 97 and 109 degrees off where you look: the edge of your sight, not your back
// which way somebody is looking: the player's aim, a townsperson's facing. The flank is worked out from this, not from where the others stand
// is another one already out of your sight, at your side or your back? Then this one being looked at is the moment to go, not to back off
function packCovered(z,t,fa){for(const o of Z){if(o===z||o.tgt!==t||o.state!=='chase'||o.dormant||o.grabbing||o.downT>0)continue;if(Math.hypot(o.x-t.x,o.y-t.y)>PACK_CFG.ring+70)continue;if(Math.abs(angDiff(Math.atan2(o.y-t.y,o.x-t.x),fa))>1.6)return true}return false}
// only so many at once: the others wait their turn at arm's length
const packLast=new WeakMap();   // when the last attack on each person ended, and whose it was
function packDone(z,t){packLast.set(t,{t:now,z})}
function packSlot(z,t){let n=0,c=1,held=false;for(const o of Z){if(o===z||o.tgt!==t||o.dormant)continue;if(o.state==='chase'&&Math.hypot(o.x-t.x,o.y-t.y)<PACK_CFG.range)c++;if(o.grabbing)held=true;if(o.atk>0||o.lunge||o.grabbing)n++}
  const many=c>=PACK_CFG.many,L=packLast.get(t);if(L&&now>=L.t&&now-L.t<(many?PACK_CFG.breathMany:PACK_CFG.breath)&&!(L.z===z&&z.quickNext)&&!held)return false;
  return n<PACK_CFG.atOnce+(many||held?1:0)}
// a gun held on one of them, close: now and then it goes sideways out of the line. Some never do, and none do it twice running
const DUCK={odds:{1:.12,2:.3,3:.45},range:270,line:.09,dur:.42,speed:118,again:[4,7],no:[1.6,2.8]};
function packDuck(z,d){if(now<(z.duckT||0))return true;if(!P.aiming||P.focus<.3||d>DUCK.range||d<50||z.kind==='brute'||z.crawler||z.atk>0||now<(z.duckCd||0))return false;const w=curW();if(w.type!=='gun'||!(w.loaded>0))return false;
  const a=Math.atan2(z.y-36-(P.y-22),z.x-P.x);if(Math.abs(angDiff(a,P.aim))>DUCK.line+10/d)return false;
  if(Math.random()>=(DUCK.odds[z.iq||2]||.3)){z.duckCd=now+R(...DUCK.no);return false}
  z.duckCd=now+R(...DUCK.again);z.duckT=now+DUCK.dur;z.duckS=Math.random()<.5?-1:1;return true}
function packDuckMove(z,dt){const a=Math.atan2(z.y-P.y,z.x-P.x)+z.duckS*Math.PI/2;z.dir+=angDiff(Math.atan2(P.y-z.y,P.x-z.x),z.dir)*Math.min(1,dt*6);moveCircle(z,Math.cos(a)*DUCK.speed*dt,Math.sin(a)*DUCK.speed*dt,true)}
const packFace=t=>t===P?P.aim:t.aim!=null?t.aim:t.dir!=null?t.dir:null;
const packTrail=new WeakMap(),packNow=new WeakMap();
// how somebody has been moving lately: going round in a loop, getting clean away, or neither
function packMotion(t){let m=packTrail.get(t);if(!m){m={s:[],at:-1,w:0,vx:0,vy:0,loop:false,away:false,sp:0};packTrail.set(t,m)}
  const last=m.s[m.s.length-1];if(last&&now<last.t)m.s.length=0;
  if(!m.s.length||now-m.s[m.s.length-1].t>=PACK_CFG.sampleGap){m.s.push({x:t.x,y:t.y,t:now});while(m.s.length&&now-m.s[0].t>PACK_CFG.sampleSpan)m.s.shift();
    const s=m.s,n=s.length;let len=0,w=0,wt=0;
    for(let i=1;i<n;i++)len+=Math.hypot(s[i].x-s[i-1].x,s[i].y-s[i-1].y);
    for(let i=Math.max(2,n-9);i<n;i++){const ax=s[i-1].x-s[i-2].x,ay=s[i-1].y-s[i-2].y,bx=s[i].x-s[i-1].x,by=s[i].y-s[i-1].y;if(Math.hypot(ax,ay)>3&&Math.hypot(bx,by)>3)w+=angDiff(Math.atan2(by,bx),Math.atan2(ay,ax));wt+=s[i].t-s[i-1].t}
    m.w=wt>0?clamp(w/wt,-3,3):0;
    const k=Math.max(0,n-4),dt=n>1?s[n-1].t-s[k].t:0;m.vx=dt>0?(s[n-1].x-s[k].x)/dt:0;m.vy=dt>0?(s[n-1].y-s[k].y)/dt:0;m.sp=Math.hypot(m.vx,m.vy);
    const span=n>1?s[n-1].t-s[0].t:0,disp=n>1?Math.hypot(s[n-1].x-s[0].x,s[n-1].y-s[0].y):0;
    m.loop=span>1.4&&len/span>70&&disp<len*.78&&Math.abs(m.w)>.45;   // still turning: the moment you straighten out, you are only running
    const j=Math.max(0,n-8);let l2=0;for(let i=j+1;i<n;i++)l2+=Math.hypot(s[i].x-s[i-1].x,s[i].y-s[i-1].y);
    m.away=!m.loop&&Math.abs(m.w)<.7&&n-j>4&&l2>50&&Math.hypot(s[n-1].x-s[j].x,s[n-1].y-s[j].y)>l2*.93&&m.sp>60}
  return m}
// where they will be in T seconds if they keep turning the way they are
function packAhead(t,m,T){let a=Math.atan2(m.vy,m.vx),x=t.x,y=t.y;const n=8,h=T/n;for(let i=0;i<n;i++){a+=m.w*h;x+=Math.cos(a)*m.sp*h;y+=Math.sin(a)*m.sp*h}return{x,y}}
// who does what, worked out once a frame for each person being hunted
function packGroup(t){let g=packNow.get(t);if(g&&g.at===now)return g;
  const m=packMotion(t),old=g||{};g={at:now,m,back:false,press:null,cut:null,n:0,away:false,go:old.go,word:old.go||-9,set:0};packNow.set(t,g);
  const L=[];let cx=0,cy=0;
  for(const z of Z){if(z.tgt!==t||z.state!=='chase'||z.dormant||z.grabbing||z.crawler||z.downT>0||now-z.lastSeen>1.2)continue;const d=Math.hypot(z.x-t.x,z.y-t.y);if(d>PACK_CFG.range)continue;L.push({z,d,a:Math.atan2(z.y-t.y,z.x-t.x)});cx+=z.x;cy+=z.y}
  g.n=L.length;if(!g.n)return g;cx/=g.n;cy/=g.n;
  g.away=m.away&&(m.vx*(t.x-cx)+m.vy*(t.y-cy))>.35*m.sp*Math.hypot(t.x-cx,t.y-cy)&&(t!==P||m.sp>175||Math.abs(angDiff(Math.atan2(cy-t.y,cx-t.x),P.aim))>1.5);   // backing off while you face them is not running, it is fighting
  g.back=t===P&&!g.away&&m.sp>50&&Math.abs(angDiff(Math.atan2(m.vy,m.vx),P.aim))>1.9;
  L.sort((a,b)=>a.d-b.d);for(let i=0;i<L.length;i++)L[i].z.pkAhead=i?L[i].d-L[i-1].d:null;let p=L[0];const was=L.find(o=>o.z===old.press);if(was&&was.d<p.d+PACK_CFG.pressDist)p=was;g.press=p.z;g.pa=p.a;
  // the others split left and right of the one pressing, each to the side it is already nearer
  let left=0,right=0;for(const o of L){if(o===p)continue;const z=o.z,side=angDiff(o.a,p.a);
    if(z.pkFor!==t||!z.pkSide||now-(z.pkAt||-9)>6){z.pkFor=t;z.pkSide=Math.abs(side)>.25?Math.sign(side):left<=right?-1:1;if(z.pkSide<0&&left>right+1)z.pkSide=1;else if(z.pkSide>0&&right>left+1)z.pkSide=-1;z.pkAt=now;z.pkSaid=0;z.pkFlip=0}
    if(z.pkIn)g.set++;
    z.pkSide<0?left++:right++}
  // in a group of three or more, one goes for your back: whoever is already farthest round. The rest stay at the edge of your sight
  if(g.n>=3){const fa=packFace(t);if(fa!=null){let best=null,bo=-1;for(const o of L){if(o===p)continue;const off=Math.abs(angDiff(o.a,fa))+(o.z===old.deep?.4:0);if(off>bo){bo=off;best=o.z}}g.deep=best}}
  // running in a loop: whoever can get to a point on it first goes there and waits. In a bigger group a second one takes a spot farther round
  if(m.loop&&!g.away&&g.n>1){const C=[];for(const o of L)if(o!==p){let T=.25;for(;T<2.8;T+=.15){const q=packAhead(t,m,T);if(Math.hypot(q.x-o.z.x,q.y-o.z.y)<T*114*o.z.spd*PACK_CFG.wideMul)break}C.push([T+(o.z.iq===1?.35:0)-(o.z===old.cut?.3:0),o.z,T])}
    C.sort((a,b)=>a[0]-b[0]);g.cut=C[0][1];g.cutT=Math.min(2.6,C[0][2]+.1);if(C.length>2){g.cut2=C[1][1];g.cut2T=Math.min(3.2,Math.max(C[1][2],g.cutT+.7))}}
  return g}
// something in what you are doing that it can use: a swing you have started, a reload, a stumble, your back
function packGap(t,z){if(t!==P)return true;return playerOpen()||!!(P.atk&&P.atk.stage>=3)||!!(P.action&&P.action.kind==='reload')||P.stag>now||P.tired&&P.st<12||Math.abs(angDiff(Math.atan2(z.y-P.y,z.x-P.x),P.aim))>PACK_CFG.backAngle}
// you hear it move, and hearing it is enough to see it for a moment, even behind you
function packHeard(z){z.heardT=now}   // what you hear is its feet: see audio/combat-cues.js
// round the person at arm's length and a half, to the side it has picked. null when there is no room to do it here
function packRound(z,t,d,r0,step){const a=Math.atan2(z.y-t.y,z.x-t.x);for(const r of [r0,r0*.72]){const b=a+step,x=t.x+Math.cos(b)*r,y=t.y+Math.sin(b)*r;if(passZ(x/TS|0,y/TS|0)&&los(z.x,z.y,x,y)&&los(x,y,t.x,t.y))return{x,y}}return null}
// where this one should head, and how fast. null: carry on straight in as before
function packMove(z,t,d,base){let o=packPlan(z,t,d,base);
  // close and two already at you: it shuffles at arm's length instead of piling in
  if(d<PACK_CFG.ring+20&&!(z.atk>0)&&(z.pkGo||0)<now&&!packSlot(z,t)){const p=packRound(z,t,d,PACK_CFG.ring+12,(z.pkSide||1)*.1);o={x:p?p.x:z.x,y:p?p.y:z.y,m:.45,role:'wait'}}
  // coming in: they arrive one after another, not all at once. Too close behind the one ahead, it drops back a little
  else if(z.pkAhead!=null&&z.pkAhead<PACK_CFG.stagger&&d>PACK_CFG.ring+40&&z.pkT===t&&(!o||o.role!=='cut')){o=o||{x:t.x,y:t.y,m:1,role:'press'};o.m*=.55}
  z.pkRole=o?o.role:null;return o}
function packPlan(z,t,d,base){if(d>PACK_CFG.range||z.crawler||z.grabbing)return null;
  const g=packGroup(t),m=g.m,iq=z.iq||2,sk=PACK_CFG.skill[iq]||PACK_CFG.skill[2],out={x:t.x,y:t.y,m:1,role:'press'};
  if(g.away){z.pkBurst=0;z.pkWide=0;z.pkIn=0;return null}
  if(z.pkT!==t){z.pkT=t;z.pkWide=0;z.pkGo=0;z.pkIn=0;z.pkRing=0;z.pkSaid=0;z.pkReset=0}
  if(!z.pkSide)z.pkSide=Math.random()<.5?-1:1;
  const fast=z.kind==='runner',rush=(z.pkGo||0)>now;
  // the burst is only for a group closing on somebody who is running it round in circles
  if(!fast&&g.n>1){if(m.loop&&d>z.r+20&&now>(z.pkBurstCd||0)){z.pkBurst=now+PACK_CFG.burstDur;z.pkBurstCd=now+PACK_CFG.burstDur+PACK_CFG.burstCd*(iq===1?1.5:iq===3?.8:1);packHeard(z)}
    if((z.pkBurst||0)>now)out.m=z.kind==='shambler'?1.3:PACK_CFG.burstMul}
  if(g.cut===z||g.cut2===z){const q=packAhead(t,m,g.cut===z?g.cutT:g.cut2T);if(los(z.x,z.y,q.x,q.y)){out.x=q.x;out.y=q.y;out.m=Math.max(out.m,PACK_CFG.wideMul);out.role='cut';if(z.pkSaid!==2){z.pkSaid=2;packHeard(z)}return out}}
  if(rush){if(!fast)out.m=Math.max(out.m,PACK_CFG.rushMul);return out}
  const lone=g.n<2,lead=g.press===z,busy=m.sp>100,hurt=z.hp<z.maxHp*.4;
  // on the move, you are hunted, not sized up: the one behind keeps coming while the others get round you
  if((lone||lead)&&busy||m.loop&&lone)return out.m>1?out:null;
  // still some way off: it walks up, it does not charge
  if(d>PACK_CFG.ring+45&&(lone||lead)){out.m=out.m>1?out.m:fast?1:walkIn(d);return out}
  const go=()=>{if(!packSlot(z,t)){out.role='wait';const p=packRound(z,t,d,PACK_CFG.ring+12,z.pkSide*.1);if(p){out.x=p.x;out.y=p.y}out.m=.45;return out}z.pkGo=now+PACK_CFG.rush;z.pkWide=0;z.pkIn=0;z.pkRing=0;packHeard(z);out.m=fast?1:PACK_CFG.rushMul;return out};
  if(lone||lead){
    // it stops short and works its way round you, looking for your side. In a group, the one in front holds you there until the others are in place
    if(!z.pkRing){z.pkRing=now;z.pkWait=lone?PACK_CFG.wait[iq]*(.75+Math.random()*.5)*(hurt&&iq>1?1.5:1):3.4;z.pkSide=z.pkSide||(Math.random()<.5?-1:1);z.pkStep=0}
    const el=now-z.pkRing,ready=!lone&&g.set>0;
    // you come at it before its friends are round: it gives ground and draws you on
    if(!lone&&!ready&&el<PACK_CFG.bait){if(d<PACK_CFG.ring-12){const a=Math.atan2(z.y-t.y,z.x-t.x)+z.pkSide*.25,x=z.x+Math.cos(a)*44,y=z.y+Math.sin(a)*44;if(passZ(x/TS|0,y/TS|0)&&los(z.x,z.y,x,y)){z.pkHold=now;out.x=x;out.y=y;out.m=1.05;out.role='round';return out}}}
    else if(el>.35&&(d<PACK_CFG.tooNear||packGap(t,z))||ready&&el>.35||el>z.pkWait){if(!lone)packNow.get(t).go=now;return go()}
    if(now>z.pkStep){z.pkStep=now+.85;packHeard(z)}
    // alone, it goes round the way that takes it out of your sight: away from where you are looking. Dead ahead, it keeps the way it was going
    if(lone){const fa=packFace(t);if(fa!=null){const off=angDiff(Math.atan2(z.y-t.y,z.x-t.x),fa);if(Math.abs(off)>.15)z.pkSide=Math.sign(off)}}
    const p=packRound(z,t,d,hurt&&iq>1?PACK_CFG.ring+30:PACK_CFG.ring,z.pkSide*(lone?sk.turn*PACK_CFG.flank:.16));
    if(!p){z.pkSide*=-1;z.pkFlip=(z.pkFlip||0)+1;if(z.pkFlip>2){z.pkFlip=0;return go()}out.m=.4;return out}
    out.x=p.x;out.y=p.y;out.m=lone?PACK_CFG.roundMul:.5;out.role='round';return out}
  // going wide: it hangs back, then round the side at a distance, then waits for the word
  z.pkWide=z.pkWide||now;const el=now-z.pkWide;if(el<sk.delay){out.m*=.45;return out}   // hangs back a moment while it makes up its mind: this is what you see before it peels off
  // it goes for your side or your back: measured from where you are looking, not from the one in front. One of a pair goes right round behind you
  const a=Math.atan2(z.y-t.y,z.x-t.x),fa=packFace(t),front=fa!=null?fa:g.pa,arc=Math.min(2.9,(g.deep===z?PACK_CFG.deep:sk.arc*(.85+.3*((z.id*.618)%1)))*PACK_CFG.flank+(g.n===2?PACK_CFG.pairArc:0)),far=s=>Math.abs(angDiff(front+s*arc,a));
  if(now-(z.pkSideAt||-9)>1&&far(-z.pkSide)+.5<far(z.pkSide)){z.pkSide*=-1;z.pkSideAt=now}   // you turned: the other way round is quicker now
  const want=front+z.pkSide*arc;let left=angDiff(want,a);
  // it got there and you turned to face it: it does not stand and wait to be hit, it goes round again (a couple of times, then it just comes)
  const cov=fa!=null&&packCovered(z,t,fa),faced=fa!=null&&Math.abs(angDiff(a,fa))<1.2;
  if(cov&&faced&&d<PACK_CFG.ring+50)return go();   // the pincer: you turned to this one, so the other has your back
  if(z.pkIn&&Math.abs(left)>.9&&d>PACK_CFG.tooNear&&!cov&&(z.pkReset||0)<PACK_CFG.resetMax){z.pkIn=0;z.pkReset=(z.pkReset||0)+1;z.pkWide=now-sk.delay;z.pkStep=0}
  if(z.pkIn||Math.abs(left)<.3){if(!z.pkIn)z.pkIn=now;if(packGap(t,z)||d<PACK_CFG.tooNear||now-z.pkIn>.7||now-(g.word||-9)<1.2)return go();out.role='round';const p=packRound(z,t,d,PACK_CFG.ring,0);if(p){out.x=p.x;out.y=p.y;out.m=.6}return out}
  if(now-z.pkWide>sk.delay+sk.give)return go();
  if(!z.pkSaid){z.pkSaid=1;packHeard(z)}if(now>(z.pkStep||0)){z.pkStep=now+.7;packHeard(z)}
  const p=packRound(z,t,d,clamp(d,PACK_CFG.wideR,190),clamp(left,-.7,.7));
  if(!p){z.pkSide*=-1;if(++z.pkFlip>2){z.pkFlip=0;return go()}return out}
  out.x=p.x;out.y=p.y;out.m=Math.max(out.m,g.back||m.sp>100?PACK_CFG.backMul:PACK_CFG.wideMul);out.role='wide';return out}
// going sideways, it keeps its eyes on whoever it is after. (Looking where it walks, it lost sight of them and gave up)
function packSteer(z,t,x,y,speed,dt){const a=Math.atan2(y-z.y,x-z.x),e=Math.atan2(t.y-z.y,t.x-z.x),f=e+clamp(angDiff(a,e),-.9,.9);z.dir+=angDiff(f,z.dir)*Math.min(1,dt*9);moveCircle(z,Math.cos(a)*speed*dt,Math.sin(a)*speed*dt,true)}
// no point swinging at someone who will be gone before the blow lands: it keeps its feet moving instead
function packWorth(z,t,d){if(!packSlot(z,t))return false;if(d<z.r+(t.r||12)+8)return true;const m=packMotion(t);if(m.sp<90)return true;const q=packAhead(t,m,.5),a=Math.atan2(q.y-z.y,q.x-z.x),e=Math.hypot(q.x-z.x,q.y-z.y);return e-38<z.r+(t.r||12)+20}
// a lunge is part of going in, not a way to skip the wait
const packMayLunge=(z,t)=>packSlot(z,t)&&((z.pkGo||0)>now||packMotion(t).sp>100||z.pkT!==t)
// with two or more after you, you cannot walk backwards as fast as forwards. (One alone does not slow you.) Turn and go, and you can
function packBackpedal(mx,my){if(!mx&&!my||Math.abs(angDiff(Math.atan2(my,mx),P.aim))<2.2)return 1;let n=0;for(const z of Z)if(z.state==='chase'&&z.tgt===P&&!z.dormant&&Math.hypot(z.x-P.x,z.y-P.y)<260&&++n>1)return .7;return 1}
const packMates=(a,b)=>a.mob!=null&&(a.mob===b.id||a.mob===b.mob)||b.mob!=null&&b.mob===a.id;
