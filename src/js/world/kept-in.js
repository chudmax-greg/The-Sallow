// ---------- rooms that keep something in ----------
// Boards on the inside of a door mean somebody was hiding. Boards on the outside mean somebody was keeping something in.
// What is in there is rolled each playthrough from P.lootSeed: s asleep, a awake. Nothing at all is always possible.
// The rule from audio/atmosphere.js holds here above all: every sound is a real one of them doing a real thing, and an empty room is silent.
const KEEP_MIX={kept:[[.3,''],[.22,'s'],[.3,'a'],[.18,'aa']],many:[[.2,''],[.2,'s'],[.3,'aa'],[.3,'aas']],small:[[.35,''],[.3,'s'],[.35,'a']],hiding:[[.35,''],[.65,'s']],none:[[1,'']],house:[[.5,''],[.25,'s'],[.25,'a']]};
const KEEP=new Map();
// a kept room is every floor tile you can get to without passing a barricade
for(const b of BAR_ALL)if(b.keep){const H=b.H,o=H.at[b.f],k0=idx(o[0]+b.keep.at[0],o[1]+b.keep.at[1]),bars=new Set(BAR_ALL.map(q=>q.tile)),seen=new Set([k0]),q=[k0],doors=[];
  while(q.length){const k=q.pop();for(const d of [1,-1,MW,-MW]){const n=k+d;if(seen.has(n))continue;if(bars.has(n)){const B=BAR_ALL.find(z=>z.tile===n);if(!doors.some(z=>z.b===B))doors.push({b:B,x:(k%MW)*TS+16,y:(k/MW|0)*TS+16});continue}if(map[n]!==T.FLOOR&&map[n]!==T.DOOR)continue;seen.add(n);q.push(n)}}
  const id=`${H.look}_${b.f}_${b.keep.at.join('_')}`,tiles=[...seen].filter(k=>map[k]===T.FLOOR);KEEP.set(id,{id,H,f:b.f,mix:b.keep.mix||'kept',tiles,doors,on:0,dark:1});for(const k of seen)KEPT_TILES.add(k)}
const keepShut=K=>K.doors.every(d=>d.b.hp>0);
function keepWho(K){let r=hh([...KEEP.keys()].indexOf(K.id)+2,31,P.lootSeed);for(const [p,w] of KEEP_MIX[K.mix]){if((r-=p)<0)return w}return''}
let keepT=0;
function keptTick(dt){listenTick(dt);for(const K of KEEP.values())K.dark=clamp(K.dark+(K.doors.some(d=>doorOpen[d.b.tile])||K.tiles.includes(idx(P.x/TS|0,P.y/TS|0))?-dt*3:dt*4),0,1);keepT-=dt;if(keepT>0)return;keepT=.5;
  for(const K of KEEP.values()){const b=K.H.b,g=P.lvl?{x:(P.lvl.base.x+P.lvl.base.w/2)*TS,y:(P.lvl.base.y+P.lvl.base.h/2)*TS}:P,d=Math.hypot((b.x+b.w/2)*TS-g.x,(b.y+b.h/2)*TS-g.y);
    if(!K.on&&d<760){K.on=1;const who=keepWho(K),want=who.length-(P['hk_'+K.id]||0)-Z.filter(z=>z.held===K.id).length;for(let i=0;i<want;i++){let t=null;for(let q=0;q<60;q++){const k=pick(K.tiles);if(FURNT[k]&2)continue;const p=navPt(k%MW,k/MW|0);if(q<40&&(K.doors.some(d=>Math.hypot(d.x-p.x,d.y-p.y)<70)||Math.hypot(P.x-p.x,P.y-p.y)<200))continue;t=p;break}
        if(!t)continue;const z=newZombie(t.x,t.y);if(!z)continue;z.held=K.id;if(K.f!=='ground')z.up=K.H.at[K.f][2];z.idle=R(0,2);if(who[who.length-1-i]==='s')makeDormant(z)}}
    else if(K.on&&d>1600){K.on=0;for(let i=Z.length-1;i>=0;i--)if(Z[i].held===K.id&&!Z[i].grabbing)Z.splice(i,1)}}}
