// ---------- the dead work together: one presses, the rest go wide, one cuts across a circle. Same rules whether they hunt the player or anyone else ----------
// Running away in a straight line always works on anything that isn't a runner: no burst, no cutting off, no extra speed
const PACK_CFG={range:340,near:150,wideR:105,wideMul:1.2,pressDist:26,roleHold:1.1,burstMul:1.5,burstDur:.8,burstCd:3.6,backAngle:1.9,behindPrep:1.25,sampleGap:.12,sampleSpan:2.6,
  // by z.iq: how far round it goes, how long it dithers first, how long it keeps trying before it just comes at you
  skill:{1:{arc:1.15,delay:.9,give:2.8},2:{arc:1.8,delay:.4,give:3.4},3:{arc:2.4,delay:.1,give:4}}};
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
  const m=packMotion(t),old=g||{};g={at:now,m,press:null,cut:null,n:0,away:false};packNow.set(t,g);
  const L=[];let cx=0,cy=0;
  for(const z of Z){if(z.tgt!==t||z.state!=='chase'||z.dormant||z.grabbing||z.crawler||z.downT>0||now-z.lastSeen>1.2)continue;const d=Math.hypot(z.x-t.x,z.y-t.y);if(d>PACK_CFG.range)continue;L.push({z,d,a:Math.atan2(z.y-t.y,z.x-t.x)});cx+=z.x;cy+=z.y}
  g.n=L.length;if(!g.n)return g;cx/=g.n;cy/=g.n;
  g.away=m.away&&(m.vx*(t.x-cx)+m.vy*(t.y-cy))>.35*m.sp*Math.hypot(t.x-cx,t.y-cy);
  L.sort((a,b)=>a.d-b.d);let p=L[0];const was=L.find(o=>o.z===old.press);if(was&&was.d<p.d+PACK_CFG.pressDist)p=was;g.press=p.z;g.pa=p.a;
  // the others split left and right of the one pressing, each to the side it is already nearer
  let left=0,right=0;for(const o of L){if(o===p)continue;const z=o.z,side=angDiff(o.a,p.a);
    if(z.pkFor!==t||!z.pkSide||now-(z.pkAt||-9)>6){z.pkFor=t;z.pkSide=Math.abs(side)>.25?Math.sign(side):left<=right?-1:1;if(z.pkSide<0&&left>right+1)z.pkSide=1;else if(z.pkSide>0&&right>left+1)z.pkSide=-1;z.pkAt=now;z.pkGo=0;z.pkSaid=0}
    z.pkSide<0?left++:right++}
  // running in a loop: whoever can get to a point on it first goes there and waits. In a bigger group a second one takes a spot farther round
  if(m.loop&&!g.away&&g.n>1){const C=[];for(const o of L)if(o!==p){let T=.25;for(;T<2.8;T+=.15){const q=packAhead(t,m,T);if(Math.hypot(q.x-o.z.x,q.y-o.z.y)<T*114*o.z.spd*PACK_CFG.wideMul)break}C.push([T+(o.z.iq===1?.35:0)-(o.z===old.cut?.3:0),o.z,T])}
    C.sort((a,b)=>a[0]-b[0]);g.cut=C[0][1];g.cutT=Math.min(2.6,C[0][2]+.1);if(C.length>2){g.cut2=C[1][1];g.cut2T=Math.min(3.2,Math.max(C[1][2],g.cutT+.7))}}
  return g}
// where this one should head, and how fast. null: carry on straight in as before
function packMove(z,t,d,base){if(d>PACK_CFG.range||z.crawler||z.grabbing)return null;
  const g=packGroup(t),m=g.m,sk=PACK_CFG.skill[z.iq||2]||PACK_CFG.skill[2],out={x:t.x,y:t.y,m:1,role:'press'};
  if(g.away){z.pkBurst=0;z.pkWide=0;return null}
  // a short burst when you run in circles or hang about with your back to it
  const face=t===P?P.aim:Math.atan2(m.vy,m.vx),back=(t===P||m.sp>20)&&Math.abs(angDiff(Math.atan2(z.y-t.y,z.x-t.x),face))>PACK_CFG.backAngle;
  if(z.kind!=='runner'){
    if((m.loop||(back&&d<PACK_CFG.near))&&d>z.r+20&&now>(z.pkBurstCd||0)){z.pkBurst=now+PACK_CFG.burstDur;z.pkBurstCd=now+PACK_CFG.burstDur+PACK_CFG.burstCd*(z.iq===1?1.5:z.iq===3?.8:1);sfx('snarl',.9,z.x,z.y)}
    if((z.pkBurst||0)>now)out.m=z.kind==='shambler'?1.3:PACK_CFG.burstMul}
  if(g.cut===z||g.cut2===z){const q=packAhead(t,m,g.cut===z?g.cutT:g.cut2T);if(los(z.x,z.y,q.x,q.y)){out.x=q.x;out.y=q.y;out.m=Math.max(out.m,PACK_CFG.wideMul);out.role='cut';if(z.pkSaid!==2){z.pkSaid=2;sfx('snarl',.8,z.x,z.y)}return out}}
  if(g.press===z||g.n<2){z.pkWide=0;return out.m>1?out:null}
  if((z.pkGo||0)>now)return out.m>1?out:null;
  // going wide: round the side at a distance, then in
  z.pkWide=z.pkWide||now;const el=now-z.pkWide;if(el<sk.delay){out.m*=.45;return out}   // hangs back a moment while it makes up its mind: this is what you see before it peels off
  const a=Math.atan2(z.y-t.y,z.x-t.x),want=g.pa+z.pkSide*sk.arc,left=angDiff(want,a);
  if(Math.abs(left)<.3||el>sk.delay+sk.give){z.pkGo=now+2.6;z.pkWide=0;return out.m>1?out:null}
  if(!z.pkSaid){z.pkSaid=1;sfx('snarl',.7,z.x,z.y)}
  const r=clamp(d,PACK_CFG.wideR,190),b=a+clamp(left,-.7,.7),x=t.x+Math.cos(b)*r,y=t.y+Math.sin(b)*r;
  if(!los(z.x,z.y,x,y)||!passZ(x/TS|0,y/TS|0)){z.pkSide*=-1;z.pkGo=now+1;z.pkWide=0;return out.m>1?out:null}
  out.x=x;out.y=y;out.m=Math.max(out.m,PACK_CFG.wideMul);out.role='wide';return out}
// going sideways, it keeps its eyes on whoever it is after. (Looking where it walks, it lost sight of them and gave up)
function packSteer(z,t,x,y,speed,dt){const a=Math.atan2(y-z.y,x-z.x),e=Math.atan2(t.y-z.y,t.x-z.x),f=e+clamp(angDiff(a,e),-.9,.9);z.dir+=angDiff(f,z.dir)*Math.min(1,dt*9);moveCircle(z,Math.cos(a)*speed*dt,Math.sin(a)*speed*dt,true)}
// no point swinging at someone who will be gone before the blow lands: it keeps its feet moving instead
function packWorth(z,t,d){if(d<z.r+(t.r||12)+8)return true;const m=packMotion(t);if(m.sp<90)return true;const q=packAhead(t,m,.5),a=Math.atan2(q.y-z.y,q.x-z.x),e=Math.hypot(q.x-z.x,q.y-z.y);return e-38<z.r+(t.r||12)+20}