// you cannot see into one of these rooms while its doors are shut, so it is drawn black until one opens. Otherwise it would look empty while something stood in it
function darkRooms(){const m=new Map();for(const K of KEEP.values())if(K.dark>.02&&K.mix!=='house')for(const k of K.tiles)m.set(k,K.dark);return m}
const roomShut=(x,y)=>{for(const K of KEEP.values())if(K.dark>.5&&K.mix!=='house'&&K.tiles.includes(idx(x,y)))return true;return false};
function drawDark(x,y,a,pr){const [px,py]=scr(x*TS,y*TS),first=map[idx(x,y-1)]!==T.FLOOR,up=first?(y-1>pr?12:104):0;lc.globalAlpha=a;rect(px,py-up,32,32+up,'#0b0908');if(first)rect(px,py-up,32,1,'#1d1713');lc.globalAlpha=1}
const keptKill=z=>{if(z.held)P['hk_'+z.held]=(P['hk_'+z.held]||0)+1};
// what one of them does with itself, shut in a room: walks it, stops, goes to the door and tries it with its nails
function heldMind(z,dt){const K=KEEP.get(z.held);if(!K||!keepShut(K))return false;
  if(z.scr>0){z.scr-=dt;return true}if(followPath(z,36*(z.spd||1),dt))return true;z.idle-=dt;if(z.idle>0){z.dir+=Math.sin(now+z.id)*dt*.6;return true}
  const near=behindDoor(z),r=Math.random(),go=(x,y)=>{z.path=findPath(z.x,z.y,x,y)||[]};z.idle=near?R(.3,1.1):R(1,4);
  if(z.atDoor){const D=z.atDoor;z.atDoor=null;if(Math.hypot(D.x-z.x,D.y-z.y)<40){const x=(D.b.tile%MW)*TS+16,y=(D.b.tile/MW|0)*TS+16,q=z.kind==='runner';z.dir=Math.atan2(y-z.y,x-z.x);if(z.kind==='brute'){sfx('thunk',.7,x,y);capt('thud','something heavy leaning on a door',x)}else shot(q?'scratch_a':'scratch_b',{v:.75,x,y,range:420,len:q?2.6:4.4,dull:wallDull(z)});z.scr=q?2.6:z.kind==='brute'?1:4.4;return true}}
  if(r<.36){z.atDoor=pick(K.doors);go(z.atDoor.x,z.atDoor.y);z.idle=.05;return true}
  if(r<.5){if(z.kind==='runner'){sfx('breath',1.6,z.x,z.y);capt('pant','fast breathing',z.x)}else{sfx('moan',.9,z.x,z.y);capt('moan','a low moan',z.x)}return true}
  for(let q=0;q<12;q++){const k=pick(K.tiles),p=navPt(k%MW,k/MW|0),d=Math.hypot(p.x-z.x,p.y-z.y);if(FURNT[k]&2||d<60||d>260)continue;go(p.x,p.y);if(z.path.length)break}return true}
// ---- listening: crouch by any shut door and keep still. The wind and the music drop away, and what is behind the door comes up
const EAR={lv:0,K:null,x:0,y:0,sx:0,sy:0,br:0};
const DUCKED=new Set(['wind','drone','pad_town','pad_out','crickets','groan','chimney','windmill_a','windmill_b','danger1','drip_a']);
function listenTick(dt){let on=0;const tx=P.x/TS|0,ty=P.y/TS|0,still=Math.hypot(P.x-EAR.sx,P.y-EAR.sy)<dt*12;EAR.sx=P.x;EAR.sy=P.y;
  if(!P.dead&&!P.action&&!P.grabs.length&&!P.atk){let bd=54;for(let oy=-1;oy<=1;oy++)for(let ox=-1;ox<=1;ox++){const x=tx+ox,y=ty+oy;if(tAt(x,y)!==T.DOOR||doorOpen[idx(x,y)])continue;const d=Math.hypot(x*TS+16-P.x,y*TS+16-P.y);if(d<bd){bd=d;on=1;EAR.x=x*TS+16;EAR.y=y*TS+16;
      if(!P.crouch&&BARS.has(idx(x,y))&&!P.toldListen){P.toldListen=1;msg(`You can listen at a door. Crouch (${kn('crouch')}) next to it and keep still.`)}}}}
  if(on){const t=idx(EAR.x/TS|0,EAR.y/TS|0);EAR.K=[...KEEP.values()].find(K=>K.doors.some(q=>q.b.tile===t)&&!K.tiles.includes(idx(tx,ty)))||null}
  on=on&&P.crouch&&still?1:0;EAR.lv=clamp(EAR.lv+(on?dt/.9:-dt*3),0,1);
  // sleepers breathe. You only hear it with your ear to the door
  EAR.br-=dt;if(EAR.lv>.8&&EAR.br<=0){const s=Z.filter(z=>z.dormant&&behindDoor(z)&&!los(z.x,z.y,P.x,P.y));EAR.br=s.length>1?1.7:3.2;if(s.length){const z=s[EAR.n=((EAR.n||0)+1)%s.length];sfx('breath',3.2,z.x,z.y);capt('breath','slow breathing',z.x)}}}
// is this one on the other side of the door you have your ear to? A door only carries what is behind it
const behindDoor=z=>EAR.lv>.3&&(EAR.K?z.held===EAR.K.id:!z.held&&Math.hypot(z.x-EAR.x,z.y-EAR.y)<300);
// how muffled one of them sounds from here
const wallDull=z=>los(z.x,z.y,P.x,P.y)?0:behindDoor(z)?2400:900;
// ---- captions for sounds that matter, off unless asked for in Settings
let CAPTIONS=(()=>{try{return localStorage.getItem('sallowCaptions')==='1'}catch(e){return false}})();const CAPT={},CAPT_FOR={drag:'dragging feet',scratch_a:'fast scratching',scratch_b:'slow scratching',knock_a:'knocking',upstairs:'footsteps overhead'};
function capt(k,t,x){if(!CAPTIONS||CAPT[k]>now)return;CAPT[k]=now+5;const d=x==null?0:x-P.x;msg(`[${t}${Math.abs(d)<50?', close':d<0?', to the left':', to the right'}]`)}
{const b=document.getElementById('mmCapt'),show=()=>{b.textContent='Captions: '+(CAPTIONS?'On':'Off')};if(b){show();b.addEventListener('click',()=>{CAPTIONS=!CAPTIONS;try{localStorage.setItem('sallowCaptions',CAPTIONS?'1':'0')}catch(e){}show()})}}
// cheat panel: what this playthrough put behind each door
const keptInfo=()=>[...KEEP.values()].map(K=>{const n=Z.filter(z=>z.held===K.id);return `${K.f}: ${K.on?n.length?n.map(z=>z.dormant?'asleep':z.kind).join(' + '):'nothing':'not near enough'}`}).join('  ·  ');
